::: {custom-style="Title Institution"}
NMAM Institute of Technology, Nitte
:::

::: {custom-style="Title Department"}
Department of Computer and Communication Engineering
:::

::: {custom-style="Title Main"}
An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential Verification on Ethereum
:::

::: {custom-style="Title Sub"}
Zero-Knowledge Membership Proofs from a Transparent STARK: Construction, Analysis, Implementation, and Measured Cost
:::

::: {custom-style="Title Text"}
A thesis submitted in partial fulfilment of the requirements for the award of the degree of
:::

::: {custom-style="Title Degree"}
[DEGREE, e.g. Bachelor of Technology]{custom-style="Placeholder"} in Computer and Communication Engineering
:::

::: {custom-style="Title Text"}
by
:::

::: {custom-style="Title Names"}
[STUDENT NAME 1 (USN)]{custom-style="Placeholder"}\
[STUDENT NAME 2 (USN)]{custom-style="Placeholder"}\
[STUDENT NAME 3 (USN)]{custom-style="Placeholder"}\
[STUDENT NAME 4 (USN)]{custom-style="Placeholder"}
:::

::: {custom-style="Title Text"}
Under the supervision of
:::

::: {custom-style="Title Names"}
[GUIDE NAME, DESIGNATION]{custom-style="Placeholder"}
:::

::: {custom-style="Title Text"}
[MONTH YEAR OF SUBMISSION]{custom-style="Placeholder"}
:::

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
Certificate
:::

This is to certify that the thesis entitled *An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential Verification on Ethereum*, submitted by [STUDENT NAMES AND USNs]{custom-style="Placeholder"} in partial fulfilment of the requirements for the award of the degree of [DEGREE]{custom-style="Placeholder"} in Computer and Communication Engineering, is a record of work carried out by them under my supervision during the academic year [ACADEMIC YEAR]{custom-style="Placeholder"}.

::: {custom-style="Signature Block"}
[GUIDE NAME]{custom-style="Placeholder"}\
[DESIGNATION]{custom-style="Placeholder"}, Department of Computer and Communication Engineering\
Supervisor

[HEAD OF DEPARTMENT NAME]{custom-style="Placeholder"}\
Head, Department of Computer and Communication Engineering

[PRINCIPAL / DEAN NAME]{custom-style="Placeholder"}\
[DESIGNATION]{custom-style="Placeholder"}

External examiners: 1. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_   2. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
:::

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
Declaration
:::

We declare that this thesis is our own work and that it has not been submitted, in whole or in part, for any other degree or qualification. Work by others is acknowledged and cited where it is used. The implementation described here builds on the open-source Winterfell library and on the zero-knowledge recipe of Haböck and Al Kindi, as stated in the text. Every measured value reported in this thesis was produced by the benchmark harness described in Chapter 10 on the platform described there, and is traceable to the result files listed in Appendix D.

::: {custom-style="Signature Block"}
[STUDENT NAME 1 (USN)]{custom-style="Placeholder"}   \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\
[STUDENT NAME 2 (USN)]{custom-style="Placeholder"}   \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\
[STUDENT NAME 3 (USN)]{custom-style="Placeholder"}   \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\
[STUDENT NAME 4 (USN)]{custom-style="Placeholder"}   \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

Place: [PLACE]{custom-style="Placeholder"}   Date: [DATE]{custom-style="Placeholder"}
:::

[[SECTION:roman]]

::: {custom-style="Front Heading"}
Abstract
:::

A credential issuer that commits a batch of credentials to a Merkle tree and publishes only the root on a blockchain gives every holder a simple way to prove authenticity: reveal the credential and its authentication path. That proof also reveals *which* credential is being shown, and lets verifiers link a holder's presentations. A zero-knowledge proof of membership removes the disclosure. Pairing-based succinct arguments achieve this with very small proofs but require a trusted setup. Transparent STARKs avoid the setup and rely only on collision-resistant hashing, but they are not zero knowledge by default.

This thesis designs, implements, analyses and measures a transparent proving framework in which the holder of a credential from an Ethereum-anchored batch proves membership without revealing which credential it holds. The issuer commits credentials to a Merkle tree built with the arithmetization-oriented hash Rescue-XLIX and publishes the 32-byte root to a minimal Solidity contract. The holder proves, with a STARK built on the Rust library Winterfell 0.13.1, knowledge of a credential and an authentication path that lead to the root. The verifier reads the root from the contract, fixes all proof parameters itself, and verifies off-chain. Ethereum stores and serves the root; it verifies no proofs.

The work makes four contributions. First, it shows, with a reproducible attack, that an unmasked STARK proof of this statement allows any verifier who knows the batch, the issuer for example, to identify the holder, and it removes a narrower leak through the index column. Second, it instantiates the zero-knowledge recipe of Haböck and Al Kindi on Winterfell's public crates without forking the library. The instantiation randomizes the trace, uses the canonical quotient split with telescoping masks, commits a batching mask before the batching randomness, and sends the masked batched polynomial in full. It departs from the recipe in one respect for short traces: a single auxiliary column is added to the quotient as $m(gX)$ instead of doubling every trace mask. At tree depth 7 this keeps the evaluation domain at 512 points where the recipe's own bound would force 1,024; at larger depths the analytical advantage is marginal, and the device is not claimed to be new. Third, it analyses the construction. Statistical honest-verifier zero knowledge of the interactive protocol is proved and a simulator is implemented; non-interactive zero knowledge in the random-oracle model is argued, with two informal steps identified; soundness is argued structurally and its level is estimated at 84 conjectured and 41 proven bits, adequate for a research prototype but not for production. Fourth, it optimizes and hardens the prover and verifier, and evaluates everything with paired, core-pinned measurements and bootstrap confidence intervals at tree depths 7 to 63.

At depth 7 (128 credentials), the optimized non-zero-knowledge prover is 16.6% faster end to end, verifies 43.9% faster, produces 18.2% smaller proofs and uses 36.0% less proving heap than the original implementation. Zero knowledge costs +16.4% proving time, +28.6% verification time, +48.2% proof size and +42.0% heap relative to the optimized prover. The zero-knowledge prover remains as fast end to end as the original implementation, verifies 25.1% faster than it, and produces proofs of about 18.6 KiB in about 2.6 ms on one laptop core; its relative overhead falls below 2% of proving time at depth 63. Seven integration flaws in the original verifier were found and fixed, including acceptance of prover-declared security parameters, and an exhaustive corruption sweep of 139,761 proofs accepts none. A local Ethereum deployment, an end-to-end protocol test, a web demonstrator and a tested laptop package complete the system.

**Keywords:** zero-knowledge proofs, STARK, transparent setup, Merkle membership, privacy-preserving credentials, Ethereum, Rescue hash, Winterfell, DEEP-ALI, FRI, performance evaluation.

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
Acknowledgements
:::

We thank our supervisor, [GUIDE NAME]{custom-style="Placeholder"}, for advising us to treat this project as a research problem rather than a software exercise, and for the questions that shaped the evaluation and the honesty of its claims. We thank [HEAD OF DEPARTMENT NAME]{custom-style="Placeholder"} and the faculty and staff of the Department of Computer and Communication Engineering for their support and facilities. We are grateful to the authors and maintainers of the open-source software on which this work depends, in particular Winterfell, the Rust toolchain, Hardhat and ethers.js, and to the authors of the research cited in this thesis. Finally, we thank our families and friends for their patience and encouragement. [ADD OR EDIT PERSONAL ACKNOWLEDGEMENTS]{custom-style="Placeholder"}

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
Contents
:::

[[TOC]]

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
List of Figures
:::

[[LOF]]

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
List of Tables
:::

[[LOT]]

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
List of Algorithms
:::

[[LOA]]

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
Abbreviations
:::

| Abbreviation | Meaning |
|:--|:--|
| AIR | Algebraic intermediate representation |
| ALI | Algebraic linking IOP |
| BCS | Ben-Sasson–Chiesa–Spooner transformation from IOPs to non-interactive arguments |
| CI | Confidence interval (here: 95% percentile bootstrap) |
| CLI | Command-line interface |
| DEEP | Domain extension for eliminating pretenders |
| EVM | Ethereum Virtual Machine |
| FFT | Fast Fourier transform |
| FRI | Fast Reed–Solomon interactive oracle proof of proximity |
| HK24 | Haböck and Al Kindi, *A note on adding zero-knowledge to STARKs* [1] |
| HVZK | Honest-verifier zero knowledge |
| IOP | Interactive oracle proof |
| LDE | Low-degree extension |
| LDR, UDR | List-decoding regime, unique-decoding regime (proven-security estimates) |
| LTO | Link-time optimization |
| MDS | Maximum distance separable (matrix) |
| NIZK | Non-interactive zero knowledge |
| ROM | Random-oracle model |
| RS | Reed–Solomon (code) |
| RSS | Resident set size |
| SNARK | Succinct non-interactive argument of knowledge |
| STARK | Scalable transparent argument of knowledge |
| WSL2 | Windows Subsystem for Linux, version 2 |

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
Notation
:::

The notation below is used throughout. Chapter-specific symbols are introduced where they first appear.

| Symbol | Meaning |
|:--|:--|
| $\mathbb{F}$, $p$ | Prime field of order $p = 2^{128} - 45\cdot 2^{40} + 1$ |
| $\mathbb{F}[X]^{<k}$ | Polynomials over $\mathbb{F}$ of degree less than $k$ |
| $d$ | Merkle tree depth; a batch holds $2^d$ credentials |
| $v = (v_0, v_1)$ | A credential, two field elements |
| $\ell_v$ | Leaf of $v$: $\mathrm{Rescue}(v_0, v_1, 0, 0)$ |
| $i$, $\pi_{\mathrm{path}}$ | Leaf index and authentication path ($d$ sibling digests) |
| $\mathsf{rt}$ | Merkle root of the batch, two field elements |
| $\sigma$ | Optional verifier-chosen session identifier |
| $H = \langle g \rangle$, $n$ | Trace domain, a multiplicative subgroup of order $n = 8(d+1)$ |
| $D$, $\lvert D\rvert$ | Evaluation domain, a coset with $\lvert D\rvert = 8n$ and $D \cap H = \emptyset$ |
| $Z_H(X)$ | Vanishing polynomial $X^n - 1$ of $H$ |
| $T_i$, $\tilde T_i$ | Trace column $i$ (interpolated) and its masked version, $i = 0,\dots,6$ |
| $r_i$, $h$ | Trace masks and their number of coefficients |
| $m$, $h_m$ | Shifted mask column and its number of coefficients |
| $\mathcal{Q}$, $Q'$ | Composition quotient; $Q' = \mathcal{Q} + m(gX)$ |
| $k$, $Q'_j$, $\tilde Q_j$ | Number of quotient chunks; chunks; masked chunks |
| $\rho_j$, $h_\rho$ | Chunk masks and their number of coefficients |
| $R$, $B$, $f$ | Batching mask, DEEP batch, and $f = R + B$ |
| $L$ | Number of coefficients of $f$: $L = n + h - 1$ |
| $z$ | Out-of-domain (DEEP) point |
| $\mathcal{X}$, $s$ | Set of queried positions in $D$; number of queries |
| $\alpha_j$, $a_i$, $c_j$ | Constraint-composition coefficients; batching weights |
| $\lambda_{\mathrm{conj}}$ | Conjectured security level in bits |
| $\Pi_{\mathrm{zk}}$ | The zero-knowledge membership proof of this thesis |

[[SECTION:arabic]]


# 1 Introduction

## 1.1 Credentials, verification and disclosure

A credential is a statement made by one party about another: a university certifies that a student holds a degree, a professional body that a member may practise, an employer that a person is a member of staff. The value of a credential lies in its verifiability. A recruiter, a regulator or a service provider wants assurance that a credential presented to it was genuinely issued and has not been altered. Paper certificates and scanned documents are easy to forge, and contacting the issuer for every check is slow, scales poorly, and makes the issuer an online dependency of every verification.

Public blockchains offer an alternative trust anchor. A ledger such as Ethereum [2] is replicated across many independent nodes, and each block commits to its predecessor, so recorded data cannot be altered without detection. An issuer can therefore publish a short commitment to its credentials once, and any verifier can later check a presented credential against it, without contacting the issuer. The standard commitment is a Merkle tree [3]: each credential is hashed into a leaf, pairs of nodes are hashed upward to a single root, and only the root is published. Systematic reviews of blockchain-based academic certificate verification find this pattern, a digest or root on-chain with the documents off-chain, to be the dominant design [4].

To prove that a credential belongs to the batch, the holder presents the credential together with its *authentication path*, the sibling hashes on the way to the root, and the leaf's index. The verifier recomputes the root and compares it with the published one. This proves authenticity. It also discloses exactly which credential is presented and where it sits in the batch. A holder who presents the same credential to several verifiers can be recognised and linked by them, and the issuer, which knows the entire batch, learns precisely whose credential was checked. The verification reveals far more than the single bit the verifier actually needs: *this person holds some valid credential from this batch*.

A zero-knowledge proof of membership [5] removes the disclosure. The holder proves that it knows *some* credential and authentication path that lead to the published root, and the verifier learns nothing beyond the truth of that statement. This thesis builds such a proof for an Ethereum-anchored credential batch, analyses its security, measures its cost, and integrates it into a working system.

## 1.2 Why a transparent proof system

The most widely deployed zero-knowledge proof systems are pairing-based succinct non-interactive arguments of knowledge (SNARKs). Groth16 [6] produces proofs of three group elements and verifies them with a handful of pairings; Zerocash [7] used such a SNARK to prove membership of a coin commitment in a Merkle tree, and zk-creds [8] builds anonymous credentials from general-purpose zkSNARKs. These systems require a *trusted setup*: structured reference parameters generated from secret randomness that must be destroyed, because anyone who retains it can forge proofs. They also rely on pairing-based assumptions that are not believed to resist large-scale quantum computers.

Scalable transparent arguments of knowledge (STARKs) [9], [10] avoid both problems. Their only cryptographic assumption is a collision-resistant hash function, modelled as a random oracle [11] when the protocol is made non-interactive; their parameters are public coins, so there is nothing to keep secret, which is what *transparent* means. The prover is fast when the statement is expressed with an arithmetization-oriented hash such as Rescue [12], because such hashes are built from field operations that cost a few rows of the execution trace rather than the tens of thousands of constraints a bitwise hash like SHA-256 requires. The price is proof size: tens of kilobytes rather than hundreds of bytes. For credential verification, where the verifier is an off-chain service and the proof travels once over a network, this trade-off is acceptable, and the removal of a trusted setup is a substantial gain in trust assumptions.

## 1.3 The difficulty: STARKs are not zero knowledge by default

A STARK is an interactive oracle proof made non-interactive. The prover commits to evaluations of polynomials derived from the computation, the execution-trace columns, the constraint quotient, and the polynomials of the low-degree test, and the verifier checks consistency at random points. Each revealed evaluation is a deterministic function of the witness unless it is deliberately randomized. Winterfell, the Rust STARK library used in this work, states that it does not provide perfect zero knowledge [13]. Haböck and Al Kindi [1] give a careful treatment of zero knowledge for FRI-based STARKs, report gaps in the zero-knowledge treatment of several production codebases (since patched), and identify the decomposition of the quotient polynomial as a recurring source of mistakes.

Whether this matters for a particular application is an empirical question. This thesis shows that it matters decisively for credential membership: a verifier who knows the batch, the issuer being the obvious example, can recompute the honest execution trace for each of the $2^d$ candidate credentials and compare it with the rows opened by the proof. Exactly one candidate matches, and the holder is identified (Chapter 6). Adding zero knowledge correctly, quantifying what it costs, and keeping the prover efficient therefore became the core of the work.

Masking is not free. It raises the degree of every committed polynomial, and therefore the code rate, so more queries are needed for the same soundness; and for short traces the masks prescribed by the general recipe can exceed the size of the trace domain itself, forcing a larger evaluation domain. A credential batch of 128 entries corresponds to a trace of only 64 rows, which is exactly this short-trace regime.

## 1.4 Problem statement

The problem addressed by this thesis is the following.

> *Design, implement and evaluate a transparent proving framework in which the holder of a credential from an Ethereum-anchored Merkle batch can prove membership in the batch without revealing which credential it holds, such that (i) no trusted setup is required; (ii) the proof reveals nothing beyond membership, even to a verifier that knows the entire batch; (iii) proving and verification are efficient enough for interactive use on commodity hardware; and (iv) every security and performance claim is supported by a proof, a test or a statistically sound measurement, with its limits stated.*

The approved project proposal expressed this problem as five objectives: (O1) eliminate the trusted setup by using a transparent, hash-based proof system; (O2) reduce prover memory through witness partitioning and memory optimization; (O3) improve proving time through workflow optimization and efficient batching; (O4) maintain efficient verification, security, correctness and transparency; and (O5) evaluate the framework against a baseline. During the work a sixth objective followed from our own findings: (O6) provide zero knowledge in the precise sense, since the unmodified STARK was shown to leak the holder's identity. Chapter 12 assesses the work against all six.

## 1.5 Research questions

The objectives describe *what* the system should achieve; the research questions below describe what the thesis must *establish*. The work is organised around five of them.

**RQ1 (Leakage).** Does an unmasked STARK membership proof, as produced by an off-the-shelf library, disclose which credential it was made for, and to whom?

**RQ2 (Construction).** Can the zero-knowledge recipe of Haböck and Al Kindi be instantiated for a Rescue Merkle-membership AIR on an existing STARK library, without modifying the library, and how must it be adapted to the short traces that realistic credential batches produce?

**RQ3 (Guarantees).** What security and privacy guarantees can be established for the resulting protocol, at what level of rigour, and under which assumptions?

**RQ4 (Cost).** What does zero knowledge cost in proving time, verification time, proof size and memory, relative both to an optimized non-zero-knowledge prover and to the original implementation, and how does this cost scale with the size of the batch?

**RQ5 (Efficiency and robustness).** Which optimizations of the prover and verifier yield statistically established improvements, and what integration flaws must be corrected for a STARK library to be used safely as a credential verifier?

## 1.6 Thesis statement

The central claim defended in this thesis is:

> *A transparent STARK can provide zero-knowledge membership proofs for Ethereum-anchored credential batches by instantiating an existing masking recipe on the public interfaces of an unmodified library, with one adaptation for short traces; with the optimizations developed here, the zero-knowledge prover is as fast end to end as the original non-private implementation and verifies faster, while its guarantees are bounded precisely: honest-verifier zero knowledge is proved, non-interactive zero knowledge is argued, and the security level is that of a research prototype.*

## 1.7 Contributions

The contributions are listed below. Each is stated together with its status, because a central concern of this thesis is to separate what is new, what is adapted from the literature, what is implemented, and what is only analysed.

1. **A demonstrated identification attack on unmasked proofs** (Chapter 6). A batch-aware verifier recomputes candidate traces and matches them against the opened rows of a non-zero-knowledge proof. The attack is implemented as an automated test and succeeds against every non-zero-knowledge mode. A narrower leak through the index column was also found and removed for those modes, and the remaining guessing risk for low-entropy credentials is characterised.

2. **A zero-knowledge instantiation of the HK24 recipe** (Chapter 7). Trace randomization, the canonical quotient split with telescoping masks, and a batching mask committed before the batching randomness are taken from [1]; sending the masked batched polynomial in full is covered by its decoupling lemma. The construction is built on Winterfell's public crates without forking the library, and an element-by-element correspondence with [1] is given. The one design departure, an auxiliary shifted mask column $m(gX)$ that covers the next-row dependence of the quotient, is an *adaptation* for short traces. Its benefit is quantified analytically: at depth 7 it keeps the evaluation domain at 512 points, where doubling every trace mask would violate the recipe's own bound $h \le |H|$; at depths 15 to 63 the advantage is marginal. We did not find the device in [1] or other sources examined, but we have not surveyed production code and do not claim it is new.

3. **A security analysis with explicit status** (Chapter 8). Statistical honest-verifier zero knowledge of the interactive protocol is proved, following the lemma structure of [1], and the simulator is implemented. Non-interactive zero knowledge in the random-oracle model is argued, and the two steps that remain informal are named. Soundness is argued structurally and its level is estimated, not proved. The parameter derivation and its sensitivity to higher security targets are worked out analytically.

4. **An optimized and hardened implementation** (Chapter 9). Exact Rescue arithmetic, compact commitment storage and the removal of the FRI folding layer were each adopted only after a statistically established gain. Seven integration flaws in the original verifier were found and fixed, including acceptance of prover-declared security parameters, and verified by an exhaustive corruption sweep.

5. **A rigorous measurement study** (Chapters 10 and 11). Paired measurements in fresh, core-pinned processes, with bootstrap confidence intervals, compare the original implementation, an optimized non-zero-knowledge prover and the zero-knowledge prover at depths 7 to 63, together with stage profiles, allocator-level memory and a parameter sweep of the low-degree test.

6. **An integrated system** (Chapter 9). An issuer, a Solidity registry contract on a local Ethereum network, an end-to-end protocol test with negative cases, a web demonstrator and a packaged laptop deployment demonstrate the complete workflow.

## 1.8 Scope and non-goals

The statement proved is *Merkle membership*: knowledge of a two-element credential and a Rescue authentication path to a public root. The following are deliberately outside the scope and are discussed as limitations or future work: attribute-based selective disclosure and predicates over credential contents; binding a credential to a holder's key, nullifiers against reuse, and revocation of a single credential within a batch; on-chain proof verification; production-grade security levels; and deployment on a public Ethereum network. All blockchain operations in this work use a local Hardhat network.

The original project proposal named three techniques as inspiration: eSTARK [14], Split [15] and Ligerolight [16]. **None of their techniques is implemented in this work.** Chapter 3 discusses them as related work and Appendix F records how each proposed technique maps onto what was actually built. In particular, the prover mode named `split` in the code is an ablation of the compact commitment storage and has no relation to the Split paper's circuit partitioning.

Table 1.1 summarises the status of the principal components.

Table: Table 1.1: Status of the principal components of this work.

| Component | Status | Where |
|:--|:--|:--|
| Rescue Merkle-membership AIR (7 columns, 8-row hash cycle) | Implemented; adapted from Winterfell's Merkle example | Ch. 5, 9 |
| Leaf assertion, depth pinning, parameter pinning, canonical encodings | Implemented (fixes to the original verifier) | Ch. 8, 9 |
| Index-column blinding in the non-zero-knowledge modes | Implemented | Ch. 6 |
| Identification attack on unmasked proofs | Implemented as a test | Ch. 6 |
| Trace randomization, telescoping chunk masks, batching mask | Implemented; taken from HK24 [1] | Ch. 7 |
| Shifted mask column $m(gX)$ | Implemented; adaptation, novelty not claimed | Ch. 7 |
| Statistical HVZK of the IOP | Proved; simulator implemented and tested | Ch. 8 |
| NIZK in the random-oracle model | Argued; two steps informal | Ch. 8 |
| Soundness level (84 conjectured / 41 proven bits) | Estimated, not proved | Ch. 8 |
| Doubled-mask alternative; 100-bit parameter sets | Analysed only, not implemented | Ch. 7, 8 |
| Exact Rescue arithmetic, compact storage, FRI remainder shape | Implemented and measured | Ch. 9, 11 |
| CredentialRegistry contract and root codec | Implemented; local Hardhat network only | Ch. 9 |
| eSTARK, Split, Ligerolight techniques | Not implemented; context only | Ch. 3, App. F |
| Salted leaves, perfect HVZK, FRI folding with masks, holder binding | Future work | Ch. 13 |

## 1.9 Research approach

The work followed an empirical, measurement-first approach. The first step was not optimization but the reproduction and correction of the original measurements: the original memory figure of 35 MB proved to be the resident memory of the build tool rather than of the prover (about 3.7 MB), proof size proved to depend on the witness through the Fiat–Shamir query positions, and an earlier 20% speed-up proved to lie within millisecond rounding noise. Every subsequent change was kept only if a paired measurement established a gain, and every privacy or security claim is backed by an executable test, a proof, or an explicitly labelled analytical estimate. Chapter 4 describes the methodology in detail.

## 1.10 Structure of the thesis

Chapter 2 introduces the mathematical and cryptographic preliminaries: finite fields, Reed–Solomon codes, hash functions, Merkle trees, interactive oracle proofs, AIRs, DEEP and FRI, and the definitions of zero knowledge used later. Chapter 3 reviews the related literature thematically and identifies the research gap. Chapter 4 formalises the problem, the system and threat model, the design requirements and the research methodology. Chapter 5 presents the arithmetization of Rescue Merkle membership. Chapter 6 analyses information leakage in unmasked proofs. Chapter 7 develops the zero-knowledge construction and its parameters, and Chapter 8 analyses its security. Chapter 9 describes the implementation, including the optimizations, the verifier hardening, the Ethereum integration and the demonstrator. Chapter 10 sets out the experimental methodology and Chapter 11 the results. Chapter 12 discusses the findings against the research questions and the original objectives, and Chapter 13 concludes. The appendices collect parameter derivations, the test inventory, reproduction instructions, data provenance, interface specifications and the mapping from the original proposal to the implementation.


# 2 Preliminaries

This chapter fixes the mathematical and cryptographic background on which the rest of the thesis builds. It is not a survey; each concept is introduced because a later chapter depends on it, and the notation introduced here is used consistently thereafter (see also the Notation table in the front matter).

## 2.1 The prime field

All arithmetic in the proof system takes place in the prime field $\mathbb{F} = \mathbb{F}_p$ with

$$p = 2^{128} - 45 \cdot 2^{40} + 1. $$ (2.1)

This is the 128-bit field provided by Winterfell (`f128`). Its elements are represented as integers in $[0, p)$ and occupy 16 bytes. Two properties make it suitable for a STARK. First, $p - 1 = 2^{40}\,(2^{88} - 45)$, and since $2^{88} - 45$ is odd, the multiplicative group $\mathbb{F}^\times$ contains a cyclic subgroup of every order $2^k$ with $k \le 40$. These *two-adic* subgroups are the domains on which fast Fourier transforms (FFTs) interpolate and evaluate polynomials. Second, the field is large enough that a uniformly random element hits a fixed small set only with negligible probability, which is what makes out-of-domain sampling sound without a field extension (Section 2.7).

Every value in the credential system is one or two field elements. A Rescue digest is a pair $(x_0, x_1) \in \mathbb{F}^2$; the code and the user interface call the two coordinates *limb 0* and *limb 1*. Encodings are *canonical*: a 16-byte string is accepted as a field element only if the integer it represents is less than $p$. Chapter 9 shows that the original implementation did not enforce this.

## 2.2 Polynomials, domains and Reed–Solomon codes

Write $\mathbb{F}[X]^{<k}$ for the polynomials of degree less than $k$. For a multiplicative subgroup $H = \langle g \rangle$ of order $n$, the *vanishing polynomial* of $H$ is

$$Z_H(X) = \prod_{h \in H} (X - h) = X^n - 1, $$ (2.2)

which is zero exactly on $H$. Any function $H \to \mathbb{F}$ has a unique interpolant in $\mathbb{F}[X]^{<n}$, computed by an inverse FFT in $O(n \log n)$ operations. A *coset* $D = \omega \cdot H'$ of a larger subgroup $H'$ is used as the evaluation domain; choosing the offset $\omega$ outside $H'$ makes $D$ disjoint from $H$, and since $H \subseteq H'$, multiplication by $g$ permutes $D$, i.e. $gD = D$. Both facts are used in the zero-knowledge analysis.

The *Reed–Solomon code* of dimension $k$ on $D$ is

$$\mathrm{RS}[D, k] = \{\, (f(x))_{x \in D} : f \in \mathbb{F}[X]^{<k} \,\}, $$ (2.3)

with *rate* $\rho = k/|D|$. Its minimum distance is $|D| - k + 1$: two distinct codewords agree on at most $k - 1$ points. A function $w : D \to \mathbb{F}$ is *$\delta$-far* from the code if it differs from every codeword on at least a $\delta$ fraction of $D$. The *blowup factor* of a STARK is $|D|/n$; in this work it is 8 throughout, so an unmasked trace column of degree below $n$ is a codeword of rate $1/8$. Masking raises the degree bound and therefore the rate, which, as Chapter 7 shows, is the root of the extra cost of zero knowledge.

## 2.3 Hash functions and the random-oracle model

A cryptographic hash function maps strings of arbitrary length to fixed-length digests and is required to be *collision resistant*: no efficient adversary can find two inputs with the same digest except with negligible probability. Generic attacks find collisions in a $b$-bit digest with about $2^{b/2}$ evaluations, so a 256-bit hash offers at most 128 bits of collision resistance. The *random-oracle model* (ROM) [11] idealizes a hash function as a uniformly random function to which all parties have oracle access. Security proofs of non-interactive STARKs are carried out in this model; it is an idealization, and real hash functions are only heuristically modelled by it. The thesis is explicit about where an argument depends on it.

The system uses two hash functions, each for the job it is suited to (Table 2.1).

Table: Table 2.1: Roles of the two hash functions.

| Hash | Used for | Reason |
|:--|:--|:--|
| Rescue-XLIX (width 6) [12], [17] | The credential Merkle tree; arithmetized inside the AIR | Built from field operations: one permutation costs 8 trace rows |
| Blake3-256 [18] | The STARK's Merkle commitments and its Fiat–Shamir transcript | Fast on CPUs; 128-bit collision resistance from a 256-bit digest |

### 2.3.1 Rescue-XLIX

Rescue [12] is an arithmetization-oriented permutation designed so that both its forward and inverse rounds are low-degree polynomial relations. The instance used here, Rescue-XLIX over the 128-bit field, is inherited from Winterfell's Merkle example. Its state has width $t = 6$ field elements, of which 4 form the *rate* and 2 the *capacity*. Round $r$ maps a state $\mathbf{x} \in \mathbb{F}^6$ to

$$\mathbf{y} = M\,\mathbf{x}^{\alpha} + \mathbf{c}^{(1)}_r, \qquad \mathrm{Round}_r(\mathbf{x}) = M\,\mathbf{y}^{1/\alpha} + \mathbf{c}^{(2)}_r, $$ (2.4)

where powers are taken coordinate-wise: an S-box $x \mapsto x^{\alpha}$ with $\alpha = 5$, multiplication by a $6 \times 6$ MDS matrix $M$, addition of round constants, then the inverse S-box $x \mapsto x^{1/\alpha}$ (where $1/\alpha$ denotes $\alpha^{-1} \bmod (p - 1)$), $M$ again, and a second set of constants. The permutation consists of 7 rounds. A comment in the source records that 7 rounds were chosen to give 128-bit security with a 40% margin, computed with the round-number algorithm of the Rescue-Prime specification [17], instead of the 50% margin that specification recommends (which would need 8 rounds), primarily to simplify the AIR. This thesis takes the round count from the inherited implementation and does not re-derive it.

The inverse S-box has an exponent of about 128 bits and would be prohibitively expensive as a constraint. The key observation behind Rescue's efficiency in an AIR is that a round can be checked "from both ends": applying the forward half to the current state and the *inverse* of the second half to the next state must give the same intermediate value, and both sides then have degree $\alpha = 5$ (Chapter 5).

The hash of a fixed-length input of $\ell \le 4$ elements is computed by the sponge construction with zero-extension and *no length padding*: the input is added to the rate, the permutation is applied once, and the digest is the first two state elements. A leaf is $\mathrm{Rescue}(v_0, v_1, 0, 0)$ and an internal node is $\mathrm{Rescue}(a_0, a_1, b_0, b_1)$ for children $a, b$. Because the input lengths are fixed and distinguished by the AIR's boundary assertions (Chapter 5), the absence of padding is safe here; it would not be safe for variable-length data.

### 2.3.2 Blake3

Blake3 [18] is a general-purpose hash function based on a reduced-round ChaCha-style compression function in a Merkle-tree mode. The STARK uses its 256-bit output for all Merkle commitments to evaluation tables and to drive the Fiat–Shamir transcript (Section 2.5). Winterfell's Blake3 hasher is used unchanged. A 192-bit truncated variant exists in Winterfell and was measured in this work, but it was not adopted because it lowers collision resistance from 128 to 96 bits (Chapter 11).

## 2.4 Merkle trees

A Merkle tree [3] over $2^d$ leaves $\ell_0, \dots, \ell_{2^d - 1}$ is a complete binary tree in which every internal node is the hash of its two children. The root $\mathsf{rt}$ is a *binding commitment* to the sequence of leaves: producing two different leaf sequences with the same root requires a collision in the hash function. To show that $\ell_i$ is the $i$-th leaf, one reveals the *authentication path* $\pi_{\mathrm{path}} = (u_1, \dots, u_d)$ of the $d$ siblings on the way from the leaf to the root. The verifier recomputes

$$\mathsf{a}_0 = \ell_i, \qquad \mathsf{a}_{j} = \begin{cases} \mathrm{Rescue}(\mathsf{a}_{j-1}, u_j) & \text{if } b_j = 0,\\ \mathrm{Rescue}(u_j, \mathsf{a}_{j-1}) & \text{if } b_j = 1,\end{cases} \qquad j = 1,\dots,d, $$ (2.5)

where $b_j$ is the $j$-th least significant bit of the index $i$, and accepts if $\mathsf{a}_d = \mathsf{rt}$. Figure 2.1 illustrates a depth-3 example.

![Figure 2.1: A depth-3 Merkle tree. The holder of $v_2$ recomputes the highlighted nodes from its leaf and the three siblings of its authentication path.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/diagrams/merkle_path.png){width=6.0in}

A Merkle tree is binding but *not hiding*: the root is a deterministic function of the leaves, so anyone who can guess a leaf can test the guess. Two uses of Merkle trees appear in this thesis and must not be confused. The *credential tree* is built by the issuer with Rescue; its root is the public statement. The *commitment trees* are built by the STARK prover with Blake3 over rows of evaluation tables; they are internal to the proof. Winterfell opens several leaves of a commitment tree at once with a *batch multiproof*, which shares common internal nodes between the authentication paths.

## 2.5 Proof systems

### 2.5.1 Relations, completeness and soundness

An NP relation $\mathcal{R}$ is a set of pairs $(x, w)$ of a public *statement* $x$ and a secret *witness* $w$. A proof system for $\mathcal{R}$ is *complete* if an honest prover holding $(x, w) \in \mathcal{R}$ always convinces the verifier, and *sound* if, for $x$ with no witness, no prover convinces the verifier except with small probability, the *soundness error*. A *proof of knowledge* (or *argument of knowledge*, when soundness holds only against efficient provers) additionally guarantees that a convincing prover "knows" a witness, in the sense that one can be extracted from it. Security levels are expressed in bits: a level of $\lambda$ bits means a soundness error of about $2^{-\lambda}$.

### 2.5.2 Interactive oracle proofs and their compilation

STARKs are built from *interactive oracle proofs* (IOPs) [19]. In each round the prover sends an *oracle*, a function the verifier may query at chosen points rather than read in full, and the verifier replies with public random coins. The BCS transformation [19] compiles a public-coin IOP into a non-interactive argument in the random-oracle model: each oracle is replaced by a Merkle commitment to its evaluation table, each verifier message by a hash of the transcript so far (the Fiat–Shamir heuristic [20]), and each oracle query by a Merkle opening. Chiesa and Yogev [21] give a systematic treatment of this compilation and its security.

### 2.5.3 Zero knowledge

Zero knowledge [5] requires that whatever the verifier sees can be produced without the witness. The definitions used in this thesis are the following.

**Definition 2.1** (Verifier's view). For an IOP and a pair $(x, w) \in \mathcal{R}$, the *view* of the honest verifier consists of its random coins, the prover's non-oracle messages, and the answers to its oracle queries.

**Definition 2.2** (Honest-verifier statistical zero knowledge). An IOP for $\mathcal{R}$ is *honest-verifier $\epsilon$-statistical zero knowledge* if there exists an efficient simulator $\mathcal{S}$ such that, for every $(x, w) \in \mathcal{R}$, the view of the honest verifier is within statistical distance $\epsilon$ of $\mathcal{S}(x)$. It is *perfect* if $\epsilon = 0$.

**Definition 2.3** (Non-interactive zero knowledge in the ROM, informal). A non-interactive argument in the ROM is *zero knowledge* if there exists a simulator that, given only $x$ and the ability to program the random oracle, outputs proofs whose distribution, jointly with the oracle, is indistinguishable from real proofs to any adversary making at most $q$ oracle queries.

Honest-verifier zero knowledge of the IOP does not by itself imply zero knowledge of the compiled argument: the Merkle commitments of the BCS transformation are binding but not hiding, so the hashes of unopened rows may leak information unless the committed rows carry enough entropy or the leaves are salted. This distinction is central to Chapter 8.

## 2.6 Algebraic intermediate representations

An *algebraic intermediate representation* (AIR) [9] describes a computation as an *execution trace*, a table $T \in \mathbb{F}^{n \times w}$ of $n$ rows (steps) and $w$ columns (registers), together with two kinds of polynomial constraints:

* **Transition constraints** $C_j(\mathbf{t}, \mathbf{t}') = 0$, which relate each row $\mathbf{t}$ to the next row $\mathbf{t}'$ and must hold for every consecutive pair of rows (all but the last);
* **Boundary assertions**, which fix the value of a column at particular rows, for example the public output in the last row.

Constraints may refer to *periodic columns*: fixed public sequences, such as round constants, that repeat with a period dividing $n$. They are interpolated like trace columns and evaluated alongside them.

To prove that a trace satisfies the AIR, the prover identifies the rows with the elements of a subgroup $H = \langle g \rangle$ of order $n$, interpolates each column to $T_i \in \mathbb{F}[X]^{<n}$, and observes that a transition constraint holds on all relevant rows exactly when the polynomial $C_j(T(X), T(gX))$ vanishes on the corresponding subset of $H$, i.e. is divisible by the vanishing polynomial $Z_j$ of that subset. Combining all constraints with random coefficients $\alpha_j$ gives the *composition quotient*

$$\mathcal{Q}(X) = \sum_j \alpha_j \,\frac{C_j\big(T(X),\, T(gX)\big)}{Z_j(X)}, $$ (2.6)

which, except with small probability over the $\alpha_j$, is a polynomial of bounded degree if and only if every constraint holds. Boundary assertions contribute analogous terms $(T_i(X) - y)/(X - g^{r})$ for an assertion that column $i$ equals $y$ in row $r$. The degree of $\mathcal{Q}$ is governed by the constraint degrees: a constraint of degree $e$ in the trace yields a numerator of degree about $e(n-1)$.

## 2.7 DEEP-ALI and FRI

The STARK protocol used by Winterfell, and in this thesis, follows the DEEP-ALI paradigm [22], [10]. Its rounds are:

1. **Trace commitment.** The prover evaluates every trace column on $D$ (the *low-degree extension*, LDE) and commits to the rows with a Merkle tree.
2. **Composition commitment.** From the transcript the verifier draws the coefficients $\alpha_j$; the prover computes $\mathcal{Q}$, splits it into polynomials of degree below $n$, evaluates them on $D$ and commits.
3. **Out-of-domain sampling.** The verifier draws a point $z$ outside $D$ and $H$; the prover sends the values of all trace polynomials at $z$ and $gz$ and of the composition pieces at $z$. The verifier checks equation (2.6) at $z$ directly from these values.
4. **DEEP composition.** The verifier draws weights, and the prover forms the *DEEP polynomial* (2.7) below, which is a polynomial of low degree if and only if the claimed out-of-domain values are correct, since each numerator vanishes at the point it is divided by.

$$B(X) = \sum_i a_i\,\frac{T_i(X) - T_i(z)}{X - z} + \sum_i a'_i\,\frac{T_i(X) - T_i(gz)}{X - gz} + \sum_j c_j\,\frac{Q_j(X) - Q_j(z)}{X - z}. $$ (2.7)

5. **Low-degree test.** The prover proves, with FRI, that $B$ is close to a polynomial of the claimed degree, and the verifier spot-checks the relation between $B$ and the committed rows at $s$ random positions.

**FRI** [23] proves proximity to a Reed–Solomon code by repeated *folding*. Writing $f(X) = f_e(X^2) + X f_o(X^2)$, a random challenge $\beta$ defines $f'(Y) = f_e(Y) + \beta f_o(Y)$ on the squared domain, halving both the degree bound and the domain; a *folding factor* $\kappa$ generalizes this to $\kappa$ pieces at once. After several folding rounds the prover sends the remaining low-degree *remainder* polynomial in the clear, and the verifier checks consistency between consecutive layers at the query positions. If the original degree bound is already small, the prover can send the polynomial itself as the remainder: there are then no folding layers, and the verifier's only check is that the explicit polynomial agrees with the committed values at the queried positions. This degenerate case is central to both the optimized and the zero-knowledge modes of this thesis.

**Soundness levels.** Deployed systems usually choose the number of queries from a *conjectured* soundness bound. In the form used by Winterfell, following ethSTARK [24], with $s$ queries, blowup $\beta$, grinding $\gamma$ bits and a field of $b$ bits,

$$\lambda_{\mathrm{conj}} = \min\big(s \log_2 \beta + \gamma,\; b - \log_2 |D|\big) - 1, $$ (2.8)

further capped by the collision resistance of the commitment hash. The query term reflects the conjecture that each query of a rate-$1/\beta$ code catches a far function with probability about $1 - 1/\beta$; the field term bounds the probability of an unlucky out-of-domain sample. *Proven* bounds are lower: they follow from round-by-round soundness theorems in the *unique-decoding regime* (UDR) and the *list-decoding regime* (LDR) [25], and Winterfell implements estimators for both. Block et al. [26] analyse the Fiat–Shamir security of FRI, and Block and Tiwari [27] show that provable non-interactive security can lie 21 to 63 bits below the conjectured value for deployed parameters. This thesis therefore always reports all three numbers: conjectured, proven LDR and proven UDR.

## 2.8 Ethereum, smart contracts and gas

Ethereum [2] is a replicated state machine whose state is a mapping from 20-byte addresses to accounts. *Contract accounts* hold code for the Ethereum Virtual Machine (EVM) and persistent storage organised in 32-byte words; Solidity [28] is the dominant high-level language for this code. A *transaction* signed by an externally owned account invokes a contract function and is executed by every node. Execution is metered in *gas*: each EVM operation has a fixed cost, and writing a fresh storage word is among the most expensive operations. Contracts emit *events*, log entries that are not readable by contracts but are recorded in transaction receipts and indexed by clients, which makes them a cheap audit trail.

Two properties of Ethereum matter for this thesis. First, it provides an append-only, publicly verifiable record of which root an issuer published and when, without the issuer having to remain online. Second, on-chain computation is expensive: verifying a STARK of tens of kilobytes in the EVM would cost orders of magnitude more gas than storing and reading a 32-byte root. The design in this thesis therefore uses Ethereum only as a *trust anchor* for the root and performs all proving and verification off-chain. Development and all experiments use Hardhat [29], which runs a local Ethereum network with pre-funded, publicly known test accounts, and ethers.js [30] as the client library.


# 3 Literature Review and Research Gap

This chapter situates the work in five bodies of research: blockchain-anchored credential verification, privacy-preserving credentials, zero-knowledge proof systems, zero knowledge and soundness in FRI-based STARKs, and the efficiency techniques that motivated the original project proposal. The review is organised by theme rather than by paper. For each theme it asks what problem the literature solves, under which assumptions, and what it leaves open for the setting of this thesis: a transparent, zero-knowledge proof of membership in an Ethereum-anchored credential batch, built on an existing STARK library and evaluated rigorously. The chapter ends with a comparison of approaches and a precise statement of the research gap.

## 3.1 Blockchain-anchored credential verification

The use of blockchains to verify educational and professional credentials is a mature application area. Rustemi et al. [4] review blockchain-based systems for academic certificate verification systematically. The dominant architecture they identify stores a hash of each certificate, or a Merkle root of a batch, on a public or consortium ledger and keeps the documents themselves off-chain; verification compares a presented document with the anchored digest. The ledger replaces the issuer as the online authority, which removes a single point of failure and makes revocation or reissuance publicly visible. The W3C Verifiable Credentials Data Model [31] standardises how credentials, issuers, holders and proofs are represented and exchanged, but deliberately leaves the choice of proof mechanism open.

Anchoring a digest on-chain while computing off-chain is a general pattern beyond credentials. Gu and Nawab's zk-Oracle [32], for example, provides trusted off-chain computation and storage for decentralised applications, with on-chain commitments to the results. The rationale is economic: storage and computation on Ethereum are metered in gas [2], so on-chain state should be small and on-chain computation rare.

The privacy limitation of this architecture follows directly from the verification procedure. To check a document against an anchored hash, the verifier must see the document; to check membership against an anchored Merkle root, it must see the leaf, its path and its index. Hashing the credential before anchoring hides its contents from the public, but not from the verifier, and not the *identity* of the credential from anyone who can recompute leaves. The systems reviewed in [4] therefore provide integrity and availability, not unlinkability or minimal disclosure. This thesis keeps the anchoring architecture, a Merkle root in a minimal contract, and replaces the disclosing verification step with a zero-knowledge proof.

## 3.2 Privacy-preserving credentials

Privacy for credentials has a long cryptographic history, and three lines of work are relevant.

**Signature-based anonymous credentials.** Camenisch and Lysyanskaya [33] introduced signature schemes with efficient protocols that allow a holder to prove possession of a signature on committed attributes without revealing the signature or the attributes. Coconut [34] extends this line to threshold issuance and selective disclosure designed for distributed ledgers. These schemes support expressive statements over attributes and per-credential revocation mechanisms, but they rest on number-theoretic assumptions, RSA-type or pairing-based, and require the issuer to hold signing keys and to issue each credential interactively. They do not fit an issuer who wishes simply to publish one commitment to a batch.

**Zero-knowledge membership with SNARKs.** Zerocash [7] popularised the pattern used in this thesis: a coin (here, a credential) is a leaf of a Merkle tree whose root is public, and the owner proves in zero knowledge that it knows an opening of some leaf, without revealing which. Zerocash used a pairing-based SNARK with a trusted setup. zk-creds [8] generalises the idea to anonymous credentials built from general-purpose zkSNARKs and existing identity documents, so that issuers need not hold special signing keys. These systems achieve very small proofs and fast verification, but they inherit the trusted setup and the pairing assumptions of their proof systems.

**Aggregation over Merkle trees.** Kuznetsov et al. [35] propose a mechanism that aggregates zero-knowledge proofs over Merkle trees and evaluate it on Ethereum block data. Their concern is the efficiency of verifying many proofs; individual membership privacy against a batch-aware verifier is not the subject of that work.

Across these lines, the membership statement itself is well understood. What differs is the proof system and therefore the trust assumptions: signature-based schemes need issuer keys and number-theoretic assumptions, and SNARK-based schemes need a structured reference string. A transparent alternative removes the latter, at the cost of larger proofs and, as this thesis shows, a zero-knowledge property that must be added deliberately.

## 3.3 Zero-knowledge proof systems: from trusted setup to transparency

The theory of zero knowledge begins with Goldwasser, Micali and Rackoff [5]. For practical systems, the relevant distinction is how the proof system obtains its succinctness and what that costs in trust.

**Pairing-based SNARKs.** Groth16 [6] gives the shortest known pairing-based proofs, three group elements, with verification by a constant number of pairings. Its structured reference string is specific to a circuit and must be generated by a trusted party or a multi-party ceremony. PLONK [36] replaces the circuit-specific setup with a universal and updatable one, and its permutation argument over Lagrange bases has become a template for many later systems; the telescoping style of masking quotient chunks used in Chapter 7 descends from it via [1]. Both rely on pairing-friendly elliptic curves and knowledge-type assumptions, and neither is believed to be post-quantum.

**Transparent hash-based arguments.** Ben-Sasson et al. introduced STARKs [9], [10]: interactive oracle proofs over Reed–Solomon codes, compiled into non-interactive arguments by Merkle commitments and the Fiat–Shamir transformation [20], [19]. Their security rests on collision-resistant hashing in the random-oracle model [11], their setup consists of public parameters only, and their prover runs in quasi-linear time. The low-degree test FRI [23], the out-of-domain sampling technique DEEP [22] and proximity gaps for Reed–Solomon codes [37] supply the soundness analysis. Aurora [38] gave transparent succinct arguments for rank-1 constraint systems, built on univariate IOPs with zero-knowledge masking. Chiesa and Yogev [21] provide a comprehensive textbook treatment of building cryptographic proofs from hash functions.

Table 3.1 contrasts the two families on the properties that matter for credential membership.

Table: Table 3.1: Pairing-based SNARKs and hash-based STARKs for a membership statement.

| Property | Pairing-based SNARK (e.g. Groth16 [6]) | Hash-based STARK [9], [10] |
|:--|:--|:--|
| Setup | Trusted, circuit-specific or universal | Transparent (public coins only) |
| Cryptographic assumption | Pairings, knowledge assumptions | Collision-resistant hashing; random-oracle model |
| Post-quantum plausibility | No | Plausible |
| Proof size | Hundreds of bytes | Tens of kilobytes |
| Prover cost driver | Multi-scalar multiplications, FFTs | FFTs and hashing over a small field |
| Zero knowledge | Built into the construction | Must be added by masking |
| Hash inside the statement | Costly unless arithmetization-oriented | Costly unless arithmetization-oriented |

For an issuer publishing roots on a public ledger, transparency has a concrete benefit: no party, including the issuer, holds a secret that would allow it to forge membership proofs for credentials it never issued. The cost, larger proofs, is borne once per presentation by an off-chain verifier, which this thesis argues is acceptable.

## 3.4 Soundness of deployed STARKs

The security of a deployed STARK depends on how its parameters are chosen. The ethSTARK documentation [24] sets parameters from a *conjectured* bound in which each query contributes $\log_2$ of the blowup factor in bits, together with optional proof-of-work grinding; Winterfell implements this formula, with a field-size term and a cap at the commitment hash's collision resistance (Section 2.7). Provable analyses are more conservative. Block, Garreta, Katz, Thaler, Tiwari and Zając [26] analyse the Fiat–Shamir security of FRI and related SNARKs, and Block and Tiwari [27] quantify the concrete security of non-interactive FRI, showing that provable security can be 21 to 63 bits below the conjectured value for deployed parameter sets. Atapoor, Delpech de Saint Guilhem and Al Kindi [25] state round-by-round soundness theorems for DEEP-ALI with FRI in the unique- and list-decoding regimes; Winterfell's proven-security estimator implements them.

Two lessons follow for this thesis. First, a security level must be reported with its regime: a "100-bit" conjectured level and a 40-bit provable level describe the same parameters. Second, protocol modifications, such as masking, change the code rate on which these estimates depend, so the estimates must be recomputed rather than inherited. Chapter 8 does both and is explicit that the estimates for the modified protocol are argued to apply, not proved.

## 3.5 Zero knowledge for FRI-based STARKs

Zero knowledge in univariate IOPs is obtained by masking: committed polynomials are randomized so that the evaluations the verifier sees are distributed independently of the witness, while the polynomial identities the verifier checks still hold. Aurora [38] introduced masking for its univariate sumcheck and low-degree test. Translating such masking correctly to FRI-based STARKs has proved subtle.

Haböck's summary of the FRI low-degree test [39] is a widely used tutorial. Haböck and Al Kindi [1] later revisited zero knowledge for FRI-based STARKs and noted that an earlier version of that tutorial misinterpreted the role of the batching mask: because FRI folding also folds the trace randomizers, a mask on the *batched* polynomial is essential, committed before the batching randomness is drawn. Their note reports gaps in the zero-knowledge treatment of several production codebases (Plonky2, RISC Zero and Triton), which have since been patched, and identifies the decomposition of the quotient polynomial as a recurring source of errors. Their recipe consists of four parts:

1. witness (trace) polynomials randomized outside the trace domain, $\hat w = w + v_H\, r$ (their Protocol 1);
2. a batching mask $R$ with $|H| + h - 1$ coefficients, committed before the batching randomness, so that the batched polynomial is independent of the witness (their Protocol 2, Lemma 2 and Remark 3);
3. three ways of decomposing the quotient. The FFT-type split needs witness masks of size $2d(e\,n_F + n_D) + n_D$ (their eq. (3)); the canonical and Lagrange splits use PLONK-style telescoping masks [36] with witness masks $2(e\,n_F + n_D) \le h \le |H|$ (their eq. (10)), where $e$ is the extension degree, $n_F$ the number of out-of-domain points, $n_D$ the number of FRI queries, and the factor 2 accounts for the evaluation of each trace polynomial at both $x$ and $gx$;
4. perfect honest-verifier zero knowledge of each resulting IOP (their Theorems 4, 6, 7 and 8).

They also observe that when $h \ll |H|$ the evaluation domain need not grow (their Section 5).

Two features of this recipe are decisive for the present work. First, the bound $h \le |H|$ and the remark that $D$ can be kept assume that the trace is long compared with the number of queries. A credential batch of 128 entries gives a Rescue trace of only $n = 64$ rows, while about 37 queries are needed after masking; with the factor 2, the masks would need about 110 coefficients, exceeding $|H|$. The short-trace regime is therefore exactly where the recipe's assumptions fail, and Chapter 7 develops an adaptation for it. Second, [1] treats the IOP; it states that honest-verifier zero knowledge suffices for the final non-interactive proof but does not prove that step. A full proof of non-interactive zero knowledge for a compiled STARK with unsalted Merkle leaves therefore does not exist in the literature this thesis builds on, and Chapter 8 identifies the gap rather than filling it.

Atapoor et al. [25] provide the complete counterpart for a different statement: a zero-knowledge STARK-based signature scheme from the RPO permutation, with DEEP-ALI and the BCS transformation in the random-oracle model, Blake3 as the hash, and parameter sets reported at 113 and 122 bits. Their work demonstrates that a fully specified zero-knowledge STARK is practical, and their soundness theorems underpin the proven estimates used here.

## 3.6 Arithmetization-oriented hashing

The cost of a Merkle-membership proof is dominated by the hash function evaluated inside the statement. Bitwise hashes such as SHA-256 require tens of thousands of constraints per invocation in arithmetic constraint systems. Arithmetization-oriented hashes are designed instead from field operations. Rescue [12] alternates low-degree power maps $x^\alpha$ and their inverses with MDS layers, so that each round is a degree-$\alpha$ relation between consecutive states; Rescue-Prime [17] standardises the construction and its round-number algorithm. Poseidon [40] uses partial S-box layers to reduce cost further, and is widely deployed in SNARK systems. The present work inherits Rescue-XLIX with 7 rounds from Winterfell's Merkle example; one hash costs 8 rows of a 7-column trace. This choice, more than any property of the proof system, explains the small size and fast proving of the statement in this thesis, and it is the main reason why numerical comparisons with systems that prove SHA-256 paths are not meaningful (Section 11.10).

## 3.7 Techniques named in the project proposal

The approved proposal for this project named three techniques as inspiration. A thesis must state clearly how they relate to the work, because none of them is implemented here.

**eSTARK** [14] extends STARKs with arguments, lookup, permutation and connection arguments, through an extended AIR. These arguments serve statements with tables or permutations. The Merkle-path statement is a fixed sequence of hash rounds and conditional swaps with no lookups or permutations, so plain AIR suffices; adding an auxiliary trace segment would introduce a second commitment round for no benefit.

**Split** [15] reduces SNARK prover memory by partitioning a large circuit into components connected by hash circuits. Applied to this statement, splitting the proof into one STARK per path segment would divide peak memory roughly by the number of segments but multiply proof size and verification time by about the same factor, which conflicts with the efficiency objectives at the sizes studied. The memory reduction actually achieved here comes from *compact commitment storage*, discarding and recomputing the lowest Merkle levels of the prover's commitment trees (Chapter 9). This is a hash-based memory saving in the general spirit of Split, but not its technique. The prover mode called `split` in the code base is an ablation of compact storage and should not be confused with the Split paper.

**Ligerolight** [16] is an IOP-based zero-knowledge argument with a batch zero-knowledge inner-product argument, benchmarked on a Merkle authentication path; its abstract reports a tree with 32 leaves and a proof of about 131 KB. Its batch inner-product argument exists because Ligero's linear and quadratic tests reduce to inner products, a structure that an AIR does not have. The generic ideas it shares with STARKs, hashing all evaluations at a position into one Merkle leaf, one low-degree test for many polynomials, and compressed multi-openings, are already present in Winterfell's design. Ligerolight's benchmark uses SHA-256 inside the statement, which makes its numbers incomparable with a Rescue-based statement.

Appendix F maps each proposed technique onto what was built. The accurate description of this work is *a transparent STARK with AIR, compact commitment storage, batched openings through Merkle multiproofs and DEEP composition, and a measured FRI configuration*, together with a zero-knowledge mode.

## 3.8 Evaluation methodology

Performance claims in the applied zero-knowledge literature are often reported as single measurements or means of a few runs, on heterogeneous hardware, for statements of different size. Such numbers support order-of-magnitude comparisons at best. Two methodological tools address this within a single study. *Paired designs* run the configurations under comparison in alternating order on the same machine, so that slow drift and background load affect them alike. *Bootstrap confidence intervals* [41] quantify the uncertainty of a median difference without distributional assumptions. This thesis adopts both (Chapter 10) and reports a difference as established only when its 95% interval excludes zero. It also distinguishes resident memory, which at the sizes studied is dominated by the program image, from the peak heap held by the proving algorithm, which earlier project measurements had conflated.

## 3.9 Synthesis and research gap

Table 3.2 compares the approaches discussed in this chapter with the work of this thesis along the dimensions that define the problem.

Table: Table 3.2: Positioning of this work. Entries for other systems are restricted to properties stated in the cited works.

| Approach | Membership privacy | Setup | Assumptions | Zero-knowledge status for STARKs | Evaluation against a baseline |
|:--|:--|:--|:--|:--|:--|
| Anchored digest or root [4] | No | None | Hashing | n/a | n/a |
| CL / Coconut credentials [33], [34] | Yes | Issuer keys | RSA / pairings | n/a | n/a |
| Zerocash, zk-creds [7], [8] | Yes | Trusted SRS | Pairings | n/a | n/a |
| HK24 recipe [1] | (generic) | Transparent | Hashing, ROM | Perfect HVZK of the IOP; assumes $h \ll \lvert H\rvert$ | Not measured |
| RPO-STARK signatures [25] | (different statement) | Transparent | Hashing, ROM | Complete ZK STARK | Parameter sets reported |
| Ligerolight [16] | Yes (zero knowledge) | Transparent | Hashing | Different proof system | Single system |
| **This thesis** | **Yes** | **Transparent** | **Hashing, ROM** | **Statistical HVZK proved; NIZK argued; short traces** | **Paired, original vs optimized vs ZK** |

The review establishes that the components needed for a transparent, zero-knowledge credential membership proof exist in the literature: the membership pattern [7], the STARK machinery [10], [23], [22], arithmetization-oriented hashing [12] and a careful zero-knowledge recipe [1]. It also establishes four gaps, which define the contribution of this thesis.

1. **No demonstrated risk in the credential setting.** The literature warns that STARK libraries do not randomize their outputs, but we did not find a study that demonstrates what an unmasked STARK *membership* proof reveals, and to whom, in a credential setting where the issuer knows the whole batch.
2. **No account of instantiating the recipe on an existing library.** The recipe of [1] is stated abstractly. We did not find an element-by-element account of how it is instantiated on the public interfaces of an existing STARK library, without forking it, together with the engineering consequences.
3. **The short-trace regime is unaddressed.** The recipe's mask bound and its remark on keeping the evaluation domain assume $h \ll |H|$. For realistic credential batches this assumption fails, and how to keep the domain small in that regime has not been examined.
4. **No measured cost against an optimized baseline.** The overhead of zero knowledge for STARK membership proofs has not, to our knowledge, been measured against both the original and an optimized non-zero-knowledge prover with paired statistics and scaling across tree depths.

The contribution of this thesis is an *instantiation, analysis and evaluation* that addresses these four gaps for one concrete statement. It is not a new zero-knowledge technique, and it does not claim to advance the provable security of STARKs.


# 4 Problem Formulation, System Model and Methodology

This chapter makes the problem of Chapter 1 precise. It defines the parties and their interactions, the relation that is proved, the security goals and the adversaries against which they must hold, and the design requirements that follow. It then justifies the principal design decisions against their alternatives and describes the research methodology used throughout the thesis.

## 4.1 Parties and workflow

The system involves three parties and one shared component (Figure 4.1).

![Figure 4.1: System architecture. The issuer publishes the batch root to the CredentialRegistry contract and gives each holder its credential and path off-chain. The verifier reads the root from the contract, fixes the depth and proof parameters itself, optionally issues a session identifier, and verifies the proof off-chain.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/research_publications/paper_1/figures/fig_architecture.png){width=6.2in}

* The **issuer** generates a batch of $2^d$ credentials $v^{(j)} = (v^{(j)}_0, v^{(j)}_1) \in \mathbb{F}^2$, computes the leaves $\ell_j = \mathrm{Rescue}(v^{(j)}_0, v^{(j)}_1, 0, 0)$, builds the Rescue Merkle tree, publishes its root $\mathsf{rt}$ to the registry contract, and delivers to each holder its credential, its index and its authentication path through a private channel. In the implementation each credential component is a uniformly random 64-bit value, so each credential carries 128 bits of entropy.
* The **CredentialRegistry** contract on Ethereum stores the current root as a single 32-byte value, accepts updates only from the issuer's address, and emits an event for every update. It performs no proof verification.
* The **holder** keeps its witness private and, when asked, produces a proof that it knows a credential and path leading to the root.
* The **verifier** reads the root from the contract, fixes the tree depth and every proof parameter from its own configuration, never from the proof, may issue a fresh session identifier $\sigma$ that the proof must be bound to, and verifies the proof off-chain.

The workflow is: (1) issuance and publication of the root; (2) delivery of witnesses; (3) on request, proof generation by the holder; (4) retrieval of the root and verification by the verifier. Steps (1) and (4) touch the blockchain; steps (2) and (3) do not. Publishing a new root replaces the old one, and proofs for the old batch then fail.

## 4.2 The relation

Let $\mathbb{F}$ be the field of equation (2.1). For public inputs $(\mathsf{rt}, d, \sigma)$ the relation proved is

$$\mathcal{R} = \Big\{ \big( (\mathsf{rt}, d, \sigma),\, (v, i, \pi_{\mathrm{path}}) \big) \;:\; \mathrm{Root}_d(\ell_v, i, \pi_{\mathrm{path}}) = \mathsf{rt} \Big\}, $$ (4.1)

where $\ell_v = \mathrm{Rescue}(v_0, v_1, 0, 0)$, $0 \le i < 2^d$, and $\mathrm{Root}_d$ recomputes the root from the leaf, the bits of $i$ and the $d$ siblings as in equation (2.5). Three features of this definition matter later.

1. The depth $d$ is part of the *statement*, not of the witness. A proof for a shorter path would prove that some internal node, rather than a leaf, is in the tree; Chapter 9 shows that the original verifier did not fix $d$.
2. The leaf is constrained to be the hash of a two-element credential *zero-extended* to the rate. Without this, the two children of an internal node would also pass as a "credential", since an internal node is the hash of four elements. The original AIR lacked this constraint.
3. The session identifier $\sigma$ does not change the relation. It enters the Fiat–Shamir transcript, so a proof made for one session fails in every other.

## 4.3 Security goals

The goals are stated informally here and formalised in Chapter 8.

**Completeness.** An honest holder with a witness for $(\mathsf{rt}, d, \sigma)$ is always accepted.

**Soundness (knowledge soundness).** A prover that does not know a witness must be rejected, even if it chooses every byte of the proof adversarially. In particular, it must not be able to influence the verifier's parameters, choose the tree depth, or exploit non-canonical encodings or malformed proofs.

**Zero knowledge.** The verifier must learn nothing beyond membership, *even though it sees the entire proof and knows the entire batch*: all $2^d$ credentials and their positions. This covers the issuer acting as a verifier, and verifiers who collude and pool their views.

**Unlinkability.** Two proofs by the same holder must not be linkable to each other, which requires fresh randomness for every proof.

**Replay resistance.** A proof presented to one verifier session must not be accepted in another. This is achievable only if verifiers issue fresh session identifiers.

## 4.4 Threat model

The adversaries considered are the following.

* **Malicious prover.** Any party, without a witness, who attempts to produce an accepting proof. It may choose all proof bytes, including declared parameters and length prefixes, and may query the hash function a large number of times.
* **Curious, batch-aware verifier.** The issuer, or any verifier who has obtained the batch, who follows the protocol but analyses everything it receives in order to identify the holder. This adversary is strong: it knows every candidate witness except the holder's choice among them.
* **Colluding verifiers.** Several verifiers who compare the proofs they have received to link a holder's presentations.
* **Replaying third party.** An observer who obtains a proof and presents it elsewhere.

The adversary is modelled as making at most $q$ queries to the hash function, which is idealised as a random oracle where the analysis requires it. **Out of scope** are timing, cache and other side channels on the prover; compromise of the holder's device or of the issuer's signing key; selective disclosure of attributes; binding a credential to a holder's key; one-time use; and revocation of a single credential within a batch. The issuer is trusted to include only genuine credentials in its batch and to protect the key that controls the registry.

## 4.5 Design requirements

Table 4.1 derives the design requirements from the goals and the threat model, and names where each is met.

Table: Table 4.1: Design requirements and where they are addressed.

| ID | Requirement | Derived from | Addressed in |
|:--|:--|:--|:--|
| DR1 | No trusted setup; only public parameters | Transparency | Ch. 2, 7 |
| DR2 | Every value the verifier observes is independent of the witness | Zero knowledge vs. batch-aware verifier | Ch. 6, 7, 8 |
| DR3 | Fresh randomness per proof | Unlinkability | Ch. 7, 9 |
| DR4 | Verifier fixes depth and all proof parameters | Soundness | Ch. 8, 9 |
| DR5 | Leaf constrained to be a zero-extended two-element credential | Soundness | Ch. 5 |
| DR6 | Canonical encodings; malformed proofs rejected without crashing | Soundness, availability | Ch. 9 |
| DR7 | Optional session binding through the transcript | Replay resistance | Ch. 5, 8 |
| DR8 | On-chain state limited to the root; issuer-only updates; auditable history | Trust anchor | Ch. 9 |
| DR9 | Proving and verification in milliseconds on a laptop core for 128 credentials | Usability | Ch. 11 |
| DR10 | Every performance claim backed by a paired measurement with a confidence interval | Scientific validity | Ch. 10, 11 |
| DR11 | Every security claim labelled as proved, argued, estimated or tested | Research integrity | Ch. 8 |

## 4.6 Principal design decisions

The design involves several decisions with credible alternatives. They are recorded here with their rationale and trade-offs, so that later chapters can refer to them.

**Off-chain verification.** The alternative, verifying the STARK in an Ethereum contract, would make the chain enforce validity but would cost far more gas than storing and reading a 32-byte root, since the proof is tens of kilobytes and its verification involves thousands of hash evaluations. Because the verifier in a credential check is an off-chain party with its own computing resources, the chain's role reduces to providing an agreed, tamper-evident root. Publishing a root costs one storage write and one event (Section 11.9).

**A STARK library rather than a new prover.** Winterfell [13] provides a production-quality STARK prover and verifier with public extension points for AIRs, trace storage and constraint commitments. Writing a prover from scratch would multiply the engineering effort and the risk of soundness errors. The decision was to use Winterfell 0.13.1 unchanged for the non-zero-knowledge modes.

**Building zero knowledge on public crates rather than forking.** Winterfell's top-level `Prover::generate_proof` is a fixed sequence with no extension point for additional committed polynomials, a masked batched polynomial or the omission of the composition opening at $gz$. Two options existed: fork the library and patch its prover, verifier and proof format, or implement a separate protocol on its public crates (field arithmetic, FFT, Merkle trees, random coin and the `Air` trait). The second option was chosen. It leaves the reference modes untouched and byte-identical, avoids maintaining a fork, and makes the zero-knowledge protocol self-contained and auditable, at the cost of reimplementing the prover loop, the verifier and the proof format, and of forgoing library features such as FRI folding in the zero-knowledge mode. A move to a different framework such as Plonky3 was considered and rejected, because no limitation of Winterfell blocked the construction and a port would have required rewriting the AIR and the arithmetic.

**Rescue in the statement, Blake3 for commitments.** The credential tree hash appears inside the AIR and must therefore be arithmetization-oriented; the commitment hash is computed natively and should be fast. A smaller field with an arithmetization-oriented hash designed for it (for example the 64-bit field $2^{64} - 2^{32} + 1$) would likely speed up FFTs, but would require replacing Rescue, rewriting the AIR and changing the root format; it is recorded as future work.

**Sending the batched polynomial in full.** At the sizes studied, the DEEP polynomial has at most a few hundred coefficients. Sending it explicitly removes the FRI folding layers, their Merkle trees and their per-query interpolation, and in the zero-knowledge mode removes the need to argue about the zero knowledge of folded layers. The cost is that proof size grows linearly with the trace length, so the construction is not succinct; this is acceptable up to depth 63 and is a limitation beyond it.

## 4.7 Research methodology

The research combined four kinds of evidence, and the thesis labels every claim with the kind that supports it.

1. **Proof.** Mathematical arguments with explicit assumptions, used for completeness and honest-verifier zero knowledge (Chapter 8).
2. **Argument and estimate.** Structured but informal reasoning, and analytical estimates from published formulas, used for soundness, non-interactive zero knowledge and the parameter analysis. These are labelled as such and never presented as theorems.
3. **Executable tests.** Automated tests that exercise both positive and adversarial cases: the identification attack, the simulator, mask transport between holders, corruption sweeps and protocol-level negative cases (Appendix B). Tests are evidence, not proofs.
4. **Measurement.** Paired, core-pinned benchmarks with bootstrap confidence intervals (Chapter 10).

The work proceeded iteratively (Figure 4.2). It began by reproducing the original implementation and correcting its measurement method, because the original figures were found to be unreliable: the reported 35 MB peak memory was the build tool's resident memory carried across `exec` rather than the prover's (about 3.7 MB); proof size varied with the witness through the Fiat–Shamir query positions, so single-witness sizes were not comparable; and a reported 20% speed-up was within the millisecond rounding of single cold runs. Profiling then located the cost (the Rescue constraints), optimizations were introduced one at a time and kept only if a paired measurement established a gain, the verifier was hardened against adversarial inputs, and the zero-knowledge mode was added after the leakage had been demonstrated. Evaluation and the demonstrator came last, and results fed back into the design: changes without an established gain, such as a larger FRI folding factor, were reverted.

![Figure 4.2: Project workflow. Each optimization and claim is checked by measurement or by a test before it is kept.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/diagrams/workflow.png){width=6.4in}

Three principles guided the work. *Measurement before optimization*: no change was made to improve a number that had not first been shown to be measured correctly. *Adversarial testing*: every security-relevant property has a test that attempts to violate it. *Explicit status*: what is implemented, adapted, analysed or left as future work is stated wherever it matters, and the original proposal's wording is not allowed to override what the code does (Appendix F).


# 5 Arithmetization of Rescue Merkle Membership

A STARK proves statements about execution traces. This chapter translates the relation of equation (4.1) into an algebraic intermediate representation: an execution trace, transition constraints and boundary assertions whose satisfaction is equivalent to knowledge of a credential and authentication path leading to the public root. The AIR is adapted from the Merkle example distributed with Winterfell [13], with two changes introduced in this work and motivated by soundness and privacy: a boundary assertion that forces the first hash to be a genuine leaf, and a relaxation of the index column so that it can be blinded. The description below follows the implementation (`prover-verifier/src/air.rs` and `merkle-core/src/rescue.rs`).

## 5.1 Trace layout

The computation to be proved is the sequence of $d + 1$ Rescue permutations that hash a leaf and then combine it with each of the $d$ siblings. Each permutation is laid out in a *cycle* of 8 rows: one row for the input state and one row after each of the 7 rounds. The last row of a cycle is the permutation output; the transition from it to the first row of the next cycle *loads* the next sibling. The trace therefore has

$$n = 8\,(d + 1) $$ (5.1)

rows and $w = 7$ columns (Figure 5.1). Columns 0 to 5 hold the Rescue state $(x_0, \dots, x_5)$, of which $x_0, \dots, x_3$ form the rate and $x_4, x_5$ the capacity. Column 6 carries the index bit that decides, at each loading step, whether the running digest is the left or the right child.

![Figure 5.1: Layout of the execution trace at depth 7: 8 cycles of 8 rows, 7 columns. Row 0 holds the zero-extended leaf input, each cycle's last row the permutation output, and row 63 the root.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/diagrams/trace_layout.png){width=5.6in}

Because Winterfell interpolates columns over a multiplicative subgroup, $n$ must be a power of two. With $n = 8(d+1)$ this requires $d + 1$ to be a power of two, so the supported depths are $d \in \{1, 3, 7, 15, 31, 63\}$; the witness validation in `merkle-core` enforces this and caps the depth at 63 so that the leaf index fits a machine word. At depth 7, a batch of 128 credentials gives a trace of 64 rows.

## 5.2 Periodic columns

The constraints refer to $1 + 12$ periodic columns of period 8, which are public and identical for every proof.

* The **hash flag** $\phi$ equals 1 in the first seven rows of each cycle, where the transition to the next row is a Rescue round, and 0 in the eighth row, where the transition loads the next sibling (equation (5.2) below).
* The **round constants** $\mathbf{c}^{(1)}_r, \mathbf{c}^{(2)}_r \in \mathbb{F}^6$ of equation (2.4), arranged as 12 columns indexed by the row within the cycle.

$$\phi = (1, 1, 1, 1, 1, 1, 1, 0). $$ (5.2)

Periodic columns are interpolated over a subgroup of order 8 and evaluated at $X^{n/8}$, which makes them cheap: their degree contribution is $7n/8$ rather than $n - 1$.

## 5.3 Transition constraints

Let $\mathbf{t} = (t_0, \dots, t_6)$ denote the current row and $\mathbf{t}' = (t'_0, \dots, t'_6)$ the next row; write $\mathbf{x} = (t_0,\dots,t_5)$ and $\mathbf{x}' = (t'_0, \dots, t'_5)$ for the state parts, and $b = t'_6$ for the index bit *in the next row*. The AIR has seven transition constraints.

**Round constraints.** A Rescue round (2.4) maps $\mathbf{x}$ to $\mathbf{x}' = M\,(M\mathbf{x}^{\alpha} + \mathbf{c}^{(1)})^{1/\alpha} + \mathbf{c}^{(2)}$. The inverse S-box has an exponent of about 128 bits, so this relation cannot be checked directly at low degree. Rearranging, the round holds if and only if

$$\Big( M^{-1}\,(\mathbf{x}' - \mathbf{c}^{(2)}) \Big)^{\alpha} \;=\; M\,\mathbf{x}^{\alpha} + \mathbf{c}^{(1)}, $$ (5.3)

since $y \mapsto y^{\alpha}$ is a bijection of $\mathbb{F}$ (because $\gcd(\alpha, p - 1) = 1$). Both sides of (5.3) have degree $\alpha = 5$ in the trace. Write $\mathbf{e}(\mathbf{x}, \mathbf{x}')$ for the difference of the two sides; its six coordinates are the round constraints.

**Loading constraints.** In the loading row, the running digest $(t_0, t_1)$ must appear in the first two rate registers of the next state if $b = 0$ and in the second two if $b = 1$, and the capacity must be reset to zero:

$$\begin{aligned} \ell_0 &= (1 - b)\,(t'_0 - t_0), & \ell_1 &= (1 - b)\,(t'_1 - t_1), & \ell_2 &= b\,(t'_2 - t_0),\\ \ell_3 &= b\,(t'_3 - t_1), & \ell_4 &= t'_4, & \ell_5 &= t'_5. \end{aligned} $$ (5.4)

The remaining two rate registers of the next state are not constrained here: they receive the sibling digest, which is part of the witness.

**Combination.** The six state constraints combine the two cases with the hash flag:

$$C_j(\mathbf{t}, \mathbf{t}') = \phi\cdot e_j(\mathbf{x}, \mathbf{x}') + (1 - \phi)\cdot \ell_j, \qquad j = 0, \dots, 5, $$ (5.5)

and a seventh constraint makes the index bit binary, but only in the rows where it is read:

$$C_6(\mathbf{t}, \mathbf{t}') = (1 - \phi)\cdot (b^2 - b). $$ (5.6)

The declared degrees are 5 for $C_0, \dots, C_5$ and 2 for $C_6$ (in the trace variables, with the periodic flag contributing its own cycle). Transition constraints are enforced on every pair of consecutive rows except the last, so their divisor is $Z_H(X)/(X - g^{n-1})$, of degree $n - 1$.

## 5.4 Boundary assertions

Six boundary assertions complete the AIR (Table 5.1).

Table: Table 5.1: Boundary assertions of the Merkle-membership AIR.

| Column(s) | Row(s) | Value | Purpose |
|:--|:--|:--|:--|
| 0, 1 | $n - 1$ | $\mathsf{rt}_0$, $\mathsf{rt}_1$ | The path resolves to the public root |
| 2, 3 | 0 | 0, 0 | The first hash is a leaf: a two-element credential, zero-extended |
| 4 | $0, 8, 16, \dots$ | 0 | Capacity starts at zero for every hash |
| 5 | $0, 8, 16, \dots$ | 0 | Capacity starts at zero for every hash |

The first two assertions bind the proof to the public root. The two assertions on columns 2 and 3 at row 0 were added in this work. Without them, the first cycle could hash any four elements, and since an internal node of the tree is the hash of four elements (its two children), the prover could present the children of an internal node as a "credential" and prove membership of a node at depth $d - 1$ rather than of a leaf. The periodic capacity assertions on columns 4 and 5 make every cycle a fresh sponge invocation. Together with the 7 transition constraints, the AIR has 13 constraints; this count is recorded in the transcript context.

## 5.5 Public inputs and the transcript

The public inputs of the AIR are the root $\mathsf{rt} = (\mathsf{rt}_0, \mathsf{rt}_1)$ and the session identifier $\sigma = (\sigma_0, \sigma_1)$, serialised as four field elements. Winterfell seeds its Fiat–Shamir random coin with the proof context (trace shape, proof options and constraint count) followed by the public inputs. The session identifier is not referenced by any constraint; its only effect is on the transcript, and therefore on every challenge. A proof made for one session produces different challenges, and hence different expected openings, in any other session, and fails there. When no session is used, $\sigma = (0, 0)$.

## 5.6 Correctness of the encoding

The AIR must enforce exactly the relation (4.1). The argument is by induction over cycles.

**Proposition 5.1.** *Let $T$ be an $n \times 7$ trace, $n = 8(d+1)$, that satisfies constraints (5.5) and (5.6) on every consecutive pair of rows and the assertions of Table 5.1. Then the values $(v_0, v_1) = (T_{0,0}, T_{0,1})$, the bits $b_k = T_{8k, 6}$ for $k = 1, \dots, d$, and the siblings $u_k$ read from the rate registers of row $8k$ not occupied by the running digest, form a witness for $(\mathsf{rt}, d)$ in the sense of (4.1), with leaf index $i = \sum_k b_k 2^{k-1}$. Conversely, every witness yields such a trace.*

*Proof sketch.* In rows $8k, \dots, 8k+6$ the flag is 1, so (5.5) forces $\mathbf{x}_{8k+r+1} = \mathrm{Round}_r(\mathbf{x}_{8k+r})$ by (5.3), and row $8k + 7$ holds the Rescue permutation of row $8k$. In row 0, columns 2 to 5 are zero by assertion, so row 7 holds $\mathrm{Rescue}(v_0, v_1, 0, 0) = \ell_v$ in columns 0 and 1. In each loading row $8k + 7$, constraint (5.6) forces $b_{k+1} \in \{0, 1\}$, and (5.4) places the running digest in registers $(0, 1)$ or $(2, 3)$ of row $8(k+1)$ according to $b_{k+1}$, with zero capacity; the other two rate registers hold some pair $u_{k+1}$. The next cycle therefore computes $\mathrm{Rescue}(\mathsf{a}_k, u_{k+1})$ or $\mathrm{Rescue}(u_{k+1}, \mathsf{a}_k)$, exactly the recursion (2.5). After $d$ loading steps, the last row holds $\mathrm{Root}_d(\ell_v, i, \pi_{\mathrm{path}})$ in columns 0 and 1, which the assertion equates with $\mathsf{rt}$. The converse follows by constructing the trace as in Algorithm 5.1. $\square$

The proposition is a statement about traces. The STARK's soundness (Chapter 8) is what guarantees that an accepting proof implies the existence of such a trace, except with the soundness error.

## 5.7 Trace generation

Algorithm 5.1 summarises how the prover builds the trace from a witness (`prover::build_trace`). The blinding of free cells in column 6 is explained in Chapter 6.

::: {custom-style="Algorithm Caption"}
Algorithm 5.1: Building the execution trace from a witness
:::

```
Input:  credential (v0, v1), leaf index i, siblings u_1..u_d, session id σ
Output: trace T with n = 8(d+1) rows and 7 columns

1  state ← (v0, v1, 0, 0, 0, 0)  ▹ zero-extended leaf input
2  for k = 0 .. d:
3      row 8k ← (state, col6 = bit b_k if k ≥ 1)  ▹ b_k is the k-th index bit
4      for r = 0 .. 6:
5          state ← Round_r(state)  ▹ Rescue round, eq. (2.4)
6          row 8k + r + 1 ← (state, col6 = free)
7      if k < d:
8          a ← (state_0, state_1)  ▹ running digest
9          if b_{k+1} = 0: state ← (a, u_{k+1}, 0, 0)
10         else:           state ← (u_{k+1}, a, 0, 0)
11 fill every free cell of column 6 with a pseudorandom field element
   derived from (witness, σ) and the row number  ▹ Chapter 6
12 return T
```

## 5.8 Degree and cost

The degree of the composition quotient determines the size of the evaluation domain. Each state constraint has degree 5 in the trace polynomials, which have degree below $n$; multiplied by a periodic column of degree $7n/8$ (after composition with $X^{n/8}$), and divided by the transition divisor of degree $n - 1$, the quotient of an unmasked trace has degree about

$$\deg \mathcal{Q} \;\le\; 5\,(n - 1) + \tfrac{7}{8}\,n - (n - 1), $$ (5.7)

which for $n = 64$ gives at most 308, comfortably below the evaluation domain of $|D| = 8n = 512$. Masking raises the trace degree from $n - 1$ to $n + h - 1$, and Chapter 7 shows that the domain still suffices at depth 7 with the construction used there.

The cost of the statement is small by design. One Rescue hash occupies 8 rows of 7 columns, so a depth-7 path is a $64 \times 7$ trace and a depth-63 path a $512 \times 7$ trace. By contrast, a bitwise hash such as SHA-256 costs tens of thousands of constraints per invocation in arithmetic constraint systems. Chapter 11 shows that, even so, evaluating the degree-5 Rescue constraints over the evaluation domain is the single most expensive stage of proving, which is why the optimizations of Chapter 9 target Rescue arithmetic first.

## 5.9 Design alternatives

Three alternatives were considered and not adopted. A *Poseidon*-based tree [40] would reduce the number of S-box applications per round, but the Rescue AIR was inherited, tested and sufficient, and changing the hash would change the root format of the whole system. Storing the index bits in a *dedicated column constrained in every row* would simplify the constraint but, as Chapter 6 shows, makes the column a deterministic function of the index and leaks it. An *auxiliary trace segment* (as in eSTARK-style extended AIRs [14]) would only be needed for lookups or permutations, which this statement does not have.


# 6 Information Leakage in Unmasked STARK Proofs

A STARK proof does not contain the witness: none of the field elements of the credential or of the path appears in the proof bytes, and a test in the code base (`proof_bytes_do_not_contain_witness_values`) confirms this for every mode. It is tempting to conclude that the proof is private. This chapter shows that the conclusion is wrong for the membership statement. It analyses what an unmasked proof reveals, describes an identification attack by a verifier who knows the batch, analyses a narrower leak through the index column and the fix applied to it, and discusses the residual risk of credential guessing. The analysis answers research question RQ1 and motivates the zero-knowledge construction of Chapter 7.

## 6.1 What a non-zero-knowledge proof reveals

In the non-zero-knowledge modes the prover is Winterfell's standard prover, with the AIR of Chapter 5. The verifier receives:

1. the Merkle roots of the trace commitment and the composition commitment;
2. at each of the $s = 28$ query positions $x \in \mathcal{X} \subset D$, the full trace row $(T_0(x), \dots, T_6(x))$ and the composition row, with authentication paths;
3. the out-of-domain values $T_i(z)$, $T_i(gz)$ and the composition values at $z$;
4. the FRI layers (or, in the optimized mode, the explicit remainder polynomial).

Every one of these values is a deterministic function of the trace, and the trace is a deterministic function of the witness. Winterfell adds no randomness: its documentation states that it does not provide perfect zero knowledge [13]. The opened values are therefore *evaluations of known-degree polynomials determined by the witness*. Whether this leaks depends on what else the verifier knows.

## 6.2 The batch-aware verifier

In the credential setting the issuer knows the entire batch: all $2^d$ credentials, their positions and therefore all authentication paths. A verifier that obtains the batch, by being the issuer or by colluding with it, knows every candidate witness. For each candidate $w_c$ it can rebuild the honest trace and compute the low-degree extension of every column. For the correct candidate, the opened values lie on these extensions; for any other candidate, they do not, except with negligible probability.

**Proposition 6.1.** *Let $w$ and $w_c$ be witnesses for the same root with different credentials or indices, and let $T^{(c)}_0$ be the column-0 polynomial of the trace of $w_c$. If the $s$ query positions are uniform in $D$, the probability that $T_0(x) = T^{(c)}_0(x)$ for all $x \in \mathcal{X}$ is at most $\big((n - 1)/|D|\big)^{s}$.*

*Proof.* Column 0 holds the first state register in every row, including row 0, which holds $v_0$, and the running digests. Two witnesses with different credentials differ in row 0 or in the digest chain, and two witnesses with the same credential and different indices differ in the position of the running digest after some loading step. In each case the column-0 traces differ in at least one row, so $T_0 \ne T^{(c)}_0$. Two distinct polynomials of degree less than $n$ agree on at most $n - 1$ points of $D$, so each uniform query position is an agreement point with probability at most $(n-1)/|D|$, independently. $\square$

With $n = 64$, $|D| = 512$ and $s = 28$, the bound is about $(1/8)^{28} = 2^{-84}$: the correct candidate is the only one consistent with the proof, and the holder is identified with certainty for practical purposes. The out-of-domain values give the same conclusion independently, since a random $z$ is an agreement point of two distinct polynomials with probability at most $(n-1)/p$.

The attack is summarised in Algorithm 6.1.

::: {custom-style="Algorithm Caption"}
Algorithm 6.1: Identification of the holder by a batch-aware verifier
:::

```
Input:  a non-zero-knowledge proof π for root rt; the batch {(v_c, i_c, path_c)}
Output: the candidate(s) consistent with π

1  O ← opened values of trace column 0 at the query positions of π
2  for each candidate c in the batch:
3      T_c ← trace built from (v_c, i_c, path_c)  ▹ Algorithm 5.1
4      E_c ← evaluations of the column-0 interpolant of T_c on D  ▹ one FFT
5      if every value in O occurs in E_c: output c
```

The cost is one trace construction and one FFT of size $|D|$ per candidate, about $2^d$ of each: 128 small FFTs at depth 7, negligible on any computer. The attack does not need the query positions explicitly, since it tests membership of each opened value in the extension; with the positions, which the verifier can recompute from the transcript, it can test equality pointwise and is even cheaper.

The test `verifier_who_knows_the_batch_can_identify_the_holder` implements this check against a proof in the `folded` mode: it confirms that the holder's own candidate matches all opened column-0 values and that a different candidate does not. The same reasoning applies to every non-zero-knowledge mode, since they differ only in the FRI configuration and storage, not in the randomness of the trace. Against the zero-knowledge mode, the corresponding test `verifier_who_knows_the_batch_cannot_match_openings_to_a_holder` finds no candidate (Chapter 11).

**Consequences.** The non-zero-knowledge modes are not private against the issuer or anyone who knows the batch. Colluding verifiers can also link a holder's presentations: two proofs of the same witness open values on the same polynomials. These modes provide *witness hiding against an uninformed outsider* only, and only to the extent that the credentials cannot be guessed (Section 6.4). They are retained in the code base as reference configurations for measurement.

## 6.3 The index-column leak and its fix

A narrower leak was found in the original trace construction and is instructive because it shows how a single deterministic column defeats privacy even when the credential itself has high entropy.

**The leak.** In the original prover, column 6 held only the index bits: each bit was written into the loading row and repeated across the following cycle, and the column contained one further constant (a 1 in row 1). Column 6 was therefore a deterministic function of the leaf index alone, with $2^d$ possible values. A verifier without any knowledge of the batch can compute, for each candidate index, the extension of this column over $D$ and test whether all opened column-6 values lie on it. The test `leaf_index_is_not_recoverable_from_the_index_column` reconstructs the original column and confirms that this attack returns exactly the true index, revealing the holder's position in the batch to *any* verifier.

**The fix.** Only one row per cycle needs to hold the bit: the first row of each cycle, from which the loading constraint (5.4) reads $b = t'_6$. The binary constraint (5.6) was correspondingly restricted to those rows, and the prover fills every other cell of column 6 with a pseudorandom field element. At depth $d$ the column has $n = 8(d+1)$ cells of which $d$ hold bits, leaving

$$F(d) = 8(d + 1) - d = 7d + 8 $$ (6.1)

free cells: 57 at depth 7. The pseudorandom values are derived deterministically from the witness, the session identifier and the row number by hashing with a domain separator, in the manner of deterministic nonces in RFC 6979, so the prover remains deterministic and needs no randomness source in these modes.

**Why this hides the column.** Write the column polynomial as $T_6(X) = \sum_{r} y_r L_r(X)$ over the Lagrange basis $\{L_r\}$ of $H$, where $y_r$ are the cell values. The opened values at a set $P$ of points outside $H$ are $A\,\mathbf{y}_{\mathrm{free}} + A'\,\mathbf{y}_{\mathrm{bits}}$, where $A$ is the $|P| \times F(d)$ matrix of Lagrange basis values at $P$ restricted to the free rows. Since $L_r(x) = \frac{g^r}{n}\cdot\frac{Z_H(x)}{x - g^r}$, $A$ is a Cauchy matrix scaled by non-zero row and column factors, and every square submatrix of a Cauchy matrix with distinct nodes is non-singular. Hence, whenever $|P| \le F(d)$, $A$ has full row rank, and if the free values are uniform the opened column-6 values are uniform and independent of the bits. The proof opens column 6 at the $s = 28$ query positions and at $z$ and $gz$, so $|P| \le 30$. The condition $30 \le F(d)$ holds for $d \ge 7$ (57 free cells), is marginal at $d = 3$ (29 free cells) and fails at $d = 1$. With the blinded column, the index-recovery test finds no candidate.

**What the fix does not do.** Blinding column 6 removes the leak that *any* verifier could exploit. It does not remove the attack of Section 6.2, because columns 0 to 5, the Rescue state, remain deterministic functions of the witness. Hiding them requires masking every committed polynomial, which is the subject of Chapter 7. The pseudorandom values are also only as good as the hash used to derive them; they are not an information-theoretic mask.

## 6.4 Credential guessing

A different risk concerns the credentials rather than the proof. Leaves are *unsalted*: $\ell_v = \mathrm{Rescue}(v_0, v_1, 0, 0)$ is a deterministic function of the credential. Anyone who can guess a credential can test the guess.

* Against a **non-zero-knowledge proof**, any verifier can test a guessed credential directly: it can compute the trace of the guessed witness, provided it also knows the path, or test the leaf through the opened rows.
* Against the **public root**, testing a guess requires the authentication path of the guessed position. Each holder receives the sibling hashes along its own path, so holders can test guesses for credentials adjacent to theirs, and anyone who learns enough of the tree can test more.
* Against the **zero-knowledge mode**, the proof itself is simulatable (Chapter 8), so it does not help the guesser; the tree remains as exposed as before.

In this implementation the issuer samples each credential component uniformly from 64-bit values, giving 128 bits of entropy per credential, and guessing is infeasible. Real credentials, however, often have structured, low-entropy contents: identifiers, names, dates or grades. For such credentials the leaf must include a random *blinding element* chosen by the issuer and given to the holder, so that $\ell = \mathrm{Rescue}(v_0, v_1, \beta, 0)$ with secret $\beta$. This requires changing the leaf assertion of the AIR (columns 2 and 3 at row 0 would no longer both be zero) and the issuer's tree construction. It has not been done in this work and is recorded as future work.

## 6.5 Summary

Table 6.1 summarises what each class of observer learns from each kind of proof. The central finding, the answer to RQ1, is that an off-the-shelf STARK membership proof is not private against the party that issued the credentials, even though it contains no witness bytes. Privacy against a batch-aware verifier requires masking every polynomial the verifier observes.

Table: Table 6.1: What an observer learns from a membership proof.

| Observer | Original prover | Non-ZK modes after the fix | ZK mode |
|:--|:--|:--|:--|
| Any verifier, no batch knowledge | Leaf index (column 6) | Nothing beyond membership, if credentials have high entropy | Nothing beyond membership (Ch. 8) |
| Batch-aware verifier (e.g. issuer) | Credential and index | Credential and index (Section 6.2) | Nothing beyond membership (Ch. 8) |
| Colluding verifiers | Linkable | Linkable | Unlinkable, given fresh masks |
| Guesser of low-entropy credentials | Can test guesses | Can test guesses | Proof does not help; tree still testable (unsalted leaves) |


# 7 Zero-Knowledge Construction

This chapter presents $\Pi_{\mathrm{zk}}$, the zero-knowledge membership proof. Its purpose is to make every value the verifier observes independent of the witness, while preserving the polynomial identities that the verifier checks. The construction instantiates the recipe of Haböck and Al Kindi [1] (HK24) for the AIR of Chapter 5, with one adaptation for short traces. It is implemented in `prover-verifier/src/zk/` on the public crates of Winterfell 0.13.1, without modifying the library. The chapter first identifies what must be hidden, then develops each component, states the complete protocol, derives its parameters, and closes with an analysis of when the adaptation matters and an element-by-element correspondence with HK24. The security of the construction is analysed in Chapter 8.

## 7.1 What must be hidden

Following Section 6.1, the verifier observes, for an unmasked DEEP-ALI proof: trace rows at the query set $\mathcal{X}$; trace values at $z$ and $gz$; composition values at $\mathcal{X}$ and $z$; the polynomials of the low-degree test; and the Merkle roots and authentication paths of the commitments, which are hashes of committed rows, opened and unopened. Each of these must be simulatable without the witness. Four sources of dependence need separate treatment:

1. **Trace evaluations** at $\mathcal{X} \cup \{z, gz\}$ depend on the trace polynomials.
2. **Composition evaluations** at $x \in \mathcal{X}$ depend, through the constraints, on the trace at $x$ *and at $gx$*; the row at $gx$ is in general not opened, so the composition value at $x$ carries information about an unopened row.
3. **Quotient pieces**: the composition is committed in several pieces, and each piece individually depends on the witness, even though the verifier only needs their recombination.
4. **The low-degree test**: the batched DEEP polynomial is a linear combination of witness-dependent polynomials, and any folded layers inherit that dependence.

The construction addresses these in turn with trace randomization, a shifted mask column, telescoping chunk masks and a batching mask.

## 7.2 Trace randomization

The prover interpolates each trace column to $T_i \in \mathbb{F}[X]^{<n}$, samples $r_i \in \mathbb{F}[X]^{<h}$ uniformly at random, and commits to

$$\tilde T_i(X) = T_i(X) + Z_H(X)\, r_i(X), \qquad i = 0, \dots, 6, $$ (7.1)

exactly as in HK24, Protocol 1. Because $Z_H$ vanishes on $H$, $\tilde T_i$ agrees with the trace on every row, so the AIR constraints hold for the masked columns exactly as for the original ones. Outside $H$, $Z_H(x) \ne 0$, and the value $\tilde T_i(x)$ is the original value shifted by a uniformly distributed amount $Z_H(x)\,r_i(x)$. As long as the number of distinct points at which $\tilde T_i$ is revealed does not exceed $h$, the revealed values are jointly uniform (Lemma 8.1). In coefficients, the mask is applied by subtracting $r_i$ from the low coefficients and adding it to coefficients $n, \dots, n + h - 1$, since $Z_H(X)\,r_i(X) = X^n r_i(X) - r_i(X)$. The masked column has degree less than $n + h$.

## 7.3 The next-row problem and the shifted mask column

The composition quotient (2.6) evaluated at a point $x$ involves $\tilde T(x)$ and $\tilde T(gx)$. When the verifier opens the composition at $x \in \mathcal{X}$, it learns a value that depends on the trace at $gx$. If $gx \notin \mathcal{X}$, that row is not opened, and the composition value at $x$ is an additional, unmasked evaluation of the trace at $gx$. The trace masks must therefore cover not only the points $\mathcal{X} \cup \{z, gz\}$ at which the trace is opened, but also the translates $g\mathcal{X}$.

**The HK24 approach.** HK24 handles this by enlarging every witness mask to cover the translates: for the canonical split, the trace masks must satisfy

$$2\,(e\, n_F + n_D) \;\le\; h \;\le\; |H|, $$ (7.2)

where $e$ is the extension degree, $n_F$ the number of out-of-domain points and $n_D$ the number of queries (their eq. (10)). Here $e = 1$, $n_F = 1$ and $n_D = s$, so $h \ge 2(s + 1)$.

**The adaptation.** We instead commit, as an eighth column of the trace tree, one additional polynomial $m \in \mathbb{F}[X]^{<h_m}$, sampled uniformly and mentioned by no constraint, and replace the quotient by

$$Q'(X) = \mathcal{Q}(X) + m(gX). $$ (7.3)

At a query $x$ with $gx \notin \mathcal{X}$, the value $m(gx)$ is never opened, and it acts as a one-time pad on $\mathcal{Q}(x)$: the opened value $Q'(x)$ is uniform and carries no information about the trace at $gx$. When $gx \in \mathcal{X}$, both rows are opened, $\mathcal{Q}(x)$ is a public function of them, and $m(gx)$ is opened as well, so nothing new is revealed. Each trace mask then has to cover only $\mathcal{X} \cup \{z, gz\}$, at most $s + 2$ points, and the shifted points are covered once, by $m$. The column $m$ must cover its own openings at $\mathcal{X} \cup \{z, gz\}$ together with the pads at $g\mathcal{X} \setminus \mathcal{X}$, at most $2s + 2$ points.

Two remarks are essential. First, the adaptation **does not weaken soundness**: $m(gX)$ is a polynomial committed together with the trace, before the constraint coefficients are drawn, so $Q'$ is a polynomial if and only if $\mathcal{Q}$ is; it cannot turn the non-polynomial rational function of an unsatisfying trace into a polynomial. Second, it is **not equivalent** to the HK24 construction: HK24 makes $\tilde T_i(gx)$ itself uniform, whereas here $\tilde T_i(gx)$ is not uniform but is never revealed except through $Q'(x)$, which is padded. The adaptation therefore needs its own argument, given as Lemma 8.2. We did not find this device in HK24 or in the other sources we examined, but we have not surveyed the code of production provers, and **we do not claim it is new**.

In the implementation, the coefficients of $m(gX)$ are $m_j g^j$, and they are added to the coefficients of the interpolated quotient before it is split into chunks (`zk/prover.rs`).

## 7.4 Quotient chunks with telescoping masks

The quotient $Q'$ has degree up to several times $n$ and is committed in chunks of length $n$, following the canonical decomposition of HK24, Section 4.1. Let

$$k = \Big\lceil \frac{\deg Q' + 1}{n} \Big\rceil, \qquad Q'(X) = \sum_{j=0}^{k-1} X^{jn}\, Q'_j(X), \quad \deg Q'_j < n. $$ (7.4)

Each chunk on its own is a function of the witness. With $\rho_0, \dots, \rho_{k-2} \in \mathbb{F}[X]^{<h_\rho}$ sampled uniformly, the prover commits to the masked chunks

$$\begin{aligned} \tilde Q_0 &= Q'_0 + X^n \rho_0,\\ \tilde Q_j &= Q'_j + X^n \rho_j - \rho_{j-1}, \qquad 1 \le j \le k - 2,\\ \tilde Q_{k-1} &= Q'_{k-1} - \rho_{k-2}. \end{aligned} $$ (7.5)

The masks telescope: in $\sum_j X^{jn} \tilde Q_j$, the term $X^{(j+1)n}\rho_j$ contributed by chunk $j$ cancels the term $-X^{(j+1)n}\rho_j$ contributed by chunk $j + 1$, so

$$\sum_{j=0}^{k-1} z^{jn}\, \tilde Q_j(z) = Q'(z) \quad\text{for every } z. $$ (7.6)

This is the PLONK-style telescoping of [36], as used by HK24. Opening the chunks at a point reveals only $Q'$ at that point, the individual chunk values being uniform on the hyperplane defined by (7.6) (Lemma 8.3).

## 7.5 The batching mask and the batched polynomial

Before any batching randomness is drawn, the prover samples a uniformly random $R \in \mathbb{F}[X]^{<L}$, with

$$L = n + h - 1, $$ (7.7)

and commits to it as an extra column of the composition tree, alongside the masked chunks. After receiving the out-of-domain point $z$, the prover sends $\tilde T_i(z)$ and $\tilde T_i(gz)$ for $i = 0, \dots, 7$ (writing $\tilde T_7 := m$) and $\tilde Q_j(z)$ for $j = 0, \dots, k-1$. After receiving independent weights $a_0, \dots, a_7$ and $c_0, \dots, c_{k-1}$, it computes the DEEP batch

$$B(X) = \sum_{i=0}^{7} a_i \left[ \frac{\tilde T_i(X) - \tilde T_i(z)}{X - z} + \frac{\tilde T_i(X) - \tilde T_i(gz)}{X - gz} \right] + \sum_{j=0}^{k-1} c_j\, \frac{\tilde Q_j(X) - \tilde Q_j(z)}{X - z}, $$ (7.8)

and sends

$$f = R + B $$ (7.9)

*in full*, as $L$ coefficients. Since $\deg \tilde T_i < n + h$, $\deg m < h_m \le L$ and $\deg \tilde Q_j < n + h_\rho \le L$, every term of $B$ has degree less than $L$, and so does $f$. The fixed length of $f$ therefore enforces the degree bound, and no FRI folding is run. The verifier's check of $f$ at the query positions is FRI's final check with zero folding rounds.

Two features of (7.8) depart from the most common DEEP formulation and deserve comment. First, the trace terms at $z$ and at $gz$ *share* one weight $a_i$ per column, where some formulations draw independent weights; Chapter 8 shows that this loses nothing, because the combined numerator vanishes at both points only if both claimed values are correct. Second, HK24 batches with powers of a single challenge $\lambda$, whereas here the weights are independent field elements drawn from the transcript; this is a standard variant. Revealing the entire batched polynomial is covered by HK24's Lemma 2 and Remark 3, which establish that, with $R$ committed first, the batched polynomial is independent of the witness.

## 7.6 Verification

The verifier replays the Fiat–Shamir transcript to obtain every challenge, checks both Merkle multiproofs at the query positions, and accepts if and only if

$$\mathcal{Q}_{\mathrm{frame}}(z) + m(gz) = \sum_{j=0}^{k-1} z^{jn}\, \tilde Q_j(z), $$ (7.10)

$$f(x) = R(x) + B(x) \qquad \text{for all } x \in \mathcal{X}. $$ (7.11)

Here $\mathcal{Q}_{\mathrm{frame}}(z)$ is the composition (2.6) evaluated on the claimed values $(\tilde T_{0..6}(z), \tilde T_{0..6}(gz))$, including boundary terms; $m(gz)$ is the claimed value of the eighth column at $gz$; $R(x)$ is read from the opened composition row; and $B(x)$ is computed from the opened rows and the claimed out-of-domain values by (7.8). The verifier rejects $z$ with $z^n = 1$, i.e. $z \in H$, where the quotient is undefined. Unlike HK24, it does **not** reject $z \in D$; Chapter 8 shows that this costs perfect zero knowledge but leaves a statistical guarantee.

## 7.7 The complete protocol

Figure 7.1 shows the interactive protocol underlying $\Pi_{\mathrm{zk}}$. In the deployed proof, every verifier message is derived from a Blake3-based transcript (Winterfell's random coin), seeded with the proof context, a domain-separation tag (the eight ASCII bytes `zkmember`), the number of chunks $k$, the mask size $h$, and the public inputs $(\mathsf{rt}, \sigma)$. Algorithms 7.1 and 7.2 give the prover and verifier in the order the implementation executes them.

![Figure 7.1: The interactive protocol underlying the zero-knowledge proof. Left: prover computation. Arrows: messages. In the non-interactive proof all verifier messages are derived from a Blake3 transcript seeded with the root, the session identifier and the parameters.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/research_publications/paper_1/figures/fig_protocol.png){width=6.3in}

::: {custom-style="Algorithm Caption"}
Algorithm 7.1: Zero-knowledge prover (`prove_trace_zk`)
:::

```
Input:  trace T (Algorithm 5.1); parameters (n, |D|, s, h, h_m, h_ρ, L, k);
        session σ;
        fresh CSPRNG (ChaCha20 seeded from the operating system)
1  transcript ← Coin(context ‖ "zkmember" ‖ k ‖ h ‖ rt ‖ σ)
2  for i = 0..6: r_i ← uniform, deg < h;  T̃_i ← interpolate(T_i) + Z_H·r_i  ▹ (7.1)
3  m ← uniform, deg < h_m;  T̃_7 ← m
4  commit rows of (T̃_0..T̃_7) on D with Blake3; absorb trace root
5  α ← constraint-composition coefficients from transcript
6  Q ← quotient of the AIR over the masked columns, interpolated on D
7  Q' ← Q + m(gX)  ▹ (7.3)
8  split Q' into k chunks; add telescoping masks ρ_0..ρ_{k-2}, deg < h_ρ  ▹ (7.5)
9  R ← uniform, L coefficients
10 commit rows of (Q̃_0..Q̃_{k-1}, R) on D; absorb composition root
11 z ← transcript; send T̃_i(z), T̃_i(gz) for i = 0..7 and Q̃_j(z); absorb them
12 a_0..a_7, c_0..c_{k-1} ← transcript
13 B ← DEEP batch (7.8);  f ← R + B; send f (L coefficients); absorb f
14 X ← s positions in D from transcript (sorted, duplicates removed)
15 open both commitments at X (rows + batch Merkle multiproofs)
```

::: {custom-style="Algorithm Caption"}
Algorithm 7.2: Zero-knowledge verifier (`verify_zk_bytes`)
:::

```
Input:  proof bytes, root rt from the registry, depth d, session σ
1  parameters ← for_depth(d)  ▹ fixed by the verifier, never read from the proof
2  decode with every length checked; reject unless re-encoding is identical
3  reject unless the proof's depth field equals d
4  replay the transcript: α, z, a, c, X (as in Algorithm 7.1)
5  reject unless |X| equals the proof's unique-query count
6  verify both Merkle multiproofs at X
7  reject if z^n = 1
8  check (7.10) at z; check (7.11) at every x ∈ X
9  accept
```

## 7.8 Parameters

**Queries.** Masking raises the code rate from $1/8$ to $L/|D|$. The query count $s$ is the least value for which

$$\lambda_{\mathrm{conj}} = \min\!\Big( \big\lfloor s \log_2 \tfrac{|D|}{L} \big\rfloor,\; 128 - \log_2 |D| \Big) - 1 \;\ge\; 83, $$ (7.12)

further capped by the 128-bit collision resistance of Blake3-256. This is the formula of Winterfell's conjectured-security estimator, which cites ethSTARK [24], with two changes: the integer $\log_2(\text{blowup})$ is replaced by the real $\log_2(|D|/L)$ of the masked code, and the field term $128$ is replaced by the stricter $128 - \log_2|D|$. The target of 83 bits matches the non-zero-knowledge modes, which reach $\min(128, 3 \cdot 28) - 1 = 83$ bits with 28 queries at blowup 8. Because $L$ depends on $h$ and $h$ on $s$, the implementation searches $s$ from 1 upward with $L = n + s + 2$.

**Masks.** Each mask is given one coefficient more than the number of points it must cover:

$$h = s + 3, \qquad h_m = 2s + 3, \qquad h_\rho = s + 2. $$ (7.13)

The trace masks cover $\mathcal{X} \cup \{z, gz\}$, at most $s + 2$ points; $m$ covers $\mathcal{X} \cup \{z, gz\} \cup (g\mathcal{X} \setminus \mathcal{X})$, at most $2s + 2$ points; the chunk masks cover $\mathcal{X} \cup \{z\}$, at most $s + 1$ points. The spare coefficient ensures that every committed row that is hashed but not opened retains entropy conditioned on the view, which the non-interactive argument of Chapter 8 uses.

**Domain.** The masked quotient has degree at most

$$\deg Q' \;\le\; 5\,(n + h - 1) + \tfrac{7}{8}\, n - (n - 1), $$ (7.14)

from the degree-5 Rescue constraints over masked columns of degree below $n + h$, the period-8 periodic columns, and the transition divisor of degree $n - 1$. The implementation evaluates constraints on $D$ itself and interpolates with $|D|$ coefficients, so it requires $\deg Q' < |D|$; it also requires $h < n$, $h_m \le L$ and $h_\rho \le h$. If any condition fails, the depth is refused. At depth 3 the trace is too short for the masks, so the zero-knowledge mode supports depths 7, 15, 31 and 63.

Table 7.1 lists the resulting parameters, computed by the implementation (`ZkParameters::for_depth`) and recomputed independently from the formulas above; the security columns are explained in Chapter 8.

Table: Table 7.1: Zero-knowledge parameters per tree depth ($n = 8(d+1)$, $\lvert D\rvert = 8n$, blowup 8).

| $d$ | $n$ | $\lvert D\rvert$ | $s$ | $h$ | $h_m$ | $h_\rho$ | $L$ | rate $L/\lvert D\rvert$ | $k$ | conj. / LDR / UDR bits |
|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|:--|
| 7 | 64 | 512 | 37 | 40 | 77 | 39 | 103 | 0.201 | 8 | 84 / 41 / 27 |
| 15 | 128 | 1,024 | 32 | 35 | 67 | 34 | 162 | 0.158 | 7 | 84 / 42 / 25 |
| 31 | 256 | 2,048 | 30 | 33 | 63 | 32 | 288 | 0.141 | 6 | 83 / 42 / 24 |
| 63 | 512 | 4,096 | 29 | 32 | 61 | 31 | 543 | 0.133 | 6 | 83 / 42 / 23 |

The evaluation domain is **not** enlarged: $|D| = 8n$ at every depth, as in the non-zero-knowledge modes. The cost of zero knowledge appears instead as more queries (37 rather than 28 at depth 7), more committed columns (one extra trace column, $k$ chunks plus $R$ in the composition tree, against the five composition columns of the plain prover), and mask generation. At depth 7 the proof opens $s(8 + k + 1) + L = 37 \cdot 17 + 103 = 732$ field elements at the query positions and in $f$, plus $16 + 8 = 24$ out-of-domain values, about 12.1 KB of field elements before Merkle authentication data.

## 7.9 When the shifted column matters

The shifted column is useful only if the alternative, doubling every trace mask as in (7.2), is costlier. Table 7.2 compares the two analytically at the same 83-bit conjectured target and chunk length. For each depth, the least $s$ is found at blowup 8; if the configuration violates $h \le |H|$ or does not fit the domain, the blowup is doubled. Two cost proxies are reported: *committed evaluations*, $|D|$ times the number of committed columns, which drive LDE, hashing and constraint evaluation; and *opened elements*, $s$ times the row widths plus $L$, which drive proof size apart from authentication paths.

Table: Table 7.2: Analytical comparison with doubled trace masks ($h = 2(s+1)$, HK24 eq. (10)) at the same 83-bit target. The doubled-mask variant is not implemented.

| $d$ | Masking | $\lvert D\rvert$ | $s$ | $h$ | $L$ | $\deg Q'$ | Committed evaluations | Opened elements |
|--:|:--|--:|--:|--:|--:|--:|--:|--:|
| 7 | shifted column (this work) | 512 | 37 | 40 | 103 | 508 | 8,704 | 732 |
| 7 | doubled masks | 1,024 | 28 | 58 | 121 | 598 | 18,432 | 625 |
| 15 | shifted column (this work) | 1,024 | 32 | 35 | 162 | 795 | 16,384 | 674 |
| 15 | doubled masks | 1,024 | 36 | 74 | 201 | 990 | 16,384 | 777 |
| 31 | shifted column (this work) | 2,048 | 30 | 33 | 288 | 1,409 | 30,720 | 738 |
| 31 | doubled masks | 2,048 | 32 | 66 | 321 | 1,574 | 30,720 | 801 |
| 63 | shifted column (this work) | 4,096 | 29 | 32 | 543 | 2,652 | 61,440 | 978 |
| 63 | doubled masks | 4,096 | 30 | 62 | 573 | 2,802 | 57,344 | 993 |

At depth 7 the doubled variant with $|D| = 512$ would need $s = 54$ and hence $h = 110 > |H| = 64$, violating the bound (7.2); its quotient degree, 858, would also exceed 512. HK24's observation that $D$ can be kept assumes $h \ll |H|$, which does not hold for traces this short. The doubled variant therefore needs $|D| = 1{,}024$, with $s = 28$, about $2.1\times$ the committed evaluations and twice the constraint-evaluation points. It opens *fewer* field elements, 625 against 732, so smaller proofs are not an advantage of the shifted column at this depth; its advantage is in prover work. At depths 15 to 63 both variants fit the same domain. The shifted column saves 13% and 8% of the opened elements at depths 15 and 31, and at depth 63 it is slightly worse in committed evaluations. The adaptation is therefore useful in the short-trace regime and marginal elsewhere. These figures are analytical; the alternative was not implemented, and it omits the spare coefficient that the implemented masks carry, which slightly favours it.

## 7.10 Correspondence with HK24

Table 7.3 maps each element of the construction onto HK24 (version of 20 February 2025), with $e = 1$, $n_F = 1$ and $n_D = s$.

Table: Table 7.3: Element-by-element correspondence with Haböck and Al Kindi [1].

| Element | In HK24 | In this work | Relation |
|:--|:--|:--|:--|
| Trace randomization | $\hat w = w + v_H r$, $r \leftarrow \mathbb{F}[X]^{<h}$ (Prot. 1) | $\tilde T_i = T_i + Z_H r_i$, $\deg r_i < h$ | Same |
| Trace mask size | $2(e n_F + n_D) \le h \le \lvert H\rvert$ (eq. (10)) | $h = s + 3$ (covers $\mathcal{X}$, $z$, $gz$, one spare) | Adapted |
| Shifted openings | Covered by the factor 2 in eqs. (3), (10), (17) | Auxiliary column $m$, $Q' = \mathcal{Q} + m(gX)$, $h_m = 2s + 3$ | Not in HK24 |
| Quotient split | Canonical split, masks $t_i$ (Sec. 4.1) | Chunks of length $n$, masks $\rho_j$ | Same (re-indexed) |
| Chunk mask size | $n_F + n_D \le h_p$ (eq. (9)) | $h_\rho = s + 2$ | Same, plus one spare |
| Batching mask | $R \leftarrow \mathbb{F}[X]^{<\lvert H\rvert + h - 1}$ before $\lambda$ (Prot. 2) | $R$ with $L = n + h - 1$ coefficients, before $a, c$ | Same |
| Batching randomness | Powers of one $\lambda$ (eq. (2)) | Independent $a_i$ (shared by $z$, $gz$) and $c_j$ | Variant |
| Low-degree test | FRI on the batched polynomial (Prot. 2) | $f$ sent in full, checked at $\mathcal{X}$ | Covered by Lemma 2 / Remark 3 |
| DEEP point | $z \in \mathbb{F} \setminus (D \cup H)$ | $z \in \mathbb{F}$, rejected only if $z \in H$ | Weaker |
| Zero-knowledge result | Perfect HVZK (Thms. 4, 6–8) | Statistical HVZK (Theorem 8.1) | Weaker |
| Non-interactive step | Stated as sufficient (Sec. 2), not proved | Argued (Claim 8.1), unsalted leaves | Open |

Most of the construction follows HK24 directly. The departures are the shifted column; chunk length $n$ instead of HK24's chunk length; independent batching weights; one spare coefficient in every mask; and the weaker exclusion of out-of-domain points. Only the shifted column changes the mask accounting.

## 7.11 Implementation notes

Three implementation details matter for correctness and are described fully in Chapter 9. First, Winterfell's default constraint evaluator checks, in debug builds, that constraint evaluations have the degree the AIR declares for an *unmasked* trace, which a masked trace deliberately violates; the zero-knowledge module therefore evaluates the composition with its own evaluator that applies the same combination formula as Winterfell's verifier (`zk/constraints.rs`). Second, every mask is drawn from a ChaCha20 stream seeded once per proof from the operating system, and every field element by rejection sampling, since reducing a random 128-bit integer modulo $p$ would bias it. Third, the proof has a fixed, canonical layout in which every field's length is determined by the depth, apart from the two Merkle multiproofs, whose lengths are checked before any allocation; a decoded proof must re-encode to exactly the received bytes.


# 8 Security Analysis

This chapter analyses the security of $\Pi_{\mathrm{zk}}$ and of the surrounding system. Its guiding principle is to state, for every property, the *level of rigour* with which it is established. Four levels are used: **proved** (a mathematical proof under stated assumptions); **argued** (a structured argument with identified informal steps); **estimated** (a number obtained from a published formula whose applicability to this protocol is argued, not proved); and **tested** (an executable check, which is evidence, not proof). Table 8.4 at the end of the chapter summarises the results.

## 8.1 Completeness

For an honest witness the trace satisfies the AIR (Proposition 5.1), so $\mathcal{Q}$ is a polynomial. Since $\tilde T_i$ agrees with $T_i$ on $H$, the constraints evaluated on the masked columns vanish on the same rows, and $\mathcal{Q}$ computed from the masked columns is still a polynomial. Adding $m(gX)$ preserves this; the chunks recompose exactly by (7.6), so the out-of-domain check (7.10) holds; and $f = R + B$ satisfies (7.11) at every point of $D$. Completeness is therefore perfect, apart from the negligible event that $z \in H$, which the verifier rejects and an honest prover cannot influence. The test `valid_proofs_verify_at_every_supported_depth` confirms that proofs verify at depths 7, 15, 31 and 63. **Status: proved; tested.**

## 8.2 Soundness

We argue soundness structurally and estimate its level. We do not prove a soundness bound for $\Pi_{\mathrm{zk}}$; HK24 does not analyse soundness either. The argument has five parts.

1. **The AIR is enforced as before.** $\tilde T_i$ equals the trace on $H$, so any trace committed through the masked columns is subject to exactly the constraints of Chapter 5.
2. **The shifted column cannot help a cheating prover.** $m(gX)$ is a polynomial committed with the trace before the constraint coefficients are drawn. If the committed trace does not satisfy the AIR, $\mathcal{Q}$ is a rational function that is not a polynomial for all but a negligible fraction of coefficient choices, and adding a fixed polynomial cannot make it one.
3. **The batching mask is committed first.** $R$ is fixed before the weights $a, c$ are drawn, so $f$ tests an affine combination of committed functions, the setting in which proximity gaps for affine spaces apply [37].
4. **Shared weights lose nothing.** For one column, the batched term with a shared weight is $U(X)$ of equation (8.1) below. The numerator vanishes at $z$ if and only if $v_1 = T(z)$, and at $gz$ if and only if $v_2 = T(gz)$, since $z \ne gz$. Hence $U$ is a polynomial if and only if both claimed values are correct, as with independent weights.
5. **The low-degree test is a direct comparison.** With no folding rounds, the test compares an explicit polynomial of fixed length $L$ with the committed combination at $s$ random points of $D$. A combination that is $\delta$-far from every polynomial of degree less than $L$ passes with probability at most $(1 - \delta)^s$.

The shared-weight term of point 4 is

$$U(X) = \frac{T(X) - v_1}{X - z} + \frac{T(X) - v_2}{X - gz} = \frac{T(X)\,(2X - z - gz) - v_1 (X - gz) - v_2 (X - z)}{(X - z)(X - gz)}. $$ (8.1)


**Estimates.** Two kinds of estimate are reported (Table 7.1). The *conjectured* level (7.12) rests on the ethSTARK conjecture [24], extrapolated to the rate of the masked code. The *proven* levels use Winterfell's implementation of the round-by-round soundness theorems of Atapoor et al. [25] for DEEP-ALI with FRI, with the masked degree bound $L$ in place of $n$, the masked rate $L/|D|$, and no folding-round terms. In the list-decoding regime the estimator searches over a proximity parameter and takes the minimum of an ALI term, a DEEP term, a commitment term and a query term $-s\log_2\!\big((1 + \tfrac{1}{2m})\sqrt{\rho}\big)$; in the unique-decoding regime the query term is $-s \log_2\!\big((1 + \rho^+)/2\big)$ with $\rho^+ = (L + 2)/|D|$. At depth 7 the estimates are 84 conjectured, 41 list-decoding and 27 unique-decoding bits; the non-zero-knowledge modes give 83, 41 and 23 bits. **That these theorems apply to the modified protocol is argued, not proved.**

**These levels are not adequate for production.** A 41-bit round-by-round bound gives no meaningful non-interactive guarantee against an adversary able to evaluate the hash $2^{40}$ times. Even the conjectured level is below the 100 or more bits common in recent systems [25], and Block and Tiwari [27] document gaps of 21 to 63 bits between conjectured and provable non-interactive security for deployed parameters. Table 8.1 shows, analytically, what higher targets would require.

Table: Table 8.1: Analytical security sensitivity of the parameterization. Only the 83-bit, blowup-8 rows are implemented. "Fits": $\deg Q' < \lvert D\rvert$ and $h < n$.

| $d$ | Target (bits) | Blowup | $s$ | $h$ | $L$ | $\deg Q'$ | conj. / LDR / UDR | Fits |
|--:|--:|--:|--:|--:|--:|--:|:--|:--|
| 7 | 83 | 8 | 37 | 40 | 103 | 508 | 84 / 41 / 27 | yes |
| 7 | 83 | 16 | 24 | 27 | 90 | 443 | 83 / 41 / 21 | yes |
| 7 | 100 | 8 | 47 | 50 | 113 | 558 | 101 / 50 / 33 | no |
| 7 | 100 | 16 | 30 | 33 | 96 | 473 | 101 / 50 / 26 | yes |
| 15 | 83 | 8 | 32 | 35 | 162 | 795 | 84 / 42 / 25 | yes |
| 15 | 83 | 16 | 23 | 26 | 153 | 750 | 85 / 42 / 20 | yes |
| 15 | 100 | 8 | 39 | 42 | 169 | 830 | 100 / 50 / 30 | yes |
| 15 | 100 | 16 | 28 | 31 | 158 | 775 | 102 / 51 / 24 | yes |
| 31 | 83 | 8 | 30 | 33 | 288 | 1,409 | 83 / 42 / 24 | yes |
| 31 | 83 | 16 | 22 | 25 | 280 | 1,369 | 84 / 42 / 19 | yes |
| 31 | 100 | 8 | 37 | 40 | 295 | 1,444 | 102 / 51 / 29 | yes |
| 31 | 100 | 16 | 27 | 30 | 285 | 1,394 | 102 / 51 / 24 | yes |
| 63 | 83 | 8 | 29 | 32 | 543 | 2,652 | 83 / 42 / 23 | yes |
| 63 | 83 | 16 | 22 | 25 | 536 | 2,617 | 85 / 43 / 19 | yes |
| 63 | 100 | 8 | 35 | 38 | 549 | 2,682 | 100 / 50 / 28 | yes |
| 63 | 100 | 16 | 26 | 29 | 540 | 2,637 | 101 / 50 / 23 | yes |

A 100-bit conjectured target at depth 7 needs blowup 16, because with blowup 8 the quotient no longer fits $D$; at larger depths blowup 8 suffices with more queries. A 128-bit target is unreachable with this field and formula, because the field term $128 - \log_2|D|$ caps the estimate at about 118 bits; a field extension would be needed. **Status: argued (structure); estimated (level); not production-grade.**

## 8.3 Honest-verifier zero knowledge

This section proves that the interactive protocol of Figure 7.1 is honest-verifier statistical zero knowledge (Definition 2.2). Let $\mathcal{X}$ be the set of distinct queried points. Define the *bad event*

$$E:\quad z \in H \cup g^{-1}H, \quad\text{or}\quad z \in D, \quad\text{or}\quad gz \in \mathcal{X}. $$ (8.2)

Since $z$ is uniform in $\mathbb{F}$, a union bound gives

$$\Pr[E] \;\le\; \frac{|D| + 2n + 2s + 2}{p} \;<\; 2^{-115} $$ (8.3)

for all supported depths. Outside $E$, the points of $\mathcal{X} \cup \{z, gz\}$ are distinct and lie outside $H$, and $g\mathcal{X} \cap \{z, gz\} = \emptyset$, because $gD = D$ and $z, gz \notin D$. Excluding $z \in D$ in the protocol, as HK24 does, would remove most of this term; that change has not been made.

The proof rests on four lemmas. Lemmas 8.1, 8.3 and 8.4 are the analogues, for $e = 1$ and the indexing used here, of HK24's Lemma 1, Lemma 4 and Lemma 2. Lemma 8.2 has no counterpart in HK24.

**Lemma 8.1** (Trace values). *Fix $T_i$ and any set $P$ of at most $h$ distinct points outside $H$. If $r_i$ is uniform with $\deg r_i < h$, then $(\tilde T_i(p))_{p \in P}$ is uniform on $\mathbb{F}^{|P|}$ and independent of $T_i$.*

*Proof.* Evaluation at $|P| \le h$ distinct points is a surjective linear map from $\mathbb{F}[X]^{<h}$ onto $\mathbb{F}^{|P|}$, so $(r_i(p))_{p \in P}$ is uniform. Since $Z_H(p) \ne 0$ for $p \notin H$, the map $r_i(p) \mapsto T_i(p) + Z_H(p)\, r_i(p)$ is a bijection of $\mathbb{F}$ for each $p$. $\square$

The verifier sees $\tilde T_i$ at $P_T = \mathcal{X} \cup \{z, gz\}$, which has at most $s + 2 \le h - 1$ points.

**Lemma 8.2** (Shift pads). *Let $P_m = \mathcal{X} \cup \{z, gz\} \cup (g\mathcal{X} \setminus \mathcal{X})$, so $|P_m| \le 2s + 2 \le h_m - 1$. Then $(m(p))_{p \in P_m}$ is uniform and independent of the trace masks. Consequently, outside $E$ and conditioned on all opened trace values, $Q'(x)$ is uniform and independent of the witness for every $x \in \mathcal{X}$ with $gx \notin \mathcal{X}$, and $Q'(x)$ is a public function of opened rows when $gx \in \mathcal{X}$.*

*Proof.* Uniformity follows as in Lemma 8.1, with $Z_H$ replaced by 1, and independence from the trace masks because $m$ is sampled independently. The points $gx$ for distinct $x$ are distinct, so the pads $m(gx)$ with $gx \notin \mathcal{X}$ are distinct coordinates of a uniform vector. They are never opened: the opened values of $m$ are at $\mathcal{X} \cup \{z, gz\}$, and outside $E$ each $gx$ differs from $z$ and $gz$. Hence $Q'(x) = \mathcal{Q}(x) + m(gx)$ is uniform given everything else. If $gx \in \mathcal{X}$, then $\mathcal{Q}(x)$ is the composition (2.6) evaluated on the opened rows at $x$ and $gx$, and $m(gx)$ is opened. $\square$

**Lemma 8.3** (Chunks). *Fix $Q'$. For $P_\rho = \mathcal{X} \cup \{z\}$, $|P_\rho| \le s + 1 \le h_\rho - 1$, the vectors $(\tilde Q_0(p), \dots, \tilde Q_{k-1}(p))_{p \in P_\rho}$ are independent, and each is uniform on the affine hyperplane $\{\mathbf{u} : \sum_j p^{jn} u_j = Q'(p)\}$.*

*Proof.* For fixed $p$, the map $(\rho_0(p), \dots, \rho_{k-2}(p)) \mapsto (\tilde Q_0(p), \dots, \tilde Q_{k-2}(p))$ defined by (7.5) is triangular with diagonal entries $p^n \ne 0$, hence bijective. The values $\rho_j(p)$ over $p \in P_\rho$ are uniform and independent by the argument of Lemma 8.1. The last chunk is determined by the telescoping identity (7.6). $\square$

**Lemma 8.4** (Batched polynomial). *If $R$ is uniform with $L$ coefficients and independent of all other prover randomness, then $f = R + B$ is uniform on $\mathbb{F}[X]^{<L}$ and independent of $B$. The opened values $R(x)$ are determined by $f$ and the rest of the view, as $R(x) = f(x) - B(x)$.*

*Proof.* Translation by $B$ is a bijection of the coefficient space, and $\deg B < L$. $\square$

**Theorem 8.1** (Statistical HVZK of the IOP). *For $d \in \{7, 15, 31, 63\}$ and uniform masks, the IOP of Figure 7.1 is honest-verifier $\epsilon$-statistical zero knowledge with $\epsilon = \Pr[E] < 2^{-115}$.*

*Proof.* The simulator samples the honest verifier's coins $(\alpha, z, a, c, \mathcal{X})$. If $E$ occurs it outputs an arbitrary view. Otherwise it:

1. samples the opened trace and mask rows at $\mathcal{X}$ and the values at $z$ and $gz$ uniformly (Lemmas 8.1 and 8.2);
2. sets $Q'(x)$ uniform when $gx \notin \mathcal{X}$, and otherwise computes it from the opened rows;
3. computes $Q'(z)$ from the claimed frame and $m(gz)$ by (7.10);
4. samples the chunk values uniformly on the hyperplanes of Lemma 8.3;
5. samples $f$ uniformly and sets $R(x) = f(x) - B(x)$ (Lemma 8.4).

The masks $r_i$, $m$, $\rho_j$ and $R$ are independent. Conditioning in the order (trace and $m$), then chunks, then $f$, the real view's joint distribution factors, and each factor equals the simulator's. No step uses the witness. The views are therefore identical outside $E$, and the statistical distance is at most $\Pr[E]$. The simulator differs from that of HK24's Theorem 7 only in step 2, which replaces uniformity of the shifted trace values, and in revealing $f$ instead of running FRI. $\square$

**The implemented simulator.** The IOP-level simulator is implemented (`zk/simulator.rs`). It takes the challenges as input and outputs the opened rows, the out-of-domain values and $f$. It does not produce Merkle roots or authentication paths, and does not model the transcript. The test `simulated_views_pass_the_verifier_without_a_witness` checks that its output passes the algebraic checks (7.10) and (7.11). It does not test equality of distributions. A second test, `another_holders_masks_reproduce_the_same_view`, takes a real proof by one holder and computes masks for a *different* holder in the same batch that reproduce exactly the same opened values under the same challenges; it does so for four different second holders. This demonstrates concretely that the opened values do not determine the holder. A third test, `opened_values_have_balanced_bits_across_holders`, is a statistical sanity check. **These tests are evidence, not proof.** **Status of Theorem 8.1: proved.**

## 8.4 Towards non-interactive zero knowledge

The deployed proof replaces the verifier's coins with the Blake3 transcript and the oracles with Merkle trees whose leaves are the *unsalted* committed rows. HK24 states that honest-verifier zero knowledge is sufficient for the final non-interactive proof, relying on the construction of Aurora [38]; it does not prove that step. For $\Pi_{\mathrm{zk}}$, two further steps are needed. We argue them, but we do not prove them.

**Claim 8.1** (NIZK in the ROM, informal). *Modelling Blake3 as a random oracle, $\Pi_{\mathrm{zk}}$ is statistical zero knowledge against adversaries making $q$ oracle queries, with advantage $\epsilon + O(q\,|D|\, 2^{-128})$.*

*Argument and gaps.*

1. **Leaf hiding without salts.** The standard compilation makes the commitments hiding, for example by appending a random salt to each leaf. Here the leaves are unsalted. Instead, each mask keeps one degree of freedom beyond the points it covers (7.13), so every unopened row of either tree retains at least 128 bits of min-entropy conditioned on the view, even for an adversary who knows the witness. In the trace tree each of the eight columns contributes an independent free coefficient. In the composition tree the chunk masks contribute, while $R$ is fixed by $f$ and $B$. An adversary queries the oracle on an unopened row with probability at most about $|D|\,2^{-128}$ per query, so the sibling digests in authentication paths can be simulated by uniform strings. A formal treatment of rows that are correlated across positions and across the two trees is missing.
2. **Oracle programming.** The simulator chooses the challenges and must program the oracle at the transcript states. These states include Merkle roots of high min-entropy, so a prior adversarial query at them is unlikely. The argument for Winterfell's counter-based random coin, which derives several challenges from one seed, is not written out.

**From statistical to computational.** With truly uniform masks the target bound is statistical. The implementation draws masks from ChaCha20, seeded once per proof from the operating system's random source, so against real adversaries zero knowledge is computational, resting additionally on the security of ChaCha20 as a pseudorandom generator. **Fresh randomness per proof is essential**: reusing masks across proofs breaks zero knowledge and linkability. The test `repeated_proofs_use_fresh_masks_everywhere` checks that two proofs of the same witness share no opened value. **Status: argued, with two named informal steps.**

## 8.5 Commitments, leaves and credential guessing

Fresh masks protect the proof transcript. They do not protect the *credential tree*, whose leaves are unsalted (Section 6.4). The public root, and the sibling hashes that each holder receives with its path, allow offline testing of guessed credentials. This is infeasible here, because the issuer samples 128 bits of entropy per credential. Real credentials with structured, low-entropy contents would need a random blinding element in the leaf, which requires changing the leaf assertion of the AIR. **Status: assumption (credential entropy); open (salted leaves).**

## 8.6 Verifier-side soundness requirements

Soundness of a STARK in an application depends not only on the protocol but on how the verifier uses it. Analysis of the original verifier found the following requirements violated; Chapter 9 describes the fixes and their tests.

* **Parameters must come from the verifier.** The original verifier accepted the proof options declared in the proof itself, so a forger could declare 2 queries and next to no security (test `proof_with_weakened_parameters_is_rejected`).
* **Depth must come from the verifier.** Depth is not part of the AIR; a shorter trace proves a different statement (`proof_for_a_different_tree_depth_is_rejected`).
* **The leaf must be constrained** (Section 5.4).
* **Encodings must be canonical.** Root values at or above $p$ were silently reduced modulo $p$, giving several encodings of one root.
* **Decoding must be bounded.** Hostile length prefixes made the decoder request up to 10 GB and abort the process; panics on hostile input must become rejections (`corrupted_length_prefixes_do_not_abort_the_verifier`, `every_corrupted_byte_is_rejected_without_a_crash`).
* **Encodings must be unique.** An unread field of the FRI section gave a second valid encoding of a proof; trailing bytes were ignored by the decoder.

An exhaustive corruption sweep, flipping every byte of a proof with three bit patterns in three non-zero-knowledge modes, 139,761 proofs in total, accepts none and aborts none. **Status: implemented; tested.**

## 8.7 Session binding, replay and root rotation

Public inputs seed the Fiat–Shamir transcript, so a proof made for session $\sigma$ yields different challenges, and fails, under any $\sigma' \ne \sigma$ (`proof_replayed_in_another_session_is_rejected`, in every mode). Replay resistance therefore holds *only when verifiers issue fresh session identifiers*; without one, a proof can be presented again. In the non-zero-knowledge modes the session also enters the derivation of the index-column blinding, so the opened column differs per session. When the issuer publishes a new root, proofs for the old batch fail against the new root; the end-to-end test checks this. Revoking a single credential within a batch is not supported. **Status: implemented; tested.**

## 8.8 Hash functions

The credential tree uses Rescue-XLIX with 7 rounds, inherited from Winterfell's Merkle example. The source records that 7 rounds give 128-bit security with a 40% margin under the Rescue-Prime round-number algorithm [17], whereas the specification recommends a 50% margin (8 rounds). The binding of the credential tree rests on the collision resistance of this instance; this thesis does not re-derive its security. The inherited hasher type also declares a collision-resistance constant of 64 bits for use by Winterfell's security estimator; that constant has no effect here, because Rescue is not used as the STARK's commitment hash, but it indicates that the security of the instance should be reviewed before any production use. The STARK's commitments use Blake3-256, with 128-bit collision resistance, which caps every security estimate at 128 bits. A 192-bit variant would reduce proofs by about 10% but lower collision resistance to 96 bits and was not adopted.

## 8.9 Out of scope

Timing, cache and power side channels on the prover are not addressed; the prover is not written to be constant-time. The proof does not hide the tree depth or the root, which are public by design. Holder binding, nullifiers and attribute disclosure are outside the relation.

## 8.10 Summary

Table 8.4 summarises the status of every security property discussed in this chapter.

Table: Table 8.4: Status of the security properties of $\Pi_{\mathrm{zk}}$ and the system.

| Property | Status | Evidence |
|:--|:--|:--|
| Completeness | Proved | Sec. 8.1; tests at all depths |
| Soundness of the protocol | Argued (structure) | Sec. 8.2, five-part argument |
| Security level, depth 7 | Estimated: 84 conjectured, 41 LDR, 27 UDR bits | Eq. (7.12); estimator of [25] |
| Production adequacy | Not adequate | Sec. 8.2; [27] |
| HVZK of the IOP | Proved, statistical, $\epsilon < 2^{-115}$ | Theorem 8.1 |
| Perfect HVZK | Not achieved ($z \in D$ not excluded) | Eq. (8.3) |
| NIZK in the ROM | Argued; leaf hiding and oracle programming informal | Claim 8.1 |
| ZK with the implemented mask generator | Computational (ChaCha20) | Sec. 8.4 |
| Unlinkability | Follows from NIZK, given fresh masks | Sec. 8.4; test |
| Credential-tree secrecy | Relies on 128-bit credential entropy; leaves unsalted | Sec. 8.5 |
| Verifier parameter and depth pinning | Implemented; tested | Sec. 8.6 |
| Robust decoding | Implemented; 139,761 corrupted proofs, none accepted | Sec. 8.6 |
| Replay resistance | Only with a session identifier | Sec. 8.7 |
| Side channels | Out of scope | Sec. 8.9 |

The answer to RQ3 is therefore: zero knowledge is established at the level of the interactive protocol by proof; at the level of the deployed non-interactive proof by an argument with two identified gaps; and soundness by a structural argument with an estimated, research-grade security level.


# 9 Implementation

This chapter describes how the system is built: the structure of the code base, the issuer, the prover and verifier with their modes, the optimizations, the verifier hardening, the zero-knowledge module, the Ethereum integration, the demonstrator and the packaging. Where the earlier chapters describe *what* is computed, this chapter describes *how*, and records the engineering decisions and their consequences. All descriptions are verified against the source code.

## 9.1 Architecture of the code base

The system consists of a Rust workspace of three crates, a Hardhat project, a web demonstrator and an evaluation harness (Figure 9.1, Table 9.1). The Rust crates depend on Winterfell 0.13.1 with default features disabled and the standard library enabled; the zero-knowledge module additionally uses `rand` 0.8 and `rand_chacha` 0.3.

![Figure 9.1: Architecture of the implementation. The Rust crates share one Rescue implementation and witness format; the prover-verifier reaches Winterfell only through public interfaces; the demonstrator's adapter runs the same binaries and Hardhat scripts that the experiments use.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/diagrams/crate_architecture.png){width=6.3in}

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

Table: Table 9.2: Prover modes. The name `split` refers to an ablation of compact storage and is unrelated to the Split paper [15].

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

![Figure 9.2: Architecture of the demonstrator.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/diagrams/demo_architecture.png){width=6.2in}

Three safety properties were designed in. Everything listens on 127.0.0.1 only. Witnesses stay in the adapter's data directory and are never sent to the browser. State-changing blockchain actions, deploying and publishing, require an explicit confirmation flag. When verifying, the adapter reads the root from the registry if one is published, falls back to the issuer's root file otherwise, and reports which source it used. The verifier time shown in the interface is the wall time of the verifier process, including process start-up; the in-process time is reported on the benchmark page. Figures 9.3 and 9.4 show the credential and proof pages after a complete run.

![Figure 9.3: The Credential & Batch page: the batch has been issued, the registry deployed and the root published; the on-chain root matches the batch.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/screenshots/02_credential_batch.png){width=5.6in}

![Figure 9.4: The ZK Proof page: a zero-knowledge proof of about 19 KB was generated in a few milliseconds and accepted against the root read from the registry.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/screenshots/04_zk_proof_verified.png){width=5.4in}

## 9.9 Portability and packaging

The project does not build natively on Windows: one source file is named `aux.rs`, a reserved device name there. All development and measurement therefore used Linux under WSL2. For demonstration on other machines, the binaries were built as statically linked executables for the `x86_64-unknown-linux-musl` target, which run on any x86-64 Linux, including WSL2, without a Rust installation. A package contains the source, these binaries, the prebuilt web application and the compiled contract, with scripts to install the Ethereum tooling, start and stop the chain and the adapter, and run an end-to-end self-test through the adapter's API. The package was tested by extracting it into an empty directory and running the complete sequence; all self-test checks passed.

## 9.10 Engineering quality

The workspace is formatted with `cargo fmt` and passes `cargo clippy` with warnings treated as errors, for every measurement feature. The test suite comprises 56 Rust tests (5 issuer, 10 `merkle-core`, and in `prover-verifier` 5 unit, 20 correctness and 16 zero-knowledge tests) and 7 contract tests; tests run with optimization level 2 and debug assertions enabled, so that Winterfell validates every non-zero-knowledge trace against the AIR during proving. Appendix B lists the tests and the property each checks.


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
* a 95% percentile-bootstrap confidence interval for that median difference [41], from 10,000 resamples with a fixed seed;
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

![Figure 11.1: Depth-7 medians of the optimized and zero-knowledge provers relative to the original implementation (original = 1).](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/research_publications/paper_1/figures/fig_depth7_relative.png){width=6.0in}

**Interpretation.** Against the optimized prover, which isolates the cost of privacy alone, zero knowledge costs +16.4% end-to-end proving time, +28.6% verification time, +48.2% proof size and +42.0% peak heap, all established. The trace build is unchanged, as it should be: masking happens after the trace is built. The cost has four identifiable sources. (i) The masked code has rate 0.20 rather than 0.125, so 37 queries are needed instead of 28 for the same conjectured level; every query adds opened rows and authentication data and verifier work. (ii) The composition tree holds $k = 8$ chunks plus $R$, against five composition columns in the plain prover, and the trace tree one extra column. (iii) The masked columns have higher degree, which raises the cost of constraint evaluation over $D$. (iv) Mask generation and the batching computation add work that has no counterpart in the plain prover.

Against the original implementation, the picture is different. The zero-knowledge prover is as fast end to end (−2.1%, not established), verifies 25.1% faster and uses 9.1% less heap; its proofs are 19.7% larger. In other words, **the optimizations developed in this work paid for most of the cost of adding zero knowledge**: a holder who moves from the original non-private prover to the private one spends about the same time, and a verifier spends less. This is the quantitative core of the answer to RQ4.

Two further observations qualify the headline. First, the optimized prover's advantage over the original is concentrated in trace building (−29.5%), where exact Rescue arithmetic acts on the inverse S-box; the improvement in proving alone, −10.8%, is not established in this run because its interval reaches +5.1%, although it was established in the earlier run (Section 11.2). Second, the first proof in a fresh process, which includes page faults, shows larger and noisier differences (for example ZK vs optimized +15.4% [+4.2, +20.7]); warm medians are the appropriate measure of the algorithm.

The charts in Figures 11.2 and 11.3 show the full set of configurations measured in the `main` experiment, including the original folded and previous-revision configurations.

![Figure 11.2: Trace build + proving at depth 7 for every configuration of the main experiment (median, with run-to-run spread).](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/charts/compare_prove_time.png){width=5.8in}

![Figure 11.3: Verification time at depth 7 for every configuration (median over 30 witnesses).](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/charts/compare_verify_time.png){width=5.8in}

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

![Figure 11.4: Proving-time profile of the zero-knowledge prover at depth 7.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/charts/stages_zk_depth7.png){width=6.0in}

Constraint evaluation, the degree-5 Rescue constraints evaluated over $D$, is the largest stage in every configuration, at 46% of proving in the optimized mode at depth 7. In the original baseline at depth 7 the corresponding figures were 862 µs of 1,856 µs, with FRI layers and remainder at only 58 µs (about 3%). This profile is what directed the optimization work to arithmetic rather than to FRI. In the zero-knowledge prover, constraint evaluation rises by 22% at depth 7 because the masked columns have higher degree, and the composition commitment by 47% because the composition tree is wider ($k + 1 = 9$ columns). The unattributed time, mask generation, interpolation of the quotient, the chunk split and the computation of $f$, accounts for most of the remaining difference. At depth 31 the zero-knowledge overhead in total proving falls to 6.7%, because the masks do not grow with the trace while the constraint work does.

## 11.5 Configuration of the low-degree test

The sweep experiment varies the FRI folding factor and the remainder degree. At depth 7 with remainder degree 31, verification takes 149.0 µs at folding factor 2, 168.1 µs at 4, 213.8 µs at 8 and 361.7 µs at 16 (run `20261109T134412Z`). Verification grows with the folding factor because the verifier interpolates a polynomial of degree $\kappa - 1$ per query and layer, a cost that grows quadratically with $\kappa$. Removing the folding layer altogether, by sending the DEEP polynomial as the remainder, is better than any folding factor: verification falls to 118–143 µs across shapes with no layer (Figure 11.5). The verifier still checks the explicit polynomial against the DEEP evaluations at all 28 query positions, so the security estimate is unchanged; the gain comes from dropping the layer's Merkle openings and the per-query interpolation. This motivated the `optimized` configuration, and it also made sending $f$ in full the natural choice for the zero-knowledge mode.

![Figure 11.5: Verification time at depth 7 as a function of the FRI remainder degree, for folding factors 2, 4, 8 and 16.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/final_deliverables/assets/charts/sweep_verify_depth7.png){width=5.6in}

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

![Figure 11.6: Proving time, verification time and proof size against tree depth for the three configurations.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/research_publications/paper_1/figures/fig_scaling.png){width=6.2in}

Proving time and heap grow linearly with the trace length $n = 8(d+1)$, as expected of a prover dominated by FFTs and constraint evaluation over a domain of size $8n$: from depth 7 to depth 63 the trace grows eightfold and optimized proving time by a factor of 8.3. Verification and proof size grow slowly, logarithmically in the domain size through the authentication paths, plus, in the modes that send a polynomial in full, linearly but with a small constant. Zero knowledge is not supported at depth 3, where the trace is shorter than the masks.

The relative overhead of zero knowledge falls as the tree grows (Figure 11.7): proving overhead falls from 17.4% at depth 7 to 9.2%, 5.4% and 1.7% at depths 15, 31 and 63; proof-size overhead from 50.8% to 25.6%, 12.9% and 5.9%. The masks have nearly fixed size, determined by the number of queries, which itself falls slightly with depth (37, 32, 30, 29), while the trace grows. Verification overhead does not fall monotonically: it is 32.3%, 7.6%, 2.0% and then 26.4% at depth 63, where the optimized mode again needs one folding layer (its remainder is capped at degree 255) while the zero-knowledge mode still sends $f$ in full with $L = 543$ coefficients. These scaling figures use one witness per depth and are indicative.

![Figure 11.7: Relative overhead of the zero-knowledge mode over the optimized mode, by tree depth.](C:/Users/user/Documents/ChatGPT/Major Project/credential-zkp-project/research_publications/paper_1/figures/fig_zk_overhead.png){width=3.6in}

## 11.9 On-chain cost

Publishing a root is one storage write to a fresh slot plus one event. The recorded end-to-end run used 45,708 gas for the first publication on the local Hardhat network; the demonstration package's self-test recorded 45,720 gas for the same operation. These are single observations, not benchmarks. Later publications overwrite a slot that is already non-zero, which under the EVM's storage pricing would be expected to cost less; this was not measured. Gas prices on a public network are outside the scope of this work. Reading the root is a free call. Verification costs no gas, because it is performed off-chain. The on-chain footprint of a batch of 128 or of $2^{20}$ credentials is the same 32 bytes.

## 11.10 Context: related systems

Numerical comparison with other systems is tempting and misleading. Table 11.8 restricts other systems' entries to what their abstracts state, and contrasts the design rather than ranking performance.

Table: Table 11.8: Qualitative context (not a ranking). Entries for other systems are restricted to what their abstracts state.

| | This work ($\Pi_{\mathrm{zk}}$) | Ligerolight [16] | Atapoor et al. [25] |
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


# 13 Conclusion and Future Work

## 13.1 Conclusion

This thesis set out to give the holder of a blockchain-anchored credential a way to prove that it belongs to an issued batch without revealing which credential it is, using a proof system that requires no trusted setup, and to establish precisely what such a system guarantees and what it costs.

The work began from an observation that turned out to be central: a transparent STARK of Merkle membership, as produced by an off-the-shelf library, is not private. A verifier that knows the batch, the issuer first of all, recomputes each candidate's execution trace and identifies the holder from the opened rows; a narrower leak exposed the holder's position to every verifier. Zero knowledge therefore had to be built in deliberately.

It was built by instantiating the zero-knowledge recipe of Haböck and Al Kindi on the public crates of an unmodified Winterfell library: masked trace columns, telescoping masks on the quotient chunks, a batching mask committed before the batching randomness, and a masked batched polynomial sent in full. Because credential batches of realistic size produce traces too short for the recipe's assumptions, one adaptation was introduced: a single auxiliary column added to the quotient as $m(gX)$, which keeps the evaluation domain at 512 points at depth 7 where the recipe's mask bound would force 1,024. The construction is presented as an instantiation with one adaptation, not as a new technique.

Its guarantees are stated with their status. Statistical honest-verifier zero knowledge of the interactive protocol is proved, and the simulator is implemented. Non-interactive zero knowledge in the random-oracle model is argued, and the two informal steps are named. Soundness is argued structurally, and its level is estimated at 84 conjectured and 41 proven bits at depth 7: adequate for a research prototype, and explicitly not for production.

Alongside the zero-knowledge mode, the prover was optimized and the verifier hardened. Exact Rescue arithmetic, compact commitment storage and the removal of the FRI folding layer were each adopted only after a paired measurement established a gain. Seven integration flaws in the original verifier were corrected, among them the acceptance of prover-declared security parameters. Measured with paired, core-pinned runs and bootstrap confidence intervals, zero knowledge costs +16.4% proving time and +48.2% proof size at 128 credentials relative to the optimized prover; yet the zero-knowledge prover is as fast end to end as the original non-private implementation and verifies 25% faster, producing a proof of about 18.6 KiB in about 2.6 ms on one laptop core. The relative overhead falls with the size of the batch, to under 2% of proving time at depth 63.

An Ethereum registry that stores only the root, an end-to-end protocol test with its rejection cases, a web demonstrator and a tested laptop package show the complete workflow from issuance to verification.

The contribution is therefore an instantiation, an analysis and an evaluation: a demonstration that unmasked STARK membership proofs leak in the credential setting, a careful account of how an existing zero-knowledge recipe is realised on an existing library and adapted to short traces, guarantees stated at the level of rigour that supports them, and a measurement of the cost of privacy against both the original and an optimized baseline.

## 13.2 Future work

The limitations of Section 12.6 suggest the following directions, in approximate order of importance for turning the prototype into a deployable system.

1. **Salted leaves and a complete NIZK proof.** Adding a random blinding element to each leaf would protect low-entropy credentials against guessing and would allow the standard hiding-commitment argument for non-interactive zero knowledge. It requires changing the leaf assertion of the AIR and the issuer's tree construction.
2. **Production-grade security.** Raising the conjectured level to 100 bits or more needs blowup 16 at depth 7 (Table 8.1), more queries, proof-of-work grinding, or a field extension; 128 bits needs an extension field. Each option should be measured.
3. **Perfect HVZK.** Excluding out-of-domain points in the evaluation domain, as HK24 does, would remove the statistical term of Theorem 8.1.
4. **Succinctness.** FRI folding with the same batching mask would make proofs logarithmic in the trace length, which matters for statements much larger than a Merkle path.
5. **An implemented ablation of the masking alternatives.** Implementing the doubled-mask variant would replace the analytical comparison of Table 7.2 with measurement.
6. **A richer credential model.** Holder binding (proving knowledge of a key associated with the leaf), nullifiers against reuse, predicates over attributes, and revocation finer than a batch are needed for most real credential applications.
7. **A smaller field.** Moving to the 64-bit field $2^{64} - 2^{32} + 1$ with a hash designed for it could speed up FFTs substantially, at the cost of rewriting the AIR and changing the root format.
8. **Broader evaluation.** Other processors, mobile devices and in-browser proving via WebAssembly, with more witnesses per depth in the scaling experiment.
9. **Public-network deployment.** Deploying the registry on a public test network and studying gas costs over time; and, separately, evaluating the cost of on-chain verification for applications that need the chain to enforce validity.
10. **Library support.** An extension point in STARK libraries for additional committed polynomials and masked batching would make zero knowledge available to every application without reimplementing the prover.



# References

::: {custom-style="Reference"}
[1]	U. Haböck and Al Kindi, “A Note on Adding Zero-Knowledge to STARKs,” Cryptology ePrint Archive, Paper 2024/1037, 2024, Version of Feb. 20, 2025 (PDF title: “A note on adding zero-knowledge to STARK”). Online: https://eprint.iacr.org/2024/1037.
:::

::: {custom-style="Reference"}
[2]	G. Wood, “Ethereum: A Secure Decentralised Generalised Transaction Ledger,” Ethereum Yellow Paper. Online: https://ethereum.github.io/yellowpaper/paper.pdf.
:::

::: {custom-style="Reference"}
[3]	R. C. Merkle, “A Digital Signature Based on a Conventional Encryption Function,” in Advances in Cryptology – CRYPTO ’87, ser. Lecture Notes in Computer Science, vol. 293, pp. 369–378, 1988, doi: 10.1007/3-540-48184-2\_32.
:::

::: {custom-style="Reference"}
[4]	A. Rustemi, F. Dalipi, V. Atanasovski, and A. Risteski, “A Systematic Literature Review on Blockchain-Based Systems for Academic Certificate Verification,” IEEE Access, vol. 11, pp. 64679–64696, 2023.
:::

::: {custom-style="Reference"}
[5]	S. Goldwasser, S. Micali, and C. Rackoff, “The Knowledge Complexity of Interactive Proof Systems,” SIAM Journal on Computing, vol. 18, no. 1, pp. 186–208, 1989, doi: 10.1137/0218012.
:::

::: {custom-style="Reference"}
[6]	J. Groth, “On the Size of Pairing-Based Non-interactive Arguments,” in Advances in Cryptology – EUROCRYPT 2016, ser. Lecture Notes in Computer Science, vol. 9666, pp. 305–326, 2016, doi: 10.1007/978-3-662-49896-5\_11.
:::

::: {custom-style="Reference"}
[7]	E. Ben-Sasson et al., “Zerocash: Decentralized Anonymous Payments from Bitcoin,” in 2014 IEEE Symposium on Security and Privacy, pp. 459–474, 2014, doi: 10.1109/SP.2014.36.
:::

::: {custom-style="Reference"}
[8]	M. Rosenberg, J. White, C. Garman, and I. Miers, “zk-creds: Flexible Anonymous Credentials from zkSNARKs and Existing Identity Infrastructure,” in 2023 IEEE Symposium on Security and Privacy (SP), 2023, doi: 10.1109/SP46215.2023.00108.
:::

::: {custom-style="Reference"}
[9]	E. Ben-Sasson, I. Bentov, Y. Horesh, and M. Riabzev, “Scalable, Transparent, and Post-Quantum Secure Computational Integrity,” Cryptology ePrint Archive, Paper 2018/046, 2018, Online: https://eprint.iacr.org/2018/046.
:::

::: {custom-style="Reference"}
[10]	E. Ben-Sasson, I. Bentov, Y. Horesh, and M. Riabzev, “Scalable Zero Knowledge with No Trusted Setup,” in Advances in Cryptology – CRYPTO 2019, ser. Lecture Notes in Computer Science, vol. 11694, pp. 701–732, 2019, doi: 10.1007/978-3-030-26954-8\_23.
:::

::: {custom-style="Reference"}
[11]	M. Bellare and P. Rogaway, “Random Oracles are Practical: A Paradigm for Designing Efficient Protocols,” in Proc. 1st ACM Conference on Computer and Communications Security (CCS), pp. 62–73, 1993, doi: 10.1145/168588.168596.
:::

::: {custom-style="Reference"}
[12]	A. Aly, T. Ashur, E. Ben-Sasson, S. Dhooghe, and A. Szepieniec, “Design of Symmetric-Key Primitives for Advanced Cryptographic Protocols,” IACR Transactions on Symmetric Cryptology, vol. 2020, no. 3, pp. 1–45, 2020, doi: 10.13154/tosc.v2020.i3.1-45.
:::

::: {custom-style="Reference"}
[13]	Winterfell contributors, “Winterfell: A STARK Prover and Verifier for Arbitrary Computations, version 0.13.1,” Software, MIT license, Online: https://github.com/facebook/winterfell.
:::

::: {custom-style="Reference"}
[14]	H. Masip-Ardevol, M. Guzmán-Albiol, J. Baylina-Melé, and J. L. Muñoz-Tapia, “eSTARK: Extending STARKs with Arguments,” Cryptology ePrint Archive, Paper 2023/474, 2023, Online: https://eprint.iacr.org/2023/474.
:::

::: {custom-style="Reference"}
[15]	H. Qi, Y. Cheng, M. Xu, D. Yu, H. Wang, and W. Lyu, “Split: A Hash-Based Memory Optimization Method for Zero-Knowledge Succinct Non-Interactive Argument of Knowledge (zk-SNARK),” IEEE Transactions on Computers, 2023, doi: 10.1109/TC.2023.3235975.
:::

::: {custom-style="Reference"}
[16]	Z. Zhang, W. Li, X. Liu, X. Chen, and Q. Peng, “Ligerolight: Optimized IOP-Based Zero-Knowledge Argument for Blockchain Scalability,” IEEE Transactions on Dependable and Secure Computing, vol. 21, 2024, doi: 10.1109/TDSC.2023.3336717.
:::

::: {custom-style="Reference"}
[17]	A. Szepieniec, T. Ashur, and S. Dhooghe, “Rescue-Prime: A Standard Specification (SoK),” Cryptology ePrint Archive, Paper 2020/1143, 2020, Online: https://eprint.iacr.org/2020/1143.
:::

::: {custom-style="Reference"}
[18]	J. O'Connor, J.-P. Aumasson, S. Neves, and Z. Wilcox-O'Hearn, “BLAKE3: One Function, Fast Everywhere,” Specification, 2020, Online: https://github.com/BLAKE3-team/BLAKE3-specs.
:::

::: {custom-style="Reference"}
[19]	E. Ben-Sasson, A. Chiesa, and N. Spooner, “Interactive Oracle Proofs,” in Theory of Cryptography – TCC 2016-B, ser. Lecture Notes in Computer Science, vol. 9986, pp. 31–60, 2016, doi: 10.1007/978-3-662-53644-5\_2.
:::

::: {custom-style="Reference"}
[20]	A. Fiat and A. Shamir, “How to Prove Yourself: Practical Solutions to Identification and Signature Problems,” in Advances in Cryptology – CRYPTO '86, ser. Lecture Notes in Computer Science, vol. 263, pp. 186–194, 1987, doi: 10.1007/3-540-47721-7\_12.
:::

::: {custom-style="Reference"}
[21]	A. Chiesa and E. Yogev, Building Cryptographic Proofs from Hash Functions 2024. Online: https://snargsbook.org.
:::

::: {custom-style="Reference"}
[22]	E. Ben-Sasson, L. Goldberg, S. Kopparty, and S. Saraf, “DEEP-FRI: Sampling Outside the Box Improves Soundness,” in 11th Innovations in Theoretical Computer Science Conference (ITCS 2020), ser. LIPIcs, vol. 151, pp. 5:1–5:32, 2020, doi: 10.4230/LIPIcs.ITCS.2020.5.
:::

::: {custom-style="Reference"}
[23]	E. Ben-Sasson, I. Bentov, Y. Horesh, and M. Riabzev, “Fast Reed–Solomon Interactive Oracle Proofs of Proximity,” in 45th International Colloquium on Automata, Languages, and Programming (ICALP 2018), ser. LIPIcs, vol. 107, pp. 14:1–14:17, 2018, doi: 10.4230/LIPIcs.ICALP.2018.14.
:::

::: {custom-style="Reference"}
[24]	StarkWare Industries and E. Ben-Sasson, “ethSTARK Documentation,” Cryptology ePrint Archive, Paper 2021/582, 2021, Online: https://eprint.iacr.org/2021/582.
:::

::: {custom-style="Reference"}
[25]	S. Atapoor, C. Delpech de Saint Guilhem, and Al Kindi, “STARK-Based Signatures from the RPO Permutation,” Cryptology ePrint Archive, Paper 2024/1553; published version DOI 10.62056/absgbn-3y, 2024, Online: https://eprint.iacr.org/2024/1553.
:::

::: {custom-style="Reference"}
[26]	A. R. Block, A. Garreta, J. Katz, J. Thaler, P. R. Tiwari, and M. Zając, “Fiat–Shamir Security of FRI and Related SNARKs,” in Advances in Cryptology – ASIACRYPT 2023, ser. Lecture Notes in Computer Science, vol. 14439, pp. 3–40, 2023, doi: 10.1007/978-981-99-8724-5\_1.
:::

::: {custom-style="Reference"}
[27]	A. R. Block and P. R. Tiwari, “On the Concrete Security of Non-interactive FRI,” in Security and Cryptography for Networks (SCN 2024), ser. Lecture Notes in Computer Science, 2024, doi: 10.1007/978-3-031-71070-4\_13.
:::

::: {custom-style="Reference"}
[28]	Solidity documentation, version 0.8.24. Online: https://docs.soliditylang.org/en/v0.8.24/.
:::

::: {custom-style="Reference"}
[29]	Hardhat documentation. Online: https://hardhat.org/docs.
:::

::: {custom-style="Reference"}
[30]	ethers.js v6 documentation. Online: https://docs.ethers.org/v6/.
:::

::: {custom-style="Reference"}
[31]	W3C, “Verifiable Credentials Data Model v2.0,” W3C Recommendation, 2025, Online: https://www.w3.org/TR/vc-data-model-2.0/.
:::

::: {custom-style="Reference"}
[32]	B. Gu and F. Nawab, “zk-Oracle: Trusted Off-Chain Compute and Storage for Decentralized Applications,” Distributed and Parallel Databases, vol. 42, no. 4, pp. 525–548, 2024, doi: 10.1007/s10619-024-07444-6.
:::

::: {custom-style="Reference"}
[33]	J. Camenisch and A. Lysyanskaya, “A Signature Scheme with Efficient Protocols,” in Security in Communication Networks (SCN 2002), ser. Lecture Notes in Computer Science, vol. 2576, pp. 268–289, 2003, doi: 10.1007/3-540-36413-7\_20.
:::

::: {custom-style="Reference"}
[34]	A. Sonnino, M. Al-Bassam, S. Bano, S. Meiklejohn, and G. Danezis, “Coconut: Threshold Issuance Selective Disclosure Credentials with Applications to Distributed Ledgers,” in Network and Distributed System Security Symposium (NDSS), 2019, doi: 10.14722/ndss.2019.23272.
:::

::: {custom-style="Reference"}
[35]	O. Kuznetsov, A. Rusnak, A. Yezhov, D. Kanonik, K. Kuznetsova, and S. Karashchuk, “Enhanced Security and Efficiency in Blockchain With Aggregated Zero-Knowledge Proof Mechanisms,” IEEE Access, vol. 12, pp. 49228–49248, 2024, doi: 10.1109/ACCESS.2024.3384705.
:::

::: {custom-style="Reference"}
[36]	A. Gabizon, Z. J. Williamson, and O. Ciobotaru, “PLONK: Permutations over Lagrange-Bases for Oecumenical Noninteractive Arguments of Knowledge,” Cryptology ePrint Archive, Paper 2019/953, 2019, Online: https://eprint.iacr.org/2019/953.
:::

::: {custom-style="Reference"}
[37]	E. Ben-Sasson, D. Carmon, Y. Ishai, S. Kopparty, and S. Saraf, “Proximity Gaps for Reed–Solomon Codes,” Journal of the ACM, vol. 70, no. 5, Art. no. 31, 2023, doi: 10.1145/3614423.
:::

::: {custom-style="Reference"}
[38]	E. Ben-Sasson, A. Chiesa, M. Riabzev, N. Spooner, M. Virza, and N. P. Ward, “Aurora: Transparent Succinct Arguments for R1CS,” in Advances in Cryptology – EUROCRYPT 2019, ser. Lecture Notes in Computer Science, vol. 11476, 2019.
:::

::: {custom-style="Reference"}
[39]	U. Haböck, “A Summary on the FRI Low Degree Test,” Cryptology ePrint Archive, Paper 2022/1216, 2022, Online: https://eprint.iacr.org/2022/1216.
:::

::: {custom-style="Reference"}
[40]	L. Grassi, D. Khovratovich, C. Rechberger, A. Roy, and M. Schofnegger, “Poseidon: A New Hash Function for Zero-Knowledge Proof Systems,” in 30th USENIX Security Symposium, pp. 519–535, 2021.
:::

::: {custom-style="Reference"}
[41]	B. Efron, “Bootstrap Methods: Another Look at the Jackknife,” The Annals of Statistics, vol. 7, no. 1, pp. 1–26, 1979, doi: 10.1214/aos/1176344552.
:::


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
