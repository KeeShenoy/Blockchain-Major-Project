// Project Expo deck (8-10 minutes): 3_Presentations/Major_Project_Project_Expo_Presentation.pptx
const fs = require("fs");
const path = require("path");
const D = require("./deck_common.js");
const { HEX, W, H, MX, fitImage, card, stat, bullets, table, pill, asset, paperFig } = D;

const OUT = path.join(D.ROOT, "3_Presentations", "Major_Project_Project_Expo_Presentation.pptx");
const pres = D.newDeck("Project Expo: Prove you hold a credential without showing it", "Privacy-preserving credential verification with ZK-STARKs  |  Project Expo");
const C = pres.SchemeColor;
const script = [];
let section = "";
function slide(master, title, notes, minutes, sec) {
  if (sec && sec !== section) { pres.addSection({ title: sec }); section = sec; }
  const s = pres.addSlide({ masterName: master, sectionTitle: section });
  if (title) s.addText(title, { placeholder: "title" });
  s.addNotes(notes);
  script.push({ n: script.length + 1, title: title || "", notes, minutes });
  return s;
}
const cw = W - 2 * MX;

// 1. Title / hook
{
  const s = slide("TITLE_DARK", "Prove you hold a credential, without showing which one",
    "Hello everyone. Imagine applying for a job and having to prove you hold a degree from a particular university, without handing over the certificate, your roll number, or anything that identifies you beyond being a graduate. That is what our project does. It is a zero-knowledge proof system for credentials anchored on Ethereum, built so that it needs no trusted setup.", 0.6, "Story");
  s.addText("Transparent zero-knowledge proofs for privacy-preserving credential verification on Ethereum", { placeholder: "body" });
  s.addText([{ text: "Team: ", options: { bold: true } }, { text: "[Student 1], [Student 2], [Student 3], [Student 4]", options: { highlight: "FFFF00", color: HEX.ink } }, { text: "    Guide: ", options: { bold: true } }, { text: "[Guide name]", options: { highlight: "FFFF00", color: HEX.ink } }],
    { x: MX, y: 5.5, w: cw, h: 0.4, fontSize: 15, color: "C9CBEA", margin: 0, isTextBox: true });
  s.addText("Dept. of Computer and Communication Engineering, NMAM Institute of Technology, Nitte", { x: MX, y: 5.95, w: cw, h: 0.4, fontSize: 14, color: "A9ACD3", margin: 0, isTextBox: true });
}

// 2. Problem
{
  const s = slide("CONTENT", "Today, proving a credential means revealing it",
    "Here is how credential checking on a blockchain usually works. A college puts all its certificates into a Merkle tree, a structure of hashes, and publishes only the top hash, the root, on Ethereum. To prove your certificate is real, you show it together with the hashes along its path to the root, the amber boxes here. The verifier recomputes the root. That proves authenticity, but it also tells the verifier exactly which certificate is yours, and lets different verifiers link you. We want to prove membership and reveal nothing else.", 0.9, "Story");
  fitImage(s, asset("diagrams", "merkle_path.png"), MX, 1.5, 7.9, 5.0, { alt: "Merkle tree with authentication path" });
  stat(s, pres, 8.85, 1.7, 3.9, "1 root", "on Ethereum stands for a whole batch of credentials", { size: 44 });
  stat(s, pres, 8.85, 3.6, 3.9, "but...", "showing your path reveals exactly which credential is yours", { size: 44, color: C.accent3 });
}

// 3. Idea
{
  const s = slide("CONTENT", "Our idea: Ethereum keeps the root; a zero-knowledge proof does the rest",
    "Our design keeps Ethereum's job small. The issuer publishes only the 32-byte root to a tiny smart contract we wrote, the CredentialRegistry. Each holder keeps their credential and path private. When asked, the holder produces a zero-knowledge proof that says: I know some credential in this tree. The verifier reads the root from Ethereum and checks the proof on their own computer. No gas is spent on verification, and the chain is simply the trusted source of the root.", 0.8, "Story");
  fitImage(s, paperFig("fig_architecture.png"), MX, 1.5, cw, 4.2, { alt: "System architecture" });
  const pts = [["32 bytes on-chain", "per batch of 128"], ["0 gas", "to verify: off-chain"], ["Private", "credential and path never leave the holder"]];
  pts.forEach(([v, l], i) => stat(s, pres, MX + i * 4.1, 5.75, 3.9, v, l, { size: 28, vh: 0.55, lh: 0.45, lsize: 13 }));
}

// 4. Why STARKs
{
  const s = slide("CONTENT", "Why STARKs: no trusted setup, just hashing",
    "There are two big families of zero-knowledge proofs. SNARKs give tiny proofs but need a trusted setup ceremony; if anyone keeps the secret, they can forge proofs. STARKs need no setup at all: they rely only on hash functions and public randomness, which is called transparent, and they are believed to resist quantum computers. The trade-off is bigger proofs, about 19 kilobytes for us. We built on Winterfell, an open-source Rust STARK library, and used the Rescue hash, which is designed to be cheap inside proofs.", 0.8, "Story");
  const cards = [["No trusted setup", "Security from hash functions and public randomness only", HEX.teal, HEX.tealSoft], ["Post-quantum plausible", "No elliptic-curve pairings", HEX.indigo, HEX.indigoSoft], ["Proof-friendly hash", "Rescue: one hash = 8 trace rows", HEX.indigo, HEX.indigoSoft]];
  cards.forEach(([t, b, line, fill], i) => card(s, pres, MX + i * 4.1, 1.7, 3.9, 2.6, { num: i + 1, title: t, body: b, lineColor: line, fill, size: 17, titleSize: 20, accent: i === 0 ? C.accent2 : C.accent1 }));
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: 4.75, w: cw, h: 1.6, rectRadius: 0.08, fill: { color: HEX.amberSoft }, line: { color: HEX.amber, width: 1 } });
  s.addText([{ text: "The catch we discovered: ", options: { bold: true, color: HEX.amber } }, { text: "a STARK is not automatically zero knowledge. The library says so, and we showed what that means in practice." }],
    { x: MX + 0.3, y: 4.75, w: cw - 0.6, h: 1.6, fontSize: 20, color: HEX.ink, valign: "middle", margin: 0, isTextBox: true });
}

// 5. The leak
{
  const s = slide("CONTENT", "We found a leak: plain STARK proofs reveal who you are",
    "This is the surprising part. A plain STARK proof opens a few rows of an internal table computed from your credential. If the verifier already knows the whole batch, for example the college itself, it can compute that table for all 128 candidates and see which one matches. Exactly one does, so the holder is identified. We wrote this attack as an automated test, and it works on the plain modes. That is why adding real zero knowledge became the heart of our project.", 0.9, "Finding and fix");
  fitImage(s, asset("diagrams", "leakage.png"), MX, 1.5, cw, 3.0, { alt: "Identification attack" });
  stat(s, pres, MX, 4.75, 5.8, "1 of 128", "candidates matches a plain proof: the holder is identified", { size: 56, color: C.accent5 });
  stat(s, pres, 6.9, 4.75, 5.8, "0 of 128", "match our zero-knowledge proof", { size: 56, color: C.accent2 });
}

// 6. The fix
{
  const s = slide("CONTENT", "The fix: add randomness that cancels exactly where it is checked",
    "Our fix follows a recent recipe by Haboeck and Al Kindi. The idea is to add randomness that disappears exactly where the rules are checked. Every column of the table gets a random term that is zero on the real rows, so the proof still verifies, but everything the verifier sees looks random. The pieces of the quotient get masks that cancel when added back. A random mask is added before everything is combined. And we added one extra random column to cover a value the verifier never sees; that keeps the proof small for short trees. We proved the honest-verifier version of zero knowledge and wrote a simulator that makes valid-looking proofs with no secret at all.", 1.0, "Finding and fix");
  const steps = [["Mask every column", "Random term that is zero on the real rows"], ["Extra random column", "Covers the next row; keeps the domain small"], ["Cancelling masks", "Quotient pieces masked; masks cancel"], ["Mask the final mix", "The polynomial sent looks like pure noise"]];
  steps.forEach(([t, b], i) => {
    const x = MX + i * 3.08;
    card(s, pres, x, 1.7, 2.92, 2.6, { num: i + 1, title: t, body: b, size: 16, titleSize: 17, accent: i === 1 ? C.accent2 : C.accent1, lineColor: i === 1 ? HEX.teal : HEX.line, fill: i === 1 ? HEX.tealSoft : HEX.soft });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.93, y: 2.85, w: 0.14, h: 0.3, fill: { color: HEX.line }, line: { color: HEX.line } });
  });
  stat(s, pres, MX, 4.7, 3.9, "Proved", "honest-verifier zero knowledge (statistical)", { size: 40, color: C.accent2 });
  stat(s, pres, 4.72, 4.7, 3.9, "Simulator", "valid-looking proofs with no witness", { size: 40 });
  stat(s, pres, 8.83, 4.7, 3.9, "84 bits", "conjectured security; 41 proven (research-grade)", { size: 40 });
}

// 7. Demo
{
  const s = slide("CONTENT", "Live demo: issue, anchor, prove, verify",
    "Now the demo, which you can try at our stand. Step one, the issuer creates a batch of 128 credentials and computes the root. Step two, we deploy our contract on a local Ethereum chain and publish the root. Step three, we pick a credential and generate a zero-knowledge proof: about 19 kilobytes, in a few milliseconds. Step four, the verifier reads the root from the contract and accepts the proof, without learning which credential it was. Everything runs on this laptop with the real prover.", 1.0, "Demo and results");
  const shots = [["crop_dashboard.png", "1. Batch issued; chain and contract ready"], ["crop_anchor.png", "2. Root published on Ethereum"], ["crop_prove.png", "3. Zero-knowledge proof generated"], ["crop_verify.png", "4. Accepted against the on-chain root"]];
  shots.forEach(([f, l], i) => {
    const x = MX + (i % 2) * 6.15, y = 1.5 + Math.floor(i / 2) * 2.4;
    s.addText(l, { x, y, w: 5.95, h: 0.36, fontSize: 15, bold: true, color: HEX.indigo, margin: 0, isTextBox: true });
    fitImage(s, asset("screenshots", f), x, y + 0.4, 5.95, 1.85, { align: "left", border: true, alt: l });
  });
  s.addText("Runs locally: Rust prover + Hardhat chain + web app. Packaged and tested for a fresh laptop.", { x: MX, y: 6.4, w: cw, h: 0.35, fontSize: 13, italic: true, color: HEX.muted, margin: 0, isTextBox: true });
}

// 8. Results at a glance
{
  const s = slide("CONTENT", "Results: a private proof in 2.6 ms, verified in 0.16 ms",
    "Here are the numbers for 128 credentials, measured carefully with 15 paired runs and confidence intervals. A zero-knowledge proof takes about 2.6 milliseconds to make, 0.16 milliseconds to check, and is about 19 kilobytes. Compared with our fastest non-private version, privacy costs 16 percent more proving time and 48 percent bigger proofs. The chart shows that as the tree grows, this overhead shrinks, to under 2 percent proving time at depth 63, because the extra randomness has a nearly fixed size.", 1.0, "Demo and results");
  stat(s, pres, MX, 1.5, 3.0, "2.6 ms", "to generate a zk proof (128 credentials)", { size: 44 });
  stat(s, pres, MX, 3.15, 3.0, "0.16 ms", "to verify it", { size: 44 });
  stat(s, pres, MX, 4.8, 3.0, "18.6 KiB", "proof size", { size: 44 });
  const labels = ["Depth 7", "Depth 15", "Depth 31", "Depth 63"];
  s.addChart(pres.charts.BAR, [{ name: "Proving-time overhead of zero knowledge", labels, values: [17.4, 9.2, 5.4, 1.7] }], {
    x: 4.0, y: 1.45, w: 8.73, h: 5.2, barDir: "col", chartColors: ["4F46E5"], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0\"%\"", dataLabelFontSize: 14, dataLabelColor: HEX.ink,
    valAxisMinVal: 0, valAxisMaxVal: 20, valAxisLabelFormatCode: "0\"%\"", valAxisLabelColor: HEX.muted, catAxisLabelColor: HEX.ink, catAxisLabelFontSize: 14,
    valGridLine: { color: "E3E5EE", size: 0.75 }, catGridLine: { style: "none" }, showLegend: false,
    showTitle: true, title: "Extra proving time for zero knowledge, by tree depth", titleFontSize: 15, titleColor: HEX.ink,
    catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", titleFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt" });
}

// 9. Faster than where we started
{
  const s = slide("CONTENT", "And faster than where we started",
    "Before adding privacy, we made the prover leaner, keeping only changes that measurably helped. Faster arithmetic for the Rescue hash cut proving time by 14 percent. Storing fewer Merkle tree levels cut memory by 36 percent, with byte-identical proofs. Skipping an unnecessary folding step made proofs 18 percent smaller and verification 42 percent faster. The result: even with full zero knowledge, our prover is as fast end to end as the original non-private code, and verifies 25 percent faster. Along the way we also found and fixed seven security flaws in the original verifier, including one that accepted forged proofs with weakened settings.", 0.9, "Demo and results");
  const st = [["−14%", "proving time"], ["−42%", "verification"], ["−18%", "proof size"], ["−36%", "memory (heap)"]];
  st.forEach(([v, l], i) => stat(s, pres, MX + i * 3.1, 1.55, 2.9, v, l, { size: 56, color: C.accent2, vh: 1.1 }));
  s.addText("Optimized prover vs the original implementation, 128 credentials", { x: MX, y: 3.35, w: cw, h: 0.35, fontSize: 13, italic: true, color: HEX.muted, margin: 0, isTextBox: true });
  card(s, pres, MX, 4.0, 6.0, 2.55, { title: "With zero knowledge on", body: ["As fast end to end as the original code", "Verifies 25% faster than the original", "Uses 9% less memory"], bullets: true, size: 17, titleSize: 19, lineColor: HEX.teal, fill: HEX.tealSoft });
  card(s, pres, 6.73, 4.0, 6.0, 2.55, { title: "Security fixes", body: ["7 verifier flaws found and fixed", "139,761 corrupted proofs: none accepted", "63 automated tests pass"], bullets: true, size: 17, titleSize: 19 });
}

// 10. Honest limits
{
  const s = slide("CONTENT", "What it is, and what it is not (yet)",
    "We want to be honest about the limits. This is a research prototype: about 84 bits of conjectured security, not production-grade. The non-interactive version of zero knowledge is argued but not fully proved. It runs on a local Ethereum chain, and the contract stores the root but does not verify proofs. There is no holder key and no way to revoke one credential inside a batch. Next we would like salted leaves, succinct proofs for huge trees, higher security, and running in the browser.", 0.8, "Closing");
  card(s, pres, MX, 1.6, 6.0, 4.9, { title: "Limits today", body: ["Research-grade security: 84 / 41 bits", "Non-interactive ZK argued, not fully proved", "Local chain; contract stores, does not verify", "No holder key or per-credential revocation", "Proof size grows with the tree (no folding)"], bullets: true, size: 18, titleSize: 21, lineColor: HEX.amber, fill: HEX.amberSoft });
  card(s, pres, 6.73, 1.6, 6.0, 4.9, { title: "Next steps", body: ["Salted leaves and a full ZK proof", "Folding for succinct proofs", "Higher provable security", "Holder binding and revocation", "Mobile and browser (WebAssembly)"], bullets: true, size: 18, titleSize: 21, lineColor: HEX.teal, fill: HEX.tealSoft });
}

// 11. Thank you
{
  const s = slide("TITLE_DARK", "Thank you! Try the live demo",
    "Thank you for listening. Come and try the demo: issue a batch, publish the root, and generate a proof that convinces the verifier without telling it who you are. We are happy to answer questions.", 0.4, "Closing");
  s.addText("Prove membership. Reveal nothing else. No trusted setup.", { placeholder: "body" });
}

(async () => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  await D.save(pres, OUT);
  fs.writeFileSync(path.join(__dirname, "script_expo.json"), JSON.stringify(script, null, 1));
  console.log("slides:", script.length, "minutes:", script.reduce((a, b) => a + b.minutes, 0).toFixed(1));
})();
