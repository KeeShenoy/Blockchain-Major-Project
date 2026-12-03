# 11 Results and Analysis

This chapter reports and interprets the measurements. It begins with the headline question, the cost of zero knowledge at depth 7 (Section 11.1), then examines where the non-zero-knowledge improvements come from (11.2–11.3), where proving time goes (11.4), the configuration of the low-degree test (11.5), proof size (11.6) and memory (11.7), scaling with tree depth (11.8), on-chain cost (11.9), the context of related systems (11.10), and the privacy and robustness checks (11.11). Unless stated otherwise, figures come from run `20261109T175338Z`, are medians, and intervals are 95% bootstrap intervals for the median paired difference; an interval containing zero means no established difference.

## 11.1 The cost of zero knowledge at depth 7

Table 11.1 gives the medians at depth 7, 128 credentials, for the three principal configurations, and Table 11.2 the paired differences.

Table: Table 11.1: Medians at depth 7 (128 credentials), run 20261109T175338Z.

| Metric | Original | Optimized (no ZK) | ZK |
|:--|--:|--:|--:|
| Trace build (µs) | 810.7 | 569.1 | 567.4 |
| Proving only (µs) | 1,875.4 | 1,675.0 | 2,061.3 |
| Trace build + proving (µs) | 2,686.0 | 2,244.3 | 2,628.8 |
| Verification, 30 witnesses (µs) | 214.7 | 122.7 | 158.8 |
| Proof size, 30 witnesses (bytes) | 15,799 | 12,824 | 19,045 |
| Peak proving heap (bytes) | 235,519 | 150,770 | 214,083 |
| Peak RSS after proving (bytes) | 3,665,920 | 3,452,928 | 3,801,088 |
| Security, conj. / LDR / UDR (bits) | 83 / 41 / 23 | 83 / 41 / 23 | 84 / 41 / 27 |

Table: Table 11.2: Median paired differences at depth 7 with 95% bootstrap intervals. † marks a difference that is not established.

| Metric | Optimized vs original | ZK vs optimized | ZK vs original |
|:--|:--|:--|:--|
| Trace build | −29.5% [−32.1, −20.6] | −0.0% [−0.7, +2.4]† | −29.9% [−31.2, −24.4] |
| Proving only | −10.8% [−12.8, +5.1]† | +22.0% [+21.0, +28.0] | +9.9% [+7.4, +27.0] |
| Trace build + proving | −16.6% [−18.6, −2.6] | +16.4% [+15.5, +22.4] | −2.1% [−4.5, +9.1]† |
| Verification (30 witnesses) | −43.9% [−45.3, −40.2] | +28.6% [+27.2, +30.5] | −25.1% [−29.5, −23.1] |
| Proof size (30 witnesses) | −18.2% [−19.7, −16.9] | +48.2% [+45.3, +51.2] | +19.7% [+18.0, +23.6] |
| Peak proving heap | −36.0% | +42.0% | −9.1% |
| Peak RSS after proving | −6.4% [−6.8, −5.4] | +9.7% [+8.1, +10.7] | +3.4% [+0.8, +4.5] |

Figure 11.1 normalises each metric to the original implementation.

![Figure 11.1: Depth-7 medians of the optimized and zero-knowledge provers relative to the original implementation (original = 1).](PAPER:fig_depth7_relative.png){width=6.0in}

**Interpretation.** Against the optimized prover, which isolates the cost of privacy alone, zero knowledge costs +16.4% end-to-end proving time, +28.6% verification time, +48.2% proof size and +42.0% peak heap, all established. The trace build is unchanged, as it should be: masking happens after the trace is built. The cost has four identifiable sources. (i) The masked code has rate 0.20 rather than 0.125, so 37 queries are needed instead of 28 for the same conjectured level; every query adds opened rows and authentication data and verifier work. (ii) The composition tree holds $k = 8$ chunks plus $R$, against five composition columns in the plain prover, and the trace tree one extra column. (iii) The masked columns have higher degree, which raises the cost of constraint evaluation over $D$. (iv) Mask generation and the batching computation add work that has no counterpart in the plain prover.

Against the original implementation, the picture is different. The zero-knowledge prover is as fast end to end (−2.1%, not established), verifies 25.1% faster and uses 9.1% less heap; its proofs are 19.7% larger. In other words, **the optimizations developed in this work paid for most of the cost of adding zero knowledge**: a holder who moves from the original non-private prover to the private one spends about the same time, and a verifier spends less. This is the quantitative core of the answer to RQ4.

Two further observations qualify the headline. First, the optimized prover's advantage over the original is concentrated in trace building (−29.5%), where exact Rescue arithmetic acts on the inverse S-box; the improvement in proving alone, −10.8%, is not established in this run because its interval reaches +5.1%, although it was established in the earlier run (Section 11.2). Second, the first proof in a fresh process, which includes page faults, shows larger and noisier differences (for example ZK vs optimized +15.4% [+4.2, +20.7]); warm medians are the appropriate measure of the algorithm.

The charts in Figures 11.2 and 11.3 show the full set of configurations measured in the `main` experiment, including the original folded and previous-revision configurations.

![Figure 11.2: Trace build + proving at depth 7 for every configuration of the main experiment (median, with run-to-run spread).](ASSET:charts/compare_prove_time.png){width=5.8in}

![Figure 11.3: Verification time at depth 7 for every configuration (median over 30 witnesses).](ASSET:charts/compare_verify_time.png){width=5.8in}

## 11.2 Effect of the optimizations

The non-zero-knowledge configurations were measured in more detail in the earlier run `20261109T134412Z`, which includes the ablation builds. Table 11.3 compares the optimized mode with the original implementation in that run.

Table: Table 11.3: Optimized mode against the original implementation at depth 7, run 20261109T134412Z.

| Metric | Original baseline | Original folded | Optimized | vs original baseline | vs original folded |
|:--|--:|--:|--:|:--|:--|
| Trace build + proving (µs) | 2,873.8 | 2,727.5 | 2,411.5 | −14.0% [−17.4, −13.5] | −11.2% [−19.1, −9.6] |
| Proving only (µs) | 2,012.1 | 1,970.3 | 1,806.7 | −7.8% [−12.1, −7.3] | −7.9% [−16.2, −6.3] |
| Verification, 30 witnesses (µs) | 229.6 | 414.2 | 131.1 | −42.2% [−44.7, −40.4] | −66.8% [−71.2, −64.0] |
| Proof size, 30 witnesses (bytes) | 15,799 | 17,344 | 12,824 | −18.2% [−19.7, −16.9] | −25.6% [−27.4, −23.9] |
| Peak proving heap (bytes) | 235,519 | 237,019 | 150,770 | −36.0% | −36.4% |
| Peak RSS, default build (bytes) | 3,665,920 | 3,674,112 | 3,342,336 | −8.8% [−9.7, −8.5] | −9.1% [−10.0, −8.1] |

The two runs agree on the direction and approximate size of every established difference. Absolute times differ by a few percent between runs, as expected for runs taken at different times on a laptop, which is precisely why comparisons are made within a run and in pairs. Proof size and heap, which do not depend on timing, are identical across the runs.

Table 11.4 attributes the improvement to individual changes through the ablation builds of the same run.

Table: Table 11.4: Attribution of the improvement (run 20261109T134412Z).

| Change | Effect | Interval | Status |
|:--|:--|:--|:--|
| Exact Rescue arithmetic (lazy MDS, inverse S-box chain) | Trace + prove −14.0% | [−15.2, −10.7] | Established; adopted |
| FRI shape (optimized vs `split`, same storage) | Verification −39.3% (30 witnesses); proof −18.0% | [−41.4, −36.8]; [−19.0, −16.3] | Established; adopted |
| FRI shape, effect on proving | Trace + prove −0.6% | [−2.4, +3.9] | Not established |
| Compact vs Winterfell storage, effect on proving | +3.0% | [−0.5, +4.6] | Not established (cost acceptable) |
| Compact vs Winterfell storage, effect on heap | −34.0% (FRI 16) | deterministic | Established; adopted |
| `x86-64-v3` code generation | Trace + prove −4.9% | [−9.0, +0.2] | Not established; not adopted |
| Static linking | −2.9% | [−6.2, +0.1] | Not established; not adopted for speed |
| Blake3-192 commitments | Proof −10.4% | [−14.3, −9.2] | Established, but collision resistance 128 → 96 bits; not adopted |

**The folding factor does not speed up proving at these sizes.** In both code bases, folding factor 16 against factor 8 changes proving-only time by −0.5% [−2.7, +2.4] (original) and +2.3% [−3.7, +6.3] (current): neither is established. The original's −4.2% end-to-end advantage of folding came from trace building, where its baseline path kept a redundant branch vector. Folding by 16 did, however, make verification 77–78% slower in both code bases (Section 11.5). The configuration originally labelled "optimized" was therefore replaced.

## 11.3 Comparison with the previous revision

The previous revision of the code, before the final round of optimization, reported a peak heap of 177,567 bytes in the `folded` mode. The final optimized mode uses 150,770 bytes (−15.1%); the ablation build that reproduces the previous storage and arithmetic within the current code uses 170,015 bytes. The total peak RSS, however, *rose* from 3,158,016 to 3,342,336 bytes (+5.8%) between the two revisions. The anonymous resident memory, which the prover controls, fell by 5.8%, while the file-backed resident memory, the mapped program code, grew by 7.3%: the new routines and modes change which code pages are touched, and the kernel maps file pages in 64 KiB groups. The original implementation's RSS stayed at 3.66–3.67 MB in every run, so this is a property of the build rather than of the machine. This is reported in full because it is a regression in one metric, and because it illustrates why allocator heap, not RSS, is the measure of the algorithm at these sizes.

## 11.4 Where the proving time goes

Table 11.5 gives the stage profile of the optimized and zero-knowledge provers at depths 7 and 31, as mean times per warm proof over 200 proofs from stage-instrumented builds, and Figure 11.4 shows the zero-knowledge profile at depth 7.

Table: Table 11.5: Proving-time profile (µs, mean per proof over 200 proofs). The DEEP and low-degree-test stage has no separate counterpart in ZK mode, where $f$ is computed directly.

| Stage | Optimized, $d$=7 | ZK, $d$=7 | Optimized, $d$=31 | ZK, $d$=31 |
|:--|--:|--:|--:|--:|
| Constraint evaluation | 753.8 | 922.6 | 3,022.7 | 3,292.1 |
| Trace LDE + commitment | 315.5 | 376.1 | 1,656.8 | 1,710.4 |
| Composition LDE + commitment | 299.9 | 441.9 | 1,382.1 | 1,592.9 |
| DEEP + low-degree test | 127.1 | — | 532.6 | — |
| Queries, proof object, domain | 71.4 | 2.0 | 107.5 | 2.3 |
| Unattributed (masks, batching, interpolation, setup) | 74.5 | 268.2 | 129.7 | 688.1 |
| **Total `prove` (mean)** | **1,642.1** | **2,010.8** | **6,831.5** | **7,285.8** |

![Figure 11.4: Proving-time profile of the zero-knowledge prover at depth 7.](ASSET:charts/stages_zk_depth7.png){width=6.0in}

Constraint evaluation, the degree-5 Rescue constraints evaluated over $D$, is the largest stage in every configuration, at 46% of proving in the optimized mode at depth 7. In the original baseline at depth 7 the corresponding figures were 862 µs of 1,856 µs, with FRI layers and remainder at only 58 µs (about 3%). This profile is what directed the optimization work to arithmetic rather than to FRI. In the zero-knowledge prover, constraint evaluation rises by 22% at depth 7 because the masked columns have higher degree, and the composition commitment by 47% because the composition tree is wider ($k + 1 = 9$ columns). The unattributed time, mask generation, interpolation of the quotient, the chunk split and the computation of $f$, accounts for most of the remaining difference. At depth 31 the zero-knowledge overhead in total proving falls to 6.7%, because the masks do not grow with the trace while the constraint work does.

## 11.5 Configuration of the low-degree test

The sweep experiment varies the FRI folding factor and the remainder degree. At depth 7 with remainder degree 31, verification takes 149.0 µs at folding factor 2, 168.1 µs at 4, 213.8 µs at 8 and 361.7 µs at 16 (run `20261109T134412Z`). Verification grows with the folding factor because the verifier interpolates a polynomial of degree $\kappa - 1$ per query and layer, a cost that grows quadratically with $\kappa$. Removing the folding layer altogether, by sending the DEEP polynomial as the remainder, is better than any folding factor: verification falls to 118–143 µs across shapes with no layer (Figure 11.5). The verifier still checks the explicit polynomial against the DEEP evaluations at all 28 query positions, so the security estimate is unchanged; the gain comes from dropping the layer's Merkle openings and the per-query interpolation. This motivated the `optimized` configuration, and it also made sending $f$ in full the natural choice for the zero-knowledge mode.

![Figure 11.5: Verification time at depth 7 as a function of the FRI remainder degree, for folding factors 2, 4, 8 and 16.](ASSET:charts/sweep_verify_depth7.png){width=5.6in}

## 11.6 Proof size

Of the optimized proof of about 12.7 KB at depth 7, roughly 3.1 KB are opened trace rows, 2.2 KB opened composition rows and 1 KB the remainder polynomial; by subtraction, about 5.8 KB are Merkle authentication data, already compressed by batch multiproofs. No redundant field was found in the format; serialization adds a few bytes per length prefix. Further reduction would require fewer queries, a smaller field or a weaker hash. The zero-knowledge proof of about 18.6 KiB contains, by the analysis of Section 7.8, 756 field elements (12.1 KB) of openings, out-of-domain values and $f$, the rest being the two Merkle multiproofs; its extra size relative to the optimized proof comes from 37 instead of 28 query rows, wider composition rows, the larger polynomial $f$ ($L = 103$ coefficients against a remainder of 64), and more authentication nodes.

Proof size depends on the query positions. In the non-zero-knowledge modes it varies with the witness by roughly ±1 KB, because coinciding positions are de-duplicated and the number of distinct authentication nodes varies; in the zero-knowledge mode it also varies from proof to proof with the fresh masks. This is why every size comparison uses 30 witnesses.

## 11.7 Memory

Allocator heap measures what the proving algorithm holds. Compact storage reduced it from 236,543 to 156,135 bytes in the folded configuration (−34.0%) and to 150,770 bytes in the optimized configuration; Table 11.6 summarises. The zero-knowledge prover uses 214,083 bytes, 42% more than the optimized prover, because its trace rows are one column wider, its composition rows hold nine columns, and the masked polynomials and $f$ are held in coefficient form during the batching step; it still uses 9.1% less than the original prover.

Table: Table 11.6: Peak proving heap at depth 7 (bytes).

| Configuration | Winterfell storage | Compact storage |
|:--|--:|--:|
| Whole proof, FRI folding 16 | 236,543 | 156,135 (−34.0%) |
| Whole proof, optimized | — | 150,770 |
| Whole proof, ZK | — | 214,083 |

Peak RSS tells a different story, because at these sizes it is mostly the program image: about 3.3–3.8 MB in every configuration, against a heap of 0.15–0.24 MB. A statically linked build of the optimized prover reduces peak RSS to 2,236,416 bytes, 39% below the dynamically linked original, by avoiding the mapping of shared libraries; this is a property of linking, not of the algorithm, and the comparison is a ratio of medians across builds.

## 11.8 Scaling with tree depth

Table 11.7 reports the scaling experiment, five processes and one witness per depth, for the three configurations.

Table: Table 11.7: Scaling with tree depth (run 20261109T175338Z; medians of 5 processes, one witness per depth).

| $d$ | Credentials | Configuration | Trace + prove (ms) | Verify (µs) | Proof (bytes) | RSS (KiB) |
|--:|:--|:--|--:|--:|--:|--:|
| 3 | 8 | Original | 1.398 | 108.8 | 11,225 | 3,472 |
| 3 | 8 | Optimized | 1.155 | 99.7 | 10,323 | 3,280 |
| 3 | 8 | ZK | — | — | — | — |
| 7 | 128 | Original | 2.711 | 216.3 | 15,542 | 3,580 |
| 7 | 128 | Optimized | 2.242 | 121.4 | 12,693 | 3,320 |
| 7 | 128 | ZK | 2.633 | 160.6 | 19,141 | 3,700 |
| 15 | 32,768 | Original | 5.338 | 242.3 | 19,133 | 3,620 |
| 15 | 32,768 | Optimized | 4.412 | 158.7 | 15,769 | 3,520 |
| 15 | 32,768 | ZK | 4.817 | 170.8 | 19,805 | 3,728 |
| 31 | $2^{31}$ (generated path) | Original | 10.975 | 267.8 | 20,475 | 4,180 |
| 31 | $2^{31}$ (generated path) | Optimized | 8.860 | 215.1 | 19,739 | 3,596 |
| 31 | $2^{31}$ (generated path) | ZK | 9.342 | 219.4 | 22,283 | 4,100 |
| 63 | $2^{63}$ (generated path) | Original | 21.369 | 383.8 | 27,389 | 5,052 |
| 63 | $2^{63}$ (generated path) | Optimized | 18.650 | 255.5 | 26,113 | 4,368 |
| 63 | $2^{63}$ (generated path) | ZK | 18.973 | 322.9 | 27,655 | 4,744 |

![Figure 11.6: Proving time, verification time and proof size against tree depth for the three configurations.](PAPER:fig_scaling.png){width=6.2in}

Proving time and heap grow linearly with the trace length $n = 8(d+1)$, as expected of a prover dominated by FFTs and constraint evaluation over a domain of size $8n$: from depth 7 to depth 63 the trace grows eightfold and optimized proving time by a factor of 8.3. Verification and proof size grow slowly, logarithmically in the domain size through the authentication paths, plus, in the modes that send a polynomial in full, linearly but with a small constant. Zero knowledge is not supported at depth 3, where the trace is shorter than the masks.

The relative overhead of zero knowledge falls as the tree grows (Figure 11.7): proving overhead falls from 17.4% at depth 7 to 9.2%, 5.4% and 1.7% at depths 15, 31 and 63; proof-size overhead from 50.8% to 25.6%, 12.9% and 5.9%. The masks have nearly fixed size, determined by the number of queries, which itself falls slightly with depth (37, 32, 30, 29), while the trace grows. Verification overhead does not fall monotonically: it is 32.3%, 7.6%, 2.0% and then 26.4% at depth 63, where the optimized mode again needs one folding layer (its remainder is capped at degree 255) while the zero-knowledge mode still sends $f$ in full with $L = 543$ coefficients. These scaling figures use one witness per depth and are indicative.

![Figure 11.7: Relative overhead of the zero-knowledge mode over the optimized mode, by tree depth.](PAPER:fig_zk_overhead.png){width=3.6in}

## 11.9 On-chain cost

Publishing a root is one storage write to a fresh slot plus one event. The recorded end-to-end run used 45,708 gas for the first publication on the local Hardhat network; the demonstration package's self-test recorded 45,720 gas for the same operation. These are single observations, not benchmarks. Later publications overwrite a slot that is already non-zero, which under the EVM's storage pricing would be expected to cost less; this was not measured. Gas prices on a public network are outside the scope of this work. Reading the root is a free call. Verification costs no gas, because it is performed off-chain. The on-chain footprint of a batch of 128 or of $2^{20}$ credentials is the same 32 bytes.

## 11.10 Context: related systems

Numerical comparison with other systems is tempting and misleading. Table 11.8 restricts other systems' entries to what their abstracts state, and contrasts the design rather than ranking performance.

Table: Table 11.8: Qualitative context (not a ranking). Entries for other systems are restricted to what their abstracts state.

| | This work ($\Pi_{\mathrm{zk}}$) | Ligerolight [@ligerolight] | Atapoor et al. [@ask24] |
|:--|:--|:--|:--|
| Statement | Rescue Merkle membership, depths 7–63 | Merkle authentication path (abstract: tree with 32 leaves) | Preimage of RPO (signature) |
| Proof system | AIR STARK, DEEP, no folding | IOP with batch zero-knowledge inner-product argument | DEEP-ALI STARK with BCS |
| Setup / zero knowledge | Transparent / yes | Transparent / yes | Transparent / yes |
| Security | 84 conjectured, 41 proven (estimated) | not compared | 113 or 122 bits (as reported) |
| Proof size | 18.6 KiB ($d = 7$), 21.8 KiB ($d = 31$) | about 131 KB (as reported) | not compared |

The main reason this work's proofs are small and its prover fast is the statement: Rescue was designed for arithmetic proofs and costs 8 trace rows per hash, whereas SHA-256 costs tens of thousands of constraints. The security levels also differ, and the hardware and averaging differ. The fair conclusion is that this is a fast prototype *for its own statement*, not that it outperforms other systems.

## 11.11 Privacy and robustness checks

The experiments are complemented by the security tests of Chapters 6 and 8, all of which pass on the final code:

* Against the zero-knowledge mode, the identification attack of Section 6.2 finds no candidate (`verifier_who_knows_the_batch_cannot_match_openings_to_a_holder`); against the non-zero-knowledge modes it identifies the holder.
* Repeated proofs of the same witness share no opened value (`repeated_proofs_use_fresh_masks_everywhere`).
* Masks for a different holder reproduce a real proof's opened values exactly (`another_holders_masks_reproduce_the_same_view`), and simulated views pass the verifier's algebraic checks without a witness.
* Wrong roots, a wrong credential, a tampered witness, another depth, another session and an altered batched polynomial are all rejected in the zero-knowledge mode; every corrupted byte of a zero-knowledge proof is rejected without a crash.
* In the non-zero-knowledge modes, an exhaustive corruption sweep of 139,761 proofs accepts none and aborts none.
* The end-to-end protocol test on a local chain passes, including every rejection case: wrong root, swapped limbs, wrong depth, wrong mode, a corrupted proof, a tampered or non-canonical witness, a replayed session, and an old proof after root rotation.

## 11.12 Summary of findings

1. **Zero knowledge is affordable for this statement.** At 128 credentials a zero-knowledge proof costs about 2.6 ms to produce, 0.16 ms to verify and 18.6 KiB to transmit on one 2017 laptop core: +16.4%, +28.6% and +48.2% relative to an optimized non-private prover.
2. **The optimizations offset the cost.** The zero-knowledge prover is as fast end to end as the original non-private implementation, verifies 25% faster and uses 9% less heap.
3. **Rescue arithmetic, not FRI, dominates proving.** Exact arithmetic gave −14% end-to-end; FRI changes affected verification and size, not proving.
4. **Removing the folding layer beats any folding factor** at these sizes: −39% to −44% verification and −18% proof size, with unchanged security.
5. **Compact storage cuts heap by about a third** with byte-identical proofs; RSS is dominated by the program image and moved little.
6. **The overhead of zero knowledge falls with depth**, to under 2% of proving time at depth 63, because the masks are nearly constant in size.
