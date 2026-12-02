# Research objectives of Paper 1, mapped to evidence

## Research problem

A transparent STARK can prove membership of a credential in an Ethereum-anchored Merkle batch
without a trusted setup. But a STARK library without masking, such as Winterfell 0.13.1, reveals
evaluations of witness-dependent polynomials. A verifier who knows the batch, for example the
issuer, can then identify which credential was used. Adding zero knowledge is known in principle
(HK24), but it raises the code rate, adds committed columns, and can force a larger evaluation
domain. That would erase the performance that made the STARK attractive.

## Research question

How can the zero-knowledge recipe of HK24 be instantiated for a transparent STARK membership proof
on an existing library, without forking it? What must change for short traces, where HK24's
practical assumption `h ≪ |H|` fails? And what does zero knowledge cost, measured against an
optimized non-ZK baseline and the original implementation? (Revised 20 Nov 2026. The previous
wording, "without enlarging the evaluation domain", overstated the generality: the domain question
arises only for short traces.)

## Objectives and status

| # | Objective | Component | Evidence | Status |
|---|---|---|---|---|
| O1 | Show that the unmasked proofs leak the holder's identity to a batch-aware verifier | Correctness tests | `verifier_who_knows_the_batch_can_identify_the_holder`, `leaf_index_is_not_recoverable_from_the_index_column` | **Fully achieved** |
| O2 | Construct a masked protocol that keeps the AIR, the Rescue arithmetic, and the compact storage unchanged, and does not fork the library | `prover-verifier/src/zk/` | Code; non-ZK modes byte-identical (compact-storage test); 16 ZK tests pass (56 workspace tests in total) | **Fully achieved** |
| O3 | Keep the evaluation domain at `8n` | `ZkParameters::for_depth`, shifted mask column | `parameters_reach_the_target_at_supported_depths` asserts `|D| = 8n`; quotient degree 508 < 512 at depth 7 | **Fully achieved** for depths 7–63; depths below 7 are unsupported |
| O4 | Give a simulation argument and an executable simulator | Manuscript §VI-C/D, `zk/simulator.rs`, `zk/transport.rs` | Theorem 1; `simulated_views_pass_the_verifier_without_a_witness`, `another_holders_masks_reproduce_the_same_view`, `verifier_who_knows_the_batch_cannot_match_openings_to_a_holder` | **IOP level: achieved** (statistical HVZK; lemma structure checked against HK24 Lemmas 1, 2, 4 and Theorem 7). **Non-interactive level: partially achieved.** The compiler step (unproved in HK24 too), unsalted-leaf hiding, and oracle programming are informal. The simulator does not produce Merkle data |
| O5 | Choose parameters that preserve the 83-bit conjectured target with the true masked rate | `zk/mod.rs` | `security_meets_the_target_after_masking`; recomputed independently in `paper_1/scripts/generate_assets.py` | **Achieved as an estimate.** Not a proof for this protocol; proven security is 41 bits |
| O6 | Preserve soundness and binding | ZK verifier | Wrong root, credential, depth, and session; tampered witness; altered `f`; every corrupted byte — all rejected | **Achieved empirically.** No formal soundness proof for the modified protocol |
| O7 | Measure the cost of zero knowledge, with statistics | `run_benchmarks.py`, run `20261109T175338Z` | 15 paired processes, 30 witnesses, bootstrap CIs, 4 depths | **Fully achieved** on one platform |
| O8 | Analyse when the shifted mask column matters | `generate_assets.py` (analytical) | `tables/mask_alternatives.tex`; `shifted_mask_assessment.md` | **Partially achieved.** Re-derived against HK24 eq. (10) and §5: decisive at depth 7, where doubled masks violate `h ≤ |H|`; marginal at depth ≥ 15. Analytical only; the doubled-mask variant was not implemented or measured |
| O10 | Relate the construction to HK24 element by element | Manuscript Table II | `hk24_equation_comparison.md` | **Achieved** (added 20 Nov 2026) |
| O9 | Integrate with an Ethereum root registry | Contract, scripts, e2e | 7 contract tests; e2e verification against the fetched root; one publication at 45,708 gas | **Fully achieved**, minimal scope |

## Proposed in the synopsis, not implemented

eSTARK/eAIR arguments, Split-style statement partitioning, the Ligerolight batch zk-IPA, selective
disclosure of attributes, and per-credential revocation (see `contribution_analysis.md` §2).

## Future research directions

1. A full NIZK proof in the ROM, with salted or entropy-based leaf hiding treated formally.
2. Compose the masking with FRI folding, for succinct proofs at large depth.
3. Implement and measure the doubled-mask ablation.
4. Generalize the shifted mask column to AIRs with several next-row references.
5. Raise security toward 100+ provable bits: grinding, more queries, extension fields.
6. Add holder binding (a secret key in the leaf), nullifiers for one-time use, attribute
   predicates, and sparse-tree or accumulator-based revocation.
7. Verify on-chain, or through a SNARK wrapper, and compare gas.
8. Measure on mobile and ARM hardware and in the browser.

## Methodology (summary)

Construction from the masking recipe, plus degree bookkeeping, plus a simulation argument. Then
implementation on Winterfell 0.13.1's public crates, adversarial testing (simulator, transport,
identification attack, corruption sweep), and paired benchmarks: fresh processes, core pinning,
rotated order, and percentile-bootstrap intervals for the median paired difference.

## Key findings (depth 7, 128 credentials, run `20261109T175338Z`)

- Zero knowledge against optimized: trace build plus proving +16.4% [+15.5, +22.4]; verification
  +28.6% [+27.2, +30.5]; proof size +48.2% [+45.3, +51.2]; peak heap +42.0%.
- Zero knowledge against the original baseline: end-to-end −2.1% [−4.5, +9.1], not established;
  verification −25.1% [−29.5, −23.1]; proof size +19.7% [+18.0, +23.6]; heap −9.1%.
- The overhead shrinks with depth: end-to-end +17.4% at depth 7 and +1.7% at depth 63; proof size
  +50.8% and +5.9% (single witness per depth).
- The identification attack succeeds on the unmasked modes and finds nobody in the `zk` mode.
