# Revision log: manuscript version 1 → version 2 (20 November 2026)

**Trigger.** A full-text, equation-level reading of HK24 (ePrint 2024/1037, PDF of 20 February
2025), together with a re-reading of `prover-verifier/src/zk/*`, `air.rs`, `issuer/src/main.rs`,
and Winterfell 0.13.1's `winter-air/src/proof/security.rs`.

**Version 1** is preserved in `../_backup_v1_2026-11-19/`. No implementation file, benchmark
script, benchmark result, or frontend file was changed. The generator script
`paper_1/scripts/generate_assets.py` was extended; it still only reads recorded data.

| # | Location | Change | Why |
|---|---|---|---|
| R1 | Title | "A Shifted-Mask Construction and Its Measured Cost" → "Instantiation, Analysis, and Measured Cost" | The shifted column is a narrow adaptation, useful only for short traces, and its novelty is not established. It should not headline the paper |
| R2 | Abstract | Rewritten. The construction is now described as an instantiation of HK24's recipe, with the departure stated precisely: doubled masks would violate `h ≤ |H|` at depth 7. Added "we do not claim this device is new", "two steps remain informal", and "84/41 bits: research prototype, not production" | Overstated novelty and incomplete security framing in v1 |
| R3 | §I | New paragraph on HK24's findings: gaps in Plonky2, RISC Zero, and Triton, since patched; quotient decomposition as a source of mistakes. Contributions 2 and 3 reworded as instantiation and lemma-structure adaptation | Verified against the HK24 text (§1, footnote 2); v1's contribution 2 implied a new construction |
| R4 | §II-B | Rewritten with exact references: Protocol 1, Protocol 2 with Lemma 2 and Remark 3, eqs. (3) and (10), Section 4, Section 5, Theorems 4/6/7/8. The claim attributed to [hab22] ("a separate blinding polynomial must be added") was replaced by HK24's own statement that an earlier version of [hab22] misinterpreted the masking step | v1 relied on project notes and a search snippet; the PDF is now the source |
| R5 | §II-B | The description of ASK24 was changed from "apply the recipe [of HK24]" to "construct a zero-knowledge STARK-based signature …", with 113/122-bit parameter sets "as reported". Added that Winterfell's estimator implements ASK24's theorems | The "applies HK24" claim came from project notes and was not verified; the estimator link was verified in Winterfell's source |
| R6 | §II-C | zk-creds now described as using "general-purpose zkSNARKs so that issuers need not hold signing keys". Kuznetsov et al.: "recursively aggregated … against path length" → "an aggregation scheme … evaluated on Ethereum block data". Ligerolight: "SHA-256 … circuit-based" removed; now "benchmarked on a Merkle authentication path" | Restricted to what the verified abstracts state |
| R7 | §II-D (Gap) | Rewritten. The claim of a new technique is removed; the gap is stated as instantiation, the short-trace regime, and measurement | Honest novelty statement |
| R8 | §III-A | States that the issuer samples two 64-bit values (128 bits of entropy) and that leaves are unsalted | Needed for the new credential-guessing analysis; from `issuer/src/main.rs` |
| R9 | §IV | Added that unmasked proofs let any verifier test a guessed credential | Consequence of the leakage analysis |
| R10 | §V-A | Added `e = 1`, `n_F = 1` to connect to HK24's notation, and stated `D ∩ H = ∅`, `gD = D` | Precision |
| R11 | §V-B…F | Every element is now tied to HK24 (Protocol 1, Section 4.1, Protocol 2, Lemma 2/Remark 3). The shifted-column subsection states exactly what HK24 does instead (eq. (10)), that the two are not equivalent, and that novelty is not claimed. The verification subsection states that `z ∈ D` is not excluded, unlike HK24 | Equation-level comparison |
| R12 | New Table I | Element-by-element correspondence with HK24 | Requested deliverable; makes the relationship auditable |
| R13 | §V-G | Corrected the description of the conjectured formula. Winterfell uses integer `log2(blowup)` and field term 128; the ZK port uses real `log2(|D|/L)` and `128 − log2|D|`. Added `min(128, 3·28) − 1 = 83` for the non-ZK modes, and the requirement `h < n` | Verified in `winter-air/src/proof/security.rs`; v1 described only the first difference |
| R14 | §V-H, Table III | Re-derived with HK24's `h ≤ |H|`. At depth 7 the doubled variant at `|D| = 512` needs `s = 54`, `h = 110 > 64`, so the domain must double. Added the HK24 Section 5 `h ≪ |H|` caveat. Added that the doubled variant opens **fewer** elements at depth 7, so proof size is not an advantage of the shifted column there. Added that the alternative was computed without the spare coefficient | Fairness check; v1 justified the doubling only by quotient degree, and v1 did not say that the alternative opens fewer elements |
| R15 | §VI-B | Soundness rewritten as five items, including a rigorous derivation that a shared `z`/`gz` weight loses nothing. The estimates are now attributed to Winterfell's implementation of ASK24's round-by-round theorems, and are stated to be not adequate for production; the 41-bit implication is explained | v1 was less precise about provenance and adequacy |
| R16 | New Table IV | Analytical security sensitivity (83 and 100 bits; blowup 8 and 16). A 100-bit target needs blowup 16 at depth 7; 128 bits is unreachable with this field and formula | Requested reassessment of parameters; analysis only, parameters unchanged |
| R17 | §VI-C | Theorem 1 now states why it is statistical and not perfect (HK24 samples `z ∈ F \ (D ∪ H)`). Lemmas mapped to HK24 Lemmas 1, 4, 2, with Lemma 2 marked as having no counterpart. The proof states how the simulator differs from HK24 Theorem 7. The scope of the implemented simulator is described exactly: fixed challenges, no Merkle data, no transcript; the test checks algebra, not distributions | Precise claims |
| R18 | §VI-D | NIZK section rewritten. HK24 asserts that HVZK suffices for the NI proof but does not prove it. Both informal steps (unsalted-leaf hiding, oracle programming) are listed as gaps | Requested reassessment |
| R19 | New §VI-E | Commitments, leaves, and credential guessing: masks protect the transcript, not the credential tree; unsalted leaves need high-entropy credentials; salting a leaf needs an AIR change | Requested analysis of unsalted leaves |
| R20 | Table V (claims) | Rows added: perfect HVZK (not achieved), credential-tree secrecy; security level marked "not production-grade" | Consistency with R15–R19 |
| R21 | §VII | Added that the ZK mode needs its own constraint evaluator, and why | Accuracy (`constraints.rs` header) |
| R22 | §IX-A | Added HK24's Section 5 estimate (`≈ 1 + 1/log2|H|`, about +17% in our regime) as context, explicitly not a test of the estimate | The project's notes had compared against the wrong regime (+22%) |
| R23 | §IX-F, Table X | **The Ligerolight numbers (160 s, 1.75 s, depth 32, 100 bits) were removed.** They came from project notes and could not be verified; the abstract states "32 leaves" and "about 131KB". The table is now qualitative, restricted to abstract-level facts, and includes ASK24 | Unsupported numerical claims |
| R24 | §X | New paragraph, "What the comparison with [8] shows", listing all departures | Synthesis |
| R25 | §XI, §XII | Limitations: added perfect HVZK, unsalted leaves, "adaptation, not established novelty", production inadequacy. Conclusion reworded as instantiation | Consistency |
| R26 | references.bib | Aurora: now `@inproceedings`, EUROCRYPT 2019, LNCS 11476 (from HK24's reference list). HK24: version date and PDF title noted | Verified metadata |
| R27 | §V-A, new Table I; root symbol | Notation table added. The root is now written `rt` instead of `ρ`, so it no longer collides with the chunk masks `ρ_j` or the rate. All later tables shift by one: correspondence is now Table II, parameters III, alternatives IV, sensitivity V, claims VI, context XI. Table numbers in the rows above refer to the numbering at the time of that revision | Readability and consistency |
ho) for the root renamed (mathsf{rt}) | Notation table added; the root symbol no longer collides with the chunk masks (
ho_j) or the rate. All later tables shift by one: correspondence is now Table II, parameters III, alternatives IV, sensitivity V, claims VI, context XI. Table numbers in rows above refer to the numbering at the time of that revision | Readability and consistency |

**Numbers unchanged.** Every measured value is identical to v1. Both versions are generated from the
same run, and the tables are regenerated by the same script.
