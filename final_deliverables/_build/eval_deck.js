// Final evaluation deck: 3_Presentations/Major_Project_Final_Evaluation_Presentation.pptx
const fs = require("fs");
const path = require("path");
const D = require("./deck_common.js");
const { HEX, W, H, MX, fitImage, card, stat, bullets, table, pill, asset, paperFig } = D;

const OUT = path.join(D.ROOT, "3_Presentations", "Major_Project_Final_Evaluation_Presentation.pptx");
const pres = D.newDeck("Final Evaluation: Privacy-Preserving Credential Verification with ZK-STARKs", "Transparent ZK-STARK credential verification on Ethereum  |  Final evaluation");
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
const contentW = W - 2 * MX;

// 1. Title
{
  const s = slide("TITLE_DARK", "An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential Verification on Ethereum",
    "Good morning. We are presenting our major project: an optimized, transparent zero-knowledge proving framework for privacy-preserving credential verification on Ethereum. In one sentence: a holder can prove that their credential belongs to an issued batch, without revealing which credential it is, using a proof system that needs no trusted setup. In the next half hour we will show the problem, the design, the cryptographic construction, how we built and tested it, the measured results, and what we can and cannot claim.", 1.0, "Opening");
  s.addText("Final evaluation  |  Department of Computer and Communication Engineering, NMAM Institute of Technology, Nitte", { placeholder: "body" });
  s.addText([{ text: "Team: ", options: { bold: true } }, { text: "[Student 1 (USN)], [Student 2 (USN)], [Student 3 (USN)], [Student 4 (USN)]", options: { highlight: "FFFF00", color: HEX.ink } }],
    { x: MX, y: 5.35, w: contentW, h: 0.4, fontSize: 15, color: "C9CBEA", margin: 0, isTextBox: true });
  s.addText([{ text: "Guide: ", options: { bold: true } }, { text: "[Guide name, designation]", options: { highlight: "FFFF00", color: HEX.ink } }, { text: "     Academic year 2026-27", options: {} }],
    { x: MX, y: 5.8, w: contentW, h: 0.4, fontSize: 15, color: "C9CBEA", margin: 0, isTextBox: true });
}

// 2. Agenda
{
  const s = slide("CONTENT", "Agenda", "Here is the plan. We start with the problem and why existing approaches fall short, then our objectives and the gap in the literature. The middle part is the design and the cryptography: the architecture, the arithmetization, the privacy attack we found, and the zero-knowledge construction that fixes it. Then implementation and testing, and finally the measured results, an honest assessment against our objectives, limitations, and future work. There is a live demonstration at the end.", 0.5, "Opening");
  const items = [["Problem and motivation", "why plain Merkle proofs and SNARKs fall short"], ["Objectives and literature", "what we set out to do, and the gap"], ["Design", "architecture, roles, threat model"], ["Cryptographic methodology", "AIR, the leakage attack, the ZK construction"], ["Implementation and testing", "Rust, Solidity, web app; 63 tests, e2e"], ["Results and assessment", "paired benchmarks, objectives, limitations"]];
  items.forEach(([t, sub], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    card(s, pres, MX + col * 6.15, 1.6 + row * 1.6, 5.95, 1.35, { num: i + 1, title: t, body: sub, size: 14 });
  });
}

// 3. Problem
{
  const s = slide("CONTENT", "A normal Merkle proof shows exactly which credential you hold",
    "Let us start with how blockchain credential verification is usually done. The issuer, say a college, puts all its certificates in a Merkle tree and publishes only the root on Ethereum. To prove a certificate is genuine, the student shows the certificate and its authentication path: the sibling hashes on the way to the root, shown in amber here. The verifier recomputes the root and compares. That proves authenticity, but it also reveals exactly which certificate it is and its position in the batch. Show it to three companies and they can link you. We want the verifier to learn only one bit: this person holds some valid credential from this batch.", 1.2, "Problem");
  fitImage(s, asset("diagrams", "merkle_path.png"), MX, 1.5, 7.6, 4.9, { alt: "Merkle tree with authentication path" });
  card(s, pres, 8.55, 1.6, 4.18, 2.2, { title: "Today", body: ["Holder reveals credential, index and path", "Verifier learns which credential it is", "Repeated use is linkable"], bullets: true, accent: C.accent3, lineColor: HEX.amber, fill: HEX.amberSoft });
  card(s, pres, 8.55, 4.05, 4.18, 2.2, { title: "Goal", body: ["Prove membership in the batch", "Reveal nothing else, even to the issuer", "No trusted setup"], bullets: true, lineColor: HEX.teal, fill: HEX.tealSoft });
}

// 4. Motivation
{
  const s = slide("CONTENT", "Why a STARK: zero knowledge without a trusted setup",
    "The usual tool for this is a zero-knowledge SNARK such as Groth16. Its proofs are tiny, a few hundred bytes, but it needs a trusted setup: secret parameters that must be destroyed, because whoever keeps them can forge proofs. It also relies on pairing assumptions that are not post-quantum. STARKs need only hash functions and public randomness, which is what transparent means, and they are plausibly post-quantum. The cost is bigger proofs, tens of kilobytes. There is a catch that drove much of our work: a STARK is not zero knowledge by default. The library we use, Winterfell, says so explicitly.", 1.2, "Problem");
  const cols = [["Pairing-based SNARK", ["Trusted setup required", "Pairing assumptions", "Not post-quantum", "Proofs of a few hundred bytes", "Zero knowledge built in"], HEX.amber, HEX.amberSoft],
    ["STARK (this project)", ["No trusted setup: transparent", "Hashing + random-oracle model", "Plausibly post-quantum", "Proofs of tens of KB (18.6 KiB here)", "Zero knowledge must be added"], HEX.teal, HEX.tealSoft]];
  cols.forEach(([t, b, line, fill], i) => card(s, pres, MX + i * 6.15, 1.6, 5.95, 3.6, { title: t, body: b, bullets: true, lineColor: line, fill, titleSize: 20, size: 16 }));
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: 5.5, w: contentW, h: 0.95, rectRadius: 0.08, fill: { color: HEX.indigoSoft }, line: { color: HEX.indigo, width: 1 } });
  s.addText([{ text: "The catch: ", options: { bold: true, color: HEX.indigo } }, { text: "Winterfell 0.13.1 does not randomize what a proof reveals. We show that this lets a verifier identify the holder, and we fix it." }],
    { x: MX + 0.3, y: 5.5, w: contentW - 0.6, h: 0.95, fontSize: 17, color: HEX.ink, valign: "middle", margin: 0, isTextBox: true });
}

// 5. Objectives
{
  const s = slide("CONTENT", "Objectives: five from the proposal, one added by our findings",
    "These are the objectives from our approved proposal. One, eliminate the trusted setup. Two, reduce prover memory. Three, improve proving time. Four, keep verification efficient, secure, correct and transparent. Five, evaluate against a baseline. A sixth objective came from our own findings: once we showed that unmasked proofs leak the holder, providing real zero knowledge became essential. The coloured chips are our final assessment, which we justify with evidence later. Two are marked partial: we achieved the memory and time targets, but not through the specific methods the proposal named, witness partitioning and batching.", 1.2, "Objectives and literature");
  const obj = [["Eliminate trusted setup", "Achieved", HEX.teal], ["Reduce prover memory", "Achieved: heap -36%; method partial", HEX.amber], ["Improve proving time", "Achieved: -14%; batching partial", HEX.amber], ["Efficient, secure, correct verification", "Achieved: -42% verify; 7 flaws fixed", HEX.teal], ["Evaluate against a baseline", "Achieved: paired, 5 depths", HEX.teal], ["Zero knowledge (added)", "Achieved with stated status", HEX.indigo]];
  obj.forEach(([t, st, col], i) => {
    const y = 1.55 + i * 0.86;
    s.addShape(pres.shapes.OVAL, { x: MX, y: y + 0.08, w: 0.5, h: 0.5, fill: { color: i === 5 ? C.accent1 : C.text2 }, line: { color: i === 5 ? C.accent1 : C.text2 } });
    s.addText(String(i + 1), { x: MX, y: y + 0.08, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
    s.addText(t, { x: MX + 0.75, y, w: 6.2, h: 0.66, fontSize: 19, bold: true, color: HEX.ink, valign: "middle", margin: 0, isTextBox: true });
    pill(s, pres, 7.75, y + 0.15, 4.95, st, col);
  });
}

// 6. Literature and gap
{
  const s = slide("CONTENT", "Literature review and the gap we address",
    "We reviewed four groups of work. Blockchain certificate systems anchor a hash or root on-chain but reveal the credential. Anonymous credentials such as CL signatures, Coconut and zk-creds are private, but rely on pairings or trusted setups. STARK theory, FRI, DEEP and Fiat-Shamir, gives us transparency. Most important is Haboeck and Al Kindi, 2024, a careful recipe for adding zero knowledge to FRI-based STARKs. The gap we address is the four points on the right: demonstrating the leak in a credential setting, instantiating the recipe on an existing library without forking it, the short-trace case where the recipe's assumption fails, and measuring the overhead with paired statistics. Our proposal also named eSTARK, Split and Ligerolight; we use them only as context and did not implement them.", 1.3, "Objectives and literature");
  const lit = [["Blockchain certificates", "Root on-chain; credential revealed [30]"], ["Anonymous credentials", "CL, Coconut, zk-creds: private, but pairing or setup [3], [27], [28]"], ["STARK foundations", "FRI, DEEP, Fiat-Shamir: transparent [4], [12], [13]"], ["ZK for STARKs", "Haboeck and Al Kindi recipe (HK24) [8]"]];
  lit.forEach(([t, b], i) => card(s, pres, MX, 1.55 + i * 1.22, 5.6, 1.08, { title: t, body: b, size: 13, titleSize: 16 }));
  s.addText("Gap addressed", { x: 6.7, y: 1.55, w: 6, h: 0.45, fontSize: 18, bold: true, color: HEX.indigo, margin: 0, isTextBox: true });
  bullets(s, ["Show that unmasked STARK membership proofs identify the holder", "Instantiate HK24 on an existing library without forking it", "Handle short traces, where HK24's h ≪ |H| fails", "Measure the overhead against an optimized baseline, with paired statistics"], 6.7, 2.1, 6.0, 3.4, { size: 17 });
  s.addText("Named in the proposal, used as context only: eSTARK [9], Split [10], Ligerolight [11]", { x: 6.7, y: 5.75, w: 6.0, h: 0.6, fontSize: 13, italic: true, color: HEX.muted, margin: 0, isTextBox: true });
}

// 7. Architecture
{
  const s = slide("CONTENT", "Architecture: Ethereum stores only the root; proofs stay off-chain",
    "Here is the system. The issuer generates the credentials, builds a Rescue Merkle tree, and publishes only the 32-byte root to our CredentialRegistry contract. Each holder privately receives its credential and path. The verifier reads the root from the contract, fixes the depth and proof parameters itself, never trusting the proof for those, can issue a session identifier, and verifies off-chain. We keep verification off-chain deliberately: verifying a STARK in the EVM would cost far more gas than reading a root, and the chain only needs to be the agreed source of truth for the root.", 1.2, "Design");
  fitImage(s, paperFig("fig_architecture.png"), MX, 1.5, contentW, 4.0, { alt: "System architecture" });
  const pts = [["On-chain", "One bytes32 root per batch; issuer-only updates; an event per update"], ["Off-chain", "Issuing, proving and verifying, in Rust"], ["Verifier-fixed", "Depth and proof parameters are never read from the proof"]];
  pts.forEach(([t, b], i) => card(s, pres, MX + i * 4.1, 5.6, 3.9, 1.25, { title: t, body: b, size: 13, titleSize: 15 }));
}

// 8. Threat model
{
  const s = slide("CONTENT", "Threat model: the verifier may know the entire batch",
    "Our threat model is deliberately strong. For soundness, the prover may choose every byte of the proof adversarially. For zero knowledge, we assume the verifier sees the whole proof and knows the entire batch: all 128 credentials and their positions. That covers the issuer acting as a verifier, and verifiers who collude. Replay resistance holds when verifiers issue fresh session identifiers. We are explicit about what is out of scope: timing side channels, selective disclosure of attributes, binding a credential to a holder key, and revoking one credential inside a batch.", 1.0, "Design");
  const g = [["Soundness", "A prover without a witness is rejected, even if it chooses every proof byte", HEX.indigo, HEX.indigoSoft], ["Zero knowledge", "The verifier learns only membership, even knowing all 2^d credentials and positions", HEX.teal, HEX.tealSoft], ["Replay resistance", "A proof bound to one session fails in every other", HEX.indigo, HEX.indigoSoft]];
  g.forEach(([t, b, line, fill], i) => card(s, pres, MX + i * 4.1, 1.6, 3.9, 2.4, { title: t, body: b, lineColor: line, fill, size: 15, titleSize: 19 }));
  s.addText("Out of scope", { x: MX, y: 4.35, w: 4, h: 0.45, fontSize: 18, bold: true, color: HEX.amber, margin: 0, isTextBox: true });
  bullets(s, ["Timing and cache side channels on the prover", "Attribute-based selective disclosure; holder-key binding", "Revoking one credential inside a batch (a new root invalidates the whole batch)", "On-chain proof verification"], MX, 4.85, contentW, 1.9, { size: 16, gap: 6 });
}

// 9. AIR
{
  const s = slide("CONTENT", "Arithmetization: one Merkle path is a 7 × 64 execution trace",
    "To prove anything with a STARK, the computation becomes a table, the execution trace. Hashing from the leaf up to the root at depth 7 is eight Rescue hashes. Each hash takes seven round rows and one row that loads the next sibling, so 64 rows. Columns zero to five hold the Rescue state; column six holds the index bit that decides left or right. The AIR has six degree-five transition constraints for the rounds and the swap, a binary constraint on the bit, and boundary assertions: the leaf at row zero and the public root at row 63. We chose Rescue precisely because it is cheap here: one hash is eight rows, where SHA-256 would cost tens of thousands of constraints.", 1.3, "Cryptographic methodology");
  fitImage(s, asset("diagrams", "trace_layout.png"), MX, 1.45, 7.2, 5.4, { alt: "Execution trace layout" });
  stat(s, pres, 8.3, 1.6, 4.4, "8 rows", "per Rescue hash: 7 round rows + 1 load row", { size: 40 });
  stat(s, pres, 8.3, 3.25, 4.4, "64 × 7", "trace at depth 7 (8 hashes, 128 credentials)", { size: 40 });
  stat(s, pres, 8.3, 4.9, 4.4, "|D| = 512", "low-degree extension, blowup 8", { size: 40 });
}

// 10. Leakage
{
  const s = slide("CONTENT", "Finding: an unmasked STARK proof identifies the holder",
    "This was our key finding. In the non-zero-knowledge modes, the proof opens rows of the trace's extension. If the verifier knows the batch, it can compute the honest trace for each of the 128 candidate credentials and check which one agrees with the opened values. Exactly one matches. We wrote this as a test, verifier_who_knows_the_batch_can_identify_the_holder, and it succeeds. We also found a narrower leak: the index column repeated the index bit, which revealed the position. We fixed that for the plain modes with pseudorandom filler, but that does not stop the full attack, because the Rescue columns are still deterministic. The only real fix is to mask everything, which is the zk mode. Against the zk mode the same attack finds no candidate.", 1.3, "Cryptographic methodology");
  fitImage(s, asset("diagrams", "leakage.png"), MX, 1.5, contentW, 2.9, { alt: "Identification attack" });
  stat(s, pres, MX, 4.65, 3.8, "1 of 128", "candidates matches an unmasked proof: holder identified", { color: C.accent5, size: 40 });
  stat(s, pres, 4.75, 4.65, 3.8, "0 of 128", "candidates match a zk-mode proof", { color: C.accent2, size: 40 });
  card(s, pres, 8.9, 4.6, 3.83, 1.9, { title: "Also found", body: "The index column alone revealed the leaf position; fixed for the plain modes, but only masking stops the full attack.", size: 13, titleSize: 15 });
}

// 11. ZK construction
{
  const s = slide("CONTENT", "The zk mode instantiates HK24 with one adaptation for short traces",
    "Our zero-knowledge mode follows the Haboeck and Al Kindi recipe. Step one: every trace column gets a random multiple of the vanishing polynomial Z_H, which is zero on the trace rows, so the constraints still hold, but every value the verifier sees is random. Step two is our adaptation. A quotient value at x also depends on the row at g times x, which is not opened. The recipe covers this by doubling every mask, but at depth 7 that needs masks larger than the trace domain, forcing a domain of 1,024 points. Instead we commit one extra random column m and add m of gX to the quotient; it acts as a one-time pad, and the domain stays at 512. Step three: the quotient chunks get telescoping masks that cancel. Step four: a random batching mask R is committed first, and the batched polynomial f is sent in full. We do not claim the shifted column is new; we did not find it in the sources we checked.", 1.6, "Cryptographic methodology");
  const steps = [["Mask the trace", "T̃i = Ti + Z_H·ri: unchanged on H, random everywhere the verifier looks", "Same as HK24"], ["Shifted mask column", "Commit one random column m; use Q' = Q + m(gX). Covers the unopened next row", "Adaptation"], ["Telescoping chunks", "Quotient cut into k chunks with masks ρj that cancel on recombination", "Same as HK24"], ["Batching mask, f in full", "Random R committed first; f = R + B sent as L coefficients, checked at the queries", "Same as HK24"]];
  steps.forEach(([t, b, tag], i) => {
    const x = MX + i * 3.08;
    card(s, pres, x, 1.6, 2.92, 3.55, { num: i + 1, title: t, body: b, size: 14, titleSize: 16, accent: i === 1 ? C.accent2 : C.accent1, lineColor: i === 1 ? HEX.teal : HEX.line, fill: i === 1 ? HEX.tealSoft : HEX.soft, size: 16 });
    pill(s, pres, x + 0.25, 4.65, 2.42, tag, i === 1 ? HEX.teal : HEX.ink2);
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: 5.45, w: contentW, h: 1.2, rectRadius: 0.08, fill: { color: HEX.indigoSoft }, line: { color: HEX.indigo, width: 1 } });
  s.addText([{ text: "Why the adaptation: ", options: { bold: true, color: HEX.indigo } }, { text: "at depth 7, doubling every mask (HK24) needs h = 110 > |H| = 64 and forces |D| = 1,024. With m, |D| stays 512. At depths 15-63 the gain is marginal. Novelty not claimed." }],
    { x: MX + 0.3, y: 5.45, w: contentW - 0.6, h: 1.2, fontSize: 16, color: HEX.ink, valign: "middle", margin: 0, isTextBox: true });
}

// 12. Protocol
{
  const s = slide("CONTENT", "The protocol, made non-interactive with a Blake3 transcript",
    "This is the full interactive protocol. On the left is what the prover computes; the arrows are the messages. The prover commits to the masked trace and m, receives constraint coefficients, commits to the masked quotient chunks and R, receives the out-of-domain point z, sends evaluations at z and gz, receives batching weights, sends f in full, receives query positions, and opens both trees there. The verifier accepts if the Merkle openings verify, the out-of-domain equation holds, and f equals R plus B at every query. In the real proof every verifier message is derived from a Blake3 transcript seeded with the root, the session identifier and the parameters: Fiat-Shamir.", 1.2, "Cryptographic methodology");
  fitImage(s, paperFig("fig_protocol.png"), MX, 1.45, contentW, 5.4, { alt: "Interactive protocol" });
}

// 13. Parameters and security
{
  const s = slide("CONTENT", "Parameters: 84 conjectured, 41 proven bits; a research setting",
    "These are the parameters per depth. Masking raises the code rate, so the zk mode needs more queries than the plain modes, 37 instead of 28 at depth 7, to keep about 83 conjectured bits. We always report three numbers: conjectured, and Winterfell's proven bounds in the list-decoding and unique-decoding regimes. 84 conjectured and 41 proven bits is fine for a research prototype but is not production-grade, and we say so. Our sensitivity analysis shows that 100 bits at depth 7 needs blowup 16, and 128 bits is not reachable with this field and formula. The implemented parameters were not changed by that analysis.", 1.2, "Cryptographic methodology");
  table(s, pres, [["Depth d", "Rows n", "|D|", "Queries s", "Mask h", "h_m", "L", "Security (conj / LDR / UDR)"], ["7", "64", "512", "37", "40", "77", "103", "84 / 41 / 27"], ["15", "128", "1,024", "32", "35", "67", "162", "84 / 42 / 25"], ["31", "256", "2,048", "30", "33", "63", "288", "83 / 42 / 24"], ["63", "512", "4,096", "29", "32", "61", "543", "83 / 42 / 23"]],
    MX, 1.6, contentW, { size: 15, colW: [1.3, 1.2, 1.2, 1.4, 1.2, 1.1, 1.1, 3.533], align: ["center", "center", "center", "center", "center", "center", "center", "center"], rowH: 0.48 });
  card(s, pres, MX, 4.35, 3.9, 2.25, { title: "Why more queries", body: "Masks raise the code rate (0.20 at depth 7), so 37 queries instead of 28 keep about 83 bits.", size: 14 });
  card(s, pres, 4.72, 4.35, 3.9, 2.25, { title: "Three numbers, always", body: "Conjectured bound, plus Winterfell's proven list- and unique-decoding bounds [21].", size: 14 });
  card(s, pres, 8.83, 4.35, 3.9, 2.25, { title: "Sensitivity (analytical)", body: "100 bits at depth 7 needs blowup 16 (s = 30). 128 bits is not reachable with this field.", size: 14, lineColor: HEX.amber, fill: HEX.amberSoft });
}

// 14. Claims
{
  const s = slide("CONTENT", "What we claim, and what we do not",
    "We want to be precise about the security claims. Honest-verifier zero knowledge of the interactive protocol is proved, statistically, and we implemented the simulator. Perfect zero knowledge is not achieved, because unlike the recipe we do not exclude out-of-domain points inside the evaluation domain. Non-interactive zero knowledge in the random-oracle model is argued, and we name the two informal steps. Soundness is a structural argument with an estimated level, not a proof for our modified protocol. Unlinkability needs fresh masks for every proof. Credential-tree secrecy relies on the 128 bits of entropy in each credential, because leaves are unsalted. This table is the honest boundary of the work.", 1.3, "Cryptographic methodology");
  table(s, pres, [["Property", "Status"], ["HVZK of the IOP", "Proved, statistical; simulator implemented and tested"], ["Perfect HVZK", "Not achieved: DEEP points in D are not excluded"], ["NIZK in the random-oracle model", "Argued; leaf hiding and oracle programming informal"], ["Unlinkability", "Follows from NIZK, given fresh masks per proof"], ["Credential-tree secrecy", "Relies on 128-bit credential entropy; leaves unsalted"], ["Soundness", "Structural argument; level estimated, not proved"], ["Security level", "84 conjectured / 41 proven bits: not production-grade"], ["Replay resistance", "Only with a session identifier"]],
    MX, 1.55, contentW, { size: 15, colW: [4.0, 8.133], boldFirst: true, rowH: 0.52 });
}

// 15. Implementation
{
  const s = slide("CONTENT", "Implementation: Rust prover, Solidity anchor, React demonstrator",
    "On to implementation. The core is a Rust workspace of three crates: merkle-core for Rescue and witnesses, issuer, and prover-verifier with the AIR, every proving mode, and the zero-knowledge module. Winterfell has no extension point for extra committed polynomials or masked batching, so the zk mode reuses Winterfell's public crates, field arithmetic, FFT, Merkle trees and the Air trait, and implements its own prover, verifier and proof format, without forking the library. The Ethereum side is a minimal Solidity contract with Hardhat and ethers. The demonstrator is a React app talking to a small local Node adapter that runs the real binaries.", 1.2, "Implementation and testing");
  const cols = [["Proof system", ["Rust 1.97, Winterfell 0.13.1", "merkle-core, issuer, prover-verifier", "zk module on public crates: no fork", "Modes: baseline, folded, optimized, zk"]], ["Ethereum", ["Solidity ^0.8.24: CredentialRegistry", "Hardhat 2.29 local chain, ethers 6.17", "deploy / publish / fetch scripts", "Root as bytes32, canonical limbs"]], ["Demonstrator", ["React 18, Vite, Tailwind, Recharts", "Local Node adapter on 127.0.0.1", "Runs the real binaries and scripts", "Laptop package with static binaries"]]];
  cols.forEach(([t, b], i) => card(s, pres, MX + i * 4.1, 1.6, 3.9, 3.3, { num: i + 1, title: t, body: b, bullets: true, size: 15, titleSize: 18 }));
  s.addText([{ text: "Reproducible: ", options: { bold: true, color: HEX.indigo } }, { text: "one command (python3 evaluation/run_benchmarks.py) rebuilds every configuration and regenerates every table and chart from raw records." }],
    { x: MX, y: 5.3, w: contentW, h: 0.9, fontSize: 16, color: HEX.ink, margin: 0, valign: "middle", isTextBox: true });
}

// 16. Optimizations
{
  const s = slide("CONTENT", "Optimizations kept only after a measured, established gain",
    "Before optimizing we fixed the measurements. The original 35 megabyte memory figure was actually cargo's own memory; the prover used about 3.7 megabytes. And an earlier 20 percent speed-up was noise. Profiling then showed Rescue dominates: constraint evaluation is about 46 percent of proving, FRI under 3 percent. So: exact Rescue arithmetic, with one modular reduction per row and an addition chain for the inverse S-box, gave minus 14 percent proving time. Compact commitment storage, which stops storing the Merkle levels near the leaves, gave minus 36 percent heap with byte-identical proofs. And sending the small DEEP polynomial in full instead of folding gave 18 percent smaller proofs and 42 percent faster verification. Folding factor 16, the original idea, gave no proving gain and made verification 78 percent slower, so we dropped it.", 1.5, "Implementation and testing");
  const st = [["−14.0%", "proving time\n(trace + prove)"], ["−42.2%", "verification time"], ["−18.2%", "proof size"], ["−36.0%", "peak proving heap"]];
  st.forEach(([v, l], i) => stat(s, pres, MX + i * 3.1, 1.5, 2.9, v, l, { color: C.accent2, size: 46 }));
  s.addText("Optimized mode vs original implementation, depth 7, 15 paired runs; all intervals exclude zero", { x: MX, y: 3.25, w: contentW, h: 0.35, fontSize: 12, italic: true, color: HEX.muted, margin: 0, isTextBox: true });
  table(s, pres, [["Change", "What it does", "Effect"], ["Exact Rescue arithmetic", "256-bit MDS accumulation, one reduction per row; inverse S-box by addition chain", "Trace + prove −14.0%"], ["Compact commitment storage", "Leaf-near Merkle levels recomputed on demand; rows at exact width", "Heap −36%, proofs byte-identical"], ["No FRI folding layer", "Small DEEP polynomial sent as the remainder", "Proof −18%, verify −42%"], ["Rejected: folding factor 16", "Larger folding steps", "No proving gain; verify +78%"]],
    MX, 3.75, contentW, { size: 14, colW: [3.2, 5.9, 3.033], boldFirst: true, rowH: 0.5 });
}

// 17. Hardening
{
  const s = slide("CONTENT", "Seven integration flaws found and fixed in the verifier",
    "Testing the original verifier adversarially found seven flaws. The most serious: the verifier accepted whatever security parameters the proof declared, so a forged proof with two queries verified. The tree depth was not enforced. The first hash was not constrained to be a real leaf. Root values above the field modulus were silently reduced. A single flipped bit in a length prefix could make the decoder request ten gigabytes and abort the process. An unread field gave a second valid encoding. And the index column leaked the leaf position. All are fixed and tested. A sweep that corrupts every byte of a proof with three bit patterns, 139,761 proofs, accepts none and crashes on none.", 1.3, "Implementation and testing");
  table(s, pres, [["Flaw in the original verifier", "Fix"], ["Accepted prover-declared parameters (a 2-query proof verified)", "Verifier fixes its own parameters"], ["Tree depth not enforced", "Depth fixed by the verifier"], ["First hash not constrained to be a leaf", "Boundary assertion on the leaf"], ["Non-canonical field values silently reduced", "Values ≥ p rejected"], ["Hostile length prefix: 10 GB allocation, process abort", "All lengths checked before decoding"], ["Unread FRI partition field: second valid encoding", "Expected value required"], ["Leaf index recoverable from column 6", "Constrained only where read; rest pseudorandom"]],
    MX, 1.55, 8.3, { size: 14, colW: [4.9, 3.4], rowH: 0.56 });
  stat(s, pres, 9.25, 1.7, 3.5, "139,761", "corrupted proofs tried", { size: 40 });
  stat(s, pres, 9.25, 3.45, 3.5, "0", "accepted, 0 crashes", { size: 52, color: C.accent2 });
  stat(s, pres, 9.25, 5.2, 3.5, "7", "verifier flaws found and fixed, each with a test", { size: 52 });
}

// 18. Smart contract
{
  const s = slide("CONTENT", "Smart contract: a minimal trust anchor for the root",
    "The contract is intentionally minimal. It stores one bytes32 root, only the deploying issuer can update it, and each update emits an event, so the history is public. There is no proof logic on-chain. The two 128-bit limbs of the Rescue root are packed into the bytes32, little-endian, and values at or above the field modulus are rejected in both directions. Publishing the first root used 45,708 gas in our recorded end-to-end run on the local Hardhat chain; that is one observation, not a benchmark. Verification costs no gas because it is off-chain. Everything ran on a local chain; we did not deploy to a public network.", 1.0, "Implementation and testing");
  s.addText([
    "contract CredentialRegistry {", "    address public immutable issuer;", "    bytes32 public currentRoot;", "    event RootPublished(bytes32 indexed root, uint256 timestamp);", "    error NotIssuer();", "", "    function publishRoot(bytes32 root) external onlyIssuer {", "        currentRoot = root;", "        emit RootPublished(root, block.timestamp);", "    }", "    function getRoot() external view returns (bytes32) {", "        return currentRoot;", "    }", "}",
  ].map((l, i, a) => ({ text: l || " ", options: { breakLine: i < a.length - 1 } })), { x: MX, y: 1.55, w: 7.4, h: 5.0, fontFace: "Consolas", fontSize: 14, color: HEX.ink, fill: { color: HEX.soft }, line: { color: HEX.line, width: 0.75 }, margin: 0.2, valign: "top", isTextBox: true });
  stat(s, pres, 8.4, 1.6, 4.3, "32 bytes", "on-chain per batch of 128 credentials", { size: 40 });
  stat(s, pres, 8.4, 3.25, 4.3, "45,708 gas", "first root publication (one e2e observation, local chain)", { size: 40 });
  stat(s, pres, 8.4, 4.9, 4.3, "0 gas", "verification: off-chain", { size: 40, color: C.accent2 });
}

// 19. Demonstrator
{
  const s = slide("CONTENT", "Demonstrator: the real prover behind a four-page web app",
    "This is the demonstrator. On the left, the Credential and Batch page: we issue a batch of 128 credentials with the Rust issuer, deploy the registry to the local chain, and publish the root, with explicit confirmation for each blockchain action. On the right, the ZK Proof page: we pick a credential, generate a zero-knowledge proof, about 19 kilobytes in a few milliseconds, and verify it against the root read from the registry. The browser never sees the witness; a local adapter runs the real binaries. We packaged this for a fresh laptop and tested it from a clean extraction.", 1.0, "Implementation and testing");
  fitImage(s, asset("screenshots", "02_credential_batch.png"), MX, 1.5, 6.0, 5.2, { border: true, alt: "Credential and Batch page" });
  fitImage(s, asset("screenshots", "04_zk_proof_verified.png"), 6.73, 1.5, 6.0, 5.2, { border: true, alt: "ZK Proof page" });
}

// 20. Testing
{
  const s = slide("CONTENT", "Testing: 63 automated tests, a full protocol test, and a packaged self-test",
    "Testing has three layers. Sixty-three automated tests: 56 in Rust, including 16 for zero knowledge, such as the simulator, the failing identification attack, and a test that reproduces one holder's proof transcript with another holder's witness, and 7 contract tests. Second, an end-to-end script runs the whole protocol on a fresh local chain and checks every rejection case: wrong root, swapped limbs, wrong depth or mode, corrupted proof, tampered witness, replay in another session, and an old proof after root rotation. All pass. Third, the packaged demo has a self-test, which passed after extraction into an empty folder.", 1.2, "Implementation and testing");
  stat(s, pres, MX, 1.55, 3.0, "63", "automated tests\n(56 Rust incl. 16 ZK, 7 contract)", { size: 54 });
  stat(s, pres, MX, 3.6, 3.0, "All pass", "end-to-end protocol checks, incl. every rejection case", { size: 44, color: C.accent2 });
  stat(s, pres, MX, 5.4, 3.0, "8 / 8", "packaged demo self-test checks", { size: 44, color: C.accent2 });
  table(s, pres, [["End-to-end case (local Hardhat chain)", "Expected", "Result"], ["Valid proofs in every mode, root fetched from chain", "Accept", "Pass"], ["Wrong root / swapped limbs", "Reject", "Pass"], ["Wrong depth / wrong mode", "Reject", "Pass"], ["Corrupted proof", "Reject", "Pass"], ["Tampered or non-canonical witness", "Reject", "Pass"], ["Session-bound proof in another session", "Reject", "Pass"], ["Old batch's proof after root rotation", "Reject", "Pass"]],
    4.1, 1.6, 8.63, { size: 14, colW: [5.6, 1.6, 1.43], rowH: 0.56 });
}

// 21. Method
{
  const s = slide("CONTENT", "Evaluation method: paired, core-pinned runs with bootstrap intervals",
    "Every number we show comes from this method. One laptop core, an Intel i5-8250U under WSL2, pinned. Each configuration runs in 15 fresh processes, in an order that rotates every run, so background noise hits all configurations equally. Verification and proof size depend on the witness, so they are measured over 30 witnesses. For each pair we report the median paired difference with a 95 percent bootstrap interval, and we call a difference established only if the interval excludes zero. We compare three configurations: the original implementation rebuilt under identical measurement code, our optimized non-zero-knowledge mode, and the zk mode.", 1.0, "Results");
  const m = [["Platform", "Intel Core i5-8250U, one pinned core, WSL2, rustc 1.97.1, fat LTO"], ["Design", "15 fresh processes per configuration, rotating order; 30 witnesses for verification and size"], ["Statistics", "Median paired difference, 95% bootstrap CI (10,000 resamples); established only if CI excludes 0"], ["Configurations", "Original (rebuilt, same harness) | Optimized (no ZK) | ZK mode"]];
  m.forEach(([t, b], i) => card(s, pres, MX, 1.55 + i * 1.28, contentW, 1.12, { num: i + 1, title: t, body: b, size: 15, titleSize: 17 }));
}

// 22. Results depth 7 chart
{
  const s = slide("CONTENT", "Depth 7: zero knowledge costs less than the optimizations saved",
    "Here are the depth-7 medians, normalized to the original implementation, which is the grey bar at 1.0. Green is our optimized non-zero-knowledge prover; indigo is the zk mode. The zk mode is about as fast end to end as the original, verifies 25 percent faster, and uses less heap, but its proof is about 20 percent larger. In other words, the optimizations paid for most of the cost of adding zero knowledge. The absolute values: about 2.6 milliseconds to prove, 159 microseconds to verify, and 19 kilobytes per proof.", 1.3, "Results");
  const labels = ["Trace + prove", "Verification", "Proof size", "Peak heap"];
  const orig = [2686.0, 214.7, 15799, 235519], opt = [2244.3, 122.7, 12824, 150770], zk = [2628.8, 158.8, 19045, 214083];
  const rel = (a) => a.map((v, i) => Math.round((v / orig[i]) * 100) / 100);
  s.addChart(pres.charts.BAR, [
    { name: "Original", labels, values: rel(orig) }, { name: "Optimized (no ZK)", labels, values: rel(opt) }, { name: "ZK mode", labels, values: rel(zk) },
  ], { x: MX, y: 1.45, w: 7.6, h: 5.25, barDir: "col", barGrouping: "clustered", chartColors: ["A3A7B8", "0E9384", "4F46E5"],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 11, dataLabelFormatCode: "0.00", dataLabelColor: HEX.ink,
    valAxisMinVal: 0, valAxisMaxVal: 1.4, valAxisLabelFormatCode: "0.0", valAxisLabelColor: HEX.muted, catAxisLabelColor: HEX.ink, catAxisLabelFontSize: 13,
    valGridLine: { color: "E3E5EE", size: 0.75 }, catGridLine: { style: "none" }, showLegend: true, legendPos: "b", legendFontSize: 12,
    showTitle: true, title: "Relative to the original implementation (= 1.0)", titleFontSize: 14, titleColor: HEX.ink,
    catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", legendFontFace: "+mn-lt", titleFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt" });
  table(s, pres, [["Depth 7 median", "Original", "ZK mode"], ["Trace + prove", "2,686 µs", "2,629 µs"], ["Verification", "215 µs", "159 µs"], ["Proof size", "15,799 B", "19,045 B"], ["Peak heap", "235,519 B", "214,083 B"], ["Security (conj.)", "83 bits", "84 bits"]],
    8.5, 1.6, 4.23, { size: 14, colW: [1.75, 1.24, 1.24], rowH: 0.5, align: ["left", "right", "right"] });
  s.addText("ZK vs original: end-to-end −2.1% (not established), verification −25.1%, proof +19.7%, heap −9.1%", { x: 8.5, y: 4.85, w: 4.23, h: 1.4, fontSize: 13, color: HEX.muted, margin: 0, isTextBox: true });
}

// 23. ZK overhead
{
  const s = slide("CONTENT", "The price of zero knowledge, against our optimized prover",
    "Measured against our own optimized prover, the right baseline for the cost of privacy alone, zero knowledge costs 16.4 percent more proving time, 28.6 percent more verification time, 48.2 percent larger proofs and 42 percent more heap. All of these intervals exclude zero. Where does it come from? 37 queries instead of 28, because masking raises the code rate; three more composition columns and the batching mask; one extra trace column; and generating the random masks. Notably the trace build itself does not change.", 1.0, "Results");
  const st = [["+16.4%", "proving time", "[+15.5, +22.4]"], ["+28.6%", "verification time", "[+27.2, +30.5]"], ["+48.2%", "proof size", "[+45.3, +51.2]"], ["+42.0%", "peak heap", "deterministic"]];
  st.forEach(([v, l, ci], i) => stat(s, pres, MX + i * 3.1, 1.5, 2.9, v, `${l}\n95% CI ${ci}`, { size: 46, color: C.accent1 }));
  s.addText("Where the cost comes from", { x: MX, y: 3.6, w: 6, h: 0.45, fontSize: 18, bold: true, color: HEX.ink, margin: 0, isTextBox: true });
  bullets(s, ["37 queries instead of 28: masks raise the code rate", "Three more composition columns, plus the batching mask R", "One extra committed trace column (m)", "Generating the masks (ChaCha20 stream)", "Trace build unchanged: 0.0% [−0.7, +2.4]"], MX, 4.1, 7.0, 2.6, { size: 16, gap: 6 });
  card(s, pres, 8.05, 3.7, 4.68, 2.9, { title: "Proving-time profile, zk, depth 7", body: ["Constraint evaluation 923 µs", "Composition LDE 304 µs", "Trace LDE 270 µs", "Composition commitment 138 µs", "Trace commitment 106 µs"], bullets: true, size: 14 });
}

// 24. Scaling
{
  const s = slide("CONTENT", "The relative cost of zero knowledge falls as the tree grows",
    "Because the masks have a nearly fixed size, the relative cost of zero knowledge falls as the trace grows. Proving overhead drops from about 17 percent at depth 7 to under 2 percent at depth 63, and the proof-size overhead from about 51 percent to 6 percent. Verification overhead does not fall monotonically: at depth 63 the optimized mode needs one folding layer again, while the zk mode always sends the polynomial in full. Each depth here uses five runs and one witness, so these are indicative scaling trends; depths 31 and 63 use generated paths, since such trees cannot be built.", 1.2, "Results");
  const labels = ["Depth 7", "Depth 15", "Depth 31", "Depth 63"];
  s.addChart(pres.charts.LINE, [
    { name: "Proving time overhead", labels, values: [17.4, 9.2, 5.4, 1.7] },
    { name: "Proof size overhead", labels, values: [50.8, 25.6, 12.9, 5.9] },
    { name: "Verification overhead", labels, values: [32.3, 7.6, 2.0, 26.4] },
  ], { x: MX, y: 1.45, w: 8.0, h: 5.25, chartColors: ["4F46E5", "0E9384", "D98E04"], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 9,
    showValue: false,
    valAxisMinVal: 0, valAxisMaxVal: 60, valAxisLabelFormatCode: "0\"%\"", valAxisLabelColor: HEX.muted, catAxisLabelColor: HEX.ink, catAxisLabelFontSize: 13,
    valGridLine: { color: "E3E5EE", size: 0.75 }, catGridLine: { style: "none" }, showLegend: true, legendPos: "b", legendFontSize: 12,
    showTitle: true, title: "ZK mode over optimized mode (5 runs, one witness per depth)", titleFontSize: 14, titleColor: HEX.ink,
    catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", legendFontFace: "+mn-lt", titleFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt" });
  stat(s, pres, 8.95, 1.6, 3.8, "< 2%", "proving overhead at depth 63", { size: 46, color: C.accent2 });
  table(s, pres, [["Depth", "Prove", "Size", "Verify"], ["7", "+17.4%", "+50.8%", "+32.3%"], ["15", "+9.2%", "+25.6%", "+7.6%"], ["31", "+5.4%", "+12.9%", "+2.0%"], ["63", "+1.7%", "+5.9%", "+26.4%"]], 8.95, 3.05, 3.78, { size: 13, colW: [0.8, 0.99, 0.99, 1.0], rowH: 0.36, align: ["center", "right", "right", "right"] });
  card(s, pres, 8.95, 5.1, 3.78, 1.55, { title: "Caveat", body: "Indicative trends: 5 runs, one witness per depth; depths 31 and 63 use generated paths.", size: 13, lineColor: HEX.amber, fill: HEX.amberSoft, titleSize: 15 });
}

// 25. Objectives assessment
{
  const s = slide("CONTENT", "Assessment against the objectives",
    "Back to our objectives, with the evidence. The trusted setup is eliminated. Memory: heap down 36 percent, but the saving comes from commitment storage, not from witness partitioning as the proposal phrased it, so we mark the method as partial. Proving time: minus 14 percent, from arithmetic rather than new batching. Verification, security and correctness: verification 42 percent faster, seven flaws fixed, replay protection added, and zero knowledge provided. Evaluation: paired benchmarks across five depths with automatic tables and charts, but on one machine. And the added zero-knowledge objective is achieved with the precise status we showed earlier.", 1.2, "Results");
  table(s, pres, [["Objective", "Status", "Evidence", "Limit"], ["1. Eliminate trusted setup", "Achieved", "Hash-based STARK; no setup step", "—"], ["2. Reduce prover memory", "Achieved; method partial", "Heap −36.0%, RSS −8.8%", "Saving from storage, not witness partitioning"], ["3. Improve proving time", "Achieved; batching partial", "Trace + prove −14.0%", "Gain is arithmetic"], ["4. Efficient, secure verification", "Achieved", "Verify −42.2% (opt), −25.1% (zk); 7 flaws fixed", "Security level not production-grade"], ["5. Evaluate against a baseline", "Achieved", "Paired runs, 5 depths, CSV/JSON/charts", "One machine"], ["6. Zero knowledge (added)", "Achieved, stated status", "HVZK proved; NIZK argued; attack fails", "NIZK not fully proved"]],
    MX, 1.55, contentW, { size: 14, colW: [3.1, 2.3, 3.9, 2.833], boldFirst: true, rowH: 0.6 });
}

// 26. Limitations
{
  const s = slide("CONTENT", "Limitations we state openly",
    "These are our limitations, stated openly. Non-interactive zero knowledge is argued but not fully proved. Soundness of the modified protocol is estimated, not proved, and the security level is research-grade. Perfect zero knowledge is not achieved. Proofs are not succinct, because we send the batched polynomial in full; that is fine up to depth 63 but not for huge trees. The shifted mask column is an adaptation, not an established novelty. The credential model is minimal: no holder key, no attributes, no per-credential revocation, and unsalted leaves. Zero knowledge needs depth 7 or more, everything was measured on one machine, and everything ran on a local chain.", 1.0, "Closing");
  const lims = [["NIZK argued, not proved", "Two informal steps named"], ["Soundness estimated", "84 / 41 bits: research-grade"], ["No perfect HVZK", "DEEP points in D not excluded"], ["Not succinct", "f sent in full: size linear in n"], ["Shifted column", "Adaptation; novelty not claimed"], ["Minimal credential model", "No holder key, attributes or revocation; unsalted leaves"], ["Depth ≥ 7 for zk", "One measurement machine"], ["Local chain only", "Contract does not verify proofs"]];
  lims.forEach(([t, b], i) => card(s, pres, MX + (i % 4) * 3.08, 1.6 + Math.floor(i / 4) * 2.55, 2.92, 2.3, { title: t, body: b, size: 17, titleSize: 18, lineColor: HEX.amber, fill: i % 2 ? HEX.soft : HEX.amberSoft }));
}

// 27. Conclusion
{
  const s = slide("CONTENT", "Conclusion and future work",
    "To conclude. Unmasked STARK membership proofs are not private: a verifier who knows the batch identifies the holder. We instantiated the Haboeck and Al Kindi recipe on an unmodified Winterfell library, with one adaptation that keeps the domain small at depth 7. Zero knowledge costs 16 percent proving time and 48 percent proof size at 128 credentials, yet the zk prover is as fast end to end as the original implementation and verifies 25 percent faster, thanks to our optimizations. Next steps: salted leaves and a full non-interactive proof, perfect zero knowledge, folding for succinctness, higher provable security, holder binding and revocation, and other platforms including the browser.", 1.2, "Closing");
  bullets(s, [
    [{ text: "Unmasked STARK proofs leak: ", options: { bold: true } }, { text: "a batch-aware verifier identifies the holder." }],
    [{ text: "HK24 instantiated without forking Winterfell, ", options: { bold: true } }, { text: "with one short-trace adaptation; domain stays at 512 points." }],
    [{ text: "Zero knowledge is affordable here: ", options: { bold: true } }, { text: "+16.4% proving, +48.2% size vs optimized; as fast as the original, verifies 25% faster." }],
    [{ text: "Claims are bounded: ", options: { bold: true } }, { text: "HVZK proved, NIZK argued, 84 / 41 bits." }],
  ], MX, 1.55, 7.3, 4.9, { size: 18, gap: 14 });
  card(s, pres, 8.3, 1.55, 4.43, 4.95, { title: "Future work", body: ["Salted leaves; full NIZK proof", "Exclude DEEP points in D: perfect HVZK", "FRI folding for succinctness", "Higher provable security", "Holder binding, nullifiers, revocation", "Other CPUs, mobile, browser (WASM)", "Public test-network deployment"], bullets: true, size: 15, titleSize: 18 });
}

// 28. Thank you
{
  const s = slide("TITLE_DARK", "Thank you. Questions?",
    "Thank you for your attention. We are happy to take questions, and we can show the live demonstration now: issuing a batch, publishing the root, and generating and verifying a zero-knowledge proof against it.", 0.5, "Closing");
  s.addText("Live demonstration available: issue a batch → publish the root → prove → verify against Ethereum", { placeholder: "body" });
}

(async () => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  await D.save(pres, OUT);
  fs.writeFileSync(path.join(__dirname, "script_eval.json"), JSON.stringify(script, null, 1));
  console.log("slides:", script.length, "minutes:", script.reduce((a, b) => a + b.minutes, 0).toFixed(1));
})();
