# Research Evaluation Report

**Project:** An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving
Credential Verification on Ethereum

**Scope of this report:** the research potential of the completed implementation, the manuscript
generated from it, an independent critical review of that manuscript, and recommendations for
publication. Prepared 19 November 2026 from the code at commit `c72b0ff` and the recorded benchmark
run `evaluation/results/20261109T175338Z`. No source code or benchmark result was modified.

---

## 1. Executive summary

The implementation supports **one** genuinely defensible journal manuscript, and one was
generated (`paper_1/`). Its core is a zero-knowledge variant of a Rescue Merkle-membership STARK
built on Winterfell's public crates. It has three parts: a reproducible attack showing that the
unmasked proofs identify the credential to a batch-aware verifier; a masking construction that
follows Haböck and Al Kindi (ePrint 2024/1037), with one design difference (a *shifted mask
column*) that keeps the evaluation domain unchanged at small depth; and a statistically paired
cost evaluation against an optimized non-ZK prover and the original implementation.

Six candidate directions were examined. Five were merged into this paper or excluded: prover
optimization, the Ethereum architecture, the leakage attack, integration pitfalls, and benchmark
methodology. They share the paper's system and data, or are too small for a journal; publishing
them separately would be salami slicing.

**Strength of the paper.** The engineering, the testing, and the experimental method are strong
for a student project, and above the level of many applied papers. The research contribution is
**moderate**: the masking recipe is known, and the one possibly new element (the shifted mask
column) has neither an established novelty status nor a measured ablation. The security analysis
is honest but incomplete. The interactive HVZK argument is sound. The non-interactive step is
informal, soundness is estimated rather than proved, and the proven security level is 41 bits.

**Readiness:** *requires moderate revisions* for IEEE Access; *requires substantial technical
improvements* for IACR Communications in Cryptology or IEEE TDSC. **Recommended first target:**
IEEE Access, after the essential items in Section 8 are complete.

---

## 2. Research contribution inventory

The full inventory is in `research_inventory/contribution_analysis.md`. In summary:

| Area | Actual contribution | Supports publication? |
|---|---|---|
| Zero knowledge | Masked protocol (trace `T + Z_H·r`, shifted mask column `m(gX)`, telescoping chunk masks, batching mask `R`, `f` sent whole); simulator; transport test; parameter derivation | **Yes — the core** |
| Privacy evidence | Identification attack on unmasked modes succeeds; fails on `zk` mode | Yes, as motivation |
| Optimization | Exact Rescue arithmetic; compact commitment storage; no-folding LDT. Depth 7: −16.6% end-to-end, −43.9% verification, −36.0% heap | Supporting (fair baseline), not alone |
| Ethereum | 33-line registry, canonical root codec, batch rotation; 45,708 gas per root publication (one observation) | System model only |
| Robustness | Parameter-acceptance bug, depth and leaf constraints, decoder abort on hostile lengths; 139,761-proof corruption sweep | Implementation section; possible disclosure to Winterfell |
| Method | Paired, rotated, pinned processes; bootstrap CIs; heap vs. RSS separation; raw-data regeneration | Supporting |

**Not implemented, and not claimed:** eSTARK/eAIR, Split partitioning, the Ligerolight zk-IPA,
selective disclosure, per-credential revocation, and on-chain verification.

---

## 3. Paper selection rationale

See `research_inventory/paper_selection_analysis.md` for the full matrix. The deciding facts:

- Only the zero-knowledge work has its own research question (*can a STARK membership proof be
  made ZK without enlarging the domain or forking the library, and at what cost?*), its own
  method (construction, analysis, simulator), and its own evaluation.
- The optimization results (B) are that paper's baseline: the same binaries, run, and tables. A
  separate optimization paper would re-publish the same measurements.
- The Ethereum part (C) is a standard root-anchoring pattern with no research question of its own.
- The leakage attack (D) re-demonstrates a known theoretical fact; it motivates Paper 1.
- The integration pitfalls (E) are best reported to the library maintainers and summarized in
  Paper 1's implementation section.
- A **second paper becomes possible only after new work**: a formal treatment of the
  shifted-mask technique, generalized to arbitrary AIRs and composed with FRI folding, with a
  complete NIZK proof and an implemented ablation. That would be a cryptography paper distinct
  from Paper 1's systems evaluation.

---

## 4. Individual paper evaluation: Paper 1

*Zero-Knowledge Membership Proofs from a Transparent STARK for Ethereum-Anchored Credentials: A
Shifted-Mask Construction and Its Measured Cost* — IEEEtran journal format, about 11 two-column
pages, 8 tables, 5 figures, 36 references.

### 4.1 Assessment by criterion

Ratings use a five-point scale: 1 = inadequate, 2 = weak, 3 = adequate, 4 = good, 5 = excellent,
for an IEEE Access-level applied cryptography paper.

| Criterion | Rating | Reasoning |
|---|---|---|
| Research significance | 3 | Privacy of STARK-based credential membership is a real, current problem, and the leakage demonstration is persuasive. The impact is limited by the narrow statement (membership only) and a minimal credential model |
| Novelty | 2–3 | Integration and measurement are new. The masking recipe is HK24's. The shifted mask column may be new, but this is **unverified**; reviewers may regard it as a routine variant of quotient masking |
| Technical depth | 3 | Real polynomial bookkeeping, four lemmas, a theorem, a simulator, and a parameter derivation. There is no complete NIZK or soundness proof |
| Methodological rigor | 4 | Paired design, rotation, pinning, fresh processes, 30 witnesses, bootstrap CIs, sign tests, and an explicit "not established" policy |
| Experimental quality | 3–4 | Strong within one platform. Gaps: no second machine, a single witness per depth in scaling, no implemented ablation of the key design choice, and no external ZK baseline on the same hardware |
| Originality relative to existing research | 2–3 | See novelty |
| Strength of the research gap | 3 | The gap is stated precisely and modestly. It is a gap in *measured instantiation*, not in theory |
| Journal suitability | 3 | Suitable for IEEE Access after revision. Below the bar of IEEE TDSC, TIFS, or IACR CiC in its current form |
| Clarity and presentation | 4 | Concise, consistent notation, and claims bounded throughout. The status table of security claims (Table III) is a strength |

### 4.2 Major weaknesses

1. **Novelty of the shifted mask column is not established.** The full text of HK24 could not be
   re-read in this session (the IACR server presented a bot check). The paper's statement that
   HK24 uses doubled masks rests on the project's earlier notes.
2. **The non-interactive zero-knowledge claim is informal.** Leaves are unsalted, and hiding relies
   on a row-entropy argument that is not formalized. The standard BCS route uses hiding (salted)
   commitments.
3. **Soundness is not proved** for the modified protocol, and the proven level (41 bits LDR) is far
   below accepted practice. Reviewers in cryptography will see the 84-bit *conjectured* level as
   the effective claim, and BT24 shows that such conjectures can overstate non-interactive
   security.
4. **No measured ablation.** The central design claim (domain preservation) is analytical only.
5. **Not succinct.** Proof size is linear in the trace; at depth 63 the batched polynomial alone
   has 543 coefficients.
6. **Minimal credential semantics.** There is no holder binding (stealing `(v, path)` lets anyone
   prove), no nullifier (unlimited reuse), no attributes, and only batch-level revocation. The
   anonymity set is the batch.
7. **Single platform.** One laptop CPU under WSL2.

### 4.3 Recommended improvements (in priority order)

1. Obtain HK24 and ASK24 in full. Rewrite Section V-C and the Gap section with exact references,
   and search for prior uses of a separate shifted mask (StarkWare/Stone, Plonky3 `HidingFriPcs`,
   Miden, Stwo). Adjust the novelty claim to what is found.
2. Either add a per-row salt to the leaves and cite the BCS zero-knowledge theorem, which removes
   the informal step, or write Claim 1 as a theorem with a full proof. Salting is a small code
   change, but a change to the cryptographic code, so it is the team's decision.
3. Implement the doubled-mask variant behind a feature flag, and measure it with the existing
   harness at depths 7 and 15.
4. Report a security sensitivity table: queries or grinding versus proof size and time to reach
   100 conjectured bits.
5. Add a second platform (native Linux x86-64, and ARM if possible), and increase scaling to at
   least 5 witnesses per depth.
6. Verify the Ligerolight numbers in Table VIII against that paper, or remove them.

---

## 5. Independent critical review

The paper was reviewed from five perspectives. The reviews below are deliberately critical.

### 5.1 Senior researcher in cryptography

- *Summary.* The paper applies a known masking recipe to a small AIR and measures it. The one
  design deviation, padding the next-row dependence of the quotient with an extra column, is
  plausible and the lemma is correct as stated. I would want to see it framed against HK24's own
  treatment of shifted openings, and against PLONK's handling of `ζω` openings, before calling it
  a contribution.
- *Correctness.* Lemmas 1–4 and Theorem 1 are correct given the stated degree budgets, and I
  checked the point counts: `s+2 ≤ h−1`, `2s+2 ≤ h_m−1`, `s+1 ≤ h_ρ−1`. The bad-event bound is
  loose but valid. Two concerns:
  1. The simulator in code takes the real challenges as input. It is an IOP-view simulator, and
     the Merkle and random-oracle part is not simulated.
  2. The same batching weight is used for the `z` and `gz` terms of a column. This is standard in
     Winterfell, but the soundness discussion should justify it: poles at distinct points cannot
     cancel.
- *Claims.* Claim 1 must remain a claim, or become a theorem with a proof. The 41-bit proven level
  should appear in the abstract next to the 84-bit figure, which the paper does.
- *Verdict.* Not ready for a cryptography venue. Acceptable for an applied venue after the novelty
  check.

### 5.2 Reviewer for IEEE Access

- *Fit.* Within scope: applied security, blockchain, and an implementation with thorough
  evaluation. The length is appropriate.
- *Strengths.* Unusually careful statistics; every number traceable to a raw-data file; honest
  limitations.
- *Requests.*
  1. A baseline from another proof system on the same machine. For example, a Groth16/circom
     Rescue- or Poseidon-Merkle membership proof, or a Plonky3 FRI proof with hiding, to put the
     19 KB and 2.6 ms in context.
  2. An implemented ablation of the shifted column.
  3. A second hardware platform.
  4. Complete author information and a public repository URL.
- *Verdict.* **Major revision** in its current form, likely **minor revision** after requests 1–4.

### 5.3 Reviewer for an IEEE Transactions journal (TDSC/TIFS)

- *Contribution.* Too incremental for Transactions as it stands. The system model has no holder
  binding, nullifiers, or revocation, and the security level is below current standards. The
  formal guarantees are partial.
- *What would change the verdict.* A complete NIZK proof; ≥100-bit provable or carefully argued
  security; a credential model with holder keys and nullifiers; and comparisons with SNARK-based
  anonymous credentials (zk-creds) on the same hardware.
- *Verdict.* **Reject and resubmit** after substantial extension.

### 5.4 Blockchain identity and credentials researcher

- The "credential" is two random field elements chosen by the issuer, with no schema, no
  issuer signature on content, and no holder key. In credential terms this is closer to an
  anonymous *bearer token* in a batch than to a verifiable credential.
- There is no comparison with membership schemes that already add nullifiers and holder
  commitments on Ethereum, typically SNARK-based. The authors should position the work as the
  *transparent, hash-only* alternative and quantify what that costs.
- Ethereum's role is minimal and correctly described. On-chain verification, or a SNARK wrapper
  for on-chain verification, is the natural next step, and its gas cost is the question
  practitioners will ask.
- *Verdict.* Interesting as a building block. It needs a richer credential layer to matter for
  identity systems.

### 5.5 Reproducibility and experimental-validity reviewer

- *Positive.* Single-command harness; fresh processes; pinning; rotation; raw `jsonl` retained;
  derived files regenerable; the generator script for the paper's tables reads only recorded
  data; the original implementation is rebuilt from an archive with only the measurement entry
  point changed.
- *Concerns.*
  1. WSL2 on a laptop: frequency scaling and the hypervisor may add noise. The intervals are
     narrow, which suggests the noise is controlled, but the variance is not characterized across
     boots.
  2. Scaling uses a single witness per depth. The verification spike at depth 63 (+26%) is
     probably witness-specific.
  3. Depths 31 and 63 use generated paths. That is acceptable, since cost depends only on the
     path, but it should be justified in the text (the paper does).
  4. The "original" baseline is the team's own earlier implementation, so there is no external
     baseline.
  5. 13% of ZK proving time is unattributed in the stage profile.
  6. Heap is measured over 3 runs, which is too few for intervals in ZK mode, where it varies
     slightly.
- *Verdict.* Reproducible on comparable hardware; the conclusions about relative overhead are
  well supported. Generality beyond this platform is untested.

---

## 6. Comparative paper assessment

Only one paper was generated, so there is no comparison between papers. The only redundancy risk
is publishing the optimization results (B) or the Ethereum architecture (C) separately with the
same data. **Do not do this.** If a second paper is written later (Section 3), it must have a new
research question (generalized construction and formal proofs), new experiments (ablation, other
AIRs), and must cite Paper 1.

---

## 7. Publication venue recommendations

Venue facts were checked on 19 November 2026. Verify again before submission.

| Venue | Fit | Technical depth expected vs. current | Needed before submission |
|---|---|---|---|
| **IEEE Access** (gold OA, multidisciplinary, all IEEE fields; APC listed as US$2,160 for 2026 on the official APC page; under 20 pages recommended) | Good: applied security, blockchain, evaluation-heavy papers. Comparable work appears there (Kuznetsov et al. 2024) | Current depth roughly adequate | Essential items E1, E2 (or a tightened claim), E5, E6; ideally E3 |
| **IACR Communications in Cryptology** (diamond OA, free for authors, any topic of interest to the cryptologic community; anonymous submission; `iacrcc` class; quarterly deadlines) | Good for the construction if it becomes a cryptographic contribution. ASK24's published version has DOI 10.62056/absgbn-3y (ISSN 3006-5496), which appears to be CiC; confirm | Current depth insufficient | E1–E4 plus a full NIZK proof, a soundness argument, and generalization |
| **IEEE Transactions on Dependable and Secure Computing** (systems security and dependability; purely theoretical cryptography without system relevance is out of scope) | Plausible scope; Ligerolight appeared there | Insufficient novelty and guarantees now | E1–E5, plus a richer credential model and external baselines |
| **ACM Distributed Ledger Technologies: Research and Practice** (research and practice of DLT; security; smart contracts) | Good for the Ethereum/credential angle | Moderate | A stronger credential model (holder keys, nullifiers), on-chain cost analysis |
| **International Journal of Information Security** (Springer; theory, applications, and implementations of information security; scope taken from third-party listings, so confirm on link.springer.com/journal/10207) | Reasonable for an applied version | Moderate | As for IEEE Access |

The paper should not be sent to journals that guarantee fast acceptance for a fee without real
peer review. Check any unfamiliar venue against its publisher's official site and indexing
(Scopus/WoS).

---

## 8. Readiness assessment and missing work

### Classification

| Target | Classification | Reason |
|---|---|---|
| IEEE Access | **Requires moderate revisions** | The structure, evaluation, and honesty are publication-grade. The novelty check, HK24 verification, author and repository details, and either salting or a tightened NIZK claim are required. An ablation is strongly advised |
| IACR CiC / IEEE TDSC | **Requires substantial technical improvements** | Formal proofs, a generalized contribution, and higher security are needed |

### Essential (before any submission)

- **E1.** Read HK24 (ePrint 2024/1037, current version) and ASK24 in full. Correct every statement
  about them. Run a novelty search for the shifted-mask idea, including the provers named above.
- **E2.** Close the NIZK gap: add per-leaf salts (a team decision, since it changes the
  cryptographic code), or write a complete proof of Claim 1, or downgrade the claim to "HVZK
  proved; NIZK conjectured".
- **E5.** Verify or remove the Ligerolight numbers in Table VIII.
- **E6.** Add author names and affiliations, the repository URL, and an acknowledgement of the
  faculty guide. Compile `manuscript.tex` with TeX Live or Overleaf, and fix any overfull boxes.
  The PDF in this folder is a preview rendering.
- **E7.** Have the faculty guide and, ideally, one cryptographer read Section VI.

### Strongly recommended

- **E3.** Implement and measure the doubled-mask ablation (depths 7 and 15).
- **E4.** A security sensitivity analysis toward 100+ bits (queries, grinding).
- **E8.** A second hardware platform, and ≥5 witnesses per depth for scaling.
- **E9.** An external baseline on the same machine, such as a Groth16 Merkle-membership circuit
  with Poseidon.

### Optional

- Holder binding (a secret key inside the leaf) and a nullifier. These are a natural extension for
  a later paper.
- FRI folding on the masked batched polynomial, for succinctness at large depth.
- Responsible disclosure of the decoder-abort finding to the Winterfell maintainers.

---

## 9. Final recommendation

- **Prioritize Paper 1** and target **IEEE Access** first.
- **Remaining work before submission:** E1, E2, E5, E6, and E7 are essential. E3 is the single
  experiment that would most strengthen the paper.
- **Multiple publications?** Not at present. The project has one independent contribution. A
  second, cryptographic paper becomes justified only after the generalized construction, full
  proofs, and the ablation exist.
- **What can be said today with confidence:** unmasked STARK membership proofs leak the
  credential; the masked protocol removes the leak (honest-verifier zero knowledge is proved for
  the IOP); and it costs +16.4% proving, +28.6% verification, +48.2% proof size, and +42.0% heap
  at 128 credentials, falling to +1.7% proving at depth 63, while staying as fast end to end as
  the original implementation.
- **What must not be claimed:** a proof of non-interactive zero knowledge; proven soundness of the
  modified protocol; ≥100-bit security; established novelty of the shifted mask column; selective
  disclosure or revocation; implementation of eSTARK, Split, or Ligerolight techniques.
