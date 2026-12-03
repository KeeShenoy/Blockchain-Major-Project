<!-- BIBLIOGRAPHY -->

# Appendix A: Parameter Derivation, a Worked Example

This appendix derives the zero-knowledge parameters of Table 7.1 for depth 7 step by step, so that they can be checked by hand.

**Trace and domain.** $d = 7$ gives $n = 8(d + 1) = 64$ rows and, with blowup 8, $|D| = 512$.

**Queries.** The batched polynomial has $L = n + h - 1 = n + s + 2$ coefficients, since $h = s + 3$. The conjectured level (7.12) is $\min(\lfloor s \log_2(|D|/L) \rfloor, 128 - \log_2|D|) - 1$, with the field term $128 - 9 = 119$.

* For $s = 36$: $L = 102$, $\log_2(512/102) = 2.328$, $36 \times 2.328 = 83.8$, floor 83, so $\lambda = 83 - 1 = 82 < 83$.
* For $s = 37$: $L = 103$, $\log_2(512/103) = 2.313$, $37 \times 2.313 = 85.6$, floor 85, so $\lambda = 85 - 1 = 84 \ge 83$.

Hence $s = 37$ and the conjectured level is 84 bits.

**Masks.** $h = s + 3 = 40$, $h_m = 2s + 3 = 77$, $h_\rho = s + 2 = 39$, and $L = 64 + 40 - 1 = 103$.

**Feasibility.** $h = 40 < n = 64$; $h_m = 77 \le L = 103$; $h_\rho = 39 \le h = 40$.

**Quotient degree and chunks.** By (7.14), $\deg Q' \le 5(64 + 40 - 1) + \tfrac{7}{8} \cdot 64 - 63 = 515 + 56 - 63 = 508 < |D| = 512$. The number of chunks is $k = \lceil 509 / 64 \rceil = 8$.

**Rate.** $L / |D| = 103/512 = 0.201$, against $1/8 = 0.125$ for an unmasked trace.

**Opened elements.** At each of at most 37 distinct query positions the proof opens a trace row of 8 elements ($T_0, \dots, T_6, m$) and a composition row of $k + 1 = 9$ elements ($\tilde Q_0, \dots, \tilde Q_7, R$): $37 \times 17 = 629$ elements. With the 103 coefficients of $f$ this gives 732; the out-of-domain values add $2 \times 8 + 8 = 24$. At 16 bytes per element, 756 elements occupy 12,096 bytes; the measured median proof size of 19,045 bytes includes the two Merkle multiproofs and the header.

**The doubled-mask alternative at depth 7.** Without the shifted column, the trace masks must satisfy $h \ge 2(s + 1)$. At $|D| = 512$ the least $s$ meeting 83 bits is 54, giving $h = 110 > |H| = 64$: infeasible. Doubling the domain to $|D| = 1{,}024$ gives $s = 28$, $h = 58$, $L = 121$ and $\deg Q' = 598 < 1{,}024$: feasible, with 18,432 committed evaluations against 8,704 (Table 7.2).

# Appendix B: Test Inventory

The workspace contains 56 Rust tests and 7 contract tests; all pass on the final code. Table B.1 lists the security- and correctness-relevant tests and the property each checks.

Table: Table B.1: Principal tests and the properties they check.

| Test | Suite | Property checked |
|:--|:--|:--|
| `valid_proofs_verify_in_every_mode` | correctness | Completeness, all non-ZK modes |
| `every_supported_depth_proves_and_verifies` | correctness | Completeness across depths |
| `modes_keep_their_folding_factor_and_share_security_parameters` | correctness | Modes differ only in FRI shape and storage |
| `compact_prover_output_is_byte_identical` | correctness | Compact storage changes no proof byte |
| `optimized_mode_reports_unchanged_security_at_every_depth` | correctness | FRI shape leaves the security estimate unchanged |
| `optimized_proof_with_altered_remainder_is_rejected` | correctness | The explicit remainder is checked |
| `proving_is_deterministic` | correctness | Non-ZK provers are deterministic (blinding derived from the witness) |
| `wrong_roots_are_rejected_without_panicking` | correctness | Soundness against wrong roots |
| `tampered_witness_does_not_verify_against_the_issued_root` | correctness | Tampered credential rejected |
| `wrong_leaf_index_does_not_verify_against_the_issued_root` | correctness | Wrong index rejected |
| `proof_from_another_mode_is_rejected` | correctness | Mode pinning |
| `proof_with_weakened_parameters_is_rejected` | correctness | Parameter pinning (a 2-query proof is rejected) |
| `proof_for_a_different_tree_depth_is_rejected` | correctness | Depth pinning |
| `corrupted_proof_bytes_are_never_accepted` | correctness | Corruption sweep: every byte, three patterns |
| `corrupted_length_prefixes_do_not_abort_the_verifier` | correctness | Bounded decoding |
| `serialized_proof_round_trips` | correctness | Canonical encoding |
| `proof_bytes_do_not_contain_witness_values` | correctness | No witness bytes in proofs (not a privacy proof; Ch. 6) |
| `leaf_index_is_not_recoverable_from_the_index_column` | correctness | Index-column attack works on the original column, fails after blinding |
| `proof_replayed_in_another_session_is_rejected` | correctness, ZK | Session binding |
| `verifier_who_knows_the_batch_can_identify_the_holder` | correctness | Identification attack succeeds on non-ZK proofs (documents the limitation) |
| `valid_proofs_verify_at_every_supported_depth` | ZK | Completeness at depths 7, 15, 31, 63 |
| `serialized_proof_round_trips_and_verifies` | ZK | Canonical encoding |
| `unsupported_depth_is_refused` | ZK | Depths below 7 refused |
| `security_meets_the_target_after_masking` | ZK | Conjectured level at least 83 bits |
| `wrong_roots_are_rejected`, `wrong_credential_does_not_verify`, `tampered_witness_does_not_verify_against_the_issued_root`, `proof_for_another_depth_is_rejected` | ZK | Soundness checks |
| `every_corrupted_byte_is_rejected_without_a_crash` | ZK | Robust decoding |
| `altered_batched_polynomial_is_rejected` | ZK | Low-degree check of $f$ |
| `repeated_proofs_use_fresh_masks_everywhere` | ZK | Fresh randomness; unlinkability evidence |
| `transcript_values_do_not_contain_the_witness` | ZK | No witness values in the transcript |
| `verifier_who_knows_the_batch_cannot_match_openings_to_a_holder` | ZK | Identification attack fails |
| `simulated_views_pass_the_verifier_without_a_witness` | ZK | Simulator output passes (7.10)–(7.11) |
| `opened_values_have_balanced_bits_across_holders` | ZK | Statistical sanity check |
| `another_holders_masks_reproduce_the_same_view` | ZK (unit) | Opened values do not determine the holder |
| `parameters_reach_the_target_at_supported_depths`, `masks_cover_every_opening_with_one_spare`, `shallow_trees_are_refused` | ZK (unit) | Parameter derivation |
| `inverse_sbox_chain_matches_exponentiation`, `inverse_sbox_inverts_the_sbox`, `lazy_mds_matches_field_arithmetic`, `lazy_reduction_handles_maximum_accumulation`, `inverse_mds_inverts_mds` | merkle-core | Exactness of the Rescue optimizations |
| `non_canonical_elements_are_rejected`, `depth_must_give_a_power_of_two_trace`, `out_of_range_index_is_rejected`, `witness_file_round_trip_preserves_root`, `synthetic_witness_is_deterministic` | merkle-core | Input validation |
| `issued_witness_reconstructs_root`, `witness_serialization_round_trip`, `tampered_witness_does_not_reconstruct_root`, `seeded_issuance_is_reproducible`, `invalid_batches_are_rejected` | issuer | Issuance |

The end-to-end script `evaluation/run_e2e.sh` additionally runs the protocol on a fresh local chain and checks: valid proofs in every mode against the root fetched from the chain; rejection of a wrong root, swapped limbs, a wrong depth, a wrong mode, a corrupted proof, a tampered witness and a non-canonical witness; rejection of a session-bound proof in another session; and rejection of an old batch's proof after root rotation.

# Appendix C: Reproduction Guide

All commands run from the repository root on Linux or WSL2 (the project does not build natively on Windows).

```bash
# Build and test
cargo build --release
cargo test --workspace  # 56 Rust tests
(cd ethereum && npm ci && npx hardhat test)  # 7 contract tests

# Issue a batch of 128 credentials and a witness for holder 0
target/release/issuer 7 0  # writes issuer/output/root.json and witness_0.json

# Local chain (second terminal), deploy, publish, fetch
cd ethereum && npx hardhat node
npm run deploy:local && npm run publish:root && npm run fetch:root

# Prove and verify in zero knowledge
target/release/prover-verifier prove --witness issuer/output/witness_0.json \
    --mode zk --proof-out proof.bin
target/release/prover-verifier verify --proof proof.bin --mode zk --depth 7 \
    --root-limb0 <limb0> --root-limb1 <limb1>

# End-to-end protocol test with negative cases
bash evaluation/run_e2e.sh

# All measurements, tables and charts (about 10 minutes; --quick for a smoke test)
python3 evaluation/run_benchmarks.py
# rebuild every derived file from a run's raw records:
python3 evaluation/run_benchmarks.py --from-raw evaluation/results/<run>
```

A packaged demonstration with statically linked binaries, a web interface and setup, start, stop and self-test scripts is provided separately, with its own setup and execution guide.

# Appendix D: Data Provenance

Every measured figure in this thesis comes from one of two result directories under `evaluation/results/`, produced by `run_benchmarks.py`. Table D.1 maps the thesis tables and figures to their sources.

Table: Table D.1: Sources of reported figures.

| Thesis item | Source run | Files |
|:--|:--|:--|
| Tables 11.1, 11.2; Figure 11.1 | `20261109T175338Z` | `summary.json`, `comparisons.csv` |
| Table 11.5; Figure 11.4 | `20261109T175338Z` | `stages.json`, `charts/stages_zk_depth7.svg` |
| Table 11.7; Figures 11.6, 11.7 | `20261109T175338Z` | `summary.json` (scaling) |
| Figures 11.2, 11.3 | `20261109T175338Z` | `charts/compare_prove_time.svg`, `charts/compare_verify_time.svg` |
| Tables 11.3, 11.4, 11.6; Section 11.5; Figure 11.5 | `20261109T134412Z` | `summary.json`, `comparisons.csv`, `charts/sweep_verify_depth7.svg` |
| Section 11.3 (previous revision) | `20261105T191200Z` and `20261109T134412Z` | `summary.json` |
| End-to-end checks; 45,708 gas | `e2e-20261109T174300Z` | `e2e.log` |
| Tables 7.1, 7.2, 8.1 | Computed from the formulas of Ch. 7 and 8 | `research_publications/paper_1/scripts/generate_assets.py` |

Run `20261109T175338Z` was recorded on 9 November 2026 (UTC) at source revision `01843c2` with uncommitted changes, rustc 1.97.1, kernel 6.18.54.1-microsoft-standard-WSL2, Intel Core i5-8250U, pinned to logical CPU 7, with 15 runs per configuration, 30 warm proofs, 10 verification warm-ups and 100 timed verifications per process.

# Appendix E: Interfaces

## E.1 Files

The issuer writes two JSON files. Field elements are decimal strings and must be canonical (less than $p$).

```json
// root.json (public)
{ "root_limb0": "<decimal>", "root_limb1": "<decimal>" }

// witness_<i>.json (private, for holder i)
{ "value_limb0": "<decimal>", "value_limb1": "<decimal>", "index": <i>,
  "path": [ { "limb0": "<decimal>", "limb1": "<decimal>" }, ... ] }  // d siblings
```

## E.2 Command-line interface

```
issuer <depth> <holder_index> [--seed <u64>] [--output <dir>]
issuer --synthetic <depth> --seed <u64> [--output <dir>]

prover-verifier prove  --witness <file> --mode <mode> --proof-out <file>
prover-verifier verify --proof <file> --mode <mode> --depth <d>
                       --root-limb0 <decimal> --root-limb1 <decimal>
prover-verifier bench  --witness <file> --mode <mode> [--prove-warm <n>]
                       [--verify-warmup <n>] [--verify-iterations <n>]
  prove and verify accept --session-limb0 <decimal> --session-limb1 <decimal>
  modes: baseline, split, folded-default, folded, optimized, zk
  verify prints a JSON record with "verified" and "reason";
  exit code 0 = accepted, 1 = rejected, 2 = invalid input
```

## E.3 Contract interface

| Member | Kind | Description |
|:--|:--|:--|
| `issuer()` | view, `address` | The deploying address; the only address allowed to publish |
| `currentRoot()` | view, `bytes32` | The current root |
| `getRoot()` | view, `bytes32` | The current root (explicit getter) |
| `publishRoot(bytes32)` | transaction | Stores a new root; reverts with `NotIssuer()` for any other sender |
| `RootPublished(bytes32 indexed root, uint256 timestamp)` | event | Emitted on every publication |

The `bytes32` root is limb 0 followed by limb 1, each as 16 little-endian bytes; limbs at or above $p$ are rejected by the codec.

## E.4 Demonstrator API

| Endpoint | Action |
|:--|:--|
| `GET /api/status` | Binaries found; chain and contract status; batch; last proof and verification |
| `GET /api/credentials` | The three demonstration credentials and whether each is issued |
| `POST /api/batch/issue` | Run the issuer: depth-7 batch of 128 credentials with a fixed seed |
| `POST /api/ethereum/deploy` | Deploy the registry; requires `{"confirm": true}` |
| `POST /api/ethereum/publish` | Publish the batch root; requires `{"confirm": true}` |
| `POST /api/proof/generate` | Generate a zero-knowledge proof for a chosen credential |
| `POST /api/proof/verify` | Verify against the registry root (or the issuer's root file) and report the source |
| `GET /api/benchmarks` | Recorded benchmark runs and their summaries (read-only) |

# Appendix F: Mapping from the Proposal to the Implementation

The approved proposal described the framework in terms of techniques from three papers. This appendix records, for each, what was proposed, what was implemented, and the accurate description.

Table: Table F.1: Proposed techniques and the implementation.

| Proposal wording | Implemented | Accurate description | Reason |
|:--|:--|:--|:--|
| "eSTARK-based transparent proving pipeline", "Extended AIR" | Winterfell STARK with plain AIR | Transparent STARK proving pipeline using AIR | The statement needs no lookup, permutation or connection arguments |
| "Split-inspired witness partitioning" | Compact commitment storage: partial Merkle trees, exact-width rows | Compact commitment storage | Partitioning the statement trades memory for proof size and verification time in the wrong direction at these sizes; Split's circuit partitioning is not used |
| "Ligerolight-inspired batched query and opening" | Winterfell's row-wise leaves, DEEP batching and batch Merkle multiproofs; measured FRI configuration | Batched openings through Merkle multiproofs and DEEP composition, with a measured FRI configuration | Ligerolight's batch zero-knowledge inner-product argument has no counterpart in an AIR STARK |
| "Non-interactive zero-knowledge proof" | `zk` mode | Zero-knowledge proof; statistical HVZK proved, NIZK in the ROM argued | Implemented in this work; status as in Chapter 8 |
| Objective 2: "witness partitioning" | Memory optimization of committed data | Memory optimization of the prover's committed data | The witness itself is not partitioned |

No objective of the proposal had to be changed. The `split` prover mode in the code base is an ablation of compact storage and is not related to the Split paper.
