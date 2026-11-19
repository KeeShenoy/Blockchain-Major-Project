# Code walkthrough: what runs, which lines do it, and where it comes from

A study guide for presenting the project. It answers the four questions asked in review:

1. **What exact algorithms are used?** (Part 4)
2. **What does each file, and each block of lines, do?** (Part 3)
3. **Which research papers were used, and what exactly came from each?** (Part 5)
4. **How does it all run with one command, and how are the graphs made?** (Parts 2 and 6)

Line numbers refer to the committed code at revision `45a906f`. If a file changes, the function
names stay the most reliable landmark: search for them.

Before reading on, learn the **one-sentence summary** by heart:

> A holder proves *"my credential is one of the leaves of the Merkle tree whose root the issuer put
> on Ethereum"* with a STARK proof, so the verifier learns that the credential is valid but, in `zk`
> mode, learns nothing about which credential it is.

---

## Part 1. The story in five steps (memorise this picture)

```
  ISSUER                     ETHEREUM                     HOLDER                     VERIFIER
  ------                     --------                     ------                     --------
  1. makes 2^d credentials
     hashes them into a
     Rescue Merkle tree
     -> root (2 numbers)
                         2. publishRoot(root) --------->  stored in
                            CredentialRegistry.sol          the contract
  gives each holder a
  witness file  ------------------------------------->  3. witness = credential
                                                           + index + sibling path
                                                        4. build trace (64 rows)
                                                           STARK prove  -> proof bytes -----> 5. fetch root from
                                                                                                Ethereum, verify
                                                                                                proof: accept / reject
```


| Step | Program | Where |
|---|---|---|
| Issue | `issuer` (Rust) | `issuer/src/main.rs` |
| Publish / fetch root | Hardhat scripts + Solidity contract | `ethereum/` |
| Hold | the witness JSON file | `merkle-core/src/witness.rs` reads it |
| Prove | `prover-verifier prove` | `prover-verifier/src/prover.rs` (+ `zk/prover.rs`) |
| Verify | `prover-verifier verify` | `prover-verifier/src/verifier.rs` (+ `zk/verifier.rs`) |

The proof never touches Ethereum. Only the **root** (32 bytes) is on chain. Proving and verifying
happen off chain, which is why they are fast and cost no gas.

---

## Part 2. How it runs now: "one file does everything"

### 2.1 Before: two terminals

Earlier, you ran things by hand:

```
Terminal 1:  cd ethereum && npx hardhat node          (a local Ethereum chain, kept running)
Terminal 2:  npm run deploy:local                      (deploy the contract)
             cargo run -p issuer ...                   (issue credentials)
             npm run publish:root                      (put the root on chain)
             npm run fetch:root                        (read it back)
             cargo run -p prover-verifier ...          (prove, verify)
```

Terminal 1 had to stay open because the Hardhat node is a **server**: it listens on port 8545 and
the scripts in terminal 2 talk to it.

### 2.2 Now: `bash evaluation/run_e2e.sh`

The script does **exactly the same commands**, in the same order. The only trick is that it starts
the Hardhat node **in the background** inside the same terminal, waits until it answers, and kills
it at the end. Nothing magical, just shell automation.

| Lines in `evaluation/run_e2e.sh` | What happens | Old manual equivalent |
|---|---|---|
| 1–20 | Chooses tree depth (default 7), makes an output folder `evaluation/results/e2e-<time>/`, copies everything printed into `e2e.log` | — |
| 22–33 `expect_exit` | Runs one command and checks its **exit code**: 0 = accepted, 1 = rejected, 2 = invalid input. Prints PASS or FAIL | You reading the output yourself |
| 35–40 `cleanup` + `trap cleanup EXIT` (line 40) | Whenever the script ends (even on error), kill the Hardhat node and delete temp files | Pressing Ctrl+C in terminal 1 |
| 42–46 | `cargo build --release` of the prover and the issuer | `cargo build` |
| 48–61 | **Start Hardhat node**: `npx hardhat node > hardhat-node.log 2>&1 &`. The `&` puts it in the background (this replaces terminal 1). `node_pid=$!` remembers its process id. The `for` loop then asks the node `eth_chainId` with `curl` once a second, up to 60 s, until it replies | Terminal 1 |
| 63–80 | `npm run deploy:local`, `issuer`, `npm run publish:root`, `npm run fetch:root`, then checks the root read from the chain equals the issuer's root | Terminal 2, steps 1–4 |
| 88–95 | Proves in `baseline`, `folded`, `optimized` and verifies each against the **fetched** root | Prove/verify by hand |
| 96–110 | Must-fail cases: wrong root, swapped limbs, wrong depth, proof checked in the wrong mode | (not done before) |
| 112–137 | Same for `zk` mode, plus "two proofs of the same witness" and session replay | — |
| 140–151 | Session binding: a proof made for one verifier challenge fails for another | — |
| 159–180 | Corrupted proof bytes, tampered witness, non-canonical witness value | — |
| 182–190 | Root rotation: issuer publishes a new batch; old proofs must stop verifying | — |
| 192–198 | Prints `ALL CHECKS PASSED` or the number of failures | — |

The last recorded run: `evaluation/results/e2e-20261109T174300Z/` (37 PASS, 0 FAIL).

`npm run deploy:local` etc. are just names. They are defined in `ethereum/package.json`:

```
"deploy:local": "hardhat run scripts/deploy.js     --network localhost"
"publish:root": "hardhat run scripts/publishRoot.js --network localhost"
"fetch:root":   "hardhat run scripts/fetchRoot.js   --network localhost"
```

### 2.3 Benchmarks and graphs: `python3 evaluation/run_benchmarks.py`

This is a **different** one-command script. It does **not** need Ethereum at all (performance of
proving/verifying does not depend on the chain). It does four things:

```
build all variants  ->  run each variant many times  ->  statistics  ->  draw SVG charts + report
 (cargo build)          (fresh process each time)        (Python)        (plot_graphs.py)
```

Details are in Part 6. Results land in `evaluation/results/<timestamp>/`.

### 2.4 Tests: `cargo test --workspace` and `npx hardhat test`

56 Rust tests (issuer 5, merkle-core 10, prover-verifier 5 unit + 20 correctness + 16 zero-knowledge)
and 7 Solidity tests.

---

## Part 3. File-by-file walkthrough

The repository has four parts. Learn this map first:

```
merkle-core/      the hash (Rescue) and the Merkle path         -- "the maths of the tree"
issuer/           makes credentials, the tree, witness files    -- "the issuer"
prover-verifier/  the STARK: AIR, trace, prove, verify, ZK      -- "the proof system"
ethereum/         the contract and Hardhat scripts              -- "the anchor"
evaluation/       e2e script, benchmark harness, chart drawing  -- "the measurements"
```

### 3.1 `merkle-core/src/rescue.rs` — the Rescue hash (698 lines)

Rescue is the hash used **inside** the proof. It is chosen because it is cheap to prove: one hash is
only 8 rows of the trace (SHA-256 would need thousands of constraints).

| Lines | Block | What it does, in plain words |
|---|---|---|
| 18–33 | Constants | State is **6 numbers** (`STATE_WIDTH`), 4 of which take input (`RATE_WIDTH`), output is **2 numbers** (`DIGEST_SIZE`), **7 rounds** (`NUM_ROUNDS`), **8 rows per hash** (`CYCLE_LENGTH` = 7 rounds + 1 loading row) |
| 39–120 | `Rescue128`, `Hash` | Wrapper types so the hash can be used like any Winterfell hasher. `digest` (54–75) hashes a credential (leaf), `merge` (89) hashes two children (internal node) |
| 150 | `apply_permutation` | Runs all 7 rounds |
| **160–177** | **`apply_round`** | **One Rescue round** = two half-rounds: <br>① `x → x^5` on all 6 numbers (S-box), multiply by the MDS matrix, add round constants <br>② `x → x^(1/5)` (inverse S-box), multiply by MDS, add round constants |
| **183–216** | **`enforce_round`** | The **same round written as a constraint** for the proof. Computing `x^(1/5)` inside a constraint would have huge degree, so it checks it backwards: *"forward half of the current row = backward half of the next row"*. Both sides only need `x^5`, so the constraint has degree 5 |
| 220 | `get_round_constants` | Gives the round constants as **periodic columns** (repeat every 8 rows) for the AIR |
| 240 | `apply_sbox` | `x^5` computed as `(x²)²·x` (3 multiplications) |
| **252–293** | **`apply_inv_sbox` / `inv_sbox`** | `x^(1/5)` = `x^INV_ALPHA`, a 128-bit exponent. **Our optimization:** an *addition chain* that reuses the repeating `cccc…` bit pattern of the exponent: 138 squarings + 13 multiplications instead of 127 + 63 for plain square-and-multiply |
| **301–330** | **`multiply_mds`** | Matrix × vector (6×6). **Our optimization ("lazy reduction"):** add up the full 256-bit products first and reduce modulo p **once per row** instead of once per product |
| 343–390 | `TWO_128_MOD_P`, `WideSum`, `add_product`, `reduce` | The 256-bit accumulator used by the lazy reduction, and the final reduction modulo p |
| 397–398 | `ALPHA = 5`, `INV_ALPHA` | The S-box exponent and its inverse |
| 402–597 | `MDS`, `INV_MDS`, `ARK` | Fixed tables: the MDS matrix, its inverse, and the round constants |
| 598–698 | tests | Our fast arithmetic is compared with Winterfell's slow-but-certain arithmetic on random and edge-case inputs |

Field used everywhere: `p = 2^128 − 45·2^40 + 1` (Winterfell's `f128`). All numbers in the trace are
elements of this field.

### 3.2 `merkle-core/src/lib.rs` (28 lines) and `witness.rs` (260 lines)

| File : lines | What it does |
|---|---|
| `lib.rs:15` `root_from_path` | **The Merkle path algorithm** in ordinary code: hash the leaf, then for each level combine with the sibling. If bit *i* of the index is 0 we are the left child → `hash(current, sibling)`, else → `hash(sibling, current)`. The result must equal the root |
| `witness.rs:12` `MAX_TREE_DEPTH` | Largest depth accepted (63) |
| `witness.rs:48` `validate_depth` | Depth + 1 must be a power of two (3, 7, 15, 31, 63), because the trace has `8·(depth+1)` rows and Winterfell needs a power of two |
| `witness.rs:56` `parse_element` | Reads a number from JSON and **rejects** anything ≥ p (otherwise two different texts could mean the same field element) |
| `witness.rs:65–86` `RootFile` | The root as two limbs (`root_limb0`, `root_limb1`) |
| `witness.rs:94–176` `WitnessFile`, `Witness` | The holder's private file: credential value, leaf index, list of sibling hashes. `new` (111) checks `index < 2^depth` |
| `witness.rs:199` `splitmix64` | Deterministic pseudo-random generator used for *synthetic* test witnesses |

### 3.3 `issuer/src/main.rs` (224 lines)

| Lines | What it does |
|---|---|
| 26 `random_credential` | A credential is 2 random field elements |
| 33 `issue` | Builds the full Rescue Merkle tree for `count` credentials (padded to `2^depth`), writes `root.json` and one `witness_<i>.json` per holder |
| 71 `write_private` | Witness files are written with permission `0600` (owner only) because they are secrets |
| 88 `parse_arguments`, 117 `run`, 167 `main` | Command line: `issuer <depth> <count> --output <dir>`. Prints `root_limb0`, `root_limb1` |

### 3.4 `prover-verifier/src/config.rs` (113 lines) — the parameters

| Lines | What it does |
|---|---|
| 11–15 | `CommitmentHasher` = **Blake3-256** (hash used for Merkle commitments **of the proof**, different from Rescue). Blake3-192 only in a measurement build |
| 17–25 | `NUM_QUERIES = 28`, `BLOWUP_FACTOR = 8`, `GRINDING = 0`, FRI remainder 31, folding factors 8 / 16 / 4, maximum remainder 255 |
| 41–89 | `ProverMode`: five modes, so each change can be measured alone |
| 91 `proof_options` | For `optimized`: remainder = `min(trace_length − 1, 255)`, so **no FRI folding layer at all up to depth 31** (the whole polynomial is sent and checked directly) |
| 102 `options_with_fri` | Builds Winterfell's `ProofOptions` |

| Mode | FRI folding | Storage | Purpose |
|---|---|---|---|
| `baseline` | 8 | Winterfell default | the original design |
| `split` | 8 | compact | measures compact storage alone |
| `folded-default` | 16 | Winterfell default | measures folding alone |
| `folded` | 16 | compact | both |
| `optimized` | 4, or none | compact | **recommended, fastest** |
| `zk` | none (f sent in full) | own code in `zk/` | **zero knowledge** |

### 3.5 `prover-verifier/src/air.rs` (155 lines) — the rules the trace must obey (AIR)

AIR = *Algebraic Intermediate Representation*: a table (the **trace**) plus polynomial equations
between **neighbouring rows** that every correct table satisfies.

**Trace layout (depth 7 → 8 hashes × 8 rows = 64 rows, 7 columns):**

```
 column:   0   1   2   3   4   5   6
           [-- Rescue state (6) --]   bit/blind
 row 0     credential  0   0   0   0  random      <- leaf hash starts
 rows 1-7  after round 1..7               random
 row 8     hash|sibling 0  0  index bit 0          <- load next level
 rows 9-15 rounds                         random
 ...
 row 63    ROOT0 ROOT1 ...                         <- must equal the public root
```

| Lines | What it does |
|---|---|
| 17–20 | `HASH_CYCLE_LEN = 8`, state width 6, `INDEX_BIT_COLUMN = 6`, `TRACE_WIDTH = 7` |
| 23 `trace_length` | `8 · (depth + 1)` rows |
| 30 `SessionId` | The verifier's random challenge (anti-replay). Becomes part of the public inputs |
| 36–47 `PublicInputs` | What the verifier knows: **root (2 elements) + session (2 elements)**. Nothing about the credential |
| 58 `MerkleAir::new` | Declares 7 constraints: six of **degree 5** (Rescue) and one of degree 2, and 6 assertions |
| **79–120 `evaluate_transition`** | **The 7 transition constraints**, for every pair (current row, next row): |
| 94–100 | ① In round rows: next = one Rescue round of current (`rescue::enforce_round`) |
| 104–110 | ② In the loading row: if bit = 0 the hash stays in columns 0,1; if bit = 1 it moves to columns 2,3 (the sibling takes its place). This is the **left/right swap** of the Merkle path |
| 112–114 | ③ Capacity columns 4,5 restart at 0 for every hash |
| 116–119 | ④ The index bit must be 0 or 1 (`bit·(bit−1) = 0`), **only in the loading row**; other rows of column 6 are free, so they can hold random blinding values |
| **122–136 `get_assertions`** | **6 boundary assertions**: last row columns 0,1 = public root; row 0 columns 2,3 = 0 (so the first hash really is a leaf, not an internal node); columns 4,5 = 0 at every 8th row |
| 138 `get_periodic_column_values` | The "is this a round row?" mask `[1,1,1,1,1,1,1,0]` and the round constants |

Mnemonic for the AIR: **"Round, Swap, Reset, Bit"** (the four kinds of transition constraint) and
**"Root at the end, Leaf at the start"** (the assertions).

### 3.6 `prover-verifier/src/prover.rs` (276 lines) — building the trace and proving

| Lines | What it does |
|---|---|
| 25 `BLINDING_DOMAIN` | A label so blinding values cannot collide with other uses of the hash |
| **35–80 `build_trace`** | **Fills the 64×7 table** row by row (`trace.fill`): |
| 46–51 | first row: credential in columns 0,1; zeros elsewhere |
| 56–58 | round rows: `rescue::apply_round`, column 6 gets a blinding value |
| 59–76 | loading row: read sibling `path[cycle]` and the bit `(index >> cycle) & 1`; place sibling right or left; zero capacity; column 6 = bit |
| 82 `blinding_seed` | Blinding values are **deterministic**: derived by hashing the session, credential, index and path (the same idea as RFC 6979 deterministic nonces). Same input → same proof |
| 91 `public_inputs` | Reads the root from the last row |
| 100–140 `prove_trace_with`, `prove_trace`, `prove` | Calls Winterfell's `prove` with the chosen mode's options and storage |
| 143–276 `DefaultProver`, `CompactProver` | The two Winterfell `Prover` implementations: Winterfell's own storage, or our compact storage (`compact.rs`). Heap checkpoints are recorded for the memory profile |

### 3.7 `prover-verifier/src/compact.rs` (399 lines) — our memory optimization

Winterfell normally keeps the whole Merkle tree of the extended trace in memory. We keep less and
**recompute** what is needed. The proof bytes are **identical** (a test checks this:
`correctness.rs:116`).

| Lines | What it does |
|---|---|
| 31 `DEFAULT_SEGMENT_WIDTH`, 36 `UNSTORED_LEVELS = 2` | The bottom 2 levels of the Merkle tree are **not stored** |
| 43–188 `RowOracle` | Stores the rows and the upper part of the tree. `open` (111–175) rebuilds the missing small subtrees **only for the 28 queried positions** and produces exactly the same multiproof as Winterfell's `prove_batch` |
| 190 `evaluate_exact_rows` | Rows stored at exactly their width (no padding waste) |
| 232 `evaluate_long_columns` | Used in ZK: polynomials longer than the trace, evaluated coset by coset |
| 272 `evaluate_grouped_rows` | Trace LDE: grouped FFT then compaction |
| 286–362 `CompactTraceLde`, 364–399 `CompactConstraintCommitment` | Plug the above into Winterfell |

### 3.8 `prover-verifier/src/verifier.rs` (212 lines) — the verifier and its security checks

| Lines | What it does |
|---|---|
| 25 `VerifyError` | Reasons for rejection |
| 70 `verify` | Verify with the mode's expected options |
| **87–128 `verify_with_options`** | **Our security fixes before Winterfell runs**: <br>• 94: options must be **exactly** the expected ones (otherwise a prover could choose 1 query and cheat) <br>• 100: `num_partitions == 1` (one proof, one encoding) <br>• 104–111: trace length must match the depth (otherwise a shorter path could pass) <br>• 113–127: then `winterfell::verify` with the root and session as public inputs |
| **135–157 `verify_bytes`** | Bytes from an untrusted party: check declared lengths **before** allocating memory (`check_declared_lengths`, 159), catch any panic (`catch_unwind`), and accept only the **canonical** encoding (re-encode and compare) |

### 3.9 `prover-verifier/src/main.rs` (735 lines) — the command line

| Lines | What it does |
|---|---|
| 35–47 `USAGE` | `prove`, `verify`, `bench`, plus the legacy forms |
| 77 `parse_options`, 122 `parse_root`, 129 `session` | Reads flags such as `--mode`, `--root-limb0`, `--session-limb0` |
| 163 `command_prove`, 191 `command_prove_zk` | Load witness → build trace → prove → write proof file |
| 213 `command_verify` | Read proof → verify → **exit code 0 accept, 1 reject, 2 invalid input** |
| 254–345 `TimingSummary`, `BenchRecord`, `BenchPlan` | The JSON record a benchmark prints |
| **346 `run_bench`**, 474 `run_bench_zk` | One benchmark process: first proof (cold), 30 warm proofs, 10 warm-up + 100 timed verifications, proof size, memory from `/proc/self/status` |
| 611 `command_bench` | Prints one JSON line, which `run_benchmarks.py` reads |
| 713 `run`, 726 `main` | Dispatch and exit codes |

### 3.10 Measurement helpers

| File | What it does |
|---|---|
| `memory.rs:20` `read_process_memory` | Reads `VmHWM` (peak resident memory) and `VmRSS` from `/proc/self/status`. We fixed an old bug: `ru_maxrss` under `cargo run` reported **cargo's** 35 MB, not the prover's |
| `heap.rs` | Only in the `alloc-profile` build: a counting allocator that records the peak bytes the prover holds |
| `stages.rs` | Only in the `stage-profile` build: collects Winterfell's internal timing spans (trace LDE, constraint evaluation, commitments, FRI) |

### 3.11 `prover-verifier/src/zk/` — the zero-knowledge mode

Normal STARKs are **not** zero knowledge: the opened trace rows reveal parts of the witness. The `zk`
mode adds random masks so the proof can be **simulated** without the witness.

| File : lines | What it does |
|---|---|
| `mod.rs:66–154` `ZkParameters` | For each depth: number of queries `s` (37 at depth 7) and mask sizes `s+3`, `2s+3`, `s+2`. Refuses depth < 7 (masks do not fit) |
| `mod.rs:164` `conjectured_security`, `176` `proven_security` | Security estimate (84 / 41 / 27 bits at depth 7), formulas from ePrint 2024/1553 |
| `mod.rs:216–275` `Transcript` | Our own Fiat–Shamir transcript: absorbs commitments, squeezes challenges |
| `mod.rs:288` `fresh_rng` | Fresh ChaCha20 generator seeded from the operating system **for every proof** |
| `prover.rs:40` `prove_trace_zk` | **The ZK prover**, in order: |
| `prover.rs:61` | ① randomize every column: `T̃ = T + Z_H · r` (adds a random polynomial that is zero on the trace rows, so the trace still satisfies the AIR) |
| `prover.rs:78` | ② extra mask column `m` |
| `prover.rs:88` | ③ quotient `Q' = Q + m(gX)` |
| `prover.rs:124` | ④ out-of-domain values at `z` and `g·z` |
| `prover.rs:135` | ⑤ batched polynomial `f = R + B` (R is a random mask), **sent in full** instead of running FRI |
| `prover.rs:165` | ⑥ open the queried rows with Merkle proofs |
| `prover.rs:188` `split_quotient` | Cuts `Q'` into chunks and adds masks `ρ_j` that cancel out when recombined ("telescoping") |
| `verifier.rs:86` `replay_transcript` | Recomputes all challenges from the proof |
| `verifier.rs:122` `verify_zk`, `158` `check_openings` | OOD check (chunks recombine to the constraint quotient at z) and low-degree check (f agrees with the openings at every query) and Merkle checks (246) |
| `proof.rs` | Byte format, with length checks before decoding |
| `simulator.rs:21` `simulate_openings` | **The proof of zero knowledge, as code**: produces openings that pass `check_openings` **without any witness** |
| `transport.rs:46` `transport_view` | Test helper: shows the real view equals a simulated view (Lemmas 1–4 in `docs/zero-knowledge.md`) |

### 3.12 `ethereum/` — the on-chain anchor

| File : lines | What it does |
|---|---|
| `contracts/CredentialRegistry.sol:8` | The contract. Stores the issuer address and the current root |
| `:25 publishRoot` | `onlyIssuer`: only the issuer can change the root; emits `RootPublished` |
| `:30 getRoot` | Anyone can read the root |
| `scripts/deploy.js:5` | Deploys and saves the address in `deployment.json` |
| `scripts/deployment.js:10` | Loads the address and checks a contract really exists there |
| `scripts/publishRoot.js:11, 27` | Reads `root.json` and sends `publishRoot` |
| `scripts/fetchRoot.js:7` | Reads the root, rejects an all-zero root, prints the two limbs |
| `scripts/rootCodec.js:10–35` | Converts 2 field elements ↔ `bytes32` (16 bytes each, little endian), and checks each limb is < p |
| `test/CredentialRegistry.test.js:16–55` | 7 tests: deploy, publish, only issuer, events, encoding |

### 3.13 `evaluation/` — the measurement scripts

| File | What it does |
|---|---|
| `run_e2e.sh` | Part 2.2 |
| `run_benchmarks.py` | Part 6.1 |
| `plot_graphs.py` | Part 6.3 |
| `reference/original-implementation.tar.gz` | The original code, unchanged, for fair before/after comparison |
| `reference/instrument_original.py` | Replaces **only** the original's `main()` with the same measurement code (lines 22, 199), so the original's prover runs unmodified |

### 3.14 Tests (what each proves)

| File | Highlights |
|---|---|
| `prover-verifier/tests/correctness.rs` (20 tests) | All modes prove and verify; compact storage gives byte-identical proofs (116); weakened parameters rejected (282); corrupted bytes rejected (348, 391); index-swap attack rejected (449–518); session replay rejected (555); documents that non-ZK modes leak (585) |
| `prover-verifier/tests/zero_knowledge.rs` (16 tests) | ZK proofs verify; corruption rejected (181); fresh masks give different proofs (218); the batch attack that works on non-ZK fails on ZK (276); simulator output passes the verifier (319) |
| `merkle-core` (10) | Rescue fast arithmetic = reference arithmetic; witness parsing |
| `issuer` (5) | Tree and witness generation |

---

## Part 4. The algorithms, one by one

Each entry: **what**, **why**, **where**.

### A. Data structure: Merkle tree with the Rescue hash

- **What.** Credentials are leaves; each parent = Rescue(left ‖ right); the root summarises all.
  Proving membership = recomputing the root from the leaf and `depth` siblings.
- **Why.** The issuer publishes only 32 bytes on chain for any number of credentials.
- **Where.** `merkle-core/src/lib.rs:15` (plain code), `air.rs:79–136` (as constraints).

### B. Hash: Rescue (Rescue-XLIX parameters)

- **What.** Sponge with 6-element state, 7 rounds; each round = S-box `x^5`, MDS, constants, then
  inverse S-box `x^(1/5)`, MDS, constants.
- **Why.** "Arithmetization-friendly": low-degree algebraic description → few constraints.
- **Where.** `rescue.rs:160` (compute), `rescue.rs:183` (constrain).

### C. Proof system: STARK (Winterfell)

The prover pipeline, in the order Winterfell runs it (memorise **"T-L-C-C-D-F-Q"**):

| # | Step | Simple explanation |
|---|---|---|
| T | **Trace** | Fill the 64×7 table (`prover.rs:35`) |
| L | **Low-degree extension (LDE)** | Each column is a polynomial; evaluate it on 8× more points (512) using **FFT**. Blowup factor 8 |
| C | **Commit** | Hash each extended row with Blake3 and build a **Merkle tree**; send the root. (Compact storage: `compact.rs`) |
| C | **Constraint composition** | Random coefficients from **Fiat–Shamir**; combine all constraints into one polynomial, divide by the zero-polynomial of the rows they apply to. If the trace is honest, the division is exact (a polynomial). Commit to it |
| D | **DEEP** | Evaluate everything at a random point `z` outside the domain (and `g·z` for the next row) and combine into one polynomial |
| F | **FRI** | Proves that polynomial has low degree by repeatedly folding it (factor 4/8/16) until a small remainder is sent in clear. `optimized` sends it at once (no fold) |
| Q | **Queries** | 28 random positions (Fiat–Shamir); open rows with Merkle multiproofs; the verifier checks everything matches |

**Fiat–Shamir**: instead of an interactive verifier sending random challenges, the prover hashes
everything sent so far to get them. That makes the proof **non-interactive** (one file). In
Winterfell: `DefaultRandomCoin<Blake3>`; in `zk`: our `Transcript` (`zk/mod.rs:216`).

**Transparent** = no trusted setup; the only cryptographic assumption is a hash function (Blake3).

### D. Our performance algorithms

| # | Algorithm | Idea | Where | Effect |
|---|---|---|---|---|
| 1 | Lazy MDS reduction | Add 256-bit products, reduce mod p once per row | `rescue.rs:301–390` | Faster trace building |
| 2 | Addition chain for `x^(1/5)` | Reuse the repeating `cccc…` pattern of the exponent | `rescue.rs:268–293` | 151 instead of 190 multiplications |
| 3 | Compact commitment storage | Do not store bottom 2 Merkle levels; recompute only opened subtrees; exact-width rows | `compact.rs` | about −36% peak heap, same proof bytes |
| 4 | FRI shape by measurement | Remainder up to degree 255 → no FRI layer for depth ≤ 31 | `config.rs:91` | Smaller proof, faster verify |
| 5 | Compiler | Link-time optimisation, one codegen unit | `Cargo.toml` profile | Smaller, faster binary |

### E. Our security algorithms

| Fix | Attack it blocks | Where |
|---|---|---|
| Pin proof options | Prover choosing weak parameters (e.g. 1 query) | `verifier.rs:94` |
| Pin trace length | Proving a shorter path | `verifier.rs:104` |
| Leaf assertion (row 0, cols 2,3 = 0) | Presenting an internal node as a credential | `air.rs:130–131` |
| Canonical parsing / encoding | Two encodings of the same thing | `witness.rs:56`, `verifier.rs:135` |
| Length checks before allocation, `catch_unwind` | Crash / memory exhaustion with hostile bytes | `verifier.rs:159` |
| Session challenge | Replaying someone else's proof | `air.rs:30`, `PublicInputs` |
| Blinding in column 6 | Reading the index bits from opened rows | `prover.rs:82` |

### F. Zero knowledge (in `zk` mode)

| Technique | Formula | Purpose |
|---|---|---|
| Trace randomization | `T̃ = T + Z_H·r`, deg r = s+3 | Opened values of the trace look random; trace rows unchanged |
| Shift mask column | `m`, degree 2s+3; `Q' = Q + m(gX)` | Hides the "next-row" dependence in the quotient |
| Telescoping chunk masks | chunk_j + `X^n ρ_j − ρ_{j−1}` | Chunks look random, but recombine to `Q'` |
| Batching mask | `f = R + B` | The low-degree polynomial sent in full reveals nothing |
| More queries | s = 37 at depth 7 | Masks raise the code rate; more queries keep ≥ 80 bits |
| Simulator | `simulator.rs:21` | The proof that it is zero knowledge: a fake prover without the witness passes the same checks |

Claim to state precisely: **non-interactive zero knowledge in the random-oracle model; statistical
given uniform masks, computational in practice (ChaCha20); not perfect.**

### G. Statistics in the benchmarks

| Method | Why | Where (`run_benchmarks.py`) |
|---|---|---|
| Fresh process per run, pinned to one CPU core (`taskset`) | No warm caches or core migration carried between runs | `pinned` 211 |
| Rotating and reversing order | No configuration is always first/last | `experiment_main` 275 |
| Median, mean, min, max, stdev | Median is robust to outliers | `describe` 362 |
| **Paired differences** | Compare A and B in the same run, cancelling machine drift | `paired` 396 |
| **Bootstrap 95% CI** | Resample the differences 10,000 times (seed 12345), take the 2.5% and 97.5% medians | `bootstrap_ci` 387 |
| **Exact sign test** | How likely is "B lower in k of n pairs" by chance | `sign_test_p` 376 |
| Rule | A difference counts only when the CI excludes 0 | `docs/benchmarking.md` |

---

## Part 5. Research papers: what came from where

This part covers the 15 papers in our literature review and the two ePrint papers we added for zero
knowledge (2024/1037 and 2024/1553). Paper numbers follow the **literature review document**.
Three PDF files are numbered differently: the file `Paper 11` is zk-Oracle (review #13), `Paper 12`
is the designated-verifier SNARK paper (review #11), and `Paper 13` is "Sending zero-knowledge proofs
to the future" (review #12).

**Golden rule when answering:** for every paper, say which of these four it is:

| Label | Meaning |
|---|---|
| **Implemented** | We wrote code that does what the paper describes |
| **Through Winterfell** | The technique is in the Winterfell library that we use; we did not write it |
| **Shaped a decision** | It changed what we built or measured, but we did not implement its technique |
| **Background** | Read for context or comparison only |

### 5.1 The 30-second answer (say this first)

> "Our base is the STARK paper (Paper 1), used through the Winterfell library. Our zero-knowledge
> mode follows Haböck and Al Kindi (ePrint 2024/1037), as applied in ePrint 2024/1553, which also gives
> the soundness formulas we use. The quotient masking trick comes from PLONK (Paper 2). The Merkle-path
> statement we prove is the one Ligerolight (Paper 8) benchmarks, and we compare against it. Split
> (Paper 7) and the hybrid STARK/SNARK paper (Paper 6) shaped our memory and on-chain design, but we did
> not implement their techniques. The other papers are background."

### 5.2 Papers whose ideas are in the code

| Paper | What the paper does | What we took, exactly | Label | Where |
|---|---|---|---|---|
| **1. Ben-Sasson et al., *Scalable, transparent, and post-quantum secure computational integrity*** (STARK, ePrint 2018/046) | The first transparent ZK-STARK. Its demo proves that a DNA profile is *not* in a police database without revealing the database | (a) **AIR** (§2.2): constraints between the *current* and *next* state of the computation. That is exactly our `evaluate_transition(current, next)`. (b) Low-degree extension, Merkle commitments and FRI. (c) **One Merkle leaf per trace row**, so one authentication path opens a whole row (§2.5). (d) Its point that repeated hash invocations dominate prover cost, so the hash choice matters most (§2.2). This is why we use Rescue | Through Winterfell (a–c); shaped a decision (d) | `air.rs:79`, `prover.rs`, Winterfell |
| **2. Gabizon, Williamson, Ciobotaru, *PLONK*** | A universal-setup SNARK | Only **one technique**: blinding the split quotient pieces so they cancel when recombined. PLONK adds `b10·Xⁿ` to `t_lo`, `−b10 + b11·Xⁿ` to `t_mid` and `−b11` to `t_hi`. We do the same with random polynomials `ρ_j` (`chunk_j + Xⁿ·ρ_j − ρ_{j−1}`). The rest of PLONK (KZG commitments, trusted setup) is **not** used | Implemented (this one technique) | `zk/prover.rs:188` `split_quotient` |
| **5. Masip-Ardevol et al., *eSTARK*** (Designs, Codes and Cryptography 2024) | Extends AIR to eAIR with three new arguments (multiset equality, connection, inclusion) | (a) **§3.1**: commit to many polynomials with one Merkle tree, one row per leaf (proof goes from O(N log m) to O(log m) hashes). (b) **§3.2**: the quotient as one random linear combination of constraints, split into pieces of degree below n (`Q = Q1 + Xⁿ·Q2`). Our ZK prover cuts the quotient into chunks of n coefficients the same way. **Not used:** the eAIR arguments, because a Merkle path needs no lookups or permutations | Through Winterfell (a, b); implemented in `zk` (b) | `compact.rs`, `zk/prover.rs:188` |
| **8. Zhang et al., *Ligerolight*** (IEEE TDSC 2024) | Ligero/Aurora-style zk-STARK with a new **batch zero-knowledge inner-product argument** | (a) **The statement we prove**: "given the public root of a Merkle tree, the prover knows a leaf and its authentication path". It is Ligerolight's benchmark statement. (b) Our **comparison target** (Part 5.5). (c) Three batching ideas, which also appear in Papers 1 and 5 and are already in Winterfell: a row-wise Merkle tree instead of one tree per polynomial, one low-degree test for many polynomials, and compressed authentication paths. **Not used:** the batch zk-IPA, because an AIR has no inner products to batch (`docs/methodology.md`) | Shaped a decision (a, b); through Winterfell (c) | `air.rs`, `docs/results.md` |
| **Haböck & Al Kindi, *A note on adding zero-knowledge to STARK*** (ePrint 2024/1037) | Shows exactly how to make a STARK zero knowledge, and that several real codebases got it wrong | **The structure of our `zk` mode** (comparison in 5.4): randomize trace columns outside the trace domain, `ŵ = w + v_H·r` (Protocol 1); a random **mask polynomial R** with `|H|+h−1` coefficients added to the batched polynomial (Protocol 2), which is why sending `f = R + B` reveals nothing (Lemma 2); canonical quotient split with telescoping masks (§4.1); keeping the evaluation domain `D` the same size (§5) | Implemented, with one deliberate change (5.4) | `zk/prover.rs`, `zk/simulator.rs` |
| **Atapoor, Delpech de Saint Guilhem, Al Kindi, *STARK-Based Signatures from the RPO Permutation*** (ePrint 2024/1553) | A signature scheme: a zero-knowledge STARK proving knowledge of a preimage of the Rescue-Prime Optimized permutation | (a) **Theorems 2 and 3**: round-by-round soundness of DEEP-ALI, in the list-decoding and unique-decoding regimes. Our `proven_security` computes these bounds. (b) A worked ZK-STARK that applies 2024/1037 (its §4.2–4.3), including the parameter rules (`(β−1)·|H| ≥ 2(e + n_FRI)`, `d_t ≥ 1 + n_FRI`). (c) Confirms the pattern "secret = Rescue preimage, proved with a STARK", close to ours (secret = Rescue Merkle path) | Implemented (a); followed (b) | `zk/mod.rs:174`, `zk/mod.rs:90` |

### 5.3 Papers that shaped decisions, but whose technique we did not implement

| Paper | What it does | How it shaped this project | What we did instead / why not implemented |
|---|---|---|---|
| **6. Nassar & Hamdy, *Hybrid zk-STARK and zk-SNARK Framework for Privacy-Preserving Smart Contract Data Feeds*** | Data owner and prover work off chain. A STARK proves the computation, then a SNARK wraps it for a cheap on-chain verifier contract. Uses Poseidon for STARK Merkle commitments | Gave us the **roles** (issuer/data owner, off-chain prover, on-chain contract) and the idea of an arithmetization-friendly hash. Its evaluation is qualitative: we found no measured timings in it | **No SNARK wrapper.** Our contract stores only the root; verification is off chain. A SNARK wrapper would add a second proof system and, with KZG, a trusted setup. We use Rescue rather than Poseidon, because Winterfell's Merkle example and AIR use Rescue |
| **7. Qi et al., *Split*** (IEEE Trans. Computers 2023) | Cuts a zk-SNARK circuit (libsnark, Groth16) into pieces linked by SHA-256 hash circuits, so the prover keeps less in memory. A good split saves up to 50% memory; 5 pieces use 27% of the memory for about 20% more CPU time; verification grows with the number of pieces | Made **peak prover memory** a first-class metric, measured separately (heap and RSS). Its own discussion recommends hashes with fewer constraints (MiMC, Poseidon) over SHA-256, consistent with our Rescue choice | We did **not** split the statement: at our sizes it would roughly double proof size and verification time to save about 75 KB of heap (`docs/methodology.md`). Instead: **compact commitment storage** (`compact.rs`), which is "Split-inspired" in goal only |
| **9. Kuznetsov et al., *Enhanced Security and Efficiency in Blockchain With Aggregated Zero-Knowledge Proof Mechanisms*** (IEEE Access 2024) | Proves Merkle inclusion on Ethereum data: one proof per hash step along the path, combined into one **recursive** proof (Plonky2, Rust). Measures proving time, verification time and proof size against the path length | (a) The same family of statement (Merkle inclusion). (b) The **metrics by path length**: our `scaling` experiment measures by tree depth. (c) Its finding that STARK proofs were larger than plain Merkle proofs: we report proof size honestly in KB | **No recursion or aggregation.** One AIR proves the whole path in a single proof (8 rows per level), so there is nothing to aggregate |
| **13. Gu & Nawab, *zk-Oracle*** (Distributed and Parallel Databases 2024; file `Paper 11`) | Off-chain compute and storage for DApps. The contract keeps digests; off-chain nodes keep the data and prove results; horizontal and vertical batching speed up proving | Supports our **architecture**: heavy work off chain, only a digest (our root) on chain. Its inclusion check (recompute the root from the sibling hashes and compare) is our `root_from_path` | No batching was needed: one credential proof takes about 2–3 ms |
| **14. Bontekoe et al., *Verifiability for privacy-preserving computing on distributed data — a survey*** (IJIS 2025) | Survey of MPC, homomorphic encryption, distributed ledgers and ZKPs. Notes that many works report no or incomparable efficiency metrics | Justified **measuring everything together**: proving time, verification time, proof size and peak memory, with a stated method (`docs/benchmarking.md`) | Survey: nothing to implement |
| **15. Nainwal, Kamble, Awathare, *SoK: Zero-Knowledge Proof Systems — an empirical and theoretical comparison of SNARKs and STARKs*** | Compares Groth16 and a reference STARK in Go (FibonacciSq, SHA3-256 Merkle) on Apple M1, Raspberry Pi, Ubuntu x86-64 and PowerPC | Second **comparison point** (5.5) and support for the STARK choice: transparency, faster verification there, but larger proofs | Comparison only |

### 5.4 Our zero-knowledge mode compared with ePrint 2024/1037 and 2024/1553

This is the table to show if asked "what exactly did you take for zero knowledge?". Notation:
`s` = number of queries (37 at depth 7), `n = |H|` = trace length (64), `e` = extension degree. We use
no extension field (Winterfell's `f128` is already large), so `e = 1`, and there is one
out-of-domain point.

| Step | 2024/1037 (and 2024/1553) | Our code | Same? |
|---|---|---|---|
| Randomize trace columns | `ŵ = w + v_H·r`, with `r` random, outside the trace domain (Protocol 1) | `T̃ = T + Z_H·r` (`zk/prover.rs:61`) | **Same** |
| Size of the trace masks | Canonical split, eq. (10): `h ≥ 2(e·n_F + n_D)`, i.e. `2(1 + s) = 76` coefficients per column at depth 7. 2024/1553 eq. (5): `(β−1)·|H| ≥ 2(e + n_FRI)` | `h = s + 3 = 40` per column, plus **one extra mask column `m`** of `2s + 3 = 77` coefficients, with `Q' = Q + m(gX)` (`zk/prover.rs:78–88`) | **Our own change.** The paper's factor 2 covers the values at `g·z` and at shifted query points. We cover them once, with the column `m`, instead of doubling all seven masks. Doubling them would push the quotient past the 512-point domain and force `|D| = 1024` (`docs/zero-knowledge.md`, alternatives table). The argument for this change is our Lemma 2 in `docs/zero-knowledge.md`; **it is not in the paper and should be reviewed** |
| Split the quotient | Canonical (monomial) split, randomized with telescoping `t_i`, taken from PLONK (§4.1, eq. 8). Mask size `h_p ≥ n_F + n_D`; in 2024/1553, `d_t ≥ 1 + n_FRI` | Chunks of `n` coefficients, masks `ρ_j` of `s + 2 = 39` coefficients (`zk/prover.rs:188`) | **Same**, and `39 ≥ 1 + 37` meets the bound |
| Batching mask | Random `R` with `|H| + h − 1` coefficients, committed before the batching randomness (Protocol 2) | `R` with `L = n + h − 1 = 103` coefficients (`zk/prover.rs:135`) | **Same** form |
| Low-degree test | FRI on the masked batched polynomial | `f = R + B` **sent in full**: no folding, the verifier checks it directly at every query (`zk/verifier.rs:158`) | **Allowed by the paper**: Lemma 2 and Remark 3 say the masked batched polynomial is independent of the witness, so revealing all of it is safe. This is FRI's "send the remainder" case |
| Evaluation domain | Can stay the same size (§5) | `|D| = 512`, unchanged | **Same** |
| Extra cost | §5 estimates about `1 + 4/(3·log₂|H|)` arithmetic per column: about **+22%** at `|H| = 64` | Measured: **+22.0%** proving only, +16.4% trace build plus proving | **Consistent**, but not a proof: our cost also includes the extra queries |
| Claim | Perfect honest-verifier ZK of the IOP (Theorems 4, 6–8); simulator in the proof | Simulator in code (`zk/simulator.rs`), tested to pass the verifier. We claim NIZK in the random-oracle model, statistical (computational with ChaCha20), **not perfect** | Same idea; **we claim less**, because our proof has small failure events |

The same comparison is in the source note at the top of `docs/zero-knowledge.md`.

### 5.5 Comparison with published numbers (if asked)

| | **This project** (`optimized`, depth 31) | **Ligerolight** (Paper 8) | **SoK STARK** (Paper 15) | **Split** (Paper 7) |
|---|---|---|---|---|
| Statement | Rescue Merkle path | SHA-256 Merkle path, depth 32 (897,551 constraints) | FibonacciSq, 1,023 steps | SHA-256 circuits |
| Proving | about 9 ms | 160 s | 3,809.64 ms (M1) | not comparable |
| Proof size | about 20 KB | about 131 KB | about 69 KB (68,564 B) | one Groth16 proof per piece |
| Verification | about 0.2 ms | 1.75 s | 472.25 ms (M1) | grows with pieces |
| Setting | Rust, Winterfell, 83-bit conjectured, `f128` | C++, 1 core of Ryzen 3900X, 100-bit, mean of 10 runs | Go, unoptimized reference | libsnark |

Always add: **different hash, language, field, security level and hardware. The comparison shows the
order of magnitude; it does not rank the systems.** (Also in `docs/results.md`.) Ligerolight's
abstract says "a Merkle tree with 32 leaves", but its evaluation section says depth 32, and the
897,551-constraint figure matches depth 32; we use depth 32.

### 5.6 Background papers (read, not used)

| Paper | One line on what it is | Why it is not in the code |
|---|---|---|
| 3. Bowe, Grigg, Hopwood, *Halo* | Recursive proof composition without trusted setup | One credential needs one proof; no recursion needed |
| 4. Kothapalli, Setty, Tzialla, *Nova* | Folding schemes for incrementally verifiable computation | Our computation is short and fixed; folding adds complexity without benefit |
| 10. Tran et al., *LogaLookup* | Faster multivariate lookup argument (HyperPlonk setting) | A Merkle path needs no lookups; SNARK-specific |
| 11. Zhu et al., *Fast and Designated-Verifier Friendly zk-SNARKs in the BPK Model* (file `Paper 12`) | Groth16-style SNARK with cheaper setup checks for a designated verifier | SNARK with setup; our verifier is public |
| 12. Wang et al., *Sending Zero-Knowledge Proofs to the Future* (file `Paper 13`) | Time-release ZK proofs | Different goal (timed verification) |

Paper 2 (PLONK) is also mostly background: only its quotient blinding is used (5.2).

### 5.7 Sources outside the literature review

These are cited in the code or in the papers above. They are not among the 15 review papers.

| Source | What we use | Label | Where |
|---|---|---|---|
| Rescue-Prime, Szepieniec, Ashur, Dhooghe (ePrint 2020/1143) | Algorithms 3 (round), 4 (MDS), 5 (round constants), 6 (inverse exponent), 7 (round count) | Implemented (code from Winterfell's example; our fast arithmetic added) | `rescue.rs:27, 158, 396, 401, 481` |
| Winterfell (Facebook/Polygon, MIT licence) and its Merkle example | The STARK prover/verifier and the starting AIR for a Rescue Merkle path | Used and extended | `air.rs`, `rescue.rs` headers |
| FRI (Ben-Sasson et al., ICALP 2018) and DEEP-FRI (ITCS 2020) | Low-degree test and out-of-domain sampling (both cited by 2024/1037) | Through Winterfell; we chose the FRI shape (`config.rs:91`) | `config.rs` |
| Octopus (ePrint 2017/933) | Batch Merkle multiproofs | Through Winterfell; reproduced exactly in `RowOracle::open` | `compact.rs:111` |
| RFC 6979 | Deterministic nonces, used as the idea for deterministic blinding values | Idea used | `prover.rs:82` |

### 5.8 One-line memory hook for each paper

**1** STARK = our base · **2** PLONK = quotient blinding only · **3** Halo, **4** Nova = recursion,
not needed · **5** eSTARK = row leaves and quotient split, not eAIR · **6** Hybrid = off-chain prover
and on-chain anchor, no SNARK wrap · **7** Split = memory metric, compact storage instead ·
**8** Ligerolight = same statement, comparison target · **9** Aggregated = Merkle inclusion by depth,
no recursion · **10** LogaLookup, **11** BPK, **12** Time-release = background · **13** zk-Oracle =
digest on chain, work off chain · **14** Survey = measure all metrics · **15** SoK = second comparison
· **1037** = our ZK recipe · **1553** = soundness formulas and a worked ZK-STARK.

---

## Part 6. How the numbers become graphs

### 6.1 `run_benchmarks.py`: from programs to numbers

`main` (line 668) runs, in order:

| Step | Function (line) | What happens |
|---|---|---|
| 1 | `build_all` (148) | `cargo build` of 12 variants: original, previous, current; builds with heap counter, stage timer, `v3`, `static`, Blake3-192. The original comes from the tar archive |
| 2 | `fixture` (192) | The issuer makes a witness with a **fixed seed** so every run proves the same credential |
| 3 | `experiment_main` (275) | 12 configs × 15 runs, each a **new process** |
| 4 | `experiment_heap` (289) | Heap peak with the counting allocator |
| 5 | `experiment_witnesses` (298) | 30 different witnesses (proof size varies by witness) |
| 6 | `experiment_scaling` (311) | Depths 3, 7, 15, 31, 63 |
| 7 | `experiment_stages` (330) | Where proving time goes |
| 8 | `experiment_sweep` (341) | FRI folding 2/4/8/16 × remainder 31/63/127/255 |
| 9 | `finish` (616) | Statistics, CSV/JSON, charts, report |

**One measurement** = `bench` (218): runs
`/usr/bin/time -f %M taskset -c <core> prover-verifier bench --witness ... --mode ...`.
The Rust program (`main.rs:346`) does the timing itself and prints **one JSON line**; Python reads it
with `json.loads`. `/usr/bin/time` gives an extra memory cross-check. `Recorder.add` (260) appends
each record to `raw.jsonl` and refuses any record where a valid proof failed to verify.

### 6.2 From numbers to statistics

- `flatten` (246) turns each JSON record into one CSV row (`runs.csv`) and computes
  `prove_end_to_end = trace build + proving`.
- `summarize` (488) groups rows by (experiment, depth, implementation, build, mode, FRI shape) and
  computes median/mean/min/max/stdev → `summary.csv`, `summary.json`.
- `paired` (396) computes paired differences, bootstrap CI and sign test → `comparisons.csv`.
- `write_report` (566) writes `report.md`.

### 6.3 `plot_graphs.py`: from statistics to pictures

**No plotting library is used.** The script writes SVG (an XML text format for vector images) by
hand: every bar is a `<path>` or `<rect>`, every line a `<path>` with `<circle>` points, every label a `<text>`. `finish` calls it
as `python3 plot_graphs.py <results-folder>`.

`main` (299):
1. reads `summary.json` (and `stages.json`);
2. for each chart listed in `BAR_CHARTS` (55) and `LINE_CHARTS` (73), calls the chart function;
3. saves `charts/<name>.svg`.

**The conversion from a value to a position** (this is the answer to "where are values converted
into the graph?"):

```
bar_chart  (plot_graphs.py:133)
  plot area: left = 64 px, top = 62 px, height = 220 px, width = 640 − 64 − 24 px
  maximum   = nice_max(largest value × 1.12)          # round number above the data (line 85)
  scale     = 220 / maximum                            # pixels per unit
  bar height = median × scale                          # value -> pixels
  bar top y  = top + 220 − bar height                  # SVG y grows downwards, so subtract
  bar centre x = left + slot × (index + 0.5)           # bars spaced evenly
  a thin line from min to max is drawn on each bar (the spread over runs)

stage_chart (plot_graphs.py:260)
  horizontal bars, sorted largest first
  bar width = (640 − 200 − 80) × value / largest value

line_chart / scaling_chart (plot_graphs.py:187, 229)
  x position = left + width × index / (number of x values − 1)   # depths 3, 7, 15, 31, 63 evenly
  y position = top + 220 − 220 × value / maximum
```

`y_axis` (109) draws 5 grid lines at 0, ¼, ½, ¾, 1 × maximum with their labels. `divisor` converts
units (e.g. ns ÷ 1000 → µs, bytes ÷ 1024 → KiB).

| Chart file | Data | Type |
|---|---|---|
| `compare_*.svg` | median of main experiment per mode | bar |
| `builds_*.svg` | build variants of `optimized` | bar |
| `scaling_*.svg` | median per depth | line |
| `sweep_*_depth{7,15,31}.svg` | FRI shapes | line per folding factor |
| `stages_<mode>_depth{7,31}.svg` | `stages.json` (mean time per Winterfell stage) | horizontal bars |

To regenerate charts without measuring again:

```bash
python3 evaluation/plot_graphs.py evaluation/results/20261109T175338Z
```

or everything derived (CSV, report, charts) from the raw data:

```bash
python3 evaluation/run_benchmarks.py --from-raw evaluation/results/20261109T175338Z
```

**Every number in every chart comes from `raw.jsonl`; nothing is typed in by hand.**

---

## Part 7. Headline results (depth 7, medians)

From `docs/results.md`, run `20261109T175338Z`:

| Metric | Original baseline | Optimized (no ZK) | Zero knowledge |
|---|---:|---:|---:|
| Trace build + proving | 2,686 µs | 2,244 µs | 2,629 µs |
| Verification | 214.7 µs | 122.7 µs | 158.8 µs |
| Proof size | 15,799 B | 12,824 B | 19,045 B |
| Peak proving heap | 235,519 B | 150,770 B | 214,083 B |
| Security (conjectured / proven) | 83 / 41 | 83 / 41 | 84 / 41 |

Read it as: **optimized is about 16% faster to prove, about 43% faster to verify, 19% smaller, and
uses 36% less heap than the original; ZK costs +16% proving over optimized and is still about as fast
as the original.**

---

## Part 8. Memory aids

- **I-P-H-P-V** — Issue, Publish, Hold, Prove, Verify.
- **7 columns, 8 rows per hash, 64 rows at depth 7** — "7-8-64".
- **Round, Swap, Reset, Bit** — the four transition rules. **Root at the end, Leaf at the start** — the assertions.
- **T-L-C-C-D-F-Q** — Trace, LDE, Commit, Composition, DEEP, FRI, Queries.
- **28 queries, blowup 8, Blake3** — the parameters ("28-8-Blake").
- **0 / 1 / 2** — accept / reject / invalid (exit codes).
- **Two hashes**: Rescue *inside* the proof (cheap to prove), Blake3 *for* the proof's commitments (fast to compute).
- **Three optimizations to name first**: lazy MDS, addition chain, compact storage. Then FRI shape.
- **ZK in one line**: add random polynomials that vanish on the trace, so what is opened looks random; a simulator without the witness passes the same checks.
- **Graphs in one line**: Rust prints JSON → Python takes medians → `plot_graphs.py` multiplies each value by `220 / maximum` to get pixels and writes SVG.

---

## Part 9. Questions the professor may ask

**Q: Why Rescue and not SHA-256?**
SHA-256 is bit-oriented and needs tens of thousands of constraints per hash. Rescue works directly
on field elements: one hash is 8 rows. That is why our proof is about 2 ms, not seconds.

**Q: Where is the credential in the proof?**
Nowhere directly. It is in row 0 of the trace, which the prover keeps. Only random positions of an
*extended* (and in `zk` mode *masked*) version are opened.

**Q: Is the non-ZK mode private?**
No. Opened rows can reveal parts of the witness; a verifier who knows the whole batch could
identify the holder. A test documents this (`correctness.rs:585`). Use `zk` mode for privacy.

**Q: What does Ethereum do?**
Stores the root and guarantees only the issuer can change it. The verifier reads the root from the
contract, so it does not have to trust the holder about which batch is valid.

**Q: Why is the proof not verified on chain?**
STARK proofs are 12–19 KB and verification is hash-heavy; on-chain verification would cost a lot of
gas. The project's design is off-chain verification against an on-chain root.

**Q: What does "transparent" mean?**
No trusted setup ceremony; public randomness only (hashes).

**Q: What is Fiat–Shamir?**
Replacing the verifier's random challenges by a hash of the transcript so far. It makes the proof a
single file.

**Q: What is the security level?**
83 bits conjectured (84 for `zk`), 41 bits proven under the list-decoding bound. Reported by
Winterfell's formulas, unchanged by our optimizations.

**Q: Did you implement Ligerolight / Split / eSTARK?**
Not their main techniques. We analysed them (`docs/methodology.md`). Ligerolight's batch IPA works on
R1CS inner products, which an AIR does not have, but we prove the same Merkle-path statement and
compare against it. Split's goal (less memory) is met by compact storage, a different technique.
From eSTARK we use its general STARK techniques (row leaves, quotient split), through Winterfell, but
not its eAIR arguments, which a Merkle path does not need.

**Q: Which paper did your zero-knowledge mode come from?**
Haböck and Al Kindi, ePrint 2024/1037: randomized trace columns, the batching mask `R`, and
PLONK-style masks on the quotient pieces. ePrint 2024/1553 applies the same recipe and gives the
soundness theorems we compute. We changed one thing: a single shift-mask column instead of doubling
every trace mask, which keeps the 512-point domain. Part 5.4 has the full comparison.

**Q: How do you know the optimizations do not change the proof?**
The compact prover produces byte-identical proofs (`correctness.rs:116`); the fast arithmetic is
compared with Winterfell's on random inputs (`rescue.rs` tests); the verifier is unchanged and pins
the parameters.

**Q: How do you know the benchmark difference is real?**
Fresh processes, pinned core, rotated order, 15 runs, paired differences with a bootstrap 95% CI
that must exclude zero.

**Q: Why did earlier results say 35 MB of memory?**
That was cargo's memory: `ru_maxrss` survives `exec`. We now read `VmHWM` of our own process
(`memory.rs`).

**Q: How do you prove zero knowledge?**
By a simulator (`zk/simulator.rs`) that builds an accepted transcript from public data only, and a
test that checks its output passes the verifier. The written argument is in `docs/zero-knowledge.md`.

**Q: Why at least depth 7 for ZK?**
The random masks need about `s+3 = 40` coefficients; the trace must be long enough to hold them
(64 rows at depth 7).

---

## Part 10. Suggested split for the presentation

| Presenter | Part | Files to open on screen |
|---|---|---|
| 1 | Story, Ethereum, one-command run | `run_e2e.sh` (48–61), `CredentialRegistry.sol` |
| 2 | Rescue and Merkle tree | `rescue.rs` (160–216), `lib.rs:15` |
| 3 | AIR and trace | `air.rs` (79–136), `prover.rs` (35–80) |
| 4 | STARK pipeline, optimizations, security fixes | `compact.rs`, `config.rs:91`, `verifier.rs` (87–157) |
| 5 | Zero knowledge, benchmarks and graphs | `zk/prover.rs`, `run_benchmarks.py`, `plot_graphs.py:133` |

Further reading in this folder: `project-guide.md` (beginner background), `methodology.md` (design
decisions and papers), `zero-knowledge.md` (ZK construction), `benchmarking.md` (measurement
method), `results.md` (all numbers).
