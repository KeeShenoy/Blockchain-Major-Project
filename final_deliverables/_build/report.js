// Builds 2_Final_Report/Major_Project_Final_Report.docx (NMAMIT major-project format).
//   NODE_PATH=<deliverables-build>/node_modules node report.js
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Footer, PageNumber, NumberFormat,
  TableOfContents, BorderStyle, ImageRun, PageBreak, SectionType, HighlightColor, Table, TableRow,
  TableCell, WidthType, TabStopType, TabStopPosition,
} = require("docx");
const C = require("./docx_common.js");

const ROOT = path.resolve(__dirname, "..");
const REPO = path.resolve(ROOT, "..");
const A = (...p) => path.join(ROOT, "assets", ...p);
const PF = (f) => path.join(REPO, "research_publications", "paper_1", "figures", f);
const OUT = path.join(ROOT, "2_Final_Report", "Major_Project_Final_Report.docx");
const TW = 11906 - 1800 - 1440; // text width (DXA): A4 minus 1.25" left, 1" right margins
const REFS = JSON.parse(fs.readFileSync(path.join(__dirname, "paper_refs.json"), "utf8"));

const TNR = "Times New Roman";
const run = (t, o = {}) => new TextRun({ text: t, font: TNR, ...o });
const ph = (t, o = {}) => new TextRun({ text: t, font: TNR, highlight: "yellow", ...o });
const P = (t, o = {}) => C.P(t, { line: 360, after: 120, ...o });
const PL = (t, o = {}) => C.P(t, { line: 360, after: 120, align: AlignmentType.LEFT, ...o });
const centre = (children, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 120, before: o.before || 0, line: o.line || 276 }, children: [].concat(children) });
const bullet = (t) => new Paragraph({ children: C.runs(t), numbering: { reference: "bullets", level: 0 }, spacing: { after: 60, line: 340 }, alignment: AlignmentType.JUSTIFIED });
let numRef = 0;
const numberedList = (items) => { const ref = `n${++numRef}`; numRefs.push(ref); return items.map((t) => new Paragraph({ children: C.runs(t), numbering: { reference: ref, level: 0 }, spacing: { after: 60, line: 340 }, alignment: AlignmentType.JUSTIFIED })); };
const numRefs = [];

// Chapter / section headings (Heading1 is centred and starts a new page)
const CH = (n, title, brk = true) => new Paragraph({ text: `${n}. ${title.toUpperCase()}`, heading: "Heading1", pageBreakBefore: brk });
const S = (t) => new Paragraph({ text: t, heading: "Heading2" });
const SS = (t) => new Paragraph({ text: t, heading: "Heading3" });
const UNNUM = (t, brk = true) => new Paragraph({ text: t, heading: "Heading1", pageBreakBefore: brk });
const FRONT = (t, brk = true) => new Paragraph({ text: t, style: "FrontHeading", pageBreakBefore: brk });

// Figures and tables with literal chapter numbering; captions use dedicated styles so that the
// List of Figures / List of Tables fields can collect them.
function fig(file, widthIn, caption, o = {}) {
  const img = C.image(file, widthIn, { maxHeightIn: o.maxH || 7.0, alt: caption });
  const cap = new Paragraph({ style: "FigureCaption", children: [run(caption)] });
  return [img, cap];
}
function tbl(caption, header, rows, widths, o = {}) {
  const scale = TW / widths.reduce((a, b) => a + b, 0);
  const w = widths.map((x) => Math.floor(x * scale));
  w[w.length - 1] += TW - w.reduce((a, b) => a + b, 0);
  return [
    new Paragraph({ style: "TableCaption", children: [run(caption)], keepNext: true }),
    C.table(header, rows, w, { size: o.size || 20, align: o.align }),
    new Paragraph({ children: [], spacing: { after: 160 } }),
  ];
}
const R = AlignmentType.RIGHT;
const code = (lines) => C.code(lines);

// ------------------------------------------------------------------------------------------------
// FRONT MATTER
// ------------------------------------------------------------------------------------------------
const TITLE = "An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential Verification on Ethereum";
const logo = (w = 4.2) => C.image(A("nitte_nmamit_logo.png"), w, { alt: "NITTE NMAM Institute of Technology logo" });
const students = [1, 2, 3, 4].map((i) => centre([ph(`STUDENT NAME ${i}`, { bold: true, size: 24 }), run("  (", { size: 24, bold: true }), ph(`USN ${i}`, { bold: true, size: 24 }), run(")", { size: 24, bold: true })], { after: 40 }));

const titlePage = [
  logo(4.4),
  centre(run("A MAJOR PROJECT REPORT", { bold: true, size: 26 }), { before: 360, after: 60 }),
  centre(run("On", { size: 24 }), { after: 60 }),
  centre(run(TITLE.toUpperCase(), { bold: true, size: 30, color: "1F3864" }), { after: 300, line: 320 }),
  centre(run("Submitted in partial fulfilment of the requirements for the award of the degree of", { size: 24, color: "1F3864" }), { after: 80 }),
  centre([ph("BACHELOR OF TECHNOLOGY", { bold: true, size: 26 })], { after: 40 }),
  centre(run("in", { size: 24 }), { after: 40 }),
  centre(run("COMPUTER AND COMMUNICATION ENGINEERING", { bold: true, size: 26 }), { after: 240 }),
  centre(run("By", { size: 24 }), { after: 80 }),
  ...students,
  centre(run("Under the Guidance of", { size: 24, color: "1F3864" }), { before: 280, after: 60 }),
  centre(ph("GUIDE NAME", { bold: true, size: 24 }), { after: 20 }),
  centre(ph("Designation, Department of Computer and Communication Engineering", { size: 22 }), { after: 300 }),
  centre(run("Department of Computer and Communication Engineering", { bold: true, size: 26 }), { after: 20 }),
  centre(run("NMAM Institute of Technology, Nitte", { bold: true, size: 24 }), { after: 20 }),
  centre(run("(Off-Campus Centre of Nitte (Deemed to be University))", { size: 22 }), { after: 20 }),
  centre(ph("2026 - 2027", { bold: true, size: 26 })),
];

const sigBlock = (left, right) => new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [TW / 2, TW / 2],
  borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
  rows: [new TableRow({ children: [left, right].map((lines) => new TableCell({
    width: { size: TW / 2, type: WidthType.DXA },
    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
    children: [centre(run("------------------------------------", { size: 22 }), { after: 40 }), ...lines.map((l) => centre(typeof l === "string" ? run(l, { bold: true, size: 22 }) : l, { after: 0 }))],
  })) })],
});

const certificate = [
  new Paragraph({ children: [new PageBreak()] }),
  logo(4.0),
  centre(run("DEPARTMENT OF COMPUTER AND COMMUNICATION ENGINEERING", { bold: true, size: 26 }), { before: 300, after: 240 }),
  centre(run("CERTIFICATE", { bold: true, size: 32 }), { after: 300 }),
  new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { line: 400, after: 200 }, children: [
    run("This is to certify that "),
    ph("STUDENT NAME 1 (USN 1)"), run(", "), ph("STUDENT NAME 2 (USN 2)"), run(", "), ph("STUDENT NAME 3 (USN 3)"), run(" and "), ph("STUDENT NAME 4 (USN 4)"),
    run(" have successfully completed the major project work entitled "),
    run(`“${TITLE}”`, { bold: true }),
    run(" and submitted it in partial fulfilment of the requirements for the award of the degree of "),
    ph("Bachelor of Technology"), run(" in "), run("Computer and Communication Engineering", { bold: true }),
    run(" prescribed by "), run("NMAM Institute of Technology, Nitte", { bold: true }), run(", during the academic year "), ph("2026-2027", { bold: true }),
    run(". The project report has been approved, as it satisfies the academic requirements in respect of the project work prescribed for the said degree."),
  ] }),
  new Paragraph({ spacing: { before: 700 }, children: [] }),
  sigBlock([ph("GUIDE NAME", { bold: true, size: 22 }), ph("Designation", { size: 22 }), "Project Guide"], [ph("Dr. Radhakrishna Dodmane", { bold: true, size: 22 }), "Professor and Head", "Dept. of CCE"]),
  new Paragraph({ spacing: { before: 600 }, children: [] }),
  sigBlock([ph("Dr. Niranjan N. Chiplunkar", { bold: true, size: 22 }), "Principal", "NMAMIT, Nitte"], ["External Viva", run("Name of the Examiners:", { size: 22 }), run("1. ____________________", { size: 22 }), run("2. ____________________", { size: 22 })]),
];

const declaration = [
  FRONT("DECLARATION", false),
  P("We hereby declare that the project report entitled **" + TITLE + "** submitted to the Department of Computer and Communication Engineering, NMAM Institute of Technology, Nitte, is a record of original work carried out by us under the guidance of the project guide named on the certificate. The measured results reported here were obtained by us on the platform described in Chapter 8, and every external source used is cited. This work has not been submitted, in part or in full, for the award of any other degree or diploma."),
  new Paragraph({ spacing: { before: 400 }, children: [] }),
  ...[1, 2, 3, 4].map((i) => new Paragraph({ spacing: { after: 160 }, tabStops: [{ type: TabStopType.RIGHT, position: TW }], children: [ph(`STUDENT NAME ${i} (USN ${i})`), run("\t____________________")] })),
  new Paragraph({ spacing: { before: 300 }, children: [run("Place: Nitte")] }),
  new Paragraph({ children: [run("Date: "), ph("DD/MM/YYYY")] }),
];

const acknowledgement = [
  FRONT("ACKNOWLEDGEMENT"),
  P("The successful completion of this project was made possible by the guidance and support of many people, and we take this opportunity to thank them."),
  new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { line: 360, after: 120 }, children: [run("We are grateful to "), ph("Dr. Niranjan N. Chiplunkar, Principal, NMAMIT, Nitte", { bold: true }), run(", for providing the facilities and academic environment needed to carry out this work.")] }),
  new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { line: 360, after: 120 }, children: [run("We thank "), ph("Dr. Radhakrishna Dodmane, Professor and Head, Department of Computer and Communication Engineering", { bold: true }), run(", for his encouragement and support throughout the project.")] }),
  new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { line: 360, after: 120 }, children: [run("We sincerely thank our guide, "), ph("GUIDE NAME, Designation", { bold: true }), run(", for the technical direction, the critical questions that shaped our evaluation, and the constant support given to us during every phase of this work.")] }),
  P("We also thank the project coordinators and all faculty and staff of the Department of Computer and Communication Engineering, and the developers of the open-source software on which this project is built, in particular the Winterfell STARK library, the Rust toolchain, and Hardhat. Finally, we thank our families and friends for their encouragement."),
  new Paragraph({ spacing: { before: 400 }, alignment: AlignmentType.RIGHT, children: [ph("STUDENT NAME 1, STUDENT NAME 2, STUDENT NAME 3, STUDENT NAME 4")] }),
];

const abstract = [
  FRONT("ABSTRACT"),
  P("Digital credentials such as degree certificates and memberships are increasingly anchored on blockchains so that anyone can check that they were issued. The usual way to do this, publishing a Merkle root of a batch of credentials and asking the holder to reveal a credential together with its authentication path, verifies authenticity but also discloses exactly which credential is being shown. This project builds and evaluates a transparent zero-knowledge proving framework in which a holder proves that a credential belongs to an Ethereum-anchored batch without revealing which one."),
  P("The issuer commits a batch of credentials to a Merkle tree built with the arithmetization-friendly Rescue hash and publishes only the 32-byte root to a minimal Solidity contract, CredentialRegistry, on a local Ethereum network. The holder proves knowledge of a credential and authentication path with a STARK, a hash-based proof system that needs no trusted setup, implemented in Rust on the Winterfell 0.13.1 library. The verifier reads the root from the contract and checks the proof off-chain."),
  P("We show, with a reproducible test, that an unmasked STARK of this statement lets a verifier who knows the batch, such as the issuer, identify the holder. We then instantiate the zero-knowledge recipe of Haböck and Al Kindi on Winterfell's public crates without modifying the library, with one adaptation for short traces (a single shifted mask column), prove statistical honest-verifier zero knowledge of the interactive protocol, and argue non-interactive zero knowledge in the random-oracle model. Alongside this, the prover was optimized by exact Rescue arithmetic, compact commitment storage and removal of the FRI folding layer, and seven integration flaws in the original verifier were found and fixed."),
  P("All results come from paired measurements in fresh, core-pinned processes with bootstrap confidence intervals, at tree depths 7 to 63. At depth 7 (128 credentials) the optimized non-zero-knowledge prover is 14.0% faster end to end, verifies 42.2% faster, produces 18.2% smaller proofs and uses 36.0% less proving heap than the original implementation. The zero-knowledge prover costs +16.4% proving time, +28.6% verification time, +48.2% proof size and +42.0% heap relative to the optimized prover, yet remains as fast end to end as the original implementation, verifies 25.1% faster than it, and produces 18.6 KiB proofs in about 2.6 ms. Security is estimated at 84 conjectured and 41 proven bits, adequate for a research prototype but not for production. A web application and a tested laptop package demonstrate the complete flow."),
  new Paragraph({ spacing: { before: 120 }, children: [run("Keywords: ", { bold: true }), run("zero-knowledge proofs, STARK, transparent setup, Merkle membership, privacy-preserving credentials, Ethereum, Rescue hash, Winterfell, performance evaluation.", { italics: true })] }),
];

const tocPage = [
  FRONT("TABLE OF CONTENTS"),
  new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
];
const lofPage = [
  FRONT("LIST OF FIGURES"),
  new TableOfContents("List of Figures", { hyperlink: true, stylesWithLevels: [{ styleName: "Figure Caption", level: 1 }] }),
];
const lotPage = [
  FRONT("LIST OF TABLES"),
  new TableOfContents("List of Tables", { hyperlink: true, stylesWithLevels: [{ styleName: "Table Caption", level: 1 }] }),
];
const abbreviations = [
  FRONT("LIST OF ABBREVIATIONS"),
  C.table(["Abbreviation", "Expansion"], [
    ["AIR", "Algebraic Intermediate Representation"], ["API", "Application Programming Interface"],
    ["BCS", "Ben-Sasson-Chiesa-Spooner transformation (IOP to non-interactive argument)"], ["CI", "Confidence Interval"],
    ["DEEP", "Domain Extension for Eliminating Pretenders"], ["DEEP-ALI", "DEEP Algebraic Linking IOP"],
    ["e2e", "End to end"], ["EVM", "Ethereum Virtual Machine"], ["FFT", "Fast Fourier Transform"],
    ["FRI", "Fast Reed-Solomon Interactive Oracle Proof of Proximity"], ["HK24", "Haböck and Al Kindi, ePrint 2024/1037"],
    ["HVZK", "Honest-Verifier Zero Knowledge"], ["IOP", "Interactive Oracle Proof"], ["LDE", "Low-Degree Extension"],
    ["LDR / UDR", "List-Decoding Regime / Unique-Decoding Regime (proven security bounds)"], ["LTO", "Link-Time Optimization"],
    ["MDS", "Maximum Distance Separable (matrix)"], ["NIZK", "Non-Interactive Zero Knowledge"], ["RPC", "Remote Procedure Call"],
    ["ROM", "Random-Oracle Model"], ["RSS", "Resident Set Size"], ["SNARK", "Succinct Non-interactive ARgument of Knowledge"],
    ["STARK", "Scalable Transparent ARgument of Knowledge"], ["UI", "User Interface"], ["WSL", "Windows Subsystem for Linux"], ["ZK", "Zero Knowledge"],
  ], [2000, TW - 2000], { size: 21 }),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 1: INTRODUCTION
// ------------------------------------------------------------------------------------------------
const ch1 = [
  CH(1, "Introduction", false),
  S("1.1 Background"),
  P("Credentials are statements made by one party about another: a university certifies that a student holds a degree, an employer that a person is a staff member, a licensing body that someone may practise. Their value depends on verification. A verifier, for example a company during recruitment, needs to be sure that a credential was really issued and has not been altered. Paper certificates and scanned documents are easy to forge, and contacting the issuer for each check is slow and does not scale."),
  P("Blockchains offer a common reference point that no single party controls. An issuer can place a short fingerprint of its credentials on a public ledger such as Ethereum, and anyone can later compare a presented credential against that fingerprint. The standard construction is a Merkle tree: the issuer hashes each credential into a leaf, hashes pairs of nodes upward to a single root, and publishes only the root. A holder later proves that their credential belongs to the batch by revealing it with its authentication path, the sibling hashes along the way to the root."),
  P("This construction verifies authenticity but not privacy. Revealing the credential and its path tells the verifier exactly which credential, and which position in the batch, the holder has. Across several verifiers, the same credential can be recognised and linked. Zero-knowledge proofs remove this disclosure: the holder convinces the verifier that they know some credential and path that lead to the published root, and the verifier learns nothing else."),
  ...fig(PF("fig_architecture.png"), 6.0, "Fig 1.1: System overview. The issuer publishes the batch root to the CredentialRegistry contract and gives each holder its credential and path off-chain; the verifier reads the root, fixes the parameters, and verifies the proof off-chain."),
  S("1.2 Motivation"),
  P("Most deployed zero-knowledge systems use SNARKs such as Groth16. Their proofs are very small, but they need a trusted setup: secret parameters generated once, which must be destroyed, because anyone who keeps them can forge proofs. They also rely on pairing-based assumptions that are not believed to resist quantum computers. STARKs avoid both problems. They rely only on collision-resistant hash functions and public randomness, which is what transparent means, and their prover is fast when the statement uses an arithmetization-friendly hash such as Rescue."),
  P("A STARK, however, is not zero knowledge by default. It reveals evaluations of polynomials derived from the computation, and unless they are randomized, these evaluations are deterministic functions of the secret input. The STARK library used in this project, Winterfell, explicitly states that it does not provide perfect zero knowledge. During this project we showed that, for credential membership, this is not a theoretical concern: a verifier that knows the batch, such as the issuer itself, can identify which credential a proof was made for. Adding zero knowledge correctly, measuring what it costs, and keeping the prover efficient became the core of the work."),
  S("1.3 Problem Statement"),
  P("Design, implement and evaluate a transparent proving framework in which the holder of a credential from an Ethereum-anchored batch can prove membership in that batch without revealing which credential they hold, such that (i) no trusted setup is required; (ii) the proof reveals nothing beyond membership, even to a verifier that knows the entire batch; (iii) proving and verification are efficient enough for interactive use on a laptop; and (iv) every performance and security claim is supported by measurement or proof, with its limits stated."),
  S("1.4 Objectives"),
  P("The objectives below are those of the approved project proposal. Chapter 8 assesses each of them against the measured evidence."),
  ...numberedList([
    "**Eliminate the trusted setup** by using a transparent, hash-based STARK proof system.",
    "**Reduce prover memory** through witness partitioning and memory optimization.",
    "**Improve proving time** through workflow optimization and efficient batching.",
    "**Maintain efficient verification, security, correctness and transparency** while optimizing.",
    "**Evaluate the framework against a baseline** with a reproducible benchmark methodology.",
  ]),
  P("During the work a sixth objective followed from our own findings: to provide **zero knowledge** in the precise sense, since the unmodified STARK was shown to leak the holder's identity to a batch-aware verifier."),
  S("1.5 Scope of the Project"),
  P("The statement proved is Merkle membership: knowledge of a credential, consisting of two field elements, and of a Rescue authentication path to a public root. The project covers the issuer, the prover and verifier, the Ethereum registry contract, a benchmark harness, a demonstration web application and a laptop package. It deliberately does not cover attribute-based selective disclosure, revocation of a single credential within a batch, binding a credential to a holder's key, or on-chain proof verification. Ethereum stores and serves only the root; all proving and verification run off-chain. All blockchain operations use a local Hardhat network; nothing was deployed to a public network."),
  S("1.6 Contributions"),
  ...numberedList([
    "**A demonstrated privacy flaw and its fix.** A reproducible identification attack shows that unmasked STARK membership proofs let a batch-aware verifier find the holder. A narrower leak, the leaf index in the index column, was found and fixed for the non-zero-knowledge modes.",
    "**A zero-knowledge mode.** The recipe of Haböck and Al Kindi [8] is instantiated on Winterfell's public crates without forking the library, with an element-by-element correspondence and one adaptation for short traces, a shifted mask column. Statistical honest-verifier zero knowledge is proved; non-interactive zero knowledge is argued, with the informal steps named.",
    "**A faster, leaner prover.** Exact Rescue arithmetic, compact commitment storage and removal of the FRI folding layer, each kept only after a statistically established gain.",
    "**A hardened verifier.** Seven integration flaws, including acceptance of prover-chosen security parameters, were found and fixed, and a sweep of 139,761 corrupted proofs accepts none.",
    "**A rigorous evaluation.** Paired, core-pinned measurements with bootstrap confidence intervals compare the original, optimized and zero-knowledge provers at depths 7 to 63.",
    "**A working demonstrator.** A web application, an end-to-end protocol test on a local Ethereum chain, and a laptop package tested from a fresh extraction.",
  ]),
  P("The contribution is an instantiation and an evaluation, not a new zero-knowledge technique; the shifted mask column is an adaptation whose novelty we do not claim (Section 5.4)."),
  S("1.7 Organization of the Report"),
  P("Chapter 2 reviews the literature and identifies the gap. Chapter 3 introduces the cryptographic background. Chapter 4 states the requirements and the system design. Chapter 5 presents the cryptographic methodology: the arithmetization, the leakage of unmasked proofs, the zero-knowledge construction and its security analysis. Chapter 6 describes the implementation, including the smart contract and the front end. Chapter 7 covers testing, Chapter 8 the experimental methodology and results, and Chapter 9 the security and privacy analysis and limitations. Chapter 10 concludes and outlines future work."),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 2: LITERATURE REVIEW
// ------------------------------------------------------------------------------------------------
const ch2 = [
  CH(2, "Literature Review"),
  S("2.1 Blockchain-Based Credential Verification"),
  P("Verifying academic certificates on blockchains is a large application area; Rustemi et al. [30] survey it systematically and find that most systems store a hash or a Merkle root of the certificate on-chain and compare a presented document against it. W3C's Verifiable Credentials Data Model [29] standardizes how credentials, issuers and proofs are described, but does not prescribe a proof system. Anchoring a digest on-chain while computing off-chain is a common architecture for keeping gas costs low [31], and it is the architecture used here. Kuznetsov et al. [32] propose aggregating zero-knowledge proofs over Merkle trees and evaluate it on Ethereum block data. These systems make authenticity checkable, but a plain Merkle proof discloses which credential is presented."),
  S("2.2 Anonymous Credentials"),
  P("Anonymous credentials allow a holder to prove possession of a credential without revealing it. Camenisch and Lysyanskaya [27] introduced signature schemes with efficient protocols on which many such systems are based, and Coconut [28] provides threshold issuance and selective disclosure for distributed ledgers. Both support rich statements over attributes, but rest on RSA or pairing-based assumptions. Zerocash [2] popularized zero-knowledge Merkle membership, proving that a coin belongs to a tree of commitments with a trusted-setup SNARK. zk-creds [3] uses general-purpose zkSNARKs so that existing identity documents can serve as credentials without the issuer holding signing keys."),
  S("2.3 Zero-Knowledge Proof Systems"),
  P("Zero knowledge was defined by Goldwasser, Micali and Rackoff [22]. Groth16 [1] gives the smallest pairing-based proofs, three group elements, but needs a circuit-specific trusted setup. PLONK [25] uses a universal, updatable setup. STARKs [4], [5] need no setup at all: the prover commits to polynomials with Merkle trees, and the verifier checks consistency at random points. Their security rests on collision-resistant hashing and the random-oracle model [17], and they are plausibly post-quantum. The price is larger proofs, tens of kilobytes rather than hundreds of bytes."),
  S("2.4 Building Blocks of STARKs"),
  P("A STARK encodes a computation as an execution trace and an algebraic intermediate representation (AIR) of constraints between rows. The FRI protocol [13] tests that a committed function is close to a low-degree polynomial; DEEP-FRI and DEEP-ALI [12] improve soundness by sampling an out-of-domain point. Batched proximity testing rests on proximity gaps for Reed-Solomon codes [14]. Interactive oracle proofs [15] are compiled into non-interactive arguments by the BCS transformation, Fiat-Shamir [16] applied over Merkle commitments; Chiesa and Yogev [18] give a systematic treatment. Deployed systems usually choose parameters from a conjectured soundness formula [19]. Block et al. [20] analyse the Fiat-Shamir security of FRI, and Block and Tiwari [21] show that provable non-interactive security can be 21 to 63 bits below the conjectured value for deployed parameters, which is why this report states both."),
  S("2.5 Zero Knowledge for STARKs"),
  P("Aurora [23] introduced masking for univariate IOPs. Haböck and Al Kindi [8] revisit it for FRI-based STARKs. They show that a mask on the batched polynomial is essential, because FRI folding also folds the trace randomizers, note that an earlier FRI tutorial [24] misinterpreted this step, and report gaps in the zero-knowledge treatment of several production codebases, since patched. Their recipe randomizes the witness polynomials outside the trace domain, adds a batching mask committed before the batching randomness, and gives three quotient decompositions with mask-size bounds; they prove perfect honest-verifier zero knowledge of the resulting IOPs. Atapoor et al. [26] build a complete zero-knowledge STARK for a different statement, a signature based on the RPO permutation, with DEEP-ALI and BCS in the random-oracle model."),
  S("2.6 Arithmetization-Friendly Hashing and Libraries"),
  P("Hash functions such as SHA-256 are expensive inside a proof because they operate on bits. Rescue [6], [34] and Poseidon [33] are designed from field operations, so one hash costs a few rows of a trace. This project uses Rescue inside the proof and Blake3 [35] for the STARK's own commitments, where speed on a CPU matters. Winterfell [7] is an open-source Rust STARK prover and verifier for arbitrary computations; version 0.13.1 is used here."),
  S("2.7 Works Named in the Project Proposal"),
  P("The proposal mentioned eSTARK [9], which extends STARKs with arguments; Split [10], which reduces SNARK prover memory by partitioning circuits; and Ligerolight [11], an IOP-based zero-knowledge argument benchmarked on a Merkle authentication path. They motivated the objectives on memory, batching and efficiency. None of their techniques was implemented in this project, and we cite them only for context. Comparing our numbers with theirs would be misleading, because the statements, hash functions, fields, security levels and hardware differ (Section 8.9)."),
  ...tbl("Table 2.1: Summary of the reviewed literature", ["Work", "Approach", "Relevance and limitation for this project"], [
    ["Rustemi et al. [30]", "Survey of blockchain certificate verification", "On-chain anchoring is standard; privacy of the presented credential is rarely addressed"],
    ["Zerocash [2]", "ZK Merkle membership with a trusted-setup SNARK", "Same statement; needs a trusted setup and pairing assumptions"],
    ["zk-creds [3]", "Anonymous credentials from zkSNARKs", "Rich credentials; trusted setup"],
    ["Coconut [28], CL [27]", "Signature-based anonymous credentials", "Selective disclosure; RSA or pairing assumptions"],
    ["STARK [4], [5]", "Transparent hash-based arguments", "Basis of this work; not zero knowledge by default"],
    ["Haböck and Al Kindi [8]", "ZK recipe for FRI-based STARKs", "Instantiated here; assumes h ≪ |H|, which fails for short traces"],
    ["Atapoor et al. [26]", "Complete ZK STARK for RPO signatures", "Different statement; shows a full ZK STARK is practical"],
    ["Block and Tiwari [21]", "Concrete security of non-interactive FRI", "Motivates reporting proven as well as conjectured bits"],
    ["eSTARK [9], Split [10], Ligerolight [11]", "STARK extensions, SNARK memory partitioning, IOP argument", "Context from the proposal; not implemented"],
  ], [2300, 2900, 3800], { size: 19 }),
  S("2.8 Research Gap"),
  P("The recipe of [8] and complete zero-knowledge STARKs for other statements [26] exist. We did not find a study that (i) demonstrates the identification risk of unmasked STARK membership proofs in a credential setting; (ii) adds zero knowledge to an existing STARK library without forking it, with an element-by-element account of how the recipe is instantiated; (iii) examines the short-trace regime, where the assumption h ≪ |H| of [8] fails; and (iv) measures the overhead against an optimized non-zero-knowledge baseline with paired statistics. This project addresses these four points for one concrete statement."),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 3: BACKGROUND
// ------------------------------------------------------------------------------------------------
const ch3 = [
  CH(3, "Cryptographic Background"),
  P("This chapter introduces only the concepts the rest of the report uses, in the order in which they build on each other."),
  S("3.1 Finite Fields"),
  P("STARK arithmetic is done modulo a prime p: after every addition or multiplication, the remainder after division by p is kept. Such numbers are field elements. This project uses the prime p = 2^128 − 45·2^40 + 1, so one field element occupies 16 bytes. Every value in the system, a credential, a hash, a root, is one or two field elements. A Rescue digest is two field elements, which the code and the user interface call limb0 and limb1. When the root is stored on Ethereum, the two 128-bit limbs are packed into one 32-byte bytes32 value."),
  S("3.2 Hash Functions"),
  P("A cryptographic hash function maps an input of any length to a short, fixed-size digest. It is deterministic, one-way and collision-resistant: nobody can feasibly find two inputs with the same digest. A hash is not encryption, since it cannot be undone even with a key. The project uses two hash functions, each for the job it is best at."),
  ...tbl("Table 3.1: Roles of the two hash functions", ["Hash", "Used for", "Reason"], [
    ["Rescue (Rescue-XLIX, width 6)", "The credential Merkle tree, and inside the proof (the AIR)", "Built from field operations, so one hash costs only 8 rows of the execution trace"],
    ["Blake3 [35]", "The STARK's own Merkle commitments and its Fiat-Shamir transcript", "Very fast on an ordinary CPU; collision resistance of the 256-bit output"],
  ], [2400, 3300, 3300]),
  S("3.3 Merkle Trees and Authentication Paths"),
  P("A Merkle tree hashes each item into a leaf and then hashes pairs of nodes upward until a single root remains. Changing any item changes the root. The depth d is the number of levels between a leaf and the root, and a tree of depth d has 2^d leaves; the main experiments use d = 7, so a batch holds 128 credentials. To show that an item is in the tree, it suffices to give the d siblings on the way to the root, the authentication path, together with the leaf's index, whose bits say at each level whether the running hash goes on the left or the right (Fig 3.1)."),
  ...fig(A("diagrams", "merkle_path.png"), 6.0, "Fig 3.1: A depth-3 Merkle tree. The holder of v2 recomputes the highlighted nodes from the leaf and the three siblings of its authentication path."),
  P("In this project a leaf is ℓ = Rescue(v0, v1, 0, 0), where (v0, v1) is the credential. A conventional Merkle proof hands over the credential, the path and the index, which reveals exactly which credential it is. The zero-knowledge proof described in Chapter 5 proves the same relation without revealing any of them."),
  S("3.4 Blockchain, Ethereum and Smart Contracts"),
  P("A blockchain is a ledger replicated across many computers in which each block contains the hash of the previous one, so altering old data would change every later hash; history is therefore tamper-evident. Ethereum adds smart contracts, programs written here in Solidity and executed by every node. Each state change is a transaction that costs gas. A blockchain stores data faithfully, but it does not make that data true; in this system it serves as a trust anchor, the agreed place from which every verifier reads the official root. Hardhat is a development environment that runs a local Ethereum network for testing; it is used for all blockchain operations in this project."),
  S("3.5 Zero-Knowledge Proofs"),
  P("A zero-knowledge proof lets a prover convince a verifier that a statement is true without revealing why it is true. In this project the public statement is “I know a credential and a Merkle path that hash to this root”; the secret witness is the credential, its index and the d siblings; the proof is about 19 KB of bytes. A proof system must satisfy three properties:"),
  bullet("**Completeness:** an honest prover with a valid witness is always accepted."),
  bullet("**Soundness:** a prover without a valid witness is rejected except with negligible probability; here about 2^−84 under the conjectured bound."),
  bullet("**Zero knowledge:** whatever the verifier sees can be simulated without the witness, so the proof reveals nothing beyond the truth of the statement. Honest-verifier zero knowledge (HVZK) assumes a verifier who follows the protocol; non-interactive zero knowledge (NIZK) covers the non-interactive proof against any verifier, here in the random-oracle model."),
  ...tbl("Table 3.2: SNARKs and STARKs compared", ["Property", "Pairing-based SNARK (e.g. Groth16)", "STARK (this project)"], [
    ["Setup", "Trusted setup, per circuit or universal", "None (transparent)"],
    ["Assumptions", "Pairings, knowledge assumptions", "Collision-resistant hashing, random-oracle model"],
    ["Post-quantum", "No", "Plausibly yes"],
    ["Proof size", "Hundreds of bytes", "Tens of kilobytes (18.6 KiB here at depth 7)"],
    ["Prover", "Elliptic-curve operations", "Field arithmetic, FFTs and hashing"],
    ["Zero knowledge", "Built in", "Must be added by masking (Chapter 5)"],
  ], [2000, 3500, 3500]),
  S("3.6 How a STARK Works"),
  P("The STARK used here follows the pipeline below; Chapter 5 instantiates each step for the membership statement."),
  ...numberedList([
    "**Execution trace.** The computation is written as a table: here 7 columns and n = 8(d + 1) rows, which is 64 rows at depth 7.",
    "**AIR.** Polynomial constraints between consecutive rows (transition constraints) and at fixed rows (boundary assertions) hold exactly when the trace is a valid computation.",
    "**Low-degree extension.** Each column is interpolated by a polynomial of degree below n and evaluated on a larger domain D with |D| = 8n (blowup factor 8). The redundancy makes cheating detectable.",
    "**Commitment.** The rows over D are hashed into a Merkle tree with Blake3, and only its root is sent.",
    "**Composition.** The constraints, combined with random weights and divided by their vanishing polynomials, form the composition polynomial, which is a polynomial of bounded degree only if the constraints hold on every trace row.",
    "**Fiat-Shamir.** Every random challenge is derived by hashing the transcript so far, which makes the proof non-interactive.",
    "**DEEP.** The prover reveals all polynomials at a random out-of-domain point z (and gz), and everything is combined into one DEEP polynomial.",
    "**Queries and low-degree test.** The verifier opens s random rows and checks that the DEEP polynomial has low degree. FRI normally does this by folding; when the polynomial is small it can be sent in full and checked directly at the queried rows.",
  ]),
  P("**Security level.** With s queries and blowup 8, the conjectured soundness error is roughly 2^−(s·log2 8). Winterfell also reports provable bounds in the list-decoding and unique-decoding regimes, which are much lower. This report always gives all three, for example 84 / 41 / 27 bits for the zero-knowledge mode at depth 7."),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 4: REQUIREMENTS AND DESIGN
// ------------------------------------------------------------------------------------------------
const ch4 = [
  CH(4, "System Requirements and Design"),
  S("4.1 Functional Requirements"),
  ...tbl("Table 4.1: Functional requirements", ["ID", "Requirement", "Realized by"], [
    ["FR1", "The issuer creates a batch of 2^d credentials, builds the Rescue Merkle tree, and outputs the public root and one private witness per holder", "issuer binary"],
    ["FR2", "The issuer publishes the root to Ethereum; only the issuer may update it", "CredentialRegistry.publishRoot, onlyIssuer"],
    ["FR3", "Anyone can read the current root", "CredentialRegistry.getRoot"],
    ["FR4", "The holder generates a zero-knowledge proof of membership from its witness", "prover-verifier prove --mode zk"],
    ["FR5", "The verifier checks a proof against the root read from Ethereum, with parameters it fixes itself", "prover-verifier verify"],
    ["FR6", "A verifier may bind a proof to a session to prevent replay", "--session-limb0/1"],
    ["FR7", "Benchmarks compare the original, optimized and zero-knowledge provers reproducibly", "evaluation/run_benchmarks.py"],
    ["FR8", "A user interface demonstrates the complete flow", "frontend (web app and adapter)"],
  ], [800, 5600, 2600], { size: 19 }),
  S("4.2 Non-Functional Requirements"),
  ...tbl("Table 4.2: Non-functional requirements", ["Category", "Requirement"], [
    ["Privacy", "The proof reveals nothing beyond membership, even to a verifier that knows the whole batch"],
    ["Transparency", "No trusted setup and no secret system parameters"],
    ["Security", "Verifier-fixed parameters; malformed proofs rejected without crashing; soundness and security level stated with their status"],
    ["Performance", "Proving and verification in milliseconds on a laptop core for 128 credentials"],
    ["Reproducibility", "One command reproduces every measurement, table and chart from raw records"],
    ["Honesty of claims", "A difference is reported only when its 95% confidence interval excludes zero"],
    ["Portability", "Runs on Linux and Windows via WSL2; the demo needs no Rust installation"],
  ], [2000, 7000]),
  S("4.3 Hardware and Software Requirements"),
  ...tbl("Table 4.3: Hardware and software used", ["Item", "Development and measurement platform", "Minimum for the demonstration"], [
    ["Processor", "Intel Core i5-8250U, 1.6 GHz, 4 cores / 8 threads", "Any 64-bit x86 processor"],
    ["Memory", "8 GB", "4 GB (8 GB recommended)"],
    ["Operating system", "Windows 10 with WSL2, Ubuntu 24.04, kernel 6.18", "Windows 10 2004+ with WSL2, or Linux"],
    ["Rust toolchain", "rustc 1.97.1, Winterfell 0.13.1", "Not needed (bundled static binaries)"],
    ["Node.js", "18 and 23", "20 or 22 LTS recommended"],
    ["Ethereum tools", "Hardhat 2.29, ethers 6.17, Solidity 0.8.24", "Installed by the setup script"],
    ["Front end", "React 18.3, Vite 5.4, Tailwind CSS 3.4, Recharts 2.15", "Prebuilt; any current browser"],
    ["Analysis", "Python 3 (standard library only)", "Not needed"],
  ], [1800, 3900, 3300], { size: 19 }),
  S("4.4 System Architecture"),
  P("The system has three roles and one shared component (Fig 1.1). The **issuer** generates the credentials, builds the tree, publishes the root and delivers each credential and its path to its holder off-chain. The **CredentialRegistry** contract on Ethereum stores the current root, accepts updates only from the issuer's address, and emits an event per update; it verifies no proofs. The **holder** generates a proof from its private witness. The **verifier** reads the root from the contract, fixes the tree depth and proof parameters from its own configuration, never from the proof, optionally issues a session identifier, and verifies the proof off-chain."),
  P("Verification is off-chain by design. A STARK verifier on the EVM would cost far more gas than a root lookup, and the trust anchor only needs to provide an agreed root. The contract therefore holds 32 bytes per batch, and publishing a root costs one storage write and one event."),
  S("4.5 Threat Model"),
  P("**Soundness:** a prover that does not know a witness for the root and depth must be rejected, even if it chooses every byte of the proof adversarially. **Zero knowledge:** the verifier must learn nothing beyond membership, even though it sees the whole proof and knows the entire batch, all 2^d credentials and their positions. This covers an issuer acting as verifier, and colluding verifiers. **Replay resistance** holds when verifiers issue fresh session identifiers. Timing and cache side channels on the prover are out of scope, as are selective disclosure, holder binding, one-time use and revocation of a single credential. Publishing a new root invalidates all proofs for the old batch."),
  S("4.6 Module Design"),
  ...tbl("Table 4.4: Software modules", ["Module", "Language", "Responsibility"], [
    ["merkle-core", "Rust", "Rescue hash, Merkle path checking, witness file format and validation"],
    ["issuer", "Rust", "Generates credentials and the tree; writes root.json (public) and witness_i.json (private)"],
    ["prover-verifier", "Rust", "AIR, provers and verifiers for every mode, the zero-knowledge module, the command-line tool"],
    ["ethereum", "Solidity, JavaScript", "CredentialRegistry contract, deploy / publish / fetch scripts, contract tests"],
    ["evaluation", "Python, Bash", "Benchmark harness, end-to-end protocol test, fixtures, original implementation for comparison, results"],
    ["frontend", "JavaScript (React, Node.js)", "Demonstration web app and the local adapter that runs the binaries and Hardhat scripts"],
    ["demo", "Bash, JavaScript", "Setup, start, stop and self-test scripts; packaged binaries"],
  ], [1800, 2000, 5200], { size: 19 }),
  P("The prover-verifier exposes several modes so that each change can be measured in isolation (Table 4.5). Only the zk mode is zero knowledge; the others are kept as reference configurations."),
  ...tbl("Table 4.5: Proving modes", ["Mode", "Zero knowledge", "Low-degree test", "Purpose"], [
    ["baseline", "No", "FRI, folding factor 8", "Unmodified reference STARK"],
    ["folded", "No", "FRI, folding factor 16", "Earlier optimization candidate, kept for comparison"],
    ["optimized", "No", "DEEP polynomial sent in full (depth ≤ 31)", "Fastest non-zero-knowledge configuration"],
    ["zk", "Yes", "Masked batched polynomial sent in full", "The privacy-preserving mode"],
    ["split, folded-default", "No", "FRI 8 or 16", "Ablations: one change at a time"],
  ], [1700, 1400, 3100, 2800], { size: 19 }),
  S("4.7 Development Methodology"),
  P("The project followed the workflow of Fig 4.1. The first step was not optimization but measurement: the original memory figure of 35 MB turned out to be the memory of cargo itself rather than of the prover (about 3.7 MB), proof size was found to depend on the witness, and an earlier 20% speed-up was within noise. Every later change was kept only if a paired measurement established a gain, and every security claim is backed by a test or a proof."),
  ...fig(A("diagrams", "workflow.png"), 6.4, "Fig 4.1: Project workflow, from reproducing the baseline to the demonstrator."),
  S("4.8 Demonstration Architecture"),
  P("For demonstration, a React single-page application talks to a small local Node.js adapter, which runs the project's own Rust binaries and Hardhat scripts and reads the root back from the chain (Fig 4.2). Everything listens on 127.0.0.1 only. The browser never handles witnesses directly, and state-changing blockchain actions require an explicit confirmation."),
  ...fig(A("diagrams", "demo_architecture.png"), 6.4, "Fig 4.2: Architecture of the demonstration application."),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 5: CRYPTOGRAPHIC METHODOLOGY
// ------------------------------------------------------------------------------------------------
const ch5 = [
  CH(5, "Cryptographic Methodology"),
  S("5.1 The Relation"),
  P("Let F be the prime field of order p = 2^128 − 45·2^40 + 1. For public inputs (rt, d, σ), the root, the depth and an optional session identifier, the relation is"),
  centre(run("R = { ((rt, d, σ), (v, i, path)) :  Root_d(ℓ_v, i, path) = rt },", { italics: true }), { after: 120 }),
  P("where ℓ_v = Rescue(v0, v1, 0, 0), i < 2^d is the leaf index, and Root_d recomputes the root from the leaf, the index bits and the d siblings. The session identifier does not change the relation; it enters the Fiat-Shamir transcript, so a proof made for one session fails in every other. In the implementation each credential component is a uniformly random 64-bit value, giving each credential 128 bits of entropy."),
  S("5.2 Arithmetization (AIR)"),
  P("The trace has 7 columns and n = 8(d + 1) rows (Fig 5.1). Columns 0 to 5 hold the Rescue state of width 6 (rate 4, capacity 2, S-box exponent α = 5). Each hash takes 7 round rows and one row that loads the next path node. Six transition constraints of degree 5 enforce a Rescue round in round rows; in loading rows they keep or swap the accumulated digest according to the index bit in column 6 and reset the capacity. A degree-2 constraint makes the bit binary in loading rows. Six assertions fix the root at the last row, the zero-extension of the leaf at row 0, and the capacity resets. Round constants and the round/loading flag are periodic columns of period 8. The composition polynomial is"),
  centre(run("Q(X) = Σ_j α_j · C_j( T(X), T(gX) ) / Z_j(X),", { italics: true }), { after: 120 }),
  P("which is a polynomial exactly when the constraints hold on the trace domain H. All challenges lie in F; there is no field extension, and one out-of-domain point is used."),
  ...fig(A("diagrams", "trace_layout.png"), 6.0, "Fig 5.1: Layout of the execution trace at depth 7: 8 hashes of 8 rows each.", { maxH: 6.6 }),
  S("5.3 Leakage of Unmasked Proofs"),
  P("Given a candidate credential and the batch, every entry of the honest trace is determined, apart from the free cells of the index column. An unmasked proof opens rows of the trace's low-degree extension at s query positions and at z and gz. A batch-aware verifier can therefore recompute the extension of each of the 128 candidate traces and check which one agrees with the opened values (Fig 5.2). The project test verifier_who_knows_the_batch_can_identify_the_holder runs this attack against the non-zero-knowledge modes and identifies the holder."),
  ...fig(A("diagrams", "leakage.png"), 6.4, "Fig 5.2: The identification attack on unmasked proofs, and its failure against the zk mode."),
  P("A narrower leak concerned the index column alone. It originally repeated the index bit across each 8-row cycle, so its opened evaluations determined the index (test leaf_index_is_not_recoverable_from_the_index_column). The non-zero-knowledge modes now constrain column 6 only where the bit is read and fill the other rows with pseudorandom values derived deterministically from the witness. This defeats the column attack but not the full-trace attack, because the Rescue state columns remain deterministic. Only masking every committed polynomial, as below, gives zero knowledge."),
  S("5.4 The Zero-Knowledge Construction"),
  P("The zk mode instantiates the recipe of Haböck and Al Kindi [8]. Fig 5.3 shows the protocol; the steps are as follows."),
  SS("5.4.1 Trace randomization"),
  P("Each trace column is interpolated to T_i with deg T_i < n, a random r_i with deg r_i < h is sampled, and the prover commits to T̃_i(X) = T_i(X) + Z_H(X)·r_i(X), where Z_H(X) = X^n − 1 vanishes on H. On the trace rows nothing changes, so the AIR still holds; everywhere the verifier looks, the values are uniformly random as long as the number of opened points does not exceed the mask size."),
  SS("5.4.2 The shifted mask column"),
  P("Opening the quotient at a query x reveals a value that depends on the trace at x and at gx, and the row at gx is generally not opened. In [8] this is handled by doubling every trace mask to cover the translates by g, which requires 2(s + 1) ≤ h ≤ |H|. We instead commit one extra uniform column m, mentioned by no constraint, with deg m < h_m, and use Q'(X) = Q(X) + m(gX). At a query x whose neighbour gx is not opened, m(gx) acts as a one-time pad on Q(x). Each trace mask then covers only the query set, z and gz, and the shifted points are covered once, by m. This cannot help a cheating prover, because m(gX) is a polynomial, so Q' is a polynomial exactly when Q is. We did not find this device in [8] or other sources we examined, but we have not surveyed production provers' code, and we do not claim it is new."),
  SS("5.4.3 Quotient chunks and the batching mask"),
  P("Following the canonical decomposition of [8], Q' is cut into k chunks of length n, and each chunk receives telescoping masks ρ_j that cancel when the chunks are recombined. Before the batching weights are drawn, the prover commits to a fully random polynomial R with L = n + h − 1 coefficients. After receiving the out-of-domain point z and the weights, it forms the DEEP batch B from all masked columns and chunks and sends f = R + B in full. Because the length of f is fixed, the degree bound is enforced without FRI folding; the verifier's check of f at the queried rows is FRI's final check with zero folding rounds. Revealing the whole batched polynomial is covered by Lemma 2 and Remark 3 of [8]."),
  SS("5.4.4 Verification"),
  P("The verifier replays the Fiat-Shamir transcript, checks both Merkle multiproofs at the query set, checks that the composition evaluated on the claimed out-of-domain values plus m(gz) equals the recombined chunks at z, and checks that f(x) = R(x) + B(x) at every queried x. It rejects z in H; unlike [8], it does not exclude z in D, which is why perfect HVZK is not claimed (Section 5.6)."),
  ...fig(PF("fig_protocol.png"), 6.4, "Fig 5.3: The interactive protocol underlying the zk mode. All verifier messages are derived non-interactively from a Blake3 transcript seeded with the root, the session identifier and the parameters."),
  ...tbl("Table 5.1: Correspondence with Haböck and Al Kindi [8]", ["Element", "In [8]", "In this project", "Relation"], [
    ["Trace randomization", "w + v_H·r (Protocol 1)", "T_i + Z_H·r_i, deg r_i < h", "Same"],
    ["Shifted openings", "Factor 2 in the mask size", "Auxiliary column m, Q' = Q + m(gX)", "Not in [8]"],
    ["Quotient split", "Canonical split, telescoping masks", "Chunks of length n, masks ρ_j", "Same (re-indexed)"],
    ["Batching mask", "R committed before the batching randomness", "R with L = n + h − 1 coefficients", "Same"],
    ["Batching randomness", "Powers of one λ", "Independent weights a_i, c_j", "Variant"],
    ["Low-degree test", "FRI (Protocol 2)", "f sent in full, checked at the queries", "Covered by Lemma 2"],
    ["DEEP point", "z outside D and H", "z rejected only if in H", "Weaker"],
    ["ZK result", "Perfect HVZK", "Statistical HVZK", "Weaker"],
  ], [2000, 2600, 2900, 1500], { size: 19 }),
  S("5.5 Parameters"),
  P("The number of queries s is chosen for about 83 conjectured bits at blowup 8; the masks then have one coefficient more than the points each must cover, h = s + 3, h_m = 2s + 3 and h_ρ = s + 2. Masking raises the code rate, so the zk mode needs more queries than the non-zero-knowledge modes (37 instead of 28 at depth 7). Table 5.2 lists the parameters per depth. The zk mode supports depth 7 and above."),
  ...tbl("Table 5.2: Zero-knowledge parameters per tree depth (|D| = 8n)", ["d", "n", "|D|", "s", "h", "h_m", "h_ρ", "L", "rate", "k", "conj./LDR/UDR bits"], [
    ["7", "64", "512", "37", "40", "77", "39", "103", "0.201", "8", "84 / 41 / 27"],
    ["15", "128", "1,024", "32", "35", "67", "34", "162", "0.158", "7", "84 / 42 / 25"],
    ["31", "256", "2,048", "30", "33", "63", "32", "288", "0.141", "6", "83 / 42 / 24"],
    ["63", "512", "4,096", "29", "32", "61", "31", "543", "0.133", "6", "83 / 42 / 23"],
  ], [500, 600, 800, 500, 500, 600, 600, 700, 800, 500, 1700], { size: 19, align: Array(11).fill(R) }),
  P("**Where the shifted column matters.** At depth 7, doubling every trace mask as in [8] would need s = 54 queries and h = 110 coefficients, which exceeds |H| = 64 and violates the recipe's own bound h ≤ |H|; the evaluation domain would have to grow from 512 to 1,024 points. With the shifted column the domain stays at 512 points. At depths 15 to 63 the analytical advantage is marginal. The doubled-mask alternative was computed analytically and not implemented."),
  P("**Security sensitivity.** Raising the conjectured target to 100 bits at depth 7 needs blowup 16 (s = 30, 101 / 50 / 26 bits); with blowup 8 it would need s = 47 and no longer fits the domain. 128 bits is not reachable with this field and formula. These are analytical results; the implemented parameters were not changed."),
  S("5.6 Security Analysis"),
  P("**Completeness** follows because masking leaves the trace on H unchanged and the telescoping masks cancel. **Soundness:** the masks are polynomials, so a cheating prover gains nothing from them, and the fixed length of f enforces the degree bound; the security level is estimated from the conjectured formula and Winterfell's proven-bound estimator, not proved for the modified protocol. **Honest-verifier zero knowledge** of the interactive protocol is proved, statistical rather than perfect, following the lemma structure of [8], and a simulator that produces accepting transcripts without the witness is implemented and tested. **Non-interactive zero knowledge** in the random-oracle model is argued; two steps, the entropy argument for the unsalted leaves and the oracle programming, remain informal. In the implementation the masks come from a ChaCha20 stream, so zero knowledge there is computational. Fresh randomness per proof is essential: reusing masks breaks zero knowledge."),
  ...tbl("Table 5.3: Status of the security properties of the zk mode", ["Property", "Status"], [
    ["HVZK of the IOP", "Proved, statistical"],
    ["Perfect HVZK", "Not achieved (DEEP points in D are not excluded)"],
    ["NIZK in the random-oracle model", "Argued; leaf hiding and oracle programming informal"],
    ["Unlinkability of a holder's proofs", "Follows from NIZK, given fresh masks"],
    ["Credential-tree secrecy", "Relies on credential entropy (128 bits here); leaves are unsalted"],
    ["Soundness", "Structural argument; level estimated, not proved"],
    ["Security level", "84 conjectured / 41 proven bits at depth 7; not production-grade"],
    ["Replay resistance", "Only with a session identifier"],
    ["Side channels", "Out of scope"],
  ], [3600, 5400]),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 6: IMPLEMENTATION
// ------------------------------------------------------------------------------------------------
const ch6 = [
  CH(6, "Implementation"),
  S("6.1 Technology Stack"),
  ...tbl("Table 6.1: Technologies used", ["Layer", "Technology", "Use in the project"], [
    ["Proof system", "Rust 1.97.1, Winterfell 0.13.1", "AIR, provers, verifiers; field arithmetic, FFT and Merkle crates"],
    ["Hashing", "Rescue-XLIX, Blake3", "Credential tree and in-proof hashing; STARK commitments and transcript"],
    ["Randomness", "rand 0.8, rand_chacha 0.3", "Mask generation (ChaCha20), credential generation"],
    ["Smart contract", "Solidity ^0.8.24 [37]", "CredentialRegistry"],
    ["Blockchain tooling", "Hardhat 2.29 [38], ethers 6.17 [39]", "Local chain, deployment, scripts, contract tests"],
    ["Front end", "React 18.3 [40], Vite 5.4, Tailwind CSS 3.4, Recharts 2.15, lucide-react", "Demonstration web app"],
    ["Adapter", "Node.js (built-in http and child_process)", "Local JSON API that runs binaries and scripts"],
    ["Evaluation", "Python 3 standard library, Bash", "Benchmark harness, statistics, charts, end-to-end test"],
    ["Platform", "WSL2 Ubuntu 24.04 on Windows 10", "Development and all measurements"],
  ], [1800, 3200, 4000], { size: 19 }),
  S("6.2 Rust Workspace"),
  P("The workspace has three crates. merkle-core implements Rescue, Merkle path checking and the witness format, including validation that every value is a canonical field element. issuer generates a batch from a seed, writes root.json and one witness_i.json per requested holder, and prints the root limbs. prover-verifier contains the AIR (air.rs), the provers and verifiers of the non-zero-knowledge modes, compact commitment storage (compact.rs), measurement instrumentation (heap.rs, memory.rs, stages.rs), and the zero-knowledge module (zk/). Its command-line tool offers prove, verify and bench subcommands and prints one JSON record per run; it exits with 0 for an accepted proof, 1 for a rejected one, and 2 for invalid input."),
  P("**Library integration.** Winterfell's Prover::generate_proof has no extension point for extra committed polynomials, masked batching, or omitting the composition opening at gz. The zk mode therefore reuses Winterfell's public crates (field arithmetic, FFT, Merkle trees, random coin and the Air trait) and implements its own prover, verifier, constraint evaluator and proof format, without forking the library. The non-zero-knowledge modes use Winterfell unchanged, and a test checks that the compact-storage prover produces byte-for-byte the same proof as Winterfell's default."),
  S("6.3 Prover Optimizations"),
  P("The stage profile (Section 8.5) showed that Rescue dominates proving: constraint evaluation is about 46% of proving and trace building adds about a third on top, while FRI is under 3%. The optimizations therefore target arithmetic and memory first."),
  ...tbl("Table 6.2: Optimizations kept after measurement (depth 7)", ["Optimization", "What it does", "Measured effect"], [
    ["Exact Rescue arithmetic", "MDS product accumulated in 256 bits with one reduction per row; inverse S-box by an addition chain", "Trace + prove −14.0% [−15.2, −10.7]"],
    ["Compact commitment storage", "Merkle levels near the leaves hashed but not stored, recomputed for queried rows; rows at exact width", "Peak heap −34% to −36%; proofs byte-identical"],
    ["No FRI folding layer (optimized mode)", "DEEP polynomial (degree ≤ 254 up to depth 31) sent as FRI's remainder", "Proof −18.0%; verification −42%"],
    ["Fat LTO, one codegen unit", "Whole-program optimization", "Included in all measured builds"],
  ], [2500, 4000, 2500], { size: 19 }),
  P("Changes without an established gain were not adopted: folding factor 16 did not speed up proving and made verification about 78% slower; the concurrent feature, x86-64-v3 code generation and static linking showed no established gain; Blake3-192 commitments would have saved 10.4% of proof size at the cost of reducing collision resistance from 128 to 96 bits, a trade-off we left to the team and did not adopt."),
  S("6.4 Verifier Hardening"),
  P("While building the non-zero-knowledge modes we found integration flaws that apply to any application of a STARK library. All are fixed and covered by tests."),
  ...tbl("Table 6.3: Integration flaws found and fixed", ["Flaw in the original verifier", "Consequence", "Fix"], [
    ["Accepted the security parameters declared in the proof", "A proof with 2 queries verified", "The verifier fixes its own parameters"],
    ["Tree depth not enforced", "Proofs for another depth accepted", "Depth fixed by the verifier"],
    ["First hash not constrained to be a leaf", "Any hash input accepted as a credential", "Boundary assertion on the leaf"],
    ["Non-canonical field encodings reduced silently", "Several encodings of one root", "Values ≥ p rejected"],
    ["Hostile length prefixes", "A flipped bit could request 10 GB and abort the process", "Every length checked before decoding"],
    ["Unread FRI partition field", "A second valid encoding of a proof", "Expected value required"],
    ["Leaf index recoverable from column 6", "Holder's position revealed", "Column constrained only where read; other rows pseudorandom"],
  ], [3200, 2900, 2900], { size: 19 }),
  P("A sweep that flips every byte of a proof with three bit patterns, over 139,761 corrupted proofs in three modes, accepts none and aborts none. The zk proof has a fixed, canonical layout: every length is checked before allocation, and a decoded proof must re-encode to the same bytes."),
  S("6.5 Smart Contract"),
  P("The CredentialRegistry contract is deliberately minimal. It stores one bytes32 root, allows only the deploying issuer to update it, and emits an event for each update. It contains no proof or credential logic."),
  ...code([
    "// SPDX-License-Identifier: MIT",
    "pragma solidity ^0.8.24;",
    "contract CredentialRegistry {",
    "    address public immutable issuer;",
    "    bytes32 public currentRoot;",
    "    event RootPublished(bytes32 indexed root, uint256 timestamp);",
    "    error NotIssuer();",
    "    modifier onlyIssuer() { if (msg.sender != issuer) revert NotIssuer(); _; }",
    "    constructor() { issuer = msg.sender; }",
    "    function publishRoot(bytes32 root) external onlyIssuer {",
    "        currentRoot = root;",
    "        emit RootPublished(root, block.timestamp);",
    "    }",
    "    function getRoot() external view returns (bytes32) { return currentRoot; }",
    "}",
  ]),
  P("The two 128-bit limbs of the Rescue root are packed into the bytes32 value, each limb in little-endian order (ethereum/scripts/rootCodec.js). Values at or above p are rejected on both sides. The scripts deploy.js, publishRoot.js and fetchRoot.js deploy the contract, publish a root from root.json and read it back as limbs. Publishing the first root used 45,708 gas in the recorded end-to-end run on the local Hardhat network, a single observation rather than a benchmark; verification costs no gas because it is off-chain."),
  S("6.6 Front End and Local Adapter"),
  P("The demonstration application has four pages: Dashboard, Credential & Batch, ZK Proof and Benchmark Results. It is a React single-page app built with Vite and styled with Tailwind CSS; charts use Recharts. The browser talks only to the local adapter (frontend/server/index.cjs), which serves the built app and offers the JSON API of Table 6.4. The adapter runs the Rust binaries with execFile and a 120-second timeout, runs Hardhat scripts with npx hardhat run --network localhost, reads the root from the contract with ethers, and serializes operations so that two cannot run at once."),
  ...tbl("Table 6.4: Adapter API", ["Endpoint", "Action"], [
    ["GET /api/status", "Binaries found, chain and contract status, batch, last proof and verification"],
    ["GET /api/credentials", "The three demonstration credentials and whether they are issued"],
    ["POST /api/batch/issue", "Run the issuer: depth-7 batch of 128 credentials with a fixed seed"],
    ["POST /api/ethereum/deploy", "Deploy CredentialRegistry (requires confirm: true)"],
    ["POST /api/ethereum/publish", "Publish the batch root (requires confirm: true)"],
    ["POST /api/proof/generate", "Generate a zk-mode proof for a chosen credential"],
    ["POST /api/proof/verify", "Verify against the root from the registry, or the issuer's root file if the registry is empty, and report which"],
    ["GET /api/benchmarks", "List recorded benchmark runs and their summaries (read-only)"],
  ], [3000, 6000], { size: 19 }),
  ...fig(A("screenshots", "01_dashboard.png"), 6.2, "Fig 6.1: Dashboard after a complete run: adapter, binaries, chain, contract, batch and latest proof."),
  ...fig(A("screenshots", "02_credential_batch.png"), 6.2, "Fig 6.2: Credential & Batch page: issuing the batch, deploying the registry and publishing the root."),
  ...fig(A("screenshots", "04_zk_proof_verified.png"), 6.0, "Fig 6.3: ZK Proof page: a zero-knowledge proof generated and accepted against the root read from the registry.", { maxH: 7.2 }),
  ...fig(A("screenshots", "05b_benchmarks_top.png"), 6.2, "Fig 6.4: Benchmark Results page, reading the recorded measurements."),
  S("6.7 Demonstration Package"),
  P("Because the project does not build natively on Windows (a source file is named aux.rs, a reserved file name there), the demonstration targets Linux and WSL2. The prover binaries were built as statically linked x86-64 Linux executables (target x86_64-unknown-linux-musl), so the laptop needs no Rust installation. The package contains the full source, these binaries, the prebuilt web app and the compiled contract; the Ethereum tool packages are installed by a setup script with npm ci. Scripts set up, start, stop and self-test the demonstration. The package was tested by extracting it into an empty folder and running the whole sequence; the details are in the separate Laptop Setup and Execution Guide."),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 7: TESTING
// ------------------------------------------------------------------------------------------------
const ch7 = [
  CH(7, "Testing and Verification"),
  P("Testing has three layers: unit and property tests of the Rust crates and the contract, an end-to-end protocol test on a local chain, and an automated check of the demonstration application. Static checks were run as well: cargo fmt --check and cargo clippy with warnings treated as errors, for every measurement feature, were clean."),
  S("7.1 Unit and Integration Tests"),
  ...tbl("Table 7.1: Automated test suites", ["Suite", "Tests", "What is covered"], [
    ["issuer", "5", "Batch generation, seeding, witness output"],
    ["merkle-core", "10", "Rescue, Merkle paths, witness validation and canonical encoding"],
    ["prover-verifier, unit", "5", "Internal helpers"],
    ["prover-verifier, correctness", "20", "Every mode proves and verifies; wrong roots, depths, sessions and corrupted proofs rejected; byte-identical compact storage; parameter pinning"],
    ["prover-verifier, zero knowledge", "16", "Simulator, identification attack fails, fresh masks, alternative-witness reproduction of a transcript, mask and degree bounds"],
    ["Contract (Hardhat)", "7", "Deployment, issuer-only publishing, events, root reads"],
    ["Total", "63", "56 Rust tests and 7 contract tests, all passing"],
  ], [2700, 900, 5400], { size: 19, align: [undefined, R] }),
  P("Two zero-knowledge tests deserve mention. The simulator test produces an accepting transcript with no witness at all. A second test takes a real proof made by one holder and finds masks for a different holder that reproduce exactly the same transcript, which shows concretely that the transcript does not determine the holder. The identification attack of Section 5.3 is run against every mode: it succeeds on the non-zero-knowledge modes and finds no candidate in the zk mode."),
  S("7.2 End-to-End Protocol Test"),
  P("The script evaluation/run_e2e.sh starts a Hardhat node, deploys the registry, issues a batch, publishes its root, fetches the root back from the chain, then proves and verifies against the fetched root and checks every rejection case. Every check prints PASS or FAIL, and the script fails on any FAIL. All checks passed in the recorded run, including the zk mode."),
  ...tbl("Table 7.2: End-to-end test cases", ["Case", "Expected", "Result"], [
    ["Valid proof (baseline, folded, optimized, zk) against the fetched root", "Accept", "Pass"],
    ["Wrong root", "Reject", "Pass"],
    ["Swapped root limbs", "Reject", "Pass"],
    ["Wrong depth", "Reject", "Pass"],
    ["Wrong mode", "Reject", "Pass"],
    ["Corrupted proof", "Reject", "Pass"],
    ["Tampered witness", "Rejected by the prover", "Pass"],
    ["Non-canonical witness", "Rejected", "Pass"],
    ["Session-bound proof in another session", "Reject", "Pass"],
    ["Old batch's proof after root rotation", "Reject", "Pass"],
  ], [5200, 2000, 1800], { size: 19 }),
  S("7.3 Robustness: Corrupted Proofs"),
  P("Every byte of a proof was corrupted with three bit patterns in the baseline, folded and optimized modes, 139,761 proofs in all. None was accepted and none crashed the verifier. The sweep is what revealed the hostile-length aborts and the unread partition field of Table 6.3. The zk proof format is covered by the test every_corrupted_byte_is_rejected_without_a_crash."),
  S("7.4 Demonstration Self-Test"),
  P("demo/selftest.mjs drives the running demonstration through its API. It was run on the packaged demo after a fresh extraction; the output was:"),
  ...code([
    "PASS  app responds",
    "PASS  prover binaries found",
    "      chain: running",
    "PASS  issue demo batch (128 credentials)  - root limb0 320853924902...",
    "PASS  deploy CredentialRegistry  - 0x5FbDB2315678afecb367f032d93F642f64180aa3",
    "PASS  publish root on-chain  - gas 45720",
    "PASS  generate zero-knowledge proof  - 19527 bytes, 3.3 ms",
    "PASS  verify proof  - root from: Ethereum registry",
    "PASS  benchmark results readable  - default run 20261109T175338Z",
    "ALL CHECKS PASSED - the demo is ready.",
  ]),
  P("The command-line sequence was also checked with the packaged binaries: a proof for holder 42 of a fresh batch verified against its root, and the same proof was rejected against a different root."),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 8: RESULTS
// ------------------------------------------------------------------------------------------------
const ch8 = [
  CH(8, "Experimental Evaluation and Results"),
  S("8.1 Experimental Setup"),
  P("**Platform.** Intel Core i5-8250U (1.6 GHz), WSL2 kernel 6.18.54, rustc 1.97.1, release builds with fat LTO and one codegen unit, Winterfell 0.13.1, one pinned core. Unless stated otherwise, numbers come from run 20261109T175338Z."),
  P("**Configurations.** *Original*: the pre-optimization implementation, rebuilt from the project archive with only its measurement entry point replaced, so that it is measured under identical definitions (FRI folding 8, remainder degree 31, 28 queries, blowup 8). *Optimized*: the non-zero-knowledge optimized mode (28 queries, blowup 8). *ZK*: the zk mode with the parameters of Table 5.2 (37 queries at depth 7, blowup 8). None uses grinding or a field extension."),
  S("8.2 Metrics and Statistical Method"),
  ...tbl("Table 8.1: Metrics", ["Metric", "Definition"], [
    ["Proving only", "Median of 30 warm prove calls in a process, excluding trace construction"],
    ["Trace build + proving", "Warm median trace-construction time plus proving only"],
    ["Verification", "Median of 100 timed calls after 10 warm-ups, measured over 30 witnesses"],
    ["Proof size", "Serialized bytes, over 30 witnesses (query positions depend on the witness)"],
    ["Peak heap", "Peak live bytes through the global allocator during the first proof (instrumented build)"],
    ["Peak RSS", "VmHWM right after the first proof: the whole process, mostly the program image"],
  ], [2500, 6500], { size: 19 }),
  P("Each configuration runs in 15 fresh processes in an order that rotates every run and reverses on odd runs, so that background noise affects all configurations alike. For each pair we report the median of the paired differences as a percentage of the control median, with a 95% percentile-bootstrap interval (10,000 resamples, fixed seed) [36]. A difference is called established only when the interval excludes zero. One command, python3 evaluation/run_benchmarks.py, builds every configuration, runs all experiments and regenerates every table and chart from the raw records."),
  S("8.3 Cost of Zero Knowledge at Depth 7"),
  ...tbl("Table 8.2: Medians at depth 7 (128 credentials)", ["Metric", "Original", "Optimized", "ZK"], [
    ["Trace build (µs)", "810.7", "569.1", "567.4"],
    ["Proving only (µs)", "1,875.4", "1,675.0", "2,061.3"],
    ["Trace build + proving (µs)", "2,686.0", "2,244.3", "2,628.8"],
    ["Verification, 30 witnesses (µs)", "214.7", "122.7", "158.8"],
    ["Proof size, 30 witnesses (bytes)", "15,799", "12,824", "19,045"],
    ["Peak proving heap (bytes)", "235,519", "150,770", "214,083"],
    ["Peak RSS after proving (bytes)", "3,665,920", "3,452,928", "3,801,088"],
    ["Security, conj. / LDR / UDR (bits)", "83 / 41 / 23", "83 / 41 / 23", "84 / 41 / 27"],
  ], [3600, 1800, 1800, 1800], { size: 20, align: [undefined, R, R, R] }),
  ...tbl("Table 8.3: Paired differences at depth 7 (median, 95% bootstrap interval)", ["Metric", "ZK vs optimized", "ZK vs original"], [
    ["Trace build", "0.0% [−0.7, +2.4]", "−29.9% [−31.2, −24.4]"],
    ["Proving only", "+22.0% [+21.0, +28.0]", "+9.9% [+7.4, +27.0]"],
    ["Trace build + proving", "+16.4% [+15.5, +22.4]", "−2.1% [−4.5, +9.1], not established"],
    ["Verification", "+28.6% [+27.2, +30.5]", "−25.1% [−29.5, −23.1]"],
    ["Proof size", "+48.2% [+45.3, +51.2]", "+19.7% [+18.0, +23.6]"],
    ["Peak heap (deterministic)", "+42.0%", "−9.1%"],
    ["Peak RSS", "+9.7% [+8.1, +10.7]", "+3.4% [+0.8, +4.5]"],
  ], [3000, 3000, 3000], { size: 20 }),
  P("Zero knowledge costs +16.4% end-to-end proving time, +28.6% verification time, +48.2% proof size and +42.0% heap relative to the optimized prover. Relative to the original implementation, the zero-knowledge prover is about as fast end to end (the difference is not established), verifies 25.1% faster and uses 9.1% less heap, while its proofs are 19.7% larger. The cost comes from 37 instead of 28 queries, three more composition columns plus the batching mask, one extra trace column, and mask generation. Fig 8.1 normalizes each metric to the original implementation."),
  ...fig(PF("fig_depth7_relative.png"), 6.0, "Fig 8.1: Depth-7 medians relative to the original implementation (original = 1)."),
  ...fig(A("charts", "compare_prove_time.png"), 5.6, "Fig 8.2: Trace build + proving time at depth 7 for every configuration, with run-to-run spread."),
  S("8.4 Effect of the Optimizations (Non-Zero-Knowledge)"),
  P("Table 8.4 compares the optimized mode with the original implementation in the earlier run 20261109T134412Z, which measured the non-zero-knowledge configurations in more detail."),
  ...tbl("Table 8.4: Optimized mode against the original baseline, depth 7 (run 20261109T134412Z)", ["Metric", "Original baseline", "Optimized", "Difference [95% CI]"], [
    ["Trace build + proving, warm", "2,873.8 µs", "2,411.5 µs", "−14.0% [−17.4, −13.5]"],
    ["Proving only, warm", "2,012.1 µs", "1,806.7 µs", "−7.8% [−12.1, −7.3]"],
    ["Verification (30 witnesses)", "229.6 µs", "131.1 µs", "−42.2% [−44.7, −40.4]"],
    ["Proof size (30 witnesses)", "15,799 B", "12,824 B", "−18.2% [−19.7, −16.9]"],
    ["Peak proving heap", "235,519 B", "150,770 B", "−36.0%"],
    ["Peak RSS, default build", "3,665,920 B", "3,342,336 B", "−8.8% [−9.7, −8.5]"],
  ], [2900, 2000, 1800, 2300], { size: 19, align: [undefined, R, R, R] }),
  P("The verification gain comes from removing the FRI folding layer. A sweep at depth 7 shows that verification grows with the folding factor, from 149.0 µs at factor 2 to 361.7 µs at factor 16, because the verifier interpolates a polynomial per query; with no layer it is about 118 to 143 µs across shapes (Fig 8.3). Folding factor 16, the original “optimized” setting, gave no proving-time gain at these sizes and was therefore replaced."),
  ...fig(A("charts", "sweep_verify_depth7.png"), 5.4, "Fig 8.3: Verification time at depth 7 for different FRI folding factors and remainder degrees."),
  S("8.5 Where the Proving Time Goes"),
  P("For the zk mode at depth 7, a stage-instrumented build gives a mean of 2,011 µs per proof: constraint evaluation 923 µs, composition low-degree extension 304 µs, trace low-degree extension 270 µs, composition commitment 138 µs and trace commitment 106 µs (Fig 8.4). Constraint evaluation, dominated by Rescue, is the largest single stage in every mode, which is why the optimization work targeted arithmetic rather than FRI."),
  ...fig(A("charts", "stages_zk_depth7.png"), 6.0, "Fig 8.4: Proving-time profile of the zk mode at depth 7."),
  S("8.6 Scaling with Tree Depth"),
  ...tbl("Table 8.5: Optimized (no ZK) → zk mode by tree depth (5 runs, one witness per depth)", ["Depth", "Trace + prove", "Verification", "Proof size", "Peak heap", "Queries", "Security"], [
    ["7", "2.242 → 2.633 ms", "121.4 → 160.6 µs", "12,693 → 19,141 B", "150,770 → 214,691 B", "37", "84 / 41 / 27"],
    ["15", "4.412 → 4.817 ms", "158.7 → 170.8 µs", "15,769 → 19,805 B", "294,116 → 369,709 B", "32", "84 / 42 / 25"],
    ["31", "8.860 → 9.342 ms", "215.1 → 219.4 µs", "19,739 → 22,283 B", "586,486 → 687,503 B", "30", "83 / 42 / 24"],
    ["63", "18.650 → 18.973 ms", "255.5 → 322.9 µs", "26,113 → 27,655 B", "1,220,728 → 1,362,049 B", "29", "83 / 42 / 23"],
  ], [700, 1600, 1600, 1600, 1900, 800, 1300], { size: 18 }),
  P("The masks are close to a fixed size, so the relative cost of zero knowledge falls as the trace grows; the proving overhead is below 2% at depth 63 (Fig 8.5 and Fig 8.6). Proving time and heap grow linearly with the trace length, while verification and proof size grow slowly. Depths 31 and 63 use generated paths, because trees with 2^31 or 2^63 leaves cannot be materialized; proving cost depends only on the path."),
  ...fig(PF("fig_scaling.png"), 6.2, "Fig 8.5: Proving time, verification time and proof size against tree depth."),
  ...fig(PF("fig_zk_overhead.png"), 3.6, "Fig 8.6: Relative overhead of the zk mode over the optimized mode, by depth."),
  S("8.7 Privacy and Soundness Checks"),
  P("Against the zk mode, the identification attack of Section 5.3 finds no candidate, and repeated proofs share no opened value. Wrong roots, a wrong credential, a tampered witness, another depth, another session and an altered batched polynomial are all rejected. These tests support the analysis of Section 5.6; they do not replace it."),
  S("8.8 Assessment Against the Objectives"),
  ...tbl("Table 8.6: Objective-wise assessment", ["Objective", "Status", "Evidence", "Limits"], [
    ["1. Eliminate trusted setup", "Achieved", "Hash-based STARK; no setup step", "—"],
    ["2. Reduce prover memory", "Achieved for memory; partial for the method", "Heap −36.0%; RSS −8.8% (default build)", "The saving comes from commitment storage, not witness partitioning; RSS is mostly program image"],
    ["3. Improve proving time", "Achieved for time; partial for batching", "Trace + prove −14.0%", "Gain is arithmetic; batching is Winterfell's existing multiproofs and DEEP"],
    ["4. Efficient verification, security, correctness, transparency", "Achieved", "Verification −42.2% (optimized), −25.1% (zk); seven flaws fixed; replay protection; zk mode", "ZK holds as stated in Table 5.3; security level not production-grade"],
    ["5. Evaluate against a baseline", "Achieved", "Paired benchmarks at 5 depths; CSV, JSON and charts", "One machine; generated paths at depths 31 and 63"],
    ["6. Zero knowledge (added)", "Achieved, with stated status", "HVZK proved; NIZK argued; attack fails; simulator", "NIZK not fully proved; perfect HVZK not achieved"],
  ], [2200, 1700, 2600, 2500], { size: 18 }),
  S("8.9 Context and Discussion"),
  P("Is zero knowledge affordable here? For this statement and these parameters, yes: at 128 credentials a zero-knowledge proof costs about 2.6 ms to produce, 0.16 ms to verify and 19 KB to transmit on a 2017 laptop core. Raising security to production levels would change these numbers (Section 5.5)."),
  P("Comparisons with other systems must be read with care. Ligerolight [11] benchmarks a Merkle authentication path with SHA-256, a bitwise hash that is very expensive inside a proof, while this project uses Rescue, which was designed for proofs; the statements, fields, security levels and hardware also differ. Our small proofs and fast prover reflect mainly the choice of hash and the small statement, not a better proof system, and no ranking is implied. Atapoor et al. [26] report a complete zero-knowledge STARK at 113 or 122 bits for a different statement. The fair conclusion is that this is a fast prototype for its own statement."),
  P("**Threats to validity.** All measurements come from one laptop CPU under WSL2, on one core; absolute times will differ elsewhere, and relative overheads, though more portable, are untested on other machines. Scaling uses one witness per depth. RSS at this scale is dominated by the program image, so allocator heap is the meaningful memory measure. The doubled-mask comparison and the security sensitivity are analytical."),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 9: SECURITY, PRIVACY, LIMITATIONS
// ------------------------------------------------------------------------------------------------
const ch9 = [
  CH(9, "Security and Privacy Analysis"),
  S("9.1 Properties by Mode"),
  ...tbl("Table 9.1: Security and privacy properties by mode", ["Property", "zk mode", "Other modes"], [
    ["Transparent setup", "Yes", "Yes"],
    ["Witness not disclosed directly", "Yes", "Yes"],
    ["Zero knowledge", "Yes, with the status of Table 5.3", "No"],
    ["Hiding from a verifier that knows the batch", "Yes (attack finds no candidate)", "No (attack identifies the holder)"],
    ["Hiding of the leaf position", "Yes", "Only against the column-6 attack, depth ≥ 7"],
    ["Unlinkability of a holder's proofs", "Yes, given fresh masks", "No"],
    ["Replay protection", "When a session identifier is used", "When a session identifier is used"],
    ["Perfect zero knowledge", "No", "No"],
  ], [3400, 2800, 2800], { size: 19 }),
  S("9.2 What the Design Protects"),
  bullet("**Credential privacy:** the verifier learns only that the holder knows some credential of the batch, even if the verifier issued the batch."),
  bullet("**Integrity of the anchor:** only the issuer's address can change the root, and every change is logged as an event."),
  bullet("**Verifier robustness:** parameters are fixed by the verifier, all inputs are checked for canonical encoding, and malformed proofs are rejected without crashing."),
  bullet("**Replay:** a proof bound to one session fails in every other."),
  S("9.3 Credential Guessing and Leaf Salting"),
  P("Fresh masks protect the proof transcript, not the credential tree. The leaves Rescue(v0, v1, 0, 0) are unsalted, so the public root and the sibling hashes each holder receives allow offline testing of guessed credentials. Here this is infeasible, because each credential carries 128 bits of entropy. Real credentials with structured, low-entropy contents, such as identifiers, names or grades, would need a random blinding element in the leaf, which requires changing the AIR's leaf assertion and has not been done. In the non-zero-knowledge modes any verifier can test a guessed credential directly against a proof."),
  S("9.4 Trust Assumptions"),
  P("The issuer must be trusted to put only genuine credentials into the batch, and to keep its Ethereum key secure, since that key controls the root. Holders must keep their witnesses secret: because there is no holder key, anyone who obtains a credential and its path can prove membership. Verifiers must use the root from the registry and their own parameters, as the provided verifier does."),
  S("9.5 Limitations"),
  ...numberedList([
    "**NIZK is not proved.** The argument rests on an informal entropy argument for unsalted leaves and on informal oracle programming.",
    "**Soundness is estimated, not proved,** for the modified protocol, and the security level (84 conjectured, 41 proven bits) is a research configuration, not production-grade.",
    "**Perfect HVZK is not achieved,** because DEEP points in D are not excluded.",
    "**Not succinct.** Sending the batched polynomial in full makes proof size linear in the trace length; folding with the same mask is compatible with [8] but not implemented.",
    "**The shifted mask column is an adaptation, not an established novelty,** and its benefit is analytical and confined to short traces.",
    "**Minimal credential model:** no holder key, attributes, nullifiers or per-credential revocation; leaves are unsalted.",
    "**Minimum depth 7** in the zk mode, and **one measurement platform**.",
    "**Local blockchain only;** nothing was deployed to a public network, and the contract does not verify proofs.",
  ]),
];

// ------------------------------------------------------------------------------------------------
// CHAPTER 10: CONCLUSION
// ------------------------------------------------------------------------------------------------
const ch10 = [
  CH(10, "Conclusion and Future Scope"),
  S("10.1 Conclusion"),
  P("This project built a transparent framework in which the holder of a credential from an Ethereum-anchored batch proves membership without revealing which credential it holds. The issuer publishes only a Rescue Merkle root to a minimal registry contract, and holders prove membership with a STARK that needs no trusted setup."),
  P("The work established that unmasked STARK membership proofs are not private: a verifier that knows the batch identifies the holder. The zero-knowledge recipe of Haböck and Al Kindi was instantiated on the public crates of an unmodified Winterfell library, with one adaptation for short traces that keeps the evaluation domain unchanged at depth 7. Statistical honest-verifier zero knowledge is proved and non-interactive zero knowledge is argued, with the remaining informal steps named."),
  P("Measured with paired, core-pinned runs and confidence intervals, the optimized prover is 14.0% faster, verifies 42.2% faster, produces 18.2% smaller proofs and uses 36.0% less heap than the original implementation. Zero knowledge costs +16.4% proving time and +48.2% proof size at 128 credentials, while remaining as fast end to end as the original implementation and verifying 25.1% faster than it; its relative cost falls with depth. A hardened verifier, an end-to-end test on a local chain, a demonstration application and a tested laptop package complete the system. The security level is adequate for a research prototype and is not claimed to be production-grade."),
  S("10.2 Future Scope"),
  ...numberedList([
    "Salted credential leaves and a complete proof of non-interactive zero knowledge.",
    "Exclusion of DEEP points in the evaluation domain, for perfect HVZK.",
    "FRI folding with the batching mask, for succinct proofs at large depths.",
    "Higher provable security through more queries, grinding, or a field extension.",
    "An implemented ablation of the masking alternatives, including the doubled-mask variant.",
    "Holder binding, nullifiers against reuse, attribute predicates and per-credential revocation.",
    "Evaluation on other processors, mobile devices and in the browser via WebAssembly.",
    "Deployment of the registry on a public test network and a study of on-chain verification cost.",
  ]),
];

// ------------------------------------------------------------------------------------------------
// REFERENCES AND APPENDICES
// ------------------------------------------------------------------------------------------------
const extraRefs = [
  "Solidity documentation, version 0.8.24. Online: https://docs.soliditylang.org/en/v0.8.24/.",
  "Hardhat documentation. Online: https://hardhat.org/docs.",
  "ethers.js v6 documentation. Online: https://docs.ethers.org/v6/.",
  "React documentation. Online: https://react.dev/.",
];
const references = [
  UNNUM("REFERENCES"),
  ...[...REFS, ...extraRefs].map((r, i) => new Paragraph({
    children: [run(`[${i + 1}]\t`), ...C.runs(r, { font: TNR })], alignment: AlignmentType.LEFT,
    indent: { left: 600, hanging: 600 }, tabStops: [{ type: TabStopType.LEFT, position: 600 }], spacing: { after: 100, line: 300 },
  })),
];

const appendixA = [
  UNNUM("APPENDIX A: COMMAND REFERENCE"),
  P("Build, test and run the project from the repository root on Linux or WSL2."),
  ...code([
    "cargo build --release                     # issuer and prover-verifier",
    "cargo test --workspace                    # 56 Rust tests",
    "(cd ethereum && npm ci && npx hardhat test)   # 7 contract tests",
    "",
    "target/release/issuer 7 0                 # batch of 128; witness for holder 0",
    "cd ethereum && npx hardhat node           # second terminal: local chain",
    "npm run deploy:local && npm run publish:root && npm run fetch:root",
    "",
    "target/release/prover-verifier prove --witness issuer/output/witness_0.json \\",
    "    --mode zk --proof-out proof.bin",
    "target/release/prover-verifier verify --proof proof.bin --mode zk --depth 7 \\",
    "    --root-limb0 <limb0> --root-limb1 <limb1>",
    "",
    "bash evaluation/run_e2e.sh                # full protocol and rejection cases",
    "python3 evaluation/run_benchmarks.py      # all measurements, tables and charts",
  ]),
  P("Demonstration package (see the Laptop Setup and Execution Guide):"),
  ...code(["bash demo/setup.sh", "bash demo/start_demo.sh", "node demo/selftest.mjs", "bash demo/stop_demo.sh"]),
];

// ------------------------------------------------------------------------------------------------
// DOCUMENT
// ------------------------------------------------------------------------------------------------
const border = { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 24 };
const pageProps = (fmt, start) => ({
  page: {
    size: { width: 11906, height: 16838 },
    margin: { top: 1440, bottom: 1440, left: 1800, right: 1440, footer: 600 },
    borders: { pageBorders: { display: "allPages", offsetFrom: "page", zOrder: "front" }, pageBorderTop: border, pageBorderBottom: border, pageBorderLeft: border, pageBorderRight: border },
    pageNumbers: { start, formatType: fmt },
  },
});
const pageFooter = () => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: TNR, size: 22 })] })] });
const emptyFooter = () => new Footer({ children: [new Paragraph({ children: [] })] });

const flat = (a) => a.flat(Infinity);
const doc = new Document({
  creator: "Project team",
  title: TITLE,
  description: "Major project final report",
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: TNR, size: 24 }, paragraph: { spacing: { line: 360 } } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: TNR, size: 32, bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 360 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: TNR, size: 28, bold: true }, paragraph: { spacing: { before: 280, after: 140 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: TNR, size: 24, bold: true, italics: true }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 2 } },
      { id: "FrontHeading", name: "Front Heading", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: TNR, size: 32, bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 360 }, keepNext: true } },
      { id: "FigureCaption", name: "Figure Caption", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: TNR, size: 22, bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 60, after: 240, line: 276 } } },
      { id: "TableCaption", name: "Table Caption", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: TNR, size: 22, bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 160, after: 100, line: 276 }, keepNext: true } },
    ],
  },
  numbering: C.numberingConfig(numRefsPlaceholder()),
  sections: [
    { properties: { ...pageProps(NumberFormat.DECIMAL, 1) }, footers: { default: emptyFooter() }, children: flat([...titlePage, ...certificate]) },
    { properties: { ...pageProps(NumberFormat.LOWER_ROMAN, 1), type: SectionType.NEXT_PAGE }, footers: { default: pageFooter() },
      children: flat([...declaration, ...acknowledgement, ...abstract, ...tocPage, ...lofPage, ...lotPage, ...abbreviations]) },
    { properties: { ...pageProps(NumberFormat.DECIMAL, 1), type: SectionType.NEXT_PAGE }, footers: { default: pageFooter() },
      children: flat([...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6, ...ch7, ...ch8, ...ch9, ...ch10, ...references, ...appendixA]) },
  ],
});
function numRefsPlaceholder() { return numRefs; }
function stripBreak(p) { return p; }

Packer.toBuffer(doc).then((b) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, b); console.log("wrote", OUT, "numbered lists:", numRefs.length); });
