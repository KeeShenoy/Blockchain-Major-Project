// Builds 3_Presentations/Major_Project_Presentation_Script.docx from the decks' speaker notes.
const fs = require("fs");
const path = require("path");
const { Document, Packer, Paragraph, TextRun, AlignmentType, Footer, Header, PageNumber, TableOfContents, BorderStyle, PageBreak } = require("docx");
const C = require("./docx_common.js");

const OUT = path.join(__dirname, "..", "3_Presentations", "Major_Project_Presentation_Script.docx");
// Timing from the text itself: 130 words per minute, plus live-demo time where a slide hands over to the demo.
const timed = (arr, extra = {}) => arr.map((s) => ({ ...s, minutes: Math.max(0.3, s.notes.split(/\s+/).length / 130) + (extra[s.n] || 0) }));
const evalS = timed(JSON.parse(fs.readFileSync(path.join(__dirname, "script_eval.json"), "utf8")));
const expoS = timed(JSON.parse(fs.readFileSync(path.join(__dirname, "script_expo.json"), "utf8")), { 7: 2.0 });
const P = (t, o = {}) => C.P(t, { align: AlignmentType.LEFT, line: 300, ...o });
const hl = (t) => new TextRun({ text: t, highlight: "yellow" });
const W = 9638;
const mmss = (m) => { const s = Math.round(m * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

function part(label, deckFile, slides, speakers) {
  const out = [];
  let t = 0;
  const total = slides.reduce((a, b) => a + b.minutes, 0);
  out.push(C.table(["Slide", "Title", "Time", "Starts at", "Speaker"], slides.map((s) => {
    const row = [String(s.n), s.title, `${mmss(s.minutes)}`, mmss(t), speakers(s.n)];
    t += s.minutes; return row;
  }).concat([["", "Total", mmss(total), "", ""]]), [700, 5200, 900, 1100, 1738], { size: 19 }));
  out.push(C.spacer(200));
  slides.forEach((s, i) => {
    out.push(new Paragraph({ heading: "Heading2", children: [new TextRun({ text: `Slide ${s.n}. ${s.title}` })] }));
    out.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: `About ${mmss(s.minutes)} min${s.n === 7 && label === "A" ? " (including about 2 min of live demo)" : ""}   |   Speaker: `, color: C.COLOR.muted, size: 20 }), hl(speakers(s.n))] }));
    s.notes.split(/(?<=[.?!])\s+(?=[A-Z])/).reduce((acc, sent) => {
      const last = acc[acc.length - 1];
      if (last && last.length + sent.length < 420) acc[acc.length - 1] = last + " " + sent; else acc.push(sent);
      return acc;
    }, []).forEach((para) => out.push(P(para)));
    if (i < slides.length - 1) out.push(new Paragraph({ spacing: { before: 40, after: 220 }, children: [new TextRun({ text: "Transition: ", bold: true, color: "4F46E5", size: 21 }), new TextRun({ text: `move to “${slides[i + 1].title}”.`, italics: true, color: C.COLOR.muted, size: 21 })] }));
  });
  return out;
}

const evalSpeakers = (n) => n <= 6 ? "[Student 1]" : n <= 14 ? "[Student 2]" : n <= 20 ? "[Student 3]" : "[Student 4]";
const expoSpeakers = (n) => n <= 4 ? "[Student 1]" : n <= 6 ? "[Student 2]" : n <= 8 ? "[Student 3]" : "[Student 4]";

const qa = [
  ["Does Ethereum verify the proof?", "No. The contract stores and serves only the root. Verification runs off-chain against the root read from the contract. A STARK verifier in the EVM would cost far more gas than a root lookup."],
  ["What does “transparent” mean?", "No trusted setup: security rests only on collision-resistant hashing and public randomness, so there are no secret parameters that someone could keep to forge proofs."],
  ["Why two hash functions?", "Rescue is built from field operations, so it is cheap inside the proof: one hash is 8 trace rows. Blake3 is used for the STARK's own commitments and transcript, where CPU speed matters."],
  ["Why were the original modes not zero knowledge?", "Winterfell does not randomize the trace. A verifier who knows the batch recomputes each candidate's trace and matches it to the opened rows; one candidate matches. Our test shows this."],
  ["How can masking keep the proof valid?", "Each mask is multiplied by Z_H, which is zero on every trace row, so the constraints still hold there; elsewhere the values look random. The quotient masks telescope and cancel."],
  ["What is new in your construction?", "It is an instantiation of the Haböck and Al Kindi recipe. The one departure is a single shifted mask column m(gX) instead of doubling every trace mask, which keeps the domain at 512 points at depth 7. We do not claim it is novel; we did not find it in the sources we checked."],
  ["Is it proven zero knowledge?", "Honest-verifier zero knowledge of the interactive protocol is proved (statistical) and a simulator is implemented. Non-interactive zero knowledge in the random-oracle model is argued, with two informal steps. Perfect zero knowledge is not achieved."],
  ["How secure is it?", "84 conjectured and 41 proven bits at depth 7. That is adequate for a research prototype, not for production. 100 bits would need blowup 16 at depth 7."],
  ["What does zero knowledge cost?", "Against our optimized prover: +16.4% proving, +28.6% verification, +48.2% proof size, +42.0% heap at depth 7. Against the original code, the zk prover is about as fast end to end and verifies 25% faster."],
  ["Why 15 paired runs and confidence intervals?", "Single runs are noisy; an earlier “20% faster” result was noise. We only claim differences whose 95% bootstrap interval excludes zero."],
  ["Did you implement eSTARK, Split or Ligerolight?", "No. They were named in the proposal and motivated the objectives, but none of their techniques is implemented; we cite them for context only."],
  ["Did you reduce memory through witness partitioning?", "No. Heap fell 36% through compact commitment storage, which is why we mark the method part of objective 2 as partial."],
  ["What stops a proof being reused elsewhere?", "A verifier can issue a session identifier that enters the Fiat-Shamir transcript, so a proof for one session fails in any other. Without a session identifier, a proof can be replayed."],
  ["Can one credential be revoked?", "Not individually. Publishing a new root invalidates the whole old batch; per-credential revocation is future work."],
  ["What if credentials have low entropy?", "Leaves are unsalted, so guessable credentials could be tested offline against the root and path. Ours carry 128 bits of entropy; real credentials would need a salted leaf, which requires an AIR change."],
  ["Why does it only run on Linux/WSL?", "A source file is named aux.rs, a reserved name on Windows, so the project does not build natively there. The demo package ships static Linux binaries and runs under WSL2."],
];

const doc = new Document({
  creator: "Project team", title: "Presentation Script",
  styles: {
    default: { document: { run: { font: "Calibri", size: 23 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Calibri", size: 32, bold: true, color: C.COLOR.accent }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "8EAADB", space: 4 } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Calibri", size: 25, bold: true, color: "23265A" }, paragraph: { spacing: { before: 220, after: 60 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: C.numberingConfig(),
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "Presentation Script", size: 17, color: C.COLOR.muted })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ["Page ", PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES], size: 18, color: C.COLOR.muted })] })] }) },
    children: [
      new Paragraph({ spacing: { before: 1200, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "PRESENTATION SCRIPT", bold: true, size: 40, color: C.COLOR.accent })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [new TextRun({ text: "An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential Verification on Ethereum", bold: true, size: 28 })] }),
      C.table(["Part", "Deck", "Slides", "Speaking time"], [
        ["A", "Major_Project_Project_Expo_Presentation.pptx", String(expoS.length), `about ${mmss(expoS.reduce((a, b) => a + b.minutes, 0))} (target 8-10 min)`],
        ["B", "Major_Project_Final_Evaluation_Presentation.pptx", String(evalS.length), `about ${mmss(evalS.reduce((a, b) => a + b.minutes, 0))}, plus demo and questions`],
      ], [700, 5000, 1000, 2938]),
      C.spacer(200),
      P("**How to use this script.** The same text is stored in each slide's speaker notes, so it is visible in PowerPoint's Presenter View. Read it to learn the flow, then speak in your own words: the timings are computed from the length of each slide's text at a calm 130 words per minute, plus about 2 minutes of live demonstration on Expo slide 7. The speaker assignments are suggestions, highlighted in yellow; change them to suit the team. Numbers on the slides are the measured results from the project's benchmark run 20261109T175338Z (and 20261109T134412Z for the non-zero-knowledge comparison); do not round them differently while speaking."),
      P("**Rehearsal tips.** Practise the Expo talk with a timer until it fits in 9 minutes. For the evaluation, keep the demo ready in a browser tab (see the Laptop Setup and Execution Guide) and decide in advance who drives it. If time is short in the evaluation, slides 12, 21 and 24 can be summarized in one sentence each."),
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: "Contents", bold: true, size: 32, color: C.COLOR.accent })] }),
      new TableOfContents("Contents", { hyperlink: true, headingStyleRange: "1-1" }),
      new Paragraph({ text: "Part A. Project Expo talk (8-10 minutes)", heading: "Heading1", pageBreakBefore: true }),
      P("Audience: visitors, students and judges with mixed backgrounds. Aim: make one idea stick, that you can prove membership without revealing which member you are, then show it working."),
      ...part("A", "expo", expoS, expoSpeakers),
      new Paragraph({ text: "Part B. Final evaluation presentation", heading: "Heading1", pageBreakBefore: true }),
      P("Audience: the evaluation panel. Aim: show the depth of the work, the evidence behind every number, and an honest account of what is and is not claimed. Allow 5 minutes for the live demonstration and 10 for questions after the slides."),
      ...part("B", "eval", evalS, evalSpeakers),
      new Paragraph({ text: "Part C. Live demonstration script", heading: "Heading1", pageBreakBefore: true }),
      P("Start the demo before the session (bash demo/start_demo.sh) and open http://127.0.0.1:8787. For a clean run, reset first: bash demo/stop_demo.sh, rm -rf frontend/.demo-data, bash demo/start_demo.sh."),
      ...[
        "**Dashboard.** “This is the status page. The local Ethereum node is running, but no contract is deployed yet, and no batch is issued.”",
        "**Credential & Batch → Issue demo batch.** “The Rust issuer has just built a Merkle tree of 128 credentials and computed its root. Three of them are our demo credentials.”",
        "**Deploy registry, then Publish root to Ethereum (confirm both).** “The contract is deployed on the local chain and now stores only this 32-byte root. Matches the demo batch: yes.”",
        "**ZK Proof → choose a credential → Generate ZK Proof.** “The holder's computer produced a zero-knowledge proof of about 19 kilobytes in a few milliseconds.”",
        "**Verify Proof.** “The verifier read the root from the contract and accepted the proof. It learned that we hold a credential from this batch, but not which one.”",
        "**Benchmark Results.** “These are our recorded measurements; nothing is re-run here. Zero knowledge costs about 16% proving time against our optimized prover.”",
      ].map((t) => new Paragraph({ children: C.runs(t), numbering: { reference: "steps", level: 0 }, spacing: { after: 100, line: 300 } })),
      P("If anything fails during the demo, say so plainly, switch to the screenshots in the report, and continue; the recorded results do not depend on the live chain.", { before: 120 }),
      new Paragraph({ text: "Part D. Anticipated questions and answers", heading: "Heading1", pageBreakBefore: true }),
      ...qa.flatMap(([q, a]) => [
        new Paragraph({ spacing: { before: 160, after: 40 }, keepNext: true, children: [new TextRun({ text: "Q. " + q, bold: true, color: "23265A" })] }),
        P("A. " + a),
      ]),
    ].flat(Infinity),
  }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log("wrote", OUT); });
