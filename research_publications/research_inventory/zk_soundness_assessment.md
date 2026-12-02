# Zero-knowledge and soundness reassessment

Each property is classified as **established** (a proof exists, ours or cited, whose assumptions
hold here), **argued** (a sketch exists, with identified gaps), **assumed** (it rests on an
explicit assumption or conjecture), or **unproven**.

## 1. Honest-verifier zero knowledge of the IOP

- **HK24** proves *perfect* HVZK of its IOPs: Theorems 4, 6, 7, 8. For the canonical split this is
  Theorem 7 with Lemma 4; Lemma 4 has a proof sketch. DEEP points are drawn from `F \ (D ∪ H)`.
- **Ours.** Theorem 1 of the manuscript: *statistical* HVZK with distance `Pr[E] < 2^-115`. The
  proof composes four lemmas:
  - Lemma 1: the `e = 1` case of HK24 Lemma 1.
  - Lemma 2: the shifted-pad lemma, which is ours.
  - Lemma 3: the analogue of HK24 Lemma 4.
  - Lemma 4: the analogue of HK24 Lemma 2.
- **Why statistical, not perfect.** The implementation draws `z` from all of `F_p` and rejects only
  `z ∈ H`. HK24 excludes `D` as well. `z ∈ D` (or `gz` coinciding with a query) creates coincident
  points, which the uniformity lemmas exclude. The probability is at most `(|D| + 2n + 2s + 2)/p`.
  Sampling `z ∉ D` would remove this term, but that is a code change (category C).
- **Verdict.** **Established**, at the level of rigor of HK24 (which itself omits formal
  definitions and gives a sketch for its Lemma 4), and conditional on our Lemma 2. I re-derived
  Lemma 2's point count and independence argument against the code (`prover.rs:79-106`), and found
  no gap.

## 2. Non-interactive zero knowledge in the random-oracle model

What is needed, beyond HVZK:

1. **A compiler theorem.** HK24 states that HVZK "is sufficient for final non-interactive proof"
   (§2), relying on BSCR+19 / BCS; it does not prove this. The standard compilation makes the
   Merkle commitments hiding.
2. **Commitment hiding.** Our leaves are **unsalted** rows. Hiding then rests on min-entropy.
   - Every mask keeps one spare degree of freedom beyond its covered points.
   - In the trace tree, each unopened row contains 8 coordinates (7 masked trace columns and `m`).
     Each depends on its own independent spare coefficient with a nonzero coefficient. So each row
     has min-entropy far above 128 bits, conditioned on the IOP view, even for an adversary who
     knows the witness.
   - In the composition tree, the chunk masks' spares provide the entropy, while `R(y) = f(y) − B(y)`
     is determined.
   - In the ROM, an adversary hits an unopened row with probability about `|D|·2^-128` per query.
   - **Argued, not proved.** Formally one must handle the correlation of rows across positions and
     trees (all are functions of a few spare coefficients). The ROM makes outputs on distinct
     unqueried inputs independent, so this is plausible, but it is not written out.
3. **Programming the oracle.** The simulator must choose the challenges and program Blake3
   (Winterfell's `DefaultRandomCoin`: reseeding and counter-based draws) on transcript states. Those
   states include Merkle roots of high min-entropy, so a prior adversary query is unlikely.
   **Argued, not proved.**
4. **What the implemented simulator covers.** Only the IOP openings for given challenges (see
   `hk24_equation_comparison.md` §7). It does not produce roots, authentication paths, or the
   transcript. The test checks the algebraic relations only.

**Verdict.** NIZK in the ROM is **argued**, with two informal steps (items 2 and 3) and no
compiler theorem proved for this protocol. With truly uniform masks the target notion is
statistical (against `q`-query adversaries). With ChaCha20 masks it is computational. The
manuscript's distinction between "HVZK proved" and "NIZK argued" is **justified**, and is kept.

## 3. Information visible from public commitments and credential guessing

| Object | Who sees it | What it reveals | Assessment |
|---|---|---|---|
| On-chain root `ρ` (Rescue Merkle root of the batch) | Everyone | One hash of all leaves | Safe for high-entropy leaves |
| Credential leaves `Rescue(v_0, v_1, 0, 0)` | The issuer; holders see sibling hashes along their path | Unsalted hash of the credential | The issuer draws `v_0, v_1` as two independent **64-bit** values (`issuer/src/main.rs:26-30`), i.e. 128 bits per credential, so offline guessing is infeasible **for these synthetic credentials**. For real, structured credential content (names, IDs, grades), an unsalted leaf allows a dictionary attack by anyone holding a sibling hash or the tree. A random blinding element must be added to the leaf. The leaf assertion fixes registers 2 and 3 to zero (`air.rs:130-131`), so this needs an AIR change (category C) |
| STARK commitment roots and sibling digests (Blake3) in a `zk` proof | Every verifier | Hashes of masked rows | Argued hiding (§2.2). Fresh masks make the rows unpredictable, so digests cannot be matched against candidate witnesses |
| Opened rows, OOD values, `f` in a `zk` proof | Every verifier | Uniform values (Theorem 1) | A verifier who knows the batch learns nothing about which credential was used (Theorem 1; test `verifier_who_knows_the_batch_cannot_match_openings_to_a_holder`) |
| The same, in non-ZK modes | Every verifier | Deterministic functions of the witness | A verifier can test any *guessed* credential and path against the proof. With the batch it identifies the holder (`verifier_who_knows_the_batch_can_identify_the_holder`) |

**Do fresh polynomial masks address the relevant leakage?** They do for the proof transcript. They
do **not** affect the credential tree: leaf salting and credential entropy are a separate,
issuance-side concern.

## 4. Fiat–Shamir obligations

- **Binding all prover messages.** The trace root, composition root, OOD values, and `f` are all
  absorbed before the challenges that depend on them. Public inputs and parameters seed the
  transcript. ✓ (code inspection)
- **Soundness of the non-interactive proof** requires round-by-round soundness of the IOP (BCS16;
  Block et al. 2023 for FRI). Winterfell's proven estimates are round-by-round bounds, per its source
  comments. Their adaptation to this protocol is **unproven**.
- **No grinding.** The non-interactive attacker can retry; the conjectured figure is an estimate
  per attempt under ethSTARK Conjecture 1.

## 5. Soundness and parameters

| Item | Value | Status |
|---|---|---|
| Field | `f128`, `p = 2^128 − 45·2^40 + 1`, no extension | Fact (Winterfell) |
| Blowup | 8; `|D| = 8n` | Fact |
| Queries | 37 at depth 7 (32, 30, 29 at depths 15, 31, 63), drawn with replacement, deduplicated | Fact. The estimates count draws, not distinct positions, as Winterfell does |
| Grinding | 0 | Fact |
| Degree bound of the low-degree test | `L = n + s + 2` (103 at depth 7); rate `L/|D| = 0.201` | Fact. Enforced by the fixed length of `f` |
| Conjectured security | 84 bits at depth 7 (83–84 at all depths), using `min(⌊s·log2(|D|/L)⌋, 128 − log2|D|) − 1` | **Assumed**: ethSTARK Conjecture 1 (Winterfell's source cites 2021/582, Eq. (19)), extrapolated to this protocol's rate and proximity test |
| Proven, list-decoding | 41 bits | **Estimated**: Winterfell's implementation of 2024/1553 Theorem 2 (per Winterfell's source), with `n → L` and no FRI layers. Not proved to apply to this protocol |
| Proven, unique-decoding | 27 bits | Same, for Theorem 3 |
| Structural soundness | `T̃ = T` on `H`; `m(gX)` cannot repair a non-polynomial quotient; `R` committed before the weights; a shared `z`/`gz` weight is lossless (derivation in `hk24_equation_comparison.md` §8) | **Argued**, with a rigorous small step (the pole argument) |

**Adequacy.**
- **41 proven bits are not adequate for production security**, and the manuscript must not suggest
  otherwise. They mean that the best *provable* guarantee is that an attacker succeeds with
  probability at most about `2^-41` per proof attempt. With hash-query budgets of `2^40` and above,
  this is no guarantee.
- **84 conjectured bits** is below the ≥100-bit targets common in recent work. For example, the
  published version of ePrint 2024/1553 reports parameter sets at 113 and 122 bits. Block and
  Tiwari (SCN 2024) show provable gaps of 21–63 bits for deployed parameters.
- **Analytical sensitivity** (`tables/security_sensitivity.tex`; not implemented). A 100-bit
  conjectured target needs `s = 47` at depth 7 with blowup 8. That is **infeasible** there, because
  the quotient degree reaches 558 > 512, so blowup 16 (`s = 30`) is needed. At depths 15–63, 100
  bits fit with blowup 8 (`s = 35`–`39`). Even then, proven list-decoding security stays near 50
  bits. A 128-bit conjectured level is **unreachable** with this field and formula, because the
  field term `128 − log2|D| − 1 ≤ 118`; it would need an extension field.

**Journal implication.** The paper may claim "84-bit conjectured, 41-bit proven (estimated),
matching the project's non-ZK baseline". It may **not** claim production-grade or provable
128-bit security. Reviewers at cryptography venues will regard the parameters as a toy
configuration, and the paper must say so.

## 6. Summary

| Property | Status |
|---|---|
| Completeness | Established (code + tests) |
| HVZK of the IOP (statistical) | **Established** (Theorem 1; HK24 Lemmas 1, 2, 4 adapted; Lemma 2 ours) |
| Perfect HVZK | Not achieved (`z ∈ D` not excluded) |
| NIZK in ROM | **Argued** (compiler step plus unsalted-leaf hiding informal) |
| Unlinkability of a holder's proofs | Follows from NIZK, given fresh masks: argued |
| Hiding against a batch-aware verifier | HVZK established; empirical attack fails |
| Credential-tree confidentiality | Depends on credential entropy (128 bits for synthetic credentials); unsalted leaves are unsuitable for low-entropy content |
| Soundness | **Argued** (structural) and **estimated** (parameters); not proved for this protocol |
| Security level | 84 conjectured (assumed conjecture), 41 / 27 proven (estimated) |
| Replay resistance | Only with session identifiers (tested) |
