// Report/presentation diagrams as SVG -> PNG (sharp). Output: final_deliverables/assets/diagrams/
//   NODE_PATH=<deliverables-build>/node_modules node diagrams.js
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const OUT = path.resolve(__dirname, "..", "assets", "diagrams");
fs.mkdirSync(OUT, { recursive: true });

const F = "Segoe UI, Arial, sans-serif";
const INK = "#1f2937", MUTED = "#4b5563", LINE = "#6b7280";
const PAL = { blue: ["#e8eefb", "#3b5bdb"], green: ["#e6f4ee", "#2f855a"], violet: ["#efeafd", "#6741d9"], amber: ["#fff4e0", "#c77700"], grey: ["#f3f4f6", "#6b7280"] };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function box(x, y, w, h, title, lines = [], tone = "blue", opts = {}) {
  const [fill, stroke] = PAL[tone];
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2"${opts.dash ? ' stroke-dasharray="7 5"' : ""}/>`;
  const ty = y + (lines.length ? 30 : h / 2 + 6);
  s += `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-family="${F}" font-size="${opts.tsize || 17}" font-weight="700" fill="${INK}">${esc(title)}</text>`;
  lines.forEach((l, i) => {
    s += `<text x="${x + w / 2}" y="${ty + 24 + i * 20}" text-anchor="middle" font-family="${F}" font-size="${opts.size || 14}" fill="${MUTED}">${esc(l)}</text>`;
  });
  return s;
}
function arrow(x1, y1, x2, y2, label = "", opts = {}) {
  let s = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${opts.color || LINE}" stroke-width="2.2"${opts.dash ? ' stroke-dasharray="6 5"' : ""} marker-end="url(#ah)"/>`;
  if (opts.both) s = s.replace('marker-end="url(#ah)"', 'marker-end="url(#ah)" marker-start="url(#ahs)"');
  if (label) {
    const lx = opts.lx ?? (x1 + x2) / 2, ly = opts.ly ?? (y1 + y2) / 2 - 8;
    s += `<text x="${lx}" y="${ly}" text-anchor="${opts.anchor || "middle"}" font-family="${F}" font-size="13.5" font-style="italic" fill="${MUTED}">${esc(label)}</text>`;
  }
  return s;
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${LINE}"/></marker>
<marker id="ahs" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="${LINE}"/></marker></defs>
<rect width="100%" height="100%" fill="#ffffff"/>${body}</svg>`;
const text = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || "middle"}" font-family="${o.mono ? "Consolas, monospace" : F}" font-size="${o.size || 14}" font-weight="${o.bold ? 700 : 400}" font-style="${o.italic ? "italic" : "normal"}" fill="${o.color || INK}">${esc(t)}</text>`;

const diagrams = {};

// 1. Demonstration software architecture
diagrams.demo_architecture = svg(1100, 620, [
  box(40, 40, 300, 110, "Web browser", ["React + Vite single-page app", "Dashboard · Credential & Batch", "ZK Proof · Benchmark Results"], "violet"),
  box(420, 40, 330, 110, "Local adapter (Node.js)", ["frontend/server/index.cjs", "127.0.0.1:8787, JSON API", "serves frontend/dist"], "blue"),
  arrow(340, 95, 420, 95, "HTTP / JSON", { both: true, ly: 85 }),
  box(830, 40, 230, 110, "Demo data", ["frontend/.demo-data/", "batch root, witnesses,", "proofs, state.json"], "grey"),
  arrow(750, 95, 830, 95, "", { both: true }),
  box(40, 250, 330, 130, "Rust binaries (off-chain)", ["issuer: batch, Merkle tree, root,", "private witnesses", "prover-verifier: prove / verify", "(zk mode, Winterfell 0.13.1)"], "green"),
  arrow(470, 150, 250, 250, "spawn process (execFile)", { lx: 120, ly: 215, anchor: "start" }),
  box(440, 250, 300, 130, "Hardhat scripts", ["npx hardhat run --network localhost", "scripts/deploy.js", "scripts/publishRoot.js"], "amber"),
  arrow(585, 150, 590, 250, "spawn (deploy, publish)", { lx: 650, ly: 205, anchor: "start" }),
  box(790, 250, 270, 130, "Local Ethereum chain", ["Hardhat node, 127.0.0.1:8545", "chain id 31337", "CredentialRegistry (bytes32 root)"], "amber"),
  arrow(740, 315, 790, 315, ""),
  arrow(900, 250, 700, 150, "getRoot() via ethers", { dash: true, lx: 880, ly: 205, anchor: "start" }),
  box(40, 470, 330, 100, "Recorded results", ["evaluation/results/<run>/summary.json", "read-only (Benchmark page)"], "grey"),
  `<path d="M 430 150 L 395 175 L 395 520 L 372 520" stroke="${LINE}" stroke-width="2.2" fill="none" stroke-dasharray="6 5" marker-end="url(#ah)"/>`, text(402, 440, "reads", { anchor: "start", size: 13.5, italic: true, color: MUTED }),
  `<rect x="440" y="450" width="620" height="130" rx="10" fill="#fafafa" stroke="#d1d5db"/>`,
  text(460, 480, "Trust boundaries", { anchor: "start", bold: true, size: 15 }),
  text(460, 506, "• Everything listens on 127.0.0.1 only; nothing is exposed to the network.", { anchor: "start", size: 13.5, color: MUTED }),
  text(460, 529, "• Witnesses stay in the data folder; only the root goes on-chain.", { anchor: "start", size: 13.5, color: MUTED }),
  text(460, 552, "• Deploy and publish require explicit confirmation in the UI.", { anchor: "start", size: 13.5, color: MUTED }),
].join(""));

// 2. Merkle tree with authentication path (depth 3)
{
  const W = 1000, H = 470, parts = [];
  const lvl = [[500], [270, 730], [155, 385, 615, 845], [98, 212, 328, 442, 558, 672, 788, 902]];
  const ys = [60, 160, 260, 360];
  const path = { 3: 2, 2: 1, 1: 0 }; // leaf index 2 -> parents
  const sib = { 3: 3, 2: 0, 1: 1 };
  for (let l = 1; l < 4; l++) lvl[l].forEach((x, i) => {
    const px = lvl[l - 1][Math.floor(i / 2)];
    parts.push(`<line x1="${x}" y1="${ys[l] - 22}" x2="${px}" y2="${ys[l - 1] + 22}" stroke="#9ca3af" stroke-width="1.8"/>`);
  });
  for (let l = 0; l < 4; l++) lvl[l].forEach((x, i) => {
    let fill = "#f3f4f6", stroke = "#9ca3af", label = l === 0 ? "root rt" : l === 3 ? `ℓ${i}` : `n${l}.${i}`;
    if (l === 0 || path[l] === i) { fill = "#e6f4ee"; stroke = "#2f855a"; }
    if (sib[l] === i) { fill = "#fff4e0"; stroke = "#c77700"; }
    parts.push(`<rect x="${x - 46}" y="${ys[l] - 22}" width="92" height="44" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`);
    parts.push(text(x, ys[l] + 6, label, { size: 15, bold: l === 0 || path[l] === i }));
  });
  lvl[3].forEach((x, i) => parts.push(text(x, 412, `v${i}`, { size: 13, color: i === 2 ? "#2f855a" : MUTED, bold: i === 2 })));
  parts.push(text(500, 440, "Leaves ℓi = Rescue(vi,0 , vi,1 , 0 , 0).  Holder of v2 knows its index (2 = binary 010) and the path (ℓ3, n2.0, n1.1).", { size: 14, color: MUTED }));
  parts.push(`<rect x="30" y="20" width="16" height="16" fill="#e6f4ee" stroke="#2f855a"/>` + text(54, 33, "recomputed by the prover", { anchor: "start", size: 13 }));
  parts.push(`<rect x="30" y="44" width="16" height="16" fill="#fff4e0" stroke="#c77700"/>` + text(54, 57, "authentication path (secret siblings)", { anchor: "start", size: 13 }));
  diagrams.merkle_path = svg(W, H + 10, parts.join(""));
}

// 3. AIR execution trace layout
{
  const parts = [];
  const x0 = 210, cw = 92, rh = 22, y0 = 90;
  const cols = ["c0", "c1", "c2", "c3", "c4", "c5", "c6"];
  parts.push(text(x0 + 3 * cw, 32, "Execution trace for one Merkle path (depth d = 7): 7 columns × n = 8(d+1) = 64 rows", { size: 17, bold: true }));
  parts.push(`<rect x="${x0}" y="${y0 - 34}" width="${6 * cw}" height="26" fill="#e8eefb" stroke="#3b5bdb"/>` + text(x0 + 3 * cw, y0 - 16, "Rescue state (width 6: rate 4, capacity 2)", { size: 13.5, bold: true }));
  parts.push(`<rect x="${x0 + 6 * cw}" y="${y0 - 34}" width="${cw}" height="26" fill="#fff4e0" stroke="#c77700"/>` + text(x0 + 6.5 * cw, y0 - 16, "index bit", { size: 13.5, bold: true }));
  cols.forEach((c, i) => parts.push(text(x0 + i * cw + cw / 2, y0 + 14, c, { size: 13, mono: true })));
  const rows = [];
  for (let k = 0; k < 2; k++) {
    for (let r = 0; r < 7; r++) rows.push({ label: `${k * 8 + r}`, kind: "round", note: r === 0 && k === 0 ? "row 0: leaf = Rescue(v0, v1, 0, 0)" : "" });
    rows.push({ label: `${k * 8 + 7}`, kind: "load", note: k === 0 ? "load sibling; swap by bit" : "" });
  }
  rows.push({ label: "⋮", kind: "gap" });
  for (let r = 56; r < 64; r++) rows.push({ label: `${r}`, kind: r === 63 ? "last" : "round", note: r === 63 ? "row 63: digest = public root rt" : "" });
  rows.forEach((row, j) => {
    const y = y0 + 24 + j * rh;
    parts.push(text(x0 - 14, y + 16, row.label, { anchor: "end", size: 12.5, mono: true, color: MUTED }));
    if (row.kind === "gap") return;
    const fill = row.kind === "load" ? "#fff8eb" : row.kind === "last" ? "#e6f4ee" : "#ffffff";
    for (let i = 0; i < 7; i++) parts.push(`<rect x="${x0 + i * cw}" y="${y}" width="${cw}" height="${rh}" fill="${i === 6 ? (row.kind === "load" ? "#ffe8bf" : "#fdf6ea") : fill}" stroke="#d1d5db"/>`);
    if (row.note) parts.push(text(x0 + 7 * cw + 14, y + 16, row.note, { anchor: "start", size: 13, color: MUTED }));
  });
  parts.push(`<path d="M ${x0 - 70} ${y0 + 24} v ${8 * rh}" stroke="#3b5bdb" stroke-width="2" fill="none"/>` + text(x0 - 80, y0 + 24 + 4 * rh, "one hash", { anchor: "end", size: 13, color: "#3b5bdb" }) + text(x0 - 80, y0 + 24 + 4 * rh + 18, "= 8 rows", { anchor: "end", size: 13, color: "#3b5bdb" }));
  const yb = y0 + 24 + rows.length * rh + 34;
  const notes = [
    "Round rows (7 per hash): six degree-5 transition constraints enforce one Rescue round (S-box α = 5).",
    "Loading row (1 per hash): keep or swap the running digest by the index bit; reset capacity; bit must be binary.",
    "Boundary assertions: leaf zero-extension at row 0, capacity resets, root rt at row 63.",
    "Round constants and the round/load flag are periodic columns of period 8.",
    "zk mode: every column is masked, T̃i = Ti + Z_H·ri, and one extra uniform column m is committed.",
  ];
  notes.forEach((n, i) => parts.push(text(40, yb + i * 24, "• " + n, { anchor: "start", size: 14, color: INK })));
  diagrams.trace_layout = svg(1100, yb + notes.length * 24 + 20, parts.join(""));
}

// 4. Project workflow / methodology
{
  const steps = [
    ["1. Baseline", ["reproduce original", "prover; fix the", "measurement method"], "grey"],
    ["2. Profile", ["stage timing,", "heap and RSS", "per phase"], "blue"],
    ["3. Optimize", ["Rescue arithmetic,", "compact storage,", "no folding layer"], "blue"],
    ["4. Harden", ["pinned parameters,", "leaf constraint,", "session binding"], "amber"],
    ["5. ZK mode", ["leakage attack;", "HK24 instantiation", "+ simulator tests"], "violet"],
    ["6. Evaluate", ["paired benchmarks,", "bootstrap CIs,", "e2e on Hardhat"], "green"],
    ["7. Demonstrate", ["web app + adapter,", "laptop package,", "paper and report"], "green"],
  ];
  const parts = [];
  const w = 138, gap = 22, y = 60;
  steps.forEach(([t, l, tone], i) => {
    const x = 20 + i * (w + gap);
    parts.push(box(x, y, w, 128, t, l, tone, { tsize: 15, size: 12.5 }));
    if (i < steps.length - 1) parts.push(arrow(x + w, y + 64, x + w + gap, y + 64));
  });
  parts.push(text(560, 30, "Project workflow: every optimization and claim is checked by measurement or a test before it is kept", { size: 15, bold: true }));
  parts.push(`<path d="M ${20 + 5 * (w + gap) + w / 2} ${y + 128} v 34 h ${-(3 * (w + gap))} v -30" stroke="${LINE}" stroke-width="1.8" fill="none" stroke-dasharray="6 5" marker-end="url(#ah)"/>`);
  parts.push(text(20 + 3.5 * (w + gap) + w / 2, y + 182, "results feed back: changes without an established gain are not adopted", { size: 13, italic: true, color: MUTED }));
  diagrams.workflow = svg(1140, 260, parts.join(""));
}

// 5. Leakage attack vs masking
{
  const parts = [];
  parts.push(box(30, 40, 300, 120, "Verifier knows the batch", ["all 128 credentials and positions", "(e.g. the issuer itself)"], "amber"));
  parts.push(box(400, 40, 300, 120, "Recompute 128 candidate", ["traces and their low-degree", "extensions at the opened rows"], "grey"));
  parts.push(arrow(330, 100, 400, 100));
  parts.push(box(780, 10, 300, 85, "Unmasked proof", ["opened rows equal one candidate", "→ holder identified"], "amber", { tsize: 16 }));
  parts.push(box(780, 115, 300, 85, "zk mode (masked)", ["opened values are uniformly random", "→ no candidate matches"], "green", { tsize: 16 }));
  parts.push(arrow(700, 85, 780, 55));
  parts.push(arrow(700, 115, 780, 155));
  parts.push(text(555, 235, "Tests: verifier_who_knows_the_batch_can_identify_the_holder (non-zk modes) and …_cannot_match_openings_to_a_holder (zk mode)", { size: 13, italic: true, color: MUTED }));
  diagrams.leakage = svg(1110, 255, parts.join(""));
}


// 6. Implementation architecture (crates and components)
{
  const parts = [];
  parts.push(text(560, 30, "Implementation architecture", { size: 17, bold: true }));
  parts.push(box(30, 60, 300, 120, "issuer (Rust)", ["batch generation, Rescue tree,", "root.json, witness_i.json"], "green"));
  parts.push(box(410, 60, 300, 120, "prover-verifier (Rust)", ["AIR, trace, 5 non-ZK modes,", "compact storage, hardened verifier,", "zk/ module, CLI"], "violet"));
  parts.push(box(790, 60, 300, 120, "ethereum (Solidity, JS)", ["CredentialRegistry, root codec,", "deploy / publish / fetch, tests"], "amber"));
  parts.push(box(220, 250, 300, 110, "merkle-core (Rust)", ["Rescue-XLIX, path recomputation,", "witness and root formats, validation"], "blue"));
  parts.push(box(600, 250, 300, 110, "Winterfell 0.13.1", ["public crates: field, FFT, Merkle,", "random coin, Air, Prover, TraceLde"], "grey"));
  parts.push(arrow(180, 180, 300, 250, "uses", { lx: 210, ly: 220, anchor: "end" }));
  parts.push(arrow(520, 180, 440, 250, "uses", { lx: 470, ly: 215, anchor: "end" }));
  parts.push(arrow(600, 180, 700, 250, "extension points", { lx: 668, ly: 210, anchor: "start" }));
  parts.push(arrow(520, 305, 600, 305, ""));
  parts.push(box(30, 420, 500, 130, "Demonstrator", ["React web app + local Node adapter (127.0.0.1);", "runs the issuer and prover-verifier binaries", "and the Hardhat scripts"], "blue"));
  parts.push(box(590, 420, 500, 130, "Evaluation harness (Python, Bash)", ["paired benchmarks, statistics, charts;", "runs the same binaries and scripts in the", "end-to-end protocol test on a local chain"], "green"));
  parts.push(text(560, 580, "Arrows: code dependencies. The demonstrator and the harness run the built binaries and scripts.", { size: 13.5, italic: true, color: MUTED }));
  diagrams.crate_architecture = svg(1120, 600, parts.join(""));
}

(async () => {
  for (const [name, s] of Object.entries(diagrams)) {
    fs.writeFileSync(path.join(OUT, name + ".svg"), s);
    await sharp(Buffer.from(s), { density: 200 }).png().toFile(path.join(OUT, name + ".png"));
    console.log(name);
  }
})();
