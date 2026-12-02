# Research Evaluation Report (revision 2)

**Project:** An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving
Credential Verification on Ethereum

**Revision 2, 20 November 2026.** This revision follows a full-text, equation-level reading of
Haböck and Al Kindi, *A note on adding zero-knowledge to STARK* (ePrint 2024/1037, version of
20 February 2025; "HK24"), and a re-reading of the ZK code. Revision 1 (19 November) is preserved in
`../_backup_v1_2026-11-19/`. Companion documents:

| Document | Contents |
|---|---|
| `../research_inventory/hk24_equation_comparison.md` | Element-by-element comparison with equation, lemma, and theorem numbers |
| `../research_inventory/shifted_mask_assessment.md` | Technical assessment of the shifted mask column |
| `../research_inventory/zk_soundness_assessment.md` | What is established, argued, assumed, or unproven |
| `revision_log.md` | Every substantive manuscript change, and why |

No implementation file, benchmark script, benchmark result, or frontend file was modified.

---

## 1. Executive summary

The implementation still supports **one** journal manuscript, and it has been revised. The
equation-level comparison changes how the paper should be framed:

- **The construction is HK24's.** Trace randomization follows Protocol 1. The quotient uses the §4.1
  canonical split with telescoping masks. The batching mask follows Protocol 2. Sending the batched
  polynomial in full is covered by HK24 Lemma 2 and Remark 3.
- **One departure is genuinely ours: the shifted mask column.** It is absent from HK24, which
  instead doubles every witness mask (eq. (10)). Its benefit is real but narrow. At depth 7 it
  avoids a domain doubling that HK24's own bound `h ≤ |H|` would force. At depths ≥ 15 it is
  marginal. Its novelty is **not** established.
- **Statistical, not perfect, honest-verifier ZK.** Our honest-verifier ZK proof stands, and is
  statistical rather than perfect, because DEEP points in `D` are not excluded (HK24 excludes
  them). Non-interactive ZK remains *argued*. HK24 itself only asserts that HVZK suffices; our
  unsalted leaves add a further informal step.
- **The Ligerolight figures used in revision 1 were unverifiable,** and have been removed. The
  abstract says "32 leaves", not depth 32, and gives no absolute timings.
- **Security parameters: provenance confirmed, adequacy limited.** The estimator was checked
  against Winterfell's source. The 41-bit proven level is not production-adequate, and 128-bit
  conjectured security is unreachable with this field.

**Net effect:** the paper is *more accurate*, but its *novelty is weaker* than revision 1
suggested. Its value now rests on the instantiation, the measurements, the leakage demonstration,
and the honesty of its analysis.

**Readiness, revised downward:** for IEEE Access, *requires substantial improvements* before
submission (revision 1 said "moderate revisions"); for IACR CiC or IEEE TDSC, *not yet suitable*.
IEEE Access remains the most realistic first target.

---

## 2. Research contribution inventory (revised)

| Area | Contribution | Supports publication? |
|---|---|---|
| ZK instantiation | HK24's recipe on Winterfell's public crates, without a fork; element-by-element correspondence (manuscript Table II) | Yes: the core, as an *instantiation* |
| Short-trace adaptation | Shifted mask column `m(gX)`. Not in HK24. Decisive at depth 7, marginal beyond. Novelty not established | Yes, as an engineering contribution; not as a technique |
| ZK analysis | Statistical HVZK proved, following HK24's lemma structure plus our Lemma 2. NIZK argued, with two gaps | Yes, supporting |
| Privacy evidence | Identification attack on unmasked proofs | Yes, motivation |
| Measurement | Paired, bootstrap-CI evaluation at four depths, against an optimized and the original baseline | Yes, the strongest part |
| Optimization, Ethereum, hardening | As in revision 1 | Supporting only |

---

## 3. Paper selection rationale

Unchanged: one paper. The comparison makes a later second paper *less* likely. The shifted column,
the only candidate for a separate cryptographic contribution, is too narrow without a
generalization, an implemented ablation, and a survey of production provers.

---

## 4. Evaluation of the revised manuscript

### 4.1 Ratings

Scale: 1 = inadequate, 2 = weak, 3 = adequate, 4 = good, 5 = excellent. The yardstick is an
IEEE Access applied-cryptography paper.

| Criterion | Rev. 1 | **Rev. 2** | Reason for change |
|---|---|---|---|
| Research significance | 3 | **3** | Unchanged |
| Novelty | 2–3 | **2** | The construction is shown to be HK24's; the one departure is narrow |
| Technical depth | 3 | **3** | Lemma correspondence, the pole argument, and parameter provenance add rigor, but there is no new theory |
| Methodological rigor | 4 | **4** | Unchanged |
| Experimental quality | 3–4 | **3** | The "context" comparison has collapsed to qualitative; there is still no external baseline or ablation |
| Originality relative to existing research | 2–3 | **2** | As novelty |
| Strength of the research gap | 3 | **2–3** | The gap is now honestly an instantiation-and-measurement gap, which reviewers often discount |
| Security rigor (claims vs. evidence) | 3 | **4** | Claims now precisely bounded and tied to sources |
| Journal suitability (IEEE Access) | 3 | **2–3** | Needs added evidence to be competitive |
| Clarity and presentation | 4 | **4** | Table II (correspondence) and Table VI (claims) help |

### 4.2 Major weaknesses (current)

1. **Limited novelty.** The protocol is HK24's, plus a narrow adaptation.
2. **No measured ablation** of the one design departure.
3. **No external baseline.** There is no measured comparison with any other system on the same
   hardware.
4. **NIZK not proved.** The compiler step is unproved (in HK24 too), leaves are unsalted, and oracle
   programming is informal.
5. **Weak security parameters.** 84 conjectured and 41 proven bits; there is no production-level
   configuration, even analytically, beyond the sensitivity table.
6. **Minimal credential model.** No holder key, nullifier, attributes, or fine-grained revocation;
   unsalted leaves.
7. **Single platform.**

### 4.3 What improved in revision 2

- Every statement about HK24 is now checked against the paper, with exact references.
- The depth-7 domain argument is now justified by HK24's own bound, and the opposite effect on
  opened elements is disclosed.
- Unsupported Ligerolight numbers are removed.
- Security provenance is verified against Winterfell's source; adequacy is stated plainly; a
  sensitivity table has been added.
- The credential-guessing analysis has been added.

---

## 5. Independent critical review (revision 2)

**Senior cryptographer.** "Accurate and modest now. The shifted column is a sensible trick, and
Lemma 2 is correct. I would call it a known style of argument applied to a new spot, not a
contribution for a crypto venue. The HVZK theorem is fine. The paper correctly declines to claim
NIZK. I would like to see the trivial fix (sample `z ∉ D`) implemented to reach perfect HVZK. For
a crypto venue: reject. For an applied venue: acceptable in substance."

**IEEE Access reviewer.** "Honest and reproducible, but thin on comparative evidence. Please add:
(1) at least one baseline on the same machine, such as a SNARK membership circuit, or another
STARK library's ZK mode; (2) a measured ablation of the shifted column; (3) a second platform.
Without these, the contribution is 'we added known ZK to a small STARK and measured it'.
Verdict: **major revision**."

**IEEE Transactions reviewer.** "Below the bar. Reject."

**Credential-systems researcher.** "Bearer-token membership with unsalted leaves and no
nullifiers. Fine as a building block; not a credential system. The new section on unsalted leaves
is appreciated."

**Reproducibility reviewer.** "Unchanged: strong harness, single platform, analytical ablation
clearly labelled."

---

## 6. Comparative paper assessment

One paper; no redundancy risk, as long as the optimization and Ethereum material is not published
separately.

---

## 7. Publication venues

| Venue | Fit now | Needed |
|---|---|---|
| **IEEE Access** | Plausible scope; competitive only with added evidence | B1–B3 below (external baseline, second platform, more witnesses). Ideally the C-category ablation |
| **ACM Distributed Ledger Technologies: Research and Practice** | Plausible, if the credential layer is strengthened | C5 (holder binding, nullifiers, salted leaves) plus on-chain cost analysis |
| **Springer International Journal of Information Security** | Applied alternative; confirm scope on the official page | As for IEEE Access |
| **IACR Communications in Cryptology** | Not suitable now | A generalized technique, formal NIZK, and higher security |
| **IEEE TDSC** | Not suitable now | Substantial extension |

(Venue facts as checked on 19 November 2026; re-verify before submission.)

---

## 8. Readiness assessment

| Target | Classification | Reasoning |
|---|---|---|
| IEEE Access | **Requires substantial improvements** (downgraded from "moderate revisions") | The manuscript text is now accurate and could be submitted. But with novelty reduced to an instantiation, acceptance depends on comparative evidence the paper lacks: an external baseline, the measured ablation, a second platform. Submitting as is would most likely draw major revision, or rejection for limited contribution |
| ACM DLT / IJIS | Requires substantial improvements | As above, plus a richer credential model for DLT |
| IACR CiC / IEEE TDSC | **Not yet suitable** | No new cryptographic result; parameters below standard; NIZK unproved |

---

## 9. Remaining work, separated by type

### A. Corrections that need no implementation change (done in revision 2, unless marked)

| # | Item | Status |
|---|---|---|
| A1 | Reframe as an instantiation of HK24; retitle; withdraw novelty claim for the shifted column | Done |
| A2 | Exact HK24 references throughout; correspondence table | Done |
| A3 | Re-derive the depth-7 domain argument with `h ≤ |H|`; disclose that opened elements are fewer for the alternative | Done |
| A4 | Remove the unverifiable Ligerolight figures; restrict the context table to abstract-level facts | Done |
| A5 | Statistical vs. perfect HVZK explained; simulator scope stated exactly | Done |
| A6 | NIZK gaps listed; HK24's own non-proof of the compiler step noted | Done |
| A7 | Unsalted-leaf and credential-guessing analysis | Done |
| A8 | Security provenance (Winterfell source); production inadequacy; sensitivity table | Done |
| A9 | Pole argument for the shared `z`/`gz` weight | Done |
| A10 | Correct the project docs' use of the wrong HK24 §5 regime (+22% vs. +17%) in `docs/zero-knowledge.md` and `docs/code-walkthrough.md` | **Recommended, not done.** Docs are outside this task's write scope |
| A11 | Author names, affiliations, repository URL; compile with TeX Live or Overleaf | **Open** (team) |
| A12 | Read ePrint 2024/1553 in full to confirm the Theorem 2/3 statements behind Winterfell's estimator | **Open** |

### B. Experiments possible without changing the cryptographic construction

| # | Experiment | Benefit |
|---|---|---|
| B1 | **External baseline** on the same machine: a Groth16 or PLONK Merkle-membership circuit (Poseidon), and/or another library's STARK with hiding enabled | Gives reviewers the context Table XI can no longer provide. Highest priority |
| B2 | Second platform (native Linux x86-64; ARM, e.g. Raspberry Pi or Apple silicon) | Generality of the overheads |
| B3 | ≥ 5 witnesses per depth in the scaling experiment; repeat across reboots | Removes the single-witness depth-63 anomaly; characterizes variance |
| B4 | A distributional test of the simulator (e.g., a chi-square on opened values, real vs. simulated, under fixed challenges) | Stronger empirical support for Theorem 1 (still not a proof) |
| B5 | Finer stage profiling of the unattributed 13% of ZK proving time | Explains the cost |
| B6 | Measure ZK proving and verification with the existing binaries at depths 15 and 31 over 30 witnesses | Tighter scaling claims |

### C. Changes that would modify the cryptographic implementation (not done)

| # | Change | Benefit | Risk |
|---|---|---|---|
| C1 | Implement the doubled-mask variant behind a feature flag, and measure it | Turns the paper's one design claim from analytical into measured. **The single most valuable addition** | New code path in the prover/verifier; must not alter the default mode; requires `|D| = 1,024` support at depth 7 |
| C2 | Exclude `z ∈ D` (resample) | Perfect HVZK; aligns with HK24 | Tiny, but it changes the transcript and the proof format. Needs a version bump |
| C3 | Salted Merkle leaves in both STARK trees | NIZK via the standard compilation; removes informal step 1 | Larger proofs (salt per opened row); format change |
| C4 | Higher security: more queries, grinding, blowup 16 at depth 7, or an extension field | Credible security level (≥ 100 bits conjectured) | Larger and slower proofs; an extension field means substantial work |
| C5 | Credential layer: random blinding element in the leaf, holder secret key, nullifier | A real credential system; resistance to dictionary attacks | AIR change (leaf assertion), new constraints, new soundness analysis |
| C6 | FRI folding of the masked `f` | Succinct proofs at large depth | Reintroduces folding; ZK is covered by HK24 Remark 3, but there is a new code path |

---

## 10. Prioritized essential work before submission (IEEE Access)

1. **B1** External baseline on the same machine.
2. **C1** Measured doubled-mask ablation. Alternatively, retain it explicitly as analytical and
   accept a weaker paper.
3. **A11** Author and repository details; a real LaTeX build.
4. **B2 + B3** Second platform; more witnesses per depth.
5. **A12** Confirm the ASK24 theorems behind the proven estimates.
6. Internal review of §V–VI by the faculty guide and, ideally, a cryptographer.
7. Optional but strongly advised: **C2** (perfect HVZK, a cheap change), **C3** (salted leaves).

---

## 11. Final recommendation

- **Priority:** Paper 1, targeted at **IEEE Access**, **after B1, C1 (or an explicit acceptance of
  the analytical ablation), B2, and A11**.
- **Honest outlook:** with the shifted-column novelty withdrawn, the paper is a careful
  instantiation-and-measurement study. Such papers are publishable in IEEE Access when the
  evaluation is comparative and thorough. Without an external baseline and a measured ablation, its
  prospects are **weak**.
- **Multiple publications:** no. One paper.
- **May be stated with confidence:**
  - Unmasked STARK membership proofs reveal the credential to a batch-aware verifier.
  - The HK24 recipe, with one short-trace adaptation, removes this, with statistical HVZK proved.
  - It costs +16.4% proving, +28.6% verification, +48.2% size, and +42.0% heap at 128 credentials,
    falling with depth.
- **Must not be stated:**
  - That the shifted column is a new technique.
  - That NIZK is proved, or that soundness is proved.
  - Any production-grade or ≥ 100-bit security.
  - Any Ligerolight timing comparison.
  - Selective disclosure or revocation.
