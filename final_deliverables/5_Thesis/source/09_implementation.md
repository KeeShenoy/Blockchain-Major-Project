# 9 Implementation

This chapter describes how the system is built: the structure of the code base, the issuer, the prover and verifier with their modes, the optimizations, the verifier hardening, the zero-knowledge module, the Ethereum integration, the demonstrator and the packaging. Where the earlier chapters describe *what* is computed, this chapter describes *how*, and records the engineering decisions and their consequences. All descriptions are verified against the source code.

## 9.1 Architecture of the code base

The system consists of a Rust workspace of three crates, a Hardhat project, a web demonstrator and an evaluation harness (Figure 9.1, Table 9.1). The Rust crates depend on Winterfell 0.13.1 with default features disabled and the standard library enabled; the zero-knowledge module additionally uses `rand` 0.8 and `rand_chacha` 0.3.

![Figure 9.1: Architecture of the implementation. The Rust crates share one Rescue implementation and witness format; the prover-verifier reaches Winterfell only through public interfaces; the demonstrator's adapter runs the same binaries and Hardhat scripts that the experiments use.](ASSET:diagrams/crate_architecture.png){width=6.3in}

Table: Table 9.1: Components of the implementation.

| Component | Language | Size (lines) | Responsibility |
|:--|:--|--:|:--|
| `merkle-core` | Rust | 1,023 | Rescue-XLIX, Merkle path recomputation, witness and root formats, input validation |
| `issuer` | Rust | 224 | Batch generation, Rescue tree, `root.json`, per-holder `witness_i.json` |
| `prover-verifier` (excluding `zk/`) | Rust | 2,215 | AIR, trace construction, five non-ZK modes, compact storage, hardened verifier, CLI, instrumentation |
| `prover-verifier/src/zk/` | Rust | 1,579 | Zero-knowledge prover, verifier, constraint evaluator, proof format, simulator, transport test |
| Rust integration tests | Rust | 981 | Correctness (20 tests) and zero-knowledge (16 tests) suites |
| `CredentialRegistry.sol` | Solidity | 33 | Root registry |
| Hardhat scripts and tests | JavaScript | — | Deploy, publish, fetch, root codec; 7 contract tests |
| Local adapter | JavaScript (Node.js) | 526 | JSON API for the demonstrator |
| Web application | React | — | Four-page demonstrator |
| Evaluation harness | Python, Bash | 1,241 | Benchmarks, statistics, charts, end-to-end protocol test |

## 9.2 `merkle-core`: Rescue and the witness format

`merkle-core` is shared by the issuer and the prover-verifier, so that both hash and encode credentials identically. It contains the Rescue-XLIX permutation and constraint helpers (Section 2.3.1), the recomputation of a root from a leaf, a path and an index (`root_from_path`), and the JSON formats of the public root file and the private witness file.

Witness input is treated as untrusted. Every field element is parsed from a decimal string and rejected if it is not canonical, i.e. not less than $p$ (`parse_element`); the depth must give a power-of-two trace length and may not exceed 63 (`validate_depth`); the index must be less than $2^d$. A validated witness deliberately has no debug-printing implementation, so that it cannot appear in logs or error messages. The tests of this crate check canonical-encoding rejection, depth validation, index range, file round-trips and the determinism of synthetic witnesses.

## 9.3 The issuer

The issuer (`issuer <depth> <holder_index> [--seed <u64>] [--output <dir>]`) generates $2^d$ credentials, each component a uniformly random 64-bit value, builds the Rescue tree with Winterfell's `MerkleTree`, writes `root.json` and the holder's `witness_i.json`, and prints the root limbs. The optional seed makes issuance reproducible and is intended for benchmark fixtures and the demonstrator only. Real trees are limited to depth 24, since $2^{24}$ leaves already need over 1 GiB of nodes; for depths 31 and 63, a `--synthetic` mode writes a witness with a generated path and no real batch, which suffices for measuring proving cost because that cost depends only on the path. The issuer's tests check that issued witnesses reconstruct the root, that tampered witnesses do not, and that seeded issuance is reproducible.

## 9.4 The prover-verifier

### 9.4.1 Modes

The prover-verifier implements five non-zero-knowledge modes and the zero-knowledge mode (Table 9.2). The non-zero-knowledge modes share the query count (28), blowup (8), grinding (none), field (no extension) and therefore the security estimate (83 / 41 / 23 bits); they differ only in the FRI shape and in how the prover stores its commitments. Two of them are pure ablations, so that the effect of each change can be measured alone.

Table: Table 9.2: Prover modes. The name `split` refers to an ablation of compact storage and is unrelated to the Split paper [@split].

| Mode | ZK | FRI folding | FRI remainder degree | Prover storage | Role |
|:--|:--|:--|:--|:--|:--|
| `baseline` | No | 8 | 31 | Winterfell default | Reference STARK |
| `split` | No | 8 | 31 | Compact | Ablation: storage alone |
| `folded-default` | No | 16 | 31 | Winterfell default | Ablation: folding factor alone |
| `folded` | No | 16 | 31 | Compact | Earlier "optimized" setting, kept for comparison |
| `optimized` | No | 4 (only beyond depth 31) | $\min(n - 1, 255)$ | Compact | Recommended without ZK |
| `zk` | Yes | none; $f$ sent in full | (masked batch) | Compact | Recommended where privacy is required |

### 9.4.2 Trace construction and index-column blinding

`build_trace` implements Algorithm 5.1. The free cells of column 6 are filled with pseudorandom field elements obtained by hashing a seed with the row number, where the seed is derived from the witness and the session identifier under a domain separator (`b"blind"`). This keeps the non-zero-knowledge provers deterministic, which the test `proving_is_deterministic` checks, while removing the index-column leak (Section 6.3).

### 9.4.3 The hardened verifier

The non-zero-knowledge verifier (`verifier.rs`) treats everything the proof says about itself as untrusted. Its entry point for untrusted bytes, `verify_bytes`, performs the following steps.

1. **Bounded decoding.** Winterfell's decoder calls `Vec::with_capacity(declared_length)` before any bounds check for query values, opening paths and the Merkle nodes inside them; one flipped bit requested up to 10 GB, and the failed allocation aborted the process, which `catch_unwind` cannot intercept. `check_declared_lengths` walks the whole serialized proof and checks every length prefix against the bytes actually present before decoding.
2. **Canonical encoding.** The decoded proof must re-encode to the received bytes; trailing bytes, which the decoder ignored, are rejected. With no folding layers, Winterfell never reads the FRI partition count, so changing that byte produced a second valid encoding; the verifier now requires the expected value.
3. **Pinned parameters.** The acceptable proof options are taken from the verifier's own mode, never from the proof; previously a forger could declare one or two queries.
4. **Pinned depth.** The depth is taken from the registry configuration, since it is not part of the AIR.
5. **Panics become rejections.** Panics inside the library on hostile input are caught and reported as failed verification.

The command-line verifier prints one JSON record with `"verified"` and a reason, and exits with code 0 for an accepted proof, 1 for a rejected one, and 2 for invalid input; previously a rejected proof ended in a panic with exit code 101.

### 9.4.4 Command-line interface

The binary `prover-verifier` offers three subcommands: `prove --witness <file> --mode <mode> --proof-out <file>`, `verify --proof <file> --mode <mode> --depth <d> --root-limb0 <n> --root-limb1 <n>`, and `bench`, which runs the measurement protocol of Chapter 10 in one process. Both `prove` and `verify` accept `--session-limb0` and `--session-limb1`. Appendix E documents the interfaces.

## 9.5 Prover optimizations

The stage profile of the original prover (Section 11.4) showed that evaluating the Rescue constraints over the evaluation domain was the largest single cost, that building the trace, dominated by Rescue's inverse S-box, added about a third on top, and that FRI accounted for less than 3% of proving. The optimizations therefore target arithmetic and memory first. Each was adopted only after a paired measurement established a gain (Chapter 11), and each is checked for exact equivalence by tests.

### 9.5.1 Exact Rescue arithmetic

**Lazy MDS reduction.** Winterfell's field multiplication reduces modulo $p$ after every product. A row of the $6 \times 6$ MDS product is a sum of six products, so the implementation accumulates the 256-bit products and reduces once per row, using $2^{128} \equiv 45\cdot 2^{40} - 1 \pmod p$ to fold the high half. The result is the same field element; only the work differs. Tests compare the result with Winterfell's field arithmetic on random inputs and on the maximum possible accumulation.

**Inverse S-box addition chain.** The inverse S-box computes $x^{1/\alpha}$ with $1/\alpha = \texttt{0xcccccccccccccccccccca8cccccccccd}$. Most of this exponent is the repeating hexadecimal digit `c`. Building the repeats by doubling, then patching the two middle digits and the last, takes 138 squarings and 13 multiplications, against 127 squarings and 63 multiplications for generic square-and-multiply. Tests check the chain against exponentiation and that it inverts the S-box.

These two changes reduced end-to-end proving time by 14.0% [−15.2, −10.7] in the ablation of the earlier run (Section 11.3).

### 9.5.2 Compact commitment storage

The prover stores two large matrices over the evaluation domain, the trace LDE and the composition LDE, each with a Merkle tree over its rows. Winterfell's default storage keeps entire trees and evaluates columns in groups of eight, keeping the padding. The compact storage (`compact.rs`) replaces the default `TraceLde` and constraint-commitment implementations through Winterfell's extension traits and changes two things.

1. **Partial Merkle trees.** The lowest two levels of each tree, counted from the row hashes upward, are computed but not stored. One unstored level halves the stored tree, and each further level halves what remains; the price is that an opening must rehash $2^2 = 4$ rows per query to rebuild the missing nodes, which is within measurement noise.
2. **Rows of exact width.** Seven trace columns no longer occupy the space of eight, nor five composition columns the space of eight; the composition columns are evaluated one column and one coset at a time, which also skips the padding FFTs.

The commitments and openings are unchanged, so proofs are **byte-identical** to Winterfell's default, which the test `compact_prover_output_is_byte_identical` enforces. Soundness cannot be affected, because the verifier cannot distinguish the two. Peak proving heap fell by 34% to 36% (Section 11.3).

A further step was analysed and declined: evaluating constraints one coset at a time would avoid holding the whole trace LDE, but needs a custom constraint evaluator, a second trace FFT (because Fiat–Shamir requires the commitment before the constraint coefficients are drawn) and recomputation of the queried rows; from the measured stage costs this would cost roughly 20% more proving time for about 60 KB less heap at depth 7.

### 9.5.3 FRI configuration

At the trace sizes studied, the DEEP polynomial has degree at most $n - 1 \le 255$ up to depth 31. The `optimized` mode sets the FRI remainder degree to $\min(n - 1, 255)$, Winterfell's maximum. Up to depth 31 there is then no folding layer: the prover sends the DEEP polynomial as the remainder, and the verifier checks it directly at all 28 query positions, which is FRI's own final check. Beyond depth 31 the mode folds by 4. This removes the folding layer's Merkle tree, its openings and the verifier's per-query interpolation, and leaves the query count, blowup, grinding and field, and hence the security estimate, unchanged. A test (`optimized_proof_with_altered_remainder_is_rejected`) checks that the remainder is actually checked.

### 9.5.4 Build configuration

Release builds use fat link-time optimization with one code-generation unit, which lets Winterfell's field arithmetic inline across crates and shrinks the mapped code. Other options, Winterfell's `concurrent` feature, `x86-64-v3` code generation and static linking, were measured and not adopted as defaults: the concurrent feature only parallelises constraint evaluation above a domain of 8,192 points, larger than any domain here, and the other two showed no established gain. Static linking is used for the demonstration package for portability (Section 9.9), not for speed.

## 9.6 The zero-knowledge module

The zero-knowledge protocol of Chapter 7 is implemented in `prover-verifier/src/zk/` (Table 9.3). It reuses the AIR, the Rescue arithmetic and the compact storage (the masked rows are simply wider), and Winterfell's field arithmetic, FFTs, Merkle trees, random coin and `Air` trait.

Table: Table 9.3: Files of the zero-knowledge module.

| File | Responsibility |
|:--|:--|
| `mod.rs` | Parameters per depth (7.12)–(7.14), security estimators, transcript, CSPRNG and uniform sampling |
| `prover.rs` | Algorithm 7.1: masking, shifted column, quotient, chunks, batching mask, $f$, openings |
| `constraints.rs` | Composition over masked columns, on the domain and at a point |
| `verifier.rs` | Algorithm 7.2: transcript replay, Merkle checks, (7.10), (7.11) |
| `proof.rs` | Fixed-layout proof object and canonical, length-checked encoding |
| `simulator.rs` | IOP-level simulator of Theorem 8.1 |
| `transport.rs` | Test-only: masks that reproduce a view for a different holder |

Three implementation decisions deserve emphasis. First, Winterfell's default constraint evaluator asserts in debug builds that evaluations have the degree declared for an unmasked trace, which masked columns deliberately exceed; the module therefore evaluates the composition itself, using the same combination formula as Winterfell's verifier. Second, masks are sampled from a ChaCha20 stream seeded once per proof from the operating system (`fresh_rng`), and each field element by rejection sampling of a 128-bit integer, since reduction modulo $p$ would bias the distribution. Third, the proof is a fixed layout: depth and unique-query count bytes, the two 32-byte roots, the out-of-domain values, $f$, the opened rows of both trees and two batch Merkle multiproofs. Every length except the multiproofs' node counts is determined by the depth, and those are checked before allocation. The verifier also checks that the unique-query count in the proof matches the count derived from the transcript.

## 9.7 Ethereum integration

### 9.7.1 The CredentialRegistry contract

The registry is deliberately minimal (Algorithm 9.1). It stores one `bytes32` root, records the deploying address as the immutable issuer, rejects updates from any other address with a custom error, and emits an event per update so that the history of roots is public and indexed. It contains no proof or credential logic.

::: {custom-style="Algorithm Caption"}
Algorithm 9.1: The CredentialRegistry contract (Solidity ^0.8.24)
:::

```solidity
contract CredentialRegistry {
    address public immutable issuer;
    bytes32 public currentRoot;
    event RootPublished(bytes32 indexed root, uint256 timestamp);
    error NotIssuer();
    modifier onlyIssuer() { if (msg.sender != issuer) revert NotIssuer(); _; }
    constructor() { issuer = msg.sender; }
    function publishRoot(bytes32 root) external onlyIssuer {
        currentRoot = root;
        emit RootPublished(root, block.timestamp);
    }
    function getRoot() external view returns (bytes32) { return currentRoot; }
}
```

### 9.7.2 Root encoding

The Rescue root is two field elements, each below $2^{128}$, so it fits a `bytes32`. The codec (`rootCodec.js`) writes each limb as 16 bytes in little-endian order, limb 0 first, which is the byte order Winterfell uses for field elements, so the `bytes32` value equals the Rust digest's byte representation. Encoding rejects limbs at or above $p$, and decoding requires exactly 32 bytes; the Rust side applies the same canonicality check when parsing root limbs. Without this check, two encodings of one root would be accepted.

### 9.7.3 Scripts, network and cost

Three scripts deploy the contract, publish the root from the issuer's `root.json`, and fetch the root back as two decimal limbs. All interaction uses Hardhat 2.29 and ethers 6.17 against a local Hardhat network (chain id 31337); no public network was used. Seven contract tests cover deployment, issuer-only publication, events and reads. Publishing the first root used 45,708 gas in the recorded end-to-end run, a single observation rather than a benchmark; verification costs no gas because it is off-chain.

## 9.8 The demonstrator

The demonstrator makes the workflow visible (Figure 9.2). A React single-page application, built with Vite and styled with Tailwind CSS, with charts drawn by Recharts, talks only to a local Node.js adapter (`frontend/server/index.cjs`). The adapter serves the built application and offers a small JSON API: status, issuing a demonstration batch of 128 credentials with a fixed seed, deploying the registry, publishing the root, generating a zero-knowledge proof for one of three demonstration credentials, verifying it, and reading the recorded benchmark results. It runs the project's own release binaries with a 120-second timeout and the Hardhat scripts with `npx hardhat run --network localhost`, reads the root from the contract with ethers, and serialises operations so that two cannot run at once.

![Figure 9.2: Architecture of the demonstrator.](ASSET:diagrams/demo_architecture.png){width=6.2in}

Three safety properties were designed in. Everything listens on 127.0.0.1 only. Witnesses stay in the adapter's data directory and are never sent to the browser. State-changing blockchain actions, deploying and publishing, require an explicit confirmation flag. When verifying, the adapter reads the root from the registry if one is published, falls back to the issuer's root file otherwise, and reports which source it used. The verifier time shown in the interface is the wall time of the verifier process, including process start-up; the in-process time is reported on the benchmark page. Figures 9.3 and 9.4 show the credential and proof pages after a complete run.

![Figure 9.3: The Credential & Batch page: the batch has been issued, the registry deployed and the root published; the on-chain root matches the batch.](ASSET:screenshots/02_credential_batch.png){width=5.6in}

![Figure 9.4: The ZK Proof page: a zero-knowledge proof of about 19 KB was generated in a few milliseconds and accepted against the root read from the registry.](ASSET:screenshots/04_zk_proof_verified.png){width=5.4in}

## 9.9 Portability and packaging

The project does not build natively on Windows: one source file is named `aux.rs`, a reserved device name there. All development and measurement therefore used Linux under WSL2. For demonstration on other machines, the binaries were built as statically linked executables for the `x86_64-unknown-linux-musl` target, which run on any x86-64 Linux, including WSL2, without a Rust installation. A package contains the source, these binaries, the prebuilt web application and the compiled contract, with scripts to install the Ethereum tooling, start and stop the chain and the adapter, and run an end-to-end self-test through the adapter's API. The package was tested by extracting it into an empty directory and running the complete sequence; all self-test checks passed.

## 9.10 Engineering quality

The workspace is formatted with `cargo fmt` and passes `cargo clippy` with warnings treated as errors, for every measurement feature. The test suite comprises 56 Rust tests (5 issuer, 10 `merkle-core`, and in `prover-verifier` 5 unit, 20 correctness and 16 zero-knowledge tests) and 7 contract tests; tests run with optimization level 2 and debug assertions enabled, so that Winterfell validates every non-zero-knowledge trace against the AIR during proving. Appendix B lists the tests and the property each checks.
