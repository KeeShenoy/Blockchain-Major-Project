# Equation-level comparison: ePrint 2024/1037 vs. the implemented `zk` mode

**Source paper:** U. Haböck and Al Kindi, *A note on adding zero-knowledge to STARK*, IACR ePrint
2024/1037. Version read: the PDF dated **February 20, 2025**, 21 pages, supplied by the team. It is
cited below as **HK24**. All section, protocol, equation, lemma, theorem, and remark numbers refer
to that PDF.

**Implementation:** `prover-verifier/src/zk/{mod,prover,verifier,constraints,simulator,transport}.rs`
and `prover-verifier/src/air.rs`, at commit `c72b0ff`. These files were read for this comparison.
The documentation (`docs/zero-knowledge.md`) was **not** relied on.

## 0. Setting and notation

| Item | HK24 | Implementation | Consequence |
|---|---|---|---|
| Base field | Small prime field `F_p` (§2) | `f128`: `p = 2^128 − 45·2^40 + 1` (Winterfell) | — |
| Challenge field | Extension `F`, degree `e = [F:F_p]` (Protocol 1) | No extension: `e = 1`; all challenges are in `F_p` (`FieldExtension::None`) | HK24's Galois-closure arguments (Lemma 1 proof, Lemma 3 proof, Remark 5) are not needed. Every `e·n_F` becomes `n_F` |
| Trace domain | `H`, `|H| = 2^n` (§2) | `H = ⟨g⟩`, `|H| = n = 8(d+1)`, a power of two for `d ∈ {7,15,31,63}` | Same |
| Evaluation domain | `D`, a disjoint union of cosets of `H`, `D ∩ H = ∅` (§2) | `D = c·⟨ω⟩`, `|D| = 8n`, with `⟨ω⟩ ⊃ H` and offset `c ∉ ⟨ω⟩` (Winterfell `StarkDomain`), hence a union of 8 cosets of `H` with `D ∩ H = ∅`; `gD = D` | Same assumption |
| DEEP (out-of-domain) queries | `n_F ≥ 1` points `z_j ∈ F \ (D ∪ H)` (Protocol 1 step 2; Protocol 3 step 2 uses `F \ (D̄ ∪ H)`; Theorem 7 uses `F \ (D ∪ H)`) | `n_F = 1`: one `z` drawn from all of `F_p`; the verifier rejects only `z^n = 1`, i.e. `z ∈ H` (`verifier.rs:176`) | **Difference.** `z ∈ D` is not excluded. This is a negligible event (`|D|/p ≤ 2^-116` at all supported depths), but it is why our HVZK is statistical rather than perfect (§6) |
| FRI / low-degree queries | `n_D ≥ 1` (Protocol 1) | `s` positions drawn with replacement, then deduplicated (`mod.rs:265-273`): `n_D = s = 37` at depth 7 | Same role |
| AIR | Transition constraints between neighbouring rows, selectors with `deg_X ≤ 1`, reduced degree `d = d_AIR − 1` (§3) | 7 columns; 6 transition constraints of degree 5 and 1 of degree 2, with **period-8 periodic columns** (round constants, flag); boundary assertions with their own divisors (`air.rs`); transition divisor `(X^n − 1)/(X − g^{n−1})` | HK24's degree formula `deg q = d_AIR(|H|−1) − |H|` does not cover periodic columns. The implementation uses `deg Q ≤ 5(n+h−1) + 7n/8 − (n−1)` (`mod.rs:108`) |

## 1. Trace (witness) polynomial masking

| | HK24 | Implementation |
|---|---|---|
| Form | `ŵ_i(X) = w_i(X) + v_H(X)·r_i(X)`, `r_i ←$ F_p[X]^{<h}` (Protocol 1 step 1; §3, before Protocol 3) | `T̃_i = T_i + Z_H·r_i`, `r_i` uniform with `h` coefficients (`prover.rs:61-76`: `masked[i] −= r_i`, `masked[n+i] += r_i`, i.e. `(X^n − 1)·r_i`) |
| Columns masked | All witness columns | All 7 AIR columns |
| Mask size, toy protocol | `e·n_F + n_D ≤ h` (eq. (1)) | — |
| Mask size, AIR with FFT split | `2·d·(e·n_F + n_D) + n_D ≤ h ≤ |H|` (eq. (3)) | — |
| Mask size, AIR with canonical split | `2·(e·n_F + n_D) ≤ h ≤ |H|` (§4.1, eq. (10)); with `e = 1, n_F = 1, n_D = s`: **`h ≥ 2s + 2`** (76 at depth 7) | **`h = s + 3`** (40 at depth 7) (`mod.rs:98`) |
| Why the factor 2 | "The factor 2 is due to translates by g" (§3, discussion after Protocol 3). Each opened quotient value at a point `x` is a function of `ŵ(x)` and `ŵ(g·x)`, for DEEP points and FRI points alike | The implementation covers only the points where `T̃` itself is evaluated (`X ∪ {z, gz}`, i.e. `s + 2`) plus one spare. The dependence of opened quotient values on `T̃(gx)` for FRI points is covered by the column `m` (§2) |
| Supporting result | Lemma 1 (toy); Lemma 3 (FFT split); Lemma 4 (canonical split) | Lemma 1 of our manuscript: the special case `e = 1` of HK24 Lemma 1, applied to `P_T = X ∪ {z, gz}` |
| Status | **Follows** HK24's randomization exactly. The mask *size* is **adapted**, because the shifted dependence is handled differently (§2) |

## 2. Masking of shifted evaluations (the shifted mask column)

| | HK24 | Implementation |
|---|---|---|
| Mechanism | None separate. The shifted values `ŵ(g·x)` are covered by enlarging every trace mask: the factor 2 in eqs. (3), (10), (17) | One extra committed column `m`, uniform, with `h_m = 2s + 3` coefficients (`mod.rs:99`), **not constrained by the AIR**, committed in the trace tree (`prover.rs:79-86`) and added to the quotient as `Q′(X) = Q(X) + m(gX)` (`prover.rs:100-106`: coefficient `i` of `m` multiplied by `g^i`) |
| Points `m` must cover | — | `X ∪ {z, gz}` (opened) plus `gX \ X` (pads, never opened): at most `2s + 2`, plus one spare |
| Verifier change | — | Out-of-domain check `Q_frame(z) + m(gz) = Σ z^{jn} Q̃_j(z)` (`verifier.rs:179-187`); `m(z), m(gz)` are sent (`prover.rs:127-129`) |
| Present in HK24? | **No.** The full text contains no auxiliary shifted column; all of §§3–4 use enlarged witness masks |
| Equivalence | Not equivalent as a construction: HK24 makes `ŵ(gx)` uniform; we leave `T̃(gx)` non-uniform and make `Q′(x) = Q(x) + m(gx)` uniform instead. Both make the opened quotient values independent of the witness |

Full assessment in `shifted_mask_assessment.md`.

## 3. Quotient decomposition and masking

| | HK24 | Implementation |
|---|---|---|
| Decomposition | Three options: FFT-type `q(X) = Σ_{j=1}^d X^{j−1} q_j(X^d)` (eq. (5)); **canonical** `q(X) = Σ_{i=1}^d X^{k̂(i−1)} q_i(X)` with `q_i ∈ F[X]^{<k̂}`, `k̂ = |H| + ⌈(d+1)/d·h⌉` (eq. (7)); Lagrange (eq. (11)) | **Canonical (monomial)**: `Q′ = Σ_{j=0}^{k−1} X^{jn} Q′_j` with chunk length **`n = |H|`** and `k = ⌈(deg Q′ + 1)/n⌉` (`mod.rs:108-122`, `prover.rs:188-216`) |
| Number of pieces | `d = d_AIR − 1` pieces of length `k̂` | `k` pieces of length `n`: 8 at depth 7, from the actual degree, periodic columns included |
| Masking | PLONK technique [GWC19]: `q̂_1 = q_1 + X^{k̂}t_1`, `q̂_i = q_i + X^{k̂}t_i − t_{i−1}`, `q̂_d = q_d − t_{d−1}`, `t_i ←$ F[X]^{<h_p}` (§4.1, after eq. (8)) | `Q̃_0 = Q′_0 + X^n ρ_0`, `Q̃_j = Q′_j + X^n ρ_j − ρ_{j−1}`, `Q̃_{k−1} = Q′_{k−1} − ρ_{k−2}`, with `ρ_j` uniform of `h_ρ` coefficients (`prover.rs:208-214`) |
| Mask size | `n_F + n_D ≤ h_p` (eq. (9)) → `≥ s + 1` | `h_ρ = s + 2` (`mod.rs:100`): eq. (9) plus one spare |
| Supporting result | Lemma 4 (stated with a *proof sketch*), Theorem 7 | Lemma 3 of our manuscript (same triangular-map argument) |
| Status | **Follows** HK24 §4.1, with chunk length `|H|` instead of `k̂` (an equivalent re-indexing) and one spare per mask |

**Note.** HK24's §3 shows that the FFT-type split needs the factor `d` in eq. (3), which is a much
larger mask. The implementation's choice of the canonical split is therefore the cheaper of HK24's
options. HK24 §4 recommends the same for that reason.

## 4. Batching (FRI) mask and the low-degree test

| | HK24 | Implementation |
|---|---|---|
| Mask | `R(X) ←$ F[X]^{<|H|+h−1}`, sent as an **oracle before** the batching randomness `λ` (Protocol 2 step 1); in Protocol 3, `h` is replaced by `⌈(d+1)/d·h⌉` | `R` uniform with `L = n + h − 1` coefficients (`mod.rs:101`, `prover.rs:110`), committed as the last column of the composition tree **before** `z` and the weights are drawn (`prover.rs:112-122`) |
| Batched polynomial | `h(X) = R(X) + Σ_i λ^{|Q_F|(i−1)} Σ_j λ^j (ŵ_i(X) − v_i(z_j))/(X − z_j)` (eq. (2)) | `f = R + B`, `B = Σ_i a_i[(T̃_i − T̃_i(z))/(X − z) + (T̃_i − T̃_i(gz))/(X − gz)] + Σ_j c_j(Q̃_j − Q̃_j(z))/(X − z)` (`prover.rs:136-161`), with independent weights `a_i, c_j` (one `a_i` per column, **shared by the `z` and `gz` terms**) |
| Low-degree test | FRI on `h_0, h_1` with `h = h_0 + X^{h−1}h_1`, both for `RS[F, D, |H|]`, `n_D` rounds (Protocol 2 step 2; Remark 1) | **No folding.** `f` is sent in full (`L` coefficients). The verifier checks `f(x) = R(x) + B(x)` at each query `x` (`verifier.rs:189-223`) |
| ZK result | **Lemma 2 (Decoupling)**: given the opened `ŵ` values, the joint distribution of `R|_{Q_D}` and `h(X)` is independent of `ŵ`. **Remark 3**: hence the components and the whole FRI transcript are independent | Lemma 4 of our manuscript: `f` is uniform, and `R(x) = f(x) − B(x)` |
| Status | **Follows** Protocol 2. Sending `h` in full is the special case "reveal the entire batch polynomial", which **is covered by Lemma 2 as stated** (it is about `h(X)` itself, not only its FRI layers). Not running FRI is a change to the *proximity test*, not to the ZK argument. Its soundness consequences are in §8 |
| Weight sampling | Powers of one `λ` (eq. (2)) | Independent weights | Irrelevant to ZK (Lemma 2 fixes `λ`). It affects the soundness estimate's batching term: Winterfell's `BatchingMethod::Linear` has no `log(N−1)` loss |

**Degree check.** `deg T̃_i < n + h`, so each trace DEEP quotient has degree `< n + h − 1 = L`. For
the chunks, `deg Q̃_j < n + h_ρ = n + s + 2 = L`, so their quotients have degree `< L − 1`. For `m`,
`deg m < 2s + 3 ≤ L` (since `n ≥ s + 1` at all supported depths). Hence `deg B < L`, and `f` with
exactly `L` coefficients exists (`prover.rs:160`: `debug_assert` that coefficient `L` is zero).

## 5. Degree bounds and evaluation-domain requirements

| | HK24 | Implementation |
|---|---|---|
| Upper bound on `h` | `h ≤ |H|` (Protocol 1; eqs. (3), (10), (17)) | `trace_mask < n` required (`mod.rs:102`) |
| Domain size | §5: "The size of the evaluation domain D can be kept, at the cost of only a single additional commitment in the batching step", **assuming `h ≪ |H|`**; the larger quotient degree is handled with oversized FFTs | `|D| = 8n` is kept (`parameters_reach_the_target_at_supported_depths` asserts it). The quotient is evaluated **on D itself** (`constraints.rs:44-130`) and interpolated with `|D|` coefficients (`prover.rs:100-101`), so the implementation additionally needs `deg Q′ < |D|` (`mod.rs:110`) |
| Depth 7 | `h ≪ |H|` does not hold: `|H| = 64`, `s = 37` | `h = 40 < 64`; `deg Q′ ≤ 508 < 512` |
| Cost estimate | §5: about `1 + 4/(3·log|H|)` per witness column when `d·|H| = |D|`, and `1 + 1/log|H|` when `d·|H| < |D|` | Here `d = d_AIR − 1 = 4`, so `d·|H| = 256 < 512 = |D|` (and, more precisely, the unmasked quotient degree is 308 < 512). HK24's second regime applies, about +17% at `|H| = 64`. The measured overheads are +22.0% (proving only) and +16.4% (trace + prove). They also include 37 vs. 28 queries, the extra column, and three more chunks, so **this is not a validation of the estimate**. The project's earlier notes compared against the first regime (+22%), which is the wrong regime |

## 6. Randomness requirements

| | HK24 | Implementation |
|---|---|---|
| Distribution | Uniform `r_i` over `F_p[X]^{<h}`; uniform `t_i`, `R` over `F[X]` | Uniform field elements by rejection sampling (`mod.rs:295-302`); ChaCha20 seeded once per proof from the OS (`fresh_rng`, `mod.rs:288-292`) |
| Freshness | Implicit (fresh per execution) | Explicit; the test `repeated_proofs_use_fresh_masks_everywhere` checks it |
| Notion | Perfect ZK requires truly uniform masks | Statistical with uniform masks, computational with ChaCha20 |

## 7. Simulator

| | HK24 | Implementation |
|---|---|---|
| Construction | Theorem 4: sample `z`'s and `x`'s, sample `ŵ_i ←$ F_p[X]^{<|H|+h}`, evaluate them, run Protocol 2 with the presampled queries. Theorem 7 (canonical): additionally sample `q̂_1..q̂_{d−1}`, choose `q̂_d` consistent with (4) and (8) at the query points | `simulate_openings` (`simulator.rs:21-111`) **takes the challenges as input**. It samples opened trace and `m` rows and OOD values uniformly; sets `Q′(x)` uniform when `gx ∉ X`, else computes it from the opened rows; samples chunk values on the hyperplanes; samples `f` uniformly; and sets `R(x) = f(x) − B(x)` |
| Scope | IOP view (honest verifier) | IOP *openings* for fixed challenges. It does **not** sample challenges, build Merkle roots or authentication paths, or program the random oracle |
| Tests | — | `simulated_views_pass_the_verifier_without_a_witness` checks that the output passes the **algebraic** checks (`check_openings`), not the Merkle checks, and not distributional equality. `another_holders_masks_reproduce_the_same_view` constructs masks for another witness that reproduce the same openings under the same challenges (witness indistinguishability at the level of supports) |
| Status | Equivalent in structure to HK24's Theorem 7 simulator, adapted to `m` and to sending `f`. Sufficient as evidence for the IOP-level HVZK statement, given the lemmas. **Not** a simulator of the non-interactive proof |

## 8. Soundness

HK24 does not analyse soundness. It notes only that its way of handling the non-two-adic degree
bound "does not have any negative impact to soundness" (§2) and that using `RS[F, D, k̂]` in the
batching step "does not have significant impact" on `n_D` (§5). The implementation relies on:

1. `T̃_i = T_i` on `H`, so the AIR is enforced on the trace (as in HK24).
2. `m(gX)` is a polynomial, so `Q′` is a polynomial iff `Q` is. This is an argument of ours, not in HK24.
3. `R` is committed before the weights, as in HK24 Protocol 2.
4. The shared `z`/`gz` weight. For one column, `U(X) = (T − v_1)/(X − z) + (T − v_2)/(X − gz)` is a
   polynomial iff `v_1 = T(z)` and `v_2 = T(gz)`. Writing
   `U = [T(X)(2X − z − gz) − v_1(X − gz) − v_2(X − z)] / ((X − z)(X − gz))`, the numerator vanishes at
   `z` iff `(z − gz)(T(z) − v_1) = 0`, and at `gz` iff `(gz − z)(T(gz) − v_2) = 0`, with `z ≠ gz`. So a
   single weight per column loses nothing in this respect (Winterfell does the same).
5. Parameter estimates (`mod.rs:164-213`), which port Winterfell 0.13.1's estimator
   (`winter-air/src/proof/security.rs`, read for this comparison). The **conjectured** formula there
   is ethSTARK Conjecture 1, Eq. (19), with `log2(blowup)` as an integer and field term 128. The ZK
   port replaces the integer with the real `log2(|D|/L)` and uses the stricter field term
   `128 − log2|D|`. The **proven** formulas are Winterfell's implementation of Theorems 2 and 3 of
   ePrint 2024/1553: round-by-round soundness of DEEP-ALI with FRI, in the list- and unique-decoding
   regimes. The port substitutes `L` for `n` in the rate and the DEEP term, and drops the FRI-layer
   terms, since there are no folding rounds. Whether those theorems apply to the modified protocol
   (extra column, masked chunks, no folding) is **not proved**.

## 9. Fiat–Shamir and the non-interactive proof

| | HK24 | Implementation |
|---|---|---|
| Statement | §2: BSCR+19 gives "(straightline simulable and perfect) zero-knowledge proof (under the honest-verifier assumption, which is sufficient for final non-interactive proof)". No compiler or Merkle-hiding analysis in the note | Blake3 transcript (`Transcript`, `mod.rs:216-274`). The seed contains the Winterfell context (trace info, proof options, constraint count), a domain tag, `num_chunks`, `trace_mask`, and public inputs (root, session). Absorbed in order: trace root → α; composition root → z; OOD values → weights; `f` → positions |
| Merkle leaves | Not discussed | Rows are hashed **without salt** (`check_merkle` hashes row elements directly, `verifier.rs:246-261`). Hiding of unopened rows relies on the spare coefficient in every mask |
| Status | HK24 asserts HVZK suffices, relying on BSCR+19 / BCS. Our NIZK claim depends on the same compilation step, **plus** an entropy argument for unsalted leaves that neither HK24 nor this project proves |

## 10. Summary verdict per element

| Element | Verdict |
|---|---|
| Trace randomization form | Follows HK24 (Protocol 1) |
| Trace mask size | Adapted (`s + 3` instead of eq. (10)'s `≥ 2s + 2`); enabled by the shifted column |
| Shifted mask column | Not in HK24; our design variant (see `shifted_mask_assessment.md`) |
| Quotient split and masks | Follows HK24 §4.1 (chunk length `|H|`; one spare) |
| Batching mask `R` | Follows HK24 Protocol 2 (size `|H| + h − 1`, committed before batching randomness) |
| Sending `f` in full | Covered by HK24 Lemma 2 / Remark 3 for ZK; a change to the proximity test |
| DEEP point sampling | Weaker than HK24 (`z ∈ D` not excluded), hence statistical, not perfect |
| HVZK theorem | Our Theorem 1 is the statistical analogue of HK24 Theorem 7, adapted to `m` |
| NIZK | Same unproved compilation step as HK24, plus unsalted-leaf hiding (open) |
| Soundness | Outside HK24's scope; estimated, not proved |
