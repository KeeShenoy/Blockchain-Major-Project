# 12 Discussion

This chapter interprets the findings as a whole. It answers the research questions, assesses the work against the objectives of the original proposal, discusses the principal trade-offs and what generalises beyond this statement, and reflects on the limitations and on what the work does not establish.

## 12.1 Answers to the research questions

**RQ1 (Leakage).** An unmasked STARK membership proof produced by an off-the-shelf library discloses the holder's identity to any verifier who knows the batch, in particular to the issuer, even though the proof contains no witness bytes (Chapter 6). The probability that a wrong candidate is consistent with a proof is about $2^{-84}$ at depth 7. A narrower leak, the index column, disclosed the holder's position to *every* verifier; it was removed by constraining the column only where it is read and blinding the free cells, which suffices at depth 7 and above. Colluding verifiers can link unmasked proofs. Witness bytes being absent from a proof is therefore not evidence of privacy.

**RQ2 (Construction).** The recipe of Haböck and Al Kindi can be instantiated for a Rescue Merkle-membership AIR on Winterfell's public crates without modifying the library (Chapter 7). Trace randomization, the canonical quotient split with telescoping masks and a batching mask committed first are taken directly from the recipe; sending the masked batched polynomial in full is covered by its decoupling lemma. The short traces of realistic credential batches violate the recipe's assumption $h \ll |H|$: at depth 7, doubling every trace mask would need $h = 110 > |H| = 64$ and a doubled evaluation domain. A single auxiliary column added to the quotient as $m(gX)$ keeps the domain at 512 points; its benefit is confined to short traces, and it is presented as an adaptation, not as a new technique.

**RQ3 (Guarantees).** Statistical honest-verifier zero knowledge of the interactive protocol is proved, with $\epsilon < 2^{-115}$ (Theorem 8.1); perfect HVZK is not achieved, because out-of-domain points in $D$ are not excluded. Non-interactive zero knowledge in the random-oracle model is argued, with two informal steps, the hiding of unsalted leaves and the programming of Winterfell's random coin; with the implemented ChaCha20 mask generator it is computational. Soundness is argued structurally, and its level is estimated at 84 conjectured, 41 list-decoding and 27 unique-decoding bits at depth 7, adequate for a research prototype and explicitly inadequate for production.

**RQ4 (Cost).** Against an optimized non-zero-knowledge prover, zero knowledge costs +16.4% proving time, +28.6% verification time, +48.2% proof size and +42.0% heap at depth 7. Against the original implementation, the zero-knowledge prover is as fast end to end, verifies 25.1% faster and uses 9.1% less heap. The relative cost falls with depth, to 1.7% of proving time at depth 63, because the masks have nearly constant size (Chapter 11).

**RQ5 (Efficiency and robustness).** Exact Rescue arithmetic (−14.0% end to end), compact commitment storage (−34% to −36% heap, byte-identical proofs) and sending the DEEP polynomial without folding (−39% to −44% verification, −18% proof size) are established improvements; a larger folding factor, `x86-64-v3` code generation and static linking are not. Seven integration flaws had to be corrected for the library to be used safely as a verifier, the most serious being acceptance of prover-declared security parameters, which let a two-query proof verify.

## 12.2 The thesis statement revisited

The thesis statement of Section 1.6 claimed that a transparent STARK can provide zero-knowledge membership proofs for Ethereum-anchored credentials by instantiating an existing recipe on an unmodified library with one short-trace adaptation; that with the optimizations developed here the zero-knowledge prover is as fast end to end as the original implementation and verifies faster; and that its guarantees are bounded precisely. Each part is supported: the construction is implemented and tested (Chapters 7 and 9); the performance claim is established by paired measurement, with the end-to-end difference against the original not established in either direction (Table 11.2), which is exactly the claim "as fast as"; and the bounds on the guarantees are stated in Table 8.4.

## 12.3 Assessment against the original objectives

The proposal set five objectives, O1 to O5 (Section 1.4). Table 12.1 assesses each against the evidence, and adds the zero-knowledge objective that arose during the work.

Table: Table 12.1: Assessment against the objectives.

| Objective | Status | Evidence | Qualification |
|:--|:--|:--|:--|
| 1. Eliminate the trusted setup | Achieved | Hash-based STARK; no setup step | — |
| 2. Reduce prover memory through witness partitioning and memory optimization | Achieved for memory; partial for the method | Heap −36.0%; RSS −8.8% (default build) | The saving comes from commitment storage, not from partitioning the witness; RSS is mostly program image |
| 3. Improve proving time through workflow optimization and efficient batching | Achieved for time; partial for batching | End-to-end −14.0% (run 134412Z), −16.6% (run 175338Z) | The gain is arithmetic; batching is Winterfell's existing multiproofs and DEEP, present in the baseline |
| 4. Maintain efficient verification, security, correctness and transparency | Achieved | Verification −42% to −44%; seven flaws fixed; replay protection; zero-knowledge mode | Security level is research-grade; NIZK argued, not proved |
| 5. Evaluate against a baseline | Achieved | Paired benchmarks at five depths; automatic tables and charts | One machine; generated paths at depths 31 and 63 |
| 6. Zero knowledge (added) | Achieved with stated status | Statistical HVZK proved; attack fails; simulator | Perfect HVZK not achieved; NIZK argued |

Two objectives are marked partial *for the method*. The proposal named witness partitioning and batching, inspired by Split and Ligerolight, as the means. The work showed that, at the sizes studied, partitioning the statement would trade memory against proof size and verification time in the wrong direction, and that the batching relevant to an AIR STARK is already present. The objectives' *ends*, less memory and less time, were achieved by other means. The thesis reports this rather than relabelling the techniques used, and Appendix F records the mapping.

## 12.4 Trade-offs

Table 12.2 collects the principal design trade-offs and their measured or analysed consequences.

Table: Table 12.2: Principal trade-offs.

| Decision | Gain | Cost |
|:--|:--|:--|
| Zero-knowledge mode | Transcript simulatable without the witness | +16.4% proving, +28.6% verification, +48.2% proof size, +42.0% heap vs optimized |
| Shifted mask column | Domain kept at 512 at depth 7 (vs 1,024) | Opens more elements than doubled masks at depth 7 (732 vs 625); marginal at larger depths |
| Sending $f$ in full (no folding) | Simpler zero knowledge; faster verification at small depths | Not succinct: size linear in $n$; worse verification at depth 63 |
| Compact storage | −34% heap; byte-identical proofs | +3% proving (not established) |
| Building ZK on public crates | No fork; reference modes untouched | Prover, verifier and format reimplemented; no FRI folding in ZK mode |
| Session binding | Replay protection when used | Two extra public inputs; requires verifier cooperation |
| Index-column blinding | Removes the index leak in non-ZK modes | Weaker constraint on free rows, by design |
| Blake3-192 (not adopted) | −10.4% proof size | Collision resistance 128 → 96 bits |
| Off-chain verification | 32 bytes and one event on-chain per batch | The chain does not enforce validity; verifiers must run the verifier |

The most consequential trade-off is between succinctness and simplicity. Sending $f$ in full avoids the need to argue zero knowledge for folded FRI layers and is the fastest option up to depth 31, but it makes the proof grow linearly with the trace. For very large statements, folding with the same batching mask would be necessary; HK24's Remark 3 indicates that it is compatible with the argument, but it is not implemented here.

## 12.5 What generalises

Three findings are likely to transfer beyond this statement. First, **unmasked STARK proofs of statements whose witness space is enumerable by some party are not private against that party**. Membership in a published set is the canonical case, but the same reasoning applies to any statement where a verifier can list candidate witnesses. Second, **the short-trace regime deserves attention** in zero-knowledge STARKs: recipes whose mask bounds scale with the number of queries assume traces much longer than the query count, and small statements violate this. Third, **using a STARK library as a verifier requires application-level hardening**: parameter and depth pinning, canonical encodings and bounded decoding are not optional, and the default behaviour of the library under test did not provide them.

What does not transfer is the absolute performance. It reflects an arithmetization-oriented hash, a 128-bit field, a single laptop core and research-grade security parameters; raising the security level to production values would require more queries or a larger blowup, and the analysis of Table 8.1 shows the parameters that would be needed.

## 12.6 Limitations

The limitations of the work are stated together here.

1. **Non-interactive zero knowledge is not proved.** The argument rests on informal reasoning about unsalted leaves and oracle programming. Salted leaves, or a complete proof, would close the gap.
2. **Soundness is estimated, not proved,** for the modified protocol. The security level (84 conjectured, 41 proven bits at depth 7) is a research configuration, not a production one.
3. **Perfect HVZK is not achieved,** because out-of-domain points in $D$ are not excluded.
4. **The zero-knowledge proof is not succinct.** Sending $f$ in full makes proof size linear in the trace length.
5. **The shifted column is an adaptation, not an established novelty,** and its benefit is analytical and confined to short traces; the doubled-mask alternative is not implemented.
6. **The credential model is minimal.** There is no holder key, so knowledge of a credential and its path suffices to prove; there are no attributes, no nullifiers against reuse and no revocation finer than a batch; leaves are unsalted.
7. **The zero-knowledge mode requires depth 7 or more.**
8. **All measurements come from one platform,** and scaling uses one witness per depth.
9. **All blockchain interaction is on a local network,** and the contract stores the root but does not verify proofs.
10. **The Rescue instance is inherited** with 7 rounds and its security was not re-derived.

## 12.7 Reflections on method

Two methodological lessons emerged. The first is that measurement correctness has to come before optimization. The original figures, a 35 MB memory peak, proof sizes from different witnesses and a 20% speed-up from rounded single runs, would each have led optimization in the wrong direction. The second is that executable adversarial tests are an effective way to keep security claims honest. The identification attack, the index-recovery test, the mask-transport test and the corruption sweep each falsify a specific, tempting claim, and several of them did falsify claims made in earlier versions of the project. Neither replaces proof, and the thesis does not treat them as if they did.
