// End-to-end check of a running demo (start it first with demo/start_demo.sh):
//   node demo/selftest.mjs            # issue, prove, verify (+ deploy/publish if a chain is up)
// Prints PASS/FAIL per step and exits non-zero on any failure. Uses only Node's built-in fetch.
const BASE = process.env.DEMO_URL || "http://127.0.0.1:8787";
let failures = 0;
const call = async (path, body) => {
  const r = await fetch(BASE + "/api" + path, body === undefined ? {} : {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  - " + detail : ""}`);
  if (!ok) failures++;
};

const status = await call("/status");
check("app responds", status.status === 200);
check("prover binaries found", status.data?.binaries?.proverVerifier && status.data?.binaries?.issuer);
const chainUp = status.data?.ethereum?.node === "running";
console.log(`      chain: ${chainUp ? "running" : "not running (chain steps skipped)"}`);

const issue = await call("/batch/issue", {});
check("issue demo batch (128 credentials)", issue.status === 200 && issue.data.size === 128, `root limb0 ${String(issue.data?.root?.limb0).slice(0, 12)}...`);

if (chainUp) {
  const dep = await call("/ethereum/deploy", { confirm: true });
  check("deploy CredentialRegistry", dep.status === 200, dep.data.address || dep.data.error || "");
  const pub = await call("/ethereum/publish", { confirm: true });
  check("publish root on-chain", pub.status === 200, pub.data.transactionHash ? `gas ${pub.data.gasUsed}` : pub.data.error || "");
}

const proof = await call("/proof/generate", { credential: 2 });
check("generate zero-knowledge proof", proof.status === 200 && proof.data.mode === "zk",
  proof.data.proofSizeBytes ? `${proof.data.proofSizeBytes} bytes, ${(proof.data.provingTimeNs / 1e6).toFixed(1)} ms` : proof.data.error || "");
const ver = await call("/proof/verify", { proofId: proof.data.proofId });
check("verify proof", ver.status === 200 && ver.data.verified === true, `root from: ${ver.data.rootSource || "?"}`);

const bench = await call("/benchmarks");
check("benchmark results readable", bench.status === 200 && bench.data.runs?.length > 0, `default run ${bench.data.defaultRun}`);

console.log(failures ? `\n${failures} step(s) FAILED` : "\nALL CHECKS PASSED - the demo is ready.");
process.exit(failures ? 1 : 0);
