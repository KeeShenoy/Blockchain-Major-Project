# Paper selection: how many journal papers the implementation supports

**Decision: one journal manuscript.** The implementation contains one research contribution with
its own question, method, and evaluation: a zero-knowledge STARK membership proof with a specific
masking construction, its analysis, and its measured cost. The other candidate directions either
reuse that paper's system, experiments, and baseline, or are too small for a journal. Splitting them
off would be salami slicing.

## Candidates considered

| | A. ZK membership STARK (selected) | B. Prover optimization | C. Ethereum credential architecture | D. Leakage of non-ZK STARKs | E. Integration pitfalls | F. Benchmark methodology |
|---|---|---|---|---|---|---|
| Research problem | Make a transparent STARK membership proof zero knowledge, at low cost, without enlarging the evaluation domain | Reduce proving time, memory, verification, and size of a Winterfell Merkle prover | Anchor credential batches on Ethereum and verify membership privately off-chain | Do non-ZK STARK proofs reveal which credential was used? | Which integration mistakes break soundness or availability? | How should small STARK provers be benchmarked? |
| Gap in literature | Haböck & Al Kindi give the recipe, with perfect-HVZK proofs. Concrete end-to-end instantiations with measured cost against an optimized non-ZK baseline are scarce. The shifted-mask variant is absent from HK24 (full text read 20 Nov) | Generic STARK optimization is well studied; this is library-specific | Many blockchain credential systems exist; root anchoring is standard | Known in theory (unmasked STARKs are not ZK) | Practitioner knowledge; partially documented | Generic benchmarking guidance exists |
| Proposed contribution | Masked protocol on public Winterfell crates; shifted mask column; simulation argument; parameter derivation; paired measurements | Rescue arithmetic, compact storage, no-folding LDT | Contract, codec, rotation, off-chain verifier | Reproducible identification attack | Parameter-acceptance bug, depth/leaf constraints, decoder abort | Paired, rotated, pinned measurement; RSS pitfalls |
| Technical originality | Moderate. Integration is new; the shifted column is possibly new but unverified | Low to moderate | Low | Low | Low | Low |
| Mathematical / cryptographic depth | Substantial: polynomial masking, degree bookkeeping, simulation lemmas, soundness parameters | Low (arithmetic tricks) | Low | Low | Low to moderate | Low |
| Experimental evidence | Strong for cost (15 processes, 30 witnesses, bootstrap CIs, 4 depths); no ablation of the shifted column | Strong | Single gas observation; e2e pass/fail | Tests only | Tests, 139,761-proof sweep | Strong |
| Relationship to existing work | Instantiates 2024/1037; compares with 2024/1553, Ligerolight, Kuznetsov et al. | Extends Winterfell | Close to many IEEE Access-style systems | Re-demonstrates a known property | Library-specific | Applies standard statistics |
| Independent research value | Yes | Weak alone | Weak alone | Weak alone | Weak alone (practitioner note) | Weak alone |
| Journal suitability | IEEE Access; IACR CiC after a full proof | Workshop at most | Would be rejected as incremental | Short note | Practitioner venue / disclosure | Not a journal paper |
| Overlap with A | — | High: same system, same runs, it is A's baseline | High: it is A's system model | High: it is A's motivation | Medium: A's implementation section | High: A's experimental section |

## Why B–F are merged into A or excluded

- **B (optimization)** would reuse A's prover, benchmark run, and comparison tables. Its gains
  (−16.6% end-to-end, −43.9% verification, −36.0% heap) are real but specific to Winterfell and
  incremental. In A it does real work: it makes the ZK overhead a fair comparison against an
  optimized baseline. A separate paper would duplicate A's experiments.
- **C (Ethereum architecture)** is a 30-line root registry and a codec. Without the ZK
  construction there is no research question. It becomes A's system model and threat model.
- **D (leakage attack)** is the motivating experiment of A. On its own it re-demonstrates a known
  property.
- **E (integration pitfalls)** has a distinct question, but it is engineering-level and partly a
  library bug report. Recommended route: responsible disclosure of the decoder abort to the
  Winterfell maintainers, and a short section in A. Not generated as a paper.
- **F (methodology)** is A's experimental-method section.

## Could there be a second paper later?

Yes, if new work is done. The strongest route to an independent second paper is a **formal paper on
the masking construction itself**, generalized beyond this AIR:

1. A complete proof of non-interactive zero knowledge, covering commitment hiding (salted or
   entropy-based leaves) and random-oracle programming.
2. A generalization of the shifted mask column to AIRs with several next-row references and
   multiple shifts.
3. Its composition with FRI folding (succinct proofs).
4. An implemented and measured ablation against doubled masks.

That would be a cryptography paper (IACR CiC or *Designs, Codes and Cryptography*), distinct from
A's systems evaluation. It cannot honestly be written from the current evidence, so it was not
generated.

## Selected paper

**Paper 1:** *Zero-Knowledge Membership Proofs from a Transparent STARK for Ethereum-Anchored
Credentials: Instantiation, Analysis, and Measured Cost.* Retitled on 20 Nov 2026, after the
full-text comparison with HK24 showed that the construction is HK24's recipe plus one short-trace
adaptation. Files are in `../paper_1/`.

**Effect of the HK24 comparison on the paper count.** It reinforces "one paper". The candidate
"second paper on the shifted-mask technique" now looks weaker: the device is a narrow adaptation
whose benefit appears only for short traces. It would need a generalization, an implemented
ablation, and a novelty search of production provers before it could carry a paper.
