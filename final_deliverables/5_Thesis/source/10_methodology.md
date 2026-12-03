# 10 Experimental Methodology

This chapter describes how the measurements of Chapter 11 were obtained: the questions they answer, the platform, the configurations compared, the metrics and their exact definitions, the experimental design, the statistical method, the controls against known sources of error, and the threats to validity. The aim is that every number in Chapter 11 can be traced to a definition here and to a result file listed in Appendix D, and reproduced with one command.

## 10.1 Questions

The experiments answer research questions RQ4 and RQ5 (Section 1.5), refined into five measurement questions:

* **M1.** What does zero knowledge cost at depth 7 relative to the optimized non-zero-knowledge prover and to the original implementation, in proving time, verification time, proof size and memory?
* **M2.** Which optimizations of the non-zero-knowledge prover yield established improvements, and how large are they?
* **M3.** Where does proving time go, stage by stage, and how does masking change the distribution?
* **M4.** How do cost and overhead scale with tree depth from 7 to 63?
* **M5.** How does the shape of the low-degree test (folding factor and remainder degree) affect verification time and proof size?

## 10.2 Platform

All measurements were taken on one machine: an Intel Core i5-8250U laptop processor (1.6 GHz base, 4 cores, 8 logical CPUs), running Linux under WSL2 (kernel 6.18.54) on Windows, with Rust 1.97.1. Every measured process was pinned to logical CPU 7. Builds used the release profile with optimization level 3, fat link-time optimization and one code-generation unit, and Winterfell 0.13.1. Binaries were copied from the Windows file system to the Linux file system before running, because executing them from `/mnt/c` adds page-fault latency to first runs.

## 10.3 Configurations

The principal configurations are:

* **Original.** The implementation as it stood before this work, rebuilt from an archived copy in which only the measurement entry point was replaced, so that it is measured under exactly the same definitions. Its trace builder, prover, AIR, options and verifier run unmodified. It uses Winterfell's defaults: FRI folding factor 8 (or 16 in its "folded" variant), remainder degree 31, 28 queries, blowup 8.
* **Optimized.** The `optimized` mode of Table 9.2: exact Rescue arithmetic, compact storage and the measured FRI shape; 28 queries, blowup 8.
* **ZK.** The `zk` mode with the parameters of Table 7.1: 37 queries at depth 7, blowup 8.

None uses grinding or a field extension. For the ablations of M2, further builds isolate single changes: the current code with Winterfell's field operators in Rescue (`generic-arith`), the previous revision's storage (`previous`), the `split` and `folded-default` modes, `x86-64-v3` code generation, static linking, and Blake3-192 commitments. Allocator-instrumented (`alloc-profile`) and stage-instrumented (`stage-profile`) builds are used only for the heap and stage experiments, never for timing comparisons.

## 10.4 Metrics

Every metric carries its unit in its name and is recorded in integer nanoseconds or bytes; nothing is rounded before aggregation. Table 10.1 defines the metrics reported in Chapter 11.

Table: Table 10.1: Metric definitions.

| Metric | Definition |
|:--|:--|
| Trace build | Median over the warm proofs of the time to build the execution trace from a parsed witness |
| Proving only | Median of 30 warm `prove` calls in one process, excluding trace building |
| Trace build + proving (end to end) | Trace build plus proving only: everything a holder runs to turn a parsed witness into a proof object |
| First proof | Wall time of the first `prove` call in a fresh process, including first-touch page faults |
| Verification | Median of 100 timed verifications after 10 warm-ups; the proof copy consumed by `verify` is made outside the timer; includes the parameter and depth checks |
| Proof size | Length in bytes of the serialized proof, exactly what is sent to a verifier |
| Peak heap | Peak live bytes through Rust's global allocator during the first proof, from the allocator-instrumented build |
| Peak RSS after proving | `VmHWM` from `/proc/self/status` immediately after the first proof: the peak resident set of the process before any verification code runs |
| Stage times | Mean time per warm proof in each instrumented stage (Winterfell tracing spans, or the zero-knowledge module's own stages) |

Two metrics require comment. **Peak heap** isolates the memory that the proving algorithm holds; it excludes the program image, libraries, stack and allocator overhead. **Peak RSS** includes all of these, and at the sizes studied it is dominated by the mapped program image (about 3 MB), which is why it changes little when heap changes substantially. Earlier project measurements used `getrusage(RUSAGE_SELF).ru_maxrss` under `cargo run`; on Linux, `exec` carries the previous address space's high-water mark into the new program, so those figures reported the build tool's memory (about 35 MB) rather than the prover's (about 3.7 MB). `VmHWM` belongs to the current address space and is unaffected.

## 10.5 Experimental design

Table 10.2 lists the experiments. Their design follows three principles.

**Fresh, pinned, interleaved processes.** Each run of a configuration is a fresh process pinned to one core. Configurations run in an order that rotates on every run and reverses on odd runs, so that slow drift and background activity affect all configurations alike, and each measurement can be paired with a measurement of every other configuration taken at nearly the same time.

**Witness variation.** Proof size and verification time depend on the witness: the Fiat–Shamir query positions depend on the transcript, which depends on the root and the witness, and coinciding positions are de-duplicated in the Merkle multiproofs, so the number of distinct authentication nodes varies. In the zero-knowledge mode they also vary from proof to proof, because the masks are fresh. These two metrics are therefore compared over 30 different depth-7 witnesses, never one. Earlier project figures of 16.2 KB versus 17.2 KB and similar came from different witnesses and were not comparable.

**Deterministic heap.** Allocator heap is deterministic for the non-zero-knowledge modes, so three runs suffice; in the zero-knowledge mode it varies by 1–2% with the query positions.

Table: Table 10.2: Experiments.

| Experiment | What varies | Repetitions |
|:--|:--|:--|
| `main` | Configurations at depth 7, one fixed witness | 15 fresh processes each; 30 warm proofs and 100 verifications per process |
| `witness` | 30 different depth-7 witnesses | One process per witness and configuration |
| `heap` | Allocator-instrumented builds at depth 7 | 3 runs each |
| `scaling` | Depths 3, 7, 15, 31, 63 | 5 processes each, one witness per depth |
| `stages` | Stage profile at depths 7 and 31 | 200 proofs per configuration |
| `sweep` | FRI folding factor 2, 4, 8, 16 × remainder degree 31, 63, 127, 255, at depths 7, 15, 31 | 8 witnesses at depth 7; 3 repeats otherwise |

Depths 31 and 63 use synthetic witnesses with generated paths, because trees with $2^{31}$ or $2^{63}$ leaves cannot be materialised; the proving cost depends only on the path, not on the rest of the tree.

## 10.6 Statistical method

For each pair of configurations and each metric, the comparison pairs measurements by run index (or by witness, in the `witness` experiment) and reports:

* the median of the per-pair differences, expressed as a percentage of the control configuration's median;
* a 95% percentile-bootstrap confidence interval for that median difference [@efron79], from 10,000 resamples with a fixed seed;
* a two-sided exact sign test, and the number of pairs in which the treatment was lower.

**A difference is called established only when its confidence interval excludes zero.** Intervals that include zero are reported as "not established" rather than as small effects. Exact sign tests are recorded with the data; for example, $p < 10^{-3}$ for the zero-knowledge proving overheads (15 pairs, all in one direction), $p = 0.035$ for the optimized versus original end-to-end difference, and $p < 2 \cdot 10^{-9}$ for the 30-witness comparisons. Heap, being deterministic or nearly so, is compared as a ratio of medians without an interval.

The median is used throughout because run times have right-skewed distributions with occasional outliers caused by the operating system; means and standard deviations are recorded alongside medians in the result files.

## 10.7 Controls against known errors

The method was designed after several errors in earlier project measurements were identified. Table 10.3 records them and the control adopted for each.

Table: Table 10.3: Earlier measurement errors and the controls adopted.

| Earlier error | Cause | Control |
|:--|:--|:--|
| 35 MB "peak memory" | `ru_maxrss` under `cargo run` reported cargo's memory | `VmHWM` of the current process; allocator-level heap |
| Inconsistent proof sizes | Different witnesses per run | 30 fixed witnesses |
| "20% faster" proving | Single cold runs rounded to whole milliseconds (≈50% quantum at 2 ms) | Nanosecond timing; 15 processes; warm medians |
| Verification reported as 0 ms; clone inside the timer | Integer-millisecond printing; proof clone timed | Nanoseconds; copy outside the timer |
| Slow first runs | Executing from `/mnt/c` under WSL2 | Binaries copied to the Linux file system |

## 10.8 Reproducibility

A single command, `python3 evaluation/run_benchmarks.py`, builds every configuration, runs every experiment, and writes a new time-stamped directory under `evaluation/results/` containing the raw records (`raw.jsonl`), one row per process (`runs.csv`), summaries (`summary.csv`, `summary.json`), paired comparisons (`comparisons.csv`), stage profiles (`stages.json`), metadata (revision, compiler, kernel, CPU, parameters), a report and the charts. Nothing is entered by hand, and earlier result directories are never modified. `--from-raw <directory>` regenerates every derived file from a run's raw records without measuring again. The harness uses only the Python standard library. Appendix C gives the full reproduction procedure and Appendix D the provenance of every reported figure.

## 10.9 Threats to validity

**External validity.** All measurements come from one laptop CPU under WSL2, on one core. Absolute times will differ on other hardware; relative overheads are expected to be more portable but have not been verified on another platform.

**Construct validity.** RSS at these sizes measures mostly the program image, so allocator heap is the meaningful memory metric for the algorithm. The verification time in the demonstrator includes process start-up and is not comparable with the in-process figures.

**Internal validity.** Scaling uses one witness per depth, so its proof sizes carry witness variation; depths 31 and 63 use generated paths. The original implementation is rebuilt from an archive with only its measurement entry point replaced; differences in that entry point could in principle affect it, although the replaced code contains only timing and output. The non-zero-knowledge comparisons in Section 11.3 come from a different run (`20261109T134412Z`) from the zero-knowledge comparisons (`20261109T175338Z`); both runs measured the shared configurations, and the differences between them are reported.

**Analytical results.** The doubled-mask comparison (Table 7.2) and the security sensitivity (Table 8.1) are analytical and were not measured.
