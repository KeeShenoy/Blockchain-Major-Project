# Technical assessment of the shifted mask column

## 1. What it is, exactly (from the code)

One extra committed polynomial `m`, uniform with `h_m = 2s + 3` coefficients, is placed in the
trace Merkle tree next to the seven AIR columns. No AIR constraint mentions it. The prover replaces
the composition quotient `Q` by `Q′(X) = Q(X) + m(gX)` before splitting and masking it
(`prover-verifier/src/zk/prover.rs:100-106`). The verifier checks
`Q_frame(z) + m(gz) = Σ_j z^{jn} Q̃_j(z)` (`verifier.rs:179-187`), and `m` enters the batched
polynomial with its `z` and `gz` terms like any trace column. Each AIR trace mask is then sized to
`h = s + 3`.

## 2. The problem it addresses

At a FRI query `x`, the opened chunk values recompose to the quotient value at `x`. That value
depends on the trace at `x` **and at `gx`**. The row at `gx` is generally not opened. HK24 handles
this by enlarging each witness mask so that `ŵ(gx)` is uniform too: the factor 2 in eqs. (3), (10),
and (17), "due to translates by g" (§3). With the canonical split and `e = 1`, `n_F = 1`, `n_D = s`,
that is `h ≥ 2(s + 1)` per column (eq. (10)), subject to `h ≤ |H|`.

The shifted column leaves `T̃(gx)` non-uniform, and instead adds a one-time pad `m(gx)` to the
quotient value. The pad is never opened when `gx ∉ X`. It is opened, together with both rows, when
`gx ∈ X`, in which case the quotient value is a public function of opened data anyway.

## 3. Is it in ePrint 2024/1037?

**No.** The full text (February 2025 version) was read. It covers the shifted dependence only by
enlarging every witness mask: Protocol 3 with eq. (3) for the FFT split; §4.1 eq. (10) for the
canonical split; §4.2 eq. (17) for the Lagrange split. It has no auxiliary committed polynomial
composed with the shift.

**Implicitly covered?** No. HK24's lemmas (Lemma 3, Lemma 4) assume masked witness polynomials
whose evaluations are uniform on the shifted points. Our variant needs its own argument, Lemma 2 of
the manuscript. That argument is short and, as far as we can see, correct:
- `m` is uniform with `2s + 3` coefficients;
- the points it must cover number `|X ∪ {z, gz} ∪ (gX \ X)| ≤ 2s + 2`;
- the pads `m(gx)`, `gx ∉ X`, are distinct coordinates of a uniform vector, and they are never
  opened.

## 4. Is it known elsewhere?

Literature and code examined for this assessment: HK24 (full text), and through HK24's discussion
the BSCR+19/Aurora masking and PLONK's quotient blinding. PLONK and STARK background is known to us
in general terms. A web search on Plonky3's hiding PCS found only that it "achieves hiding by
padding traces with randomness provided by the caller", which does not describe this construction.
StarkWare's Stone, Plonky2, RISC Zero, Triton, Stwo, and Miden were **not** inspected at the code
level.

Mathematical purpose, compared with known techniques:

| Technique | Purpose | Same as ours? |
|---|---|---|
| Enlarged witness masks (HK24 eqs. (3), (10), (17); PLONK's degree-2/3 blinding of polynomials opened at `ζ` and `ζω`) | Make the polynomial itself uniform on the shifted points | No. Same goal, different mechanism |
| Batching mask `R` (BSCR+19, HK24 Protocol 2) | Make the batched polynomial uniform | No. It masks `f`, not quotient values at queries |
| Telescoping chunk masks (PLONK, HK24 §4.1) | Hide individual chunks while preserving recomposition | No |
| Adding a random polynomial `P(X)` to the quotient, opened in its own row | Would **not** hide anything: `P(x)` would be opened at `x` | — |
| **Shifted column `m(gX)`** | A pad whose value sits in the row of `gx`, so it is unopened exactly when the dependence is unopened | — |

We found no description of the shifted column in the sources examined. That is weak evidence of
novelty: the idea is a short variation on standard masking, and similar devices may exist in
production provers or unpublished notes. **It cannot be claimed as a novel technique on current
evidence.** It is best described as a *design adaptation, with a correctness argument, for the
short-trace regime*.

## 5. Is the claimed saving fair?

### What is compared

Our construction (implemented and measured) against the "doubled-mask" alternative: no `m`, and
`h = 2(s + 1)` by HK24 eq. (10). Same target (83 bits conjectured, same formula), same AIR, same
chunk length. The alternative is **analytical only**.

### Depth 7: the claim holds, for a precise reason

At `|D| = 512`, reaching 83 bits with doubled masks needs `s = 54`, hence `h = 110`. That violates
`h ≤ |H| = 64` (eq. (10)'s own upper bound), and also gives quotient degree 858 > 512. HK24 §5
keeps `D` using oversized FFTs, but it assumes `h ≪ |H|`, which fails here (`|H| = 64`). So with
doubled masks the evaluation domain must grow to 1,024, where `s = 28` and `h = 58 ≤ 64` are
feasible. With `m`: `|D| = 512`, `s = 37`, `h = 40`, quotient degree 508 < 512.

Cost proxies (from `paper_1/data/extracted.json`):

| Depth 7 | `|D|` | `s` | Committed evaluations | Constraint-evaluation points | Opened field elements |
|---|---|---|---|---|---|
| Shifted column (implemented) | 512 | 37 | 8,704 | 512 | 732 |
| Doubled masks (analytical) | 1,024 | 28 | 18,432 (2.1×) | 1,024 (2×) | 625 (0.85×) |

The doubled variant opens **fewer** field elements: fewer queries, at the price of a larger domain
and one more Merkle level. So "smaller proofs" is **not** a fair claim for depth 7. The fair claim
is that the domain, and the committed and constraint-evaluation work, stay at half.

### Depths 15–63: the benefit is small or absent

| Depth | Shifted: `s`, opened | Doubled: `s`, opened | Committed evaluations (shifted / doubled) |
|---|---|---|---|
| 15 | 32, 674 | 36, 777 | 16,384 / 16,384 |
| 31 | 30, 738 | 32, 801 | 30,720 / 30,720 |
| 63 | 29, 978 | 30, 993 | 61,440 / 57,344 |

Both variants fit the same domain. The shifted column saves 13% and 8% of opened elements at
depths 15 and 31, and is slightly *worse* on committed evaluations at depth 63 (one extra column
against fewer chunks).

### Fairness caveats

1. Our masks carry one spare coefficient each (for leaf hiding, §4 of `zk_soundness_assessment.md`);
   the doubled alternative was computed **without** spares. This favours the alternative slightly.
2. The proxies are not times. Constraint evaluation is the dominant stage (46% of proving), and it
   scales with the evaluation points, so the depth-7 proxy is relevant. But **no measurement
   exists**.
3. The alternative uses the implementation's chunk length `n`, not HK24's `k̂`. This changes the
   number of chunk columns, not the domain conclusion.
4. Benchmarks measure only the implemented configuration (manuscript Table III parameters). Nothing measured
   supports or refutes the alternative's cost.

## 6. Classification

| Question | Answer |
|---|---|
| Present in HK24? | No |
| Implicitly covered by HK24's construction? | No; it needs its own (short) argument |
| Known elsewhere? | Not found in the sources examined; not established either way |
| A standard optimization? | Not documented as such in the sources read; plausibly folklore |
| A distinct implementation contribution? | **Yes**: implemented, argued, tested |
| A potentially novel technique? | Possibly, but **not claimable** without a broader search of provers' code |
| Practical significance | Decisive only for short traces (depth 7 here), where HK24's `h ≪ |H|` assumption fails; marginal at depth ≥ 15 |

**Manuscript consequence:** remove the shifted column from the title, describe it as a design
adaptation for short traces, state precisely what HK24 does instead, keep the depth-7 analysis
with its exact justification, and state that the variant is analytical and unmeasured.
