// Local adapter between the demonstration frontend and the existing implementation.
//
// It runs the project's own release binaries (issuer, prover-verifier) and Hardhat scripts with
// fixed argument lists, reads benchmark results without modifying them, and reads the registry
// through the project's existing ethers installation. It implements no cryptography.
//
// Listens on 127.0.0.1 only. Responses never include filesystem paths, witness values, or keys.

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const REPO = path.resolve(__dirname, "..", "..");
const ETHEREUM = path.join(REPO, "ethereum");
const RESULTS = path.join(REPO, "evaluation", "results");
const DATA = path.join(__dirname, "..", ".demo-data");
const BATCH = path.join(DATA, "batch");
const PROOFS = path.join(DATA, "proofs");
const STATE_FILE = path.join(DATA, "state.json");
const STATIC = path.join(__dirname, "..", "dist");
const PORT = Number(process.env.ADAPTER_PORT || 8787);
const RPC_URL = "http://127.0.0.1:8545";

// The demonstration batch: 2^7 = 128 seeded credentials, issued by the existing issuer. The same
// seed always yields the same batch, so all three demo holders share one root.
const DEMO_DEPTH = 7;
const DEMO_SEED = "20261119";
const DEMO_CREDENTIALS = [
  { id: 1, label: "Demo Credential 1", holder: 5 },
  { id: 2, label: "Demo Credential 2", holder: 42 },
  { id: 3, label: "Demo Credential 3", holder: 99 },
];

const ethers = require(path.join(ETHEREUM, "node_modules", "ethers"));
const { decodeRoot } = require(path.join(ETHEREUM, "scripts", "rootCodec.js"));

// BINARIES
// ------------------------------------------------------------------------------------------------

function binaryDirectory() {
  const candidates = [
    process.env.PV_BIN_DIR,
    process.env.CARGO_TARGET_DIR && path.join(process.env.CARGO_TARGET_DIR, "release"),
    path.join(REPO, "target", "release"),
  ].filter(Boolean);
  return candidates.find((dir) => fs.existsSync(path.join(dir, "prover-verifier"))) || null;
}

function binary(name) {
  const dir = binaryDirectory();
  return dir && fs.existsSync(path.join(dir, name)) ? path.join(dir, name) : null;
}

/** Runs a program without a shell. Resolves with exit code and output; never rejects. */
function run(file, args, options = {}) {
  return new Promise((resolve) => {
    const started = process.hrtime.bigint();
    execFile(file, args, { timeout: 120000, maxBuffer: 4 << 20, ...options }, (error, stdout, stderr) => {
      const wallNs = Number(process.hrtime.bigint() - started);
      const code = error ? (typeof error.code === "number" ? error.code : -1) : 0;
      resolve({ code, stdout: String(stdout), stderr: String(stderr), wallNs, spawnError: error && error.code === "ENOENT" });
    });
  });
}

function lastJsonLine(text) {
  const lines = text.trim().split("\n").reverse();
  for (const line of lines) {
    try {
      return JSON.parse(line);
    } catch (_) {
      // not JSON; keep looking
    }
  }
  return null;
}

// STATE
// ------------------------------------------------------------------------------------------------

function readState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  } catch (_) {
    return { lastProof: null, lastVerification: null };
  }
}

function writeState(state) {
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function batchRoot() {
  try {
    const { root_limb0, root_limb1 } = JSON.parse(fs.readFileSync(path.join(BATCH, "root.json"), "utf8"));
    return { limb0: root_limb0, limb1: root_limb1 };
  } catch (_) {
    return null;
  }
}

function witnessFile(credential) {
  return path.join(BATCH, `witness_${credential.holder}.json`);
}

// One operation at a time: proving, verifying, issuing, and chain writes share this lock.
let busy = null;

async function exclusive(name, task) {
  if (busy) {
    return { status: 409, body: { error: `Another operation (${busy}) is still running. Please wait.` } };
  }
  busy = name;
  try {
    return await task();
  } finally {
    busy = null;
  }
}

// ETHEREUM (read-only through ethers; writes through the existing Hardhat scripts)
// ------------------------------------------------------------------------------------------------

async function rpcReachable() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const response = await fetch(RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", method: "eth_chainId", params: [], id: 1 }),
      signal: controller.signal,
    });
    const body = await response.json();
    return body.result ? Number.parseInt(body.result, 16) : null;
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function deploymentAddress() {
  try {
    return JSON.parse(fs.readFileSync(path.join(ETHEREUM, "deployment.json"), "utf8")).address;
  } catch (_) {
    return null;
  }
}

async function ethereumStatus() {
  const chainId = await rpcReachable();
  if (chainId === null) {
    return { node: "unavailable", contract: "unknown", root: null };
  }
  const address = deploymentAddress();
  if (!address) {
    return { node: "running", chainId, contract: "not deployed", root: null };
  }
  const provider = new ethers.JsonRpcProvider(RPC_URL, undefined, { staticNetwork: true });
  try {
    if ((await provider.getCode(address)) === "0x") {
      return { node: "running", chainId, contract: "not deployed", root: null };
    }
    const registry = new ethers.Contract(address, ["function getRoot() view returns (bytes32)"], provider);
    const rootHex = await registry.getRoot();
    if (/^0x0*$/.test(rootHex)) {
      return { node: "running", chainId, contract: "deployed", address, root: null };
    }
    const [limb0, limb1] = decodeRoot(rootHex).map(String);
    return { node: "running", chainId, contract: "deployed", address, root: { hex: rootHex, limb0, limb1 } };
  } catch (error) {
    return { node: "running", chainId, contract: "error", root: null, error: "Could not read the registry." };
  } finally {
    provider.destroy();
  }
}

function hardhat(script, env = {}) {
  return run("npx", ["hardhat", "run", path.join("scripts", script), "--network", "localhost"], {
    cwd: ETHEREUM,
    env: { ...process.env, ...env },
  });
}

// HANDLERS
// ------------------------------------------------------------------------------------------------

async function getStatus() {
  const state = readState();
  return {
    status: 200,
    body: {
      binaries: { issuer: Boolean(binary("issuer")), proverVerifier: Boolean(binary("prover-verifier")) },
      ethereum: await ethereumStatus(),
      batch: batchRoot() ? { root: batchRoot(), size: 1 << DEMO_DEPTH, depth: DEMO_DEPTH } : null,
      lastProof: state.lastProof,
      lastVerification: state.lastVerification,
      busy,
    },
  };
}

function getCredentials() {
  return {
    status: 200,
    body: DEMO_CREDENTIALS.map(({ id, label, holder }) => ({
      id,
      label,
      issued: fs.existsSync(witnessFile({ holder })),
    })),
  };
}

async function issueBatch() {
  const issuer = binary("issuer");
  if (!issuer) {
    return { status: 503, body: { error: "The issuer binary is not built. Run `cargo build --release` first." } };
  }
  return exclusive("issuing the demo batch", async () => {
    fs.mkdirSync(BATCH, { recursive: true });
    let root = null;
    for (const credential of DEMO_CREDENTIALS) {
      const result = await run(issuer, [String(DEMO_DEPTH), String(credential.holder), "--seed", DEMO_SEED, "--output", BATCH]);
      if (result.code !== 0) {
        return { status: 500, body: { error: "The issuer failed.", detail: result.stderr.trim().slice(0, 300) } };
      }
      const issued = batchRoot();
      if (root && (issued.limb0 !== root.limb0 || issued.limb1 !== root.limb1)) {
        return { status: 500, body: { error: "Demo credentials did not land in the same batch." } };
      }
      root = issued;
    }
    return {
      status: 200,
      body: { root, size: 1 << DEMO_DEPTH, depth: DEMO_DEPTH, pathLength: DEMO_DEPTH, credentials: DEMO_CREDENTIALS.length },
    };
  });
}

function findCredential(id) {
  return DEMO_CREDENTIALS.find((credential) => credential.id === Number(id)) || null;
}

async function generateProof(body) {
  const credential = findCredential(body && body.credential);
  if (!credential) return { status: 400, body: { error: "Unknown demonstration credential." } };
  const prover = binary("prover-verifier");
  if (!prover) return { status: 503, body: { error: "The prover binary is not built. Run `cargo build --release` first." } };
  if (!fs.existsSync(witnessFile(credential))) {
    return { status: 409, body: { error: "Issue the demo batch first (Credential & Batch page)." } };
  }
  return exclusive("generating a proof", async () => {
    fs.mkdirSync(PROOFS, { recursive: true });
    const pending = path.join(PROOFS, "pending.proof");
    const result = await run(prover, ["prove", "--witness", witnessFile(credential), "--mode", "zk", "--proof-out", pending]);
    const output = lastJsonLine(result.stdout);
    if (result.code !== 0 || !output) {
      return { status: 500, body: { error: "Proof generation failed.", detail: result.stderr.trim().slice(0, 300) } };
    }
    const proofId = output.proof_digest.slice(0, 16);
    fs.renameSync(pending, path.join(PROOFS, `${proofId}.proof`));
    const proof = {
      proofId,
      credential: credential.label,
      credentialId: credential.id,
      mode: output.mode,
      treeDepth: output.tree_depth,
      provingTimeNs: output.prove_ns,
      proofSizeBytes: output.proof_size_bytes,
      createdAt: new Date().toISOString(),
    };
    const state = readState();
    state.lastProof = proof;
    state.lastVerification = null;
    writeState(state);
    return { status: 200, body: proof };
  });
}

async function verifyProof(body) {
  const proofId = body && String(body.proofId || "");
  if (!/^[0-9a-f]{16}$/.test(proofId)) return { status: 400, body: { error: "Unknown proof." } };
  const file = path.join(PROOFS, `${proofId}.proof`);
  if (!fs.existsSync(file)) return { status: 404, body: { error: "That proof is no longer available. Generate a new one." } };
  const prover = binary("prover-verifier");
  if (!prover) return { status: 503, body: { error: "The verifier binary is not built." } };

  return exclusive("verifying a proof", async () => {
    // The trusted root comes from the Ethereum registry when it holds one; otherwise from the
    // issuer's published root file, and the response says which.
    const chain = await ethereumStatus();
    let root = chain.root;
    let rootSource = "Ethereum registry";
    if (!root) {
      root = batchRoot();
      rootSource = "issuer root file (Ethereum registry unavailable or empty)";
    }
    if (!root) return { status: 409, body: { error: "No trusted root is available. Issue the demo batch first." } };

    const result = await run(prover, [
      "verify", "--proof", file, "--mode", "zk", "--depth", String(DEMO_DEPTH),
      "--root-limb0", root.limb0, "--root-limb1", root.limb1,
    ]);
    const output = lastJsonLine(result.stdout);
    if (!output || (result.code !== 0 && result.code !== 1)) {
      return { status: 500, body: { error: "The verifier could not run.", detail: result.stderr.trim().slice(0, 300) } };
    }
    const verification = {
      proofId,
      verified: output.verified === true,
      reason: output.reason || null,
      rootSource,
      root: { limb0: root.limb0, limb1: root.limb1, hex: root.hex || null },
      // Measured around the verifier process, so it includes process start-up. The benchmark
      // page reports the in-process verification time.
      verifierWallTimeNs: result.wallNs,
      checkedAt: new Date().toISOString(),
    };
    const state = readState();
    state.lastVerification = verification;
    writeState(state);
    return { status: 200, body: verification };
  });
}

async function deployRegistry(body) {
  if (!body || body.confirm !== true) return { status: 400, body: { error: "Deployment needs explicit confirmation." } };
  if ((await rpcReachable()) === null) return { status: 503, body: { error: "The local Hardhat node is not running." } };
  return exclusive("deploying the registry", async () => {
    const result = await hardhat("deploy.js");
    if (result.code !== 0) return { status: 500, body: { error: "Deployment failed.", detail: result.stderr.trim().slice(-300) } };
    return { status: 200, body: { deployed: true, address: deploymentAddress() } };
  });
}

async function publishRoot(body) {
  if (!body || body.confirm !== true) return { status: 400, body: { error: "Publishing needs explicit confirmation." } };
  if (!batchRoot()) return { status: 409, body: { error: "Issue the demo batch first." } };
  if ((await rpcReachable()) === null) return { status: 503, body: { error: "The local Hardhat node is not running." } };
  return exclusive("publishing the root", async () => {
    const result = await hardhat("publishRoot.js", { ROOT_FILE: path.join(BATCH, "root.json") });
    if (result.code !== 0) {
      return { status: 500, body: { error: "Publishing failed. Is the registry deployed?", detail: result.stderr.trim().slice(-300) } };
    }
    const tx = (result.stdout.match(/transaction_hash: (0x[0-9a-f]+)/) || [])[1] || null;
    const gas = (result.stdout.match(/gas_used: (\d+)/) || [])[1] || null;
    return { status: 200, body: { published: true, transactionHash: tx, gasUsed: gas, ethereum: await ethereumStatus() } };
  });
}

// BENCHMARKS (read-only)
// ------------------------------------------------------------------------------------------------

const BENCHMARK_MODES = [
  { key: "original", label: "Original baseline", implementation: "original", mode: "baseline" },
  { key: "optimized", label: "Optimized (no ZK)", implementation: "current", mode: "optimized" },
  { key: "zk", label: "Optimized ZK", implementation: "current", mode: "zk" },
];

const BENCHMARK_METRICS = [
  { key: "prove_end_to_end_ns", label: "End-to-end proving (trace + prove)", unit: "ns", experiment: "main" },
  { key: "prove_warm_median_ns", label: "Proving only", unit: "ns", experiment: "main" },
  { key: "verify_median_ns", label: "Verification (30 witnesses)", unit: "ns", experiment: "witness" },
  { key: "proof_size_bytes", label: "Proof size (30 witnesses)", unit: "bytes", experiment: "witness" },
  { key: "heap_peak_prove_bytes", label: "Peak proving heap", unit: "bytes", experiment: "heap" },
  { key: "peak_rss_after_prove_bytes", label: "Peak RSS after proving", unit: "bytes", experiment: "main" },
];

function benchmarkRuns() {
  if (!fs.existsSync(RESULTS)) return [];
  return fs
    .readdirSync(RESULTS)
    .filter((name) => /^\d{8}T\d{6}Z$/.test(name) && fs.existsSync(path.join(RESULTS, name, "summary.json")))
    .sort()
    .reverse();
}

function readSummary(run) {
  try {
    return JSON.parse(fs.readFileSync(path.join(RESULTS, run, "summary.json"), "utf8"));
  } catch (_) {
    return null;
  }
}

function hasZk(summary) {
  return summary && summary.summary.some((entry) => entry.mode === "zk");
}

function getBenchmarkRuns() {
  const runs = benchmarkRuns().map((run) => ({ run, includesZk: hasZk(readSummary(run)) }));
  return { status: 200, body: { runs, defaultRun: (runs.find((r) => r.includesZk) || runs[0] || {}).run || null } };
}

function getBenchmark(run) {
  if (!benchmarkRuns().includes(run)) return { status: 404, body: { error: "Unknown result run." } };
  const summary = readSummary(run);
  if (!summary) return { status: 500, body: { error: "This result run could not be read." } };
  const depth = (summary.metadata && summary.metadata.main_tree_depth) || 7;
  const lookup = (experiment, implementation, mode, metric) => {
    const build = experiment === "heap" ? "alloc-profile" : "dynamic";
    const entry = summary.summary.find(
      (e) => e.experiment === experiment && e.implementation === implementation && e.build === build && e.mode === mode && e.tree_depth === depth,
    );
    if (!entry || !entry[metric]) return null;
    const { median, mean, stdev, min, max, n } = entry[metric];
    return { median, mean, stdev, min, max, n };
  };
  const security = (implementation, mode) => {
    const entry = summary.summary.find(
      (e) => e.experiment === "witness" && e.implementation === implementation && e.mode === mode,
    );
    return entry && entry.conjectured_security_bits !== undefined
      ? { conjectured: entry.conjectured_security_bits, ldr: entry.proven_security_ldr_bits, udr: entry.proven_security_udr_bits }
      : null;
  };
  const scaling = {};
  for (const mode of BENCHMARK_MODES) {
    scaling[mode.key] = summary.summary
      .filter((e) => e.experiment === "scaling" && e.implementation === mode.implementation && e.mode === mode.mode && e.build === "dynamic")
      .sort((a, b) => a.tree_depth - b.tree_depth)
      .map((e) => ({
        depth: e.tree_depth,
        prove_end_to_end_ns: e.prove_end_to_end_ns ? e.prove_end_to_end_ns.median : null,
        verify_median_ns: e.verify_median_ns ? e.verify_median_ns.median : null,
        proof_size_bytes: e.proof_size_bytes ? e.proof_size_bytes.median : null,
      }));
  }
  const m = summary.metadata || {};
  return {
    status: 200,
    body: {
      run,
      environment: {
        timestamp: m.timestamp_utc, cpu: m.cpu, kernel: m.kernel, rustc: m.rustc, revision: m.source_revision,
        runsPerConfiguration: m.runs_per_configuration, proveWarmIterations: m.prove_warm_iterations,
        verifyWarmupIterations: m.verify_warmup_iterations, verifyTimedIterations: m.verify_timed_iterations,
        treeDepth: depth,
      },
      modes: BENCHMARK_MODES.map(({ key, label, implementation, mode }) => ({
        key, label, security: security(implementation, mode),
        metrics: Object.fromEntries(BENCHMARK_METRICS.map((metric) => [metric.key, lookup(metric.experiment, implementation, mode, metric.key)])),
      })),
      metrics: BENCHMARK_METRICS,
      scaling,
    },
  };
}

// HTTP
// ------------------------------------------------------------------------------------------------

function send(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

function readBody(request) {
  return new Promise((resolve) => {
    let data = "";
    request.on("data", (chunk) => {
      data += chunk;
      if (data.length > 10000) request.destroy();
    });
    request.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (_) {
        resolve(null);
      }
    });
  });
}

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };

function serveStatic(request, response) {
  if (!fs.existsSync(STATIC)) {
    send(response, 404, { error: "Frontend not built. Run `npm run build`, or use `npm run dev`." });
    return;
  }
  const url = decodeURIComponent(request.url.split("?")[0]);
  let file = path.normalize(path.join(STATIC, url));
  if (!file.startsWith(STATIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(STATIC, "index.html");
  }
  response.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(response);
}

const server = http.createServer(async (request, response) => {
  const url = request.url.split("?")[0];
  try {
    let result;
    let body = {};
    if (request.method === "POST") {
      body = await readBody(request);
      if (body === null || typeof body !== "object") return send(response, 400, { error: "Invalid JSON request body." });
    }
    if (request.method === "GET" && url === "/api/status") result = await getStatus();
    else if (request.method === "GET" && url === "/api/credentials") result = getCredentials();
    else if (request.method === "POST" && url === "/api/batch/issue") result = await issueBatch();
    else if (request.method === "POST" && url === "/api/proof/generate") result = await generateProof(body);
    else if (request.method === "POST" && url === "/api/proof/verify") result = await verifyProof(body);
    else if (request.method === "POST" && url === "/api/ethereum/deploy") result = await deployRegistry(body);
    else if (request.method === "POST" && url === "/api/ethereum/publish") result = await publishRoot(body);
    else if (request.method === "GET" && url === "/api/benchmarks") result = getBenchmarkRuns();
    else if (request.method === "GET" && url.startsWith("/api/benchmarks/")) result = getBenchmark(url.slice("/api/benchmarks/".length));
    else if (url.startsWith("/api/")) result = { status: 404, body: { error: "Not found." } };
    else return serveStatic(request, response);
    send(response, result.status, result.body);
  } catch (error) {
    send(response, 500, { error: "The adapter hit an unexpected error." });
    console.error(error);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Adapter listening on http://127.0.0.1:${PORT}`);
  console.log(binaryDirectory() ? "Rust binaries found." : "Rust binaries not found: run `cargo build --release`.");
});
