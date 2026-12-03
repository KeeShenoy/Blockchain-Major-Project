# 1 Introduction

## 1.1 Credentials, verification and disclosure

A credential is a statement made by one party about another: a university certifies that a student holds a degree, a professional body that a member may practise, an employer that a person is a member of staff. The value of a credential lies in its verifiability. A recruiter, a regulator or a service provider wants assurance that a credential presented to it was genuinely issued and has not been altered. Paper certificates and scanned documents are easy to forge, and contacting the issuer for every check is slow, scales poorly, and makes the issuer an online dependency of every verification.

Public blockchains offer an alternative trust anchor. A ledger such as Ethereum [@ethyellow] is replicated across many independent nodes, and each block commits to its predecessor, so recorded data cannot be altered without detection. An issuer can therefore publish a short commitment to its credentials once, and any verifier can later check a presented credential against it, without contacting the issuer. The standard commitment is a Merkle tree [@merkle87]: each credential is hashed into a leaf, pairs of nodes are hashed upward to a single root, and only the root is published. Systematic reviews of blockchain-based academic certificate verification find this pattern, a digest or root on-chain with the documents off-chain, to be the dominant design [@rustemi23].

To prove that a credential belongs to the batch, the holder presents the credential together with its *authentication path*, the sibling hashes on the way to the root, and the leaf's index. The verifier recomputes the root and compares it with the published one. This proves authenticity. It also discloses exactly which credential is presented and where it sits in the batch. A holder who presents the same credential to several verifiers can be recognised and linked by them, and the issuer, which knows the entire batch, learns precisely whose credential was checked. The verification reveals far more than the single bit the verifier actually needs: *this person holds some valid credential from this batch*.

A zero-knowledge proof of membership [@gmr89] removes the disclosure. The holder proves that it knows *some* credential and authentication path that lead to the published root, and the verifier learns nothing beyond the truth of that statement. This thesis builds such a proof for an Ethereum-anchored credential batch, analyses its security, measures its cost, and integrates it into a working system.

## 1.2 Why a transparent proof system

The most widely deployed zero-knowledge proof systems are pairing-based succinct non-interactive arguments of knowledge (SNARKs). Groth16 [@groth16] produces proofs of three group elements and verifies them with a handful of pairings; Zerocash [@zerocash] used such a SNARK to prove membership of a coin commitment in a Merkle tree, and zk-creds [@zkcreds] builds anonymous credentials from general-purpose zkSNARKs. These systems require a *trusted setup*: structured reference parameters generated from secret randomness that must be destroyed, because anyone who retains it can forge proofs. They also rely on pairing-based assumptions that are not believed to resist large-scale quantum computers.

Scalable transparent arguments of knowledge (STARKs) [@bbhr18; @bbhr19] avoid both problems. Their only cryptographic assumption is a collision-resistant hash function, modelled as a random oracle [@br93] when the protocol is made non-interactive; their parameters are public coins, so there is nothing to keep secret, which is what *transparent* means. The prover is fast when the statement is expressed with an arithmetization-oriented hash such as Rescue [@rescue], because such hashes are built from field operations that cost a few rows of the execution trace rather than the tens of thousands of constraints a bitwise hash like SHA-256 requires. The price is proof size: tens of kilobytes rather than hundreds of bytes. For credential verification, where the verifier is an off-chain service and the proof travels once over a network, this trade-off is acceptable, and the removal of a trusted setup is a substantial gain in trust assumptions.

## 1.3 The difficulty: STARKs are not zero knowledge by default

A STARK is an interactive oracle proof made non-interactive. The prover commits to evaluations of polynomials derived from the computation, the execution-trace columns, the constraint quotient, and the polynomials of the low-degree test, and the verifier checks consistency at random points. Each revealed evaluation is a deterministic function of the witness unless it is deliberately randomized. Winterfell, the Rust STARK library used in this work, states that it does not provide perfect zero knowledge [@winterfell]. Haböck and Al Kindi [@hk24] give a careful treatment of zero knowledge for FRI-based STARKs, report gaps in the zero-knowledge treatment of several production codebases (since patched), and identify the decomposition of the quotient polynomial as a recurring source of mistakes.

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

2. **A zero-knowledge instantiation of the HK24 recipe** (Chapter 7). Trace randomization, the canonical quotient split with telescoping masks, and a batching mask committed before the batching randomness are taken from [@hk24]; sending the masked batched polynomial in full is covered by its decoupling lemma. The construction is built on Winterfell's public crates without forking the library, and an element-by-element correspondence with [@hk24] is given. The one design departure, an auxiliary shifted mask column $m(gX)$ that covers the next-row dependence of the quotient, is an *adaptation* for short traces. Its benefit is quantified analytically: at depth 7 it keeps the evaluation domain at 512 points, where doubling every trace mask would violate the recipe's own bound $h \le |H|$; at depths 15 to 63 the advantage is marginal. We did not find the device in [@hk24] or other sources examined, but we have not surveyed production code and do not claim it is new.

3. **A security analysis with explicit status** (Chapter 8). Statistical honest-verifier zero knowledge of the interactive protocol is proved, following the lemma structure of [@hk24], and the simulator is implemented. Non-interactive zero knowledge in the random-oracle model is argued, and the two steps that remain informal are named. Soundness is argued structurally and its level is estimated, not proved. The parameter derivation and its sensitivity to higher security targets are worked out analytically.

4. **An optimized and hardened implementation** (Chapter 9). Exact Rescue arithmetic, compact commitment storage and the removal of the FRI folding layer were each adopted only after a statistically established gain. Seven integration flaws in the original verifier were found and fixed, including acceptance of prover-declared security parameters, and verified by an exhaustive corruption sweep.

5. **A rigorous measurement study** (Chapters 10 and 11). Paired measurements in fresh, core-pinned processes, with bootstrap confidence intervals, compare the original implementation, an optimized non-zero-knowledge prover and the zero-knowledge prover at depths 7 to 63, together with stage profiles, allocator-level memory and a parameter sweep of the low-degree test.

6. **An integrated system** (Chapter 9). An issuer, a Solidity registry contract on a local Ethereum network, an end-to-end protocol test with negative cases, a web demonstrator and a packaged laptop deployment demonstrate the complete workflow.

## 1.8 Scope and non-goals

The statement proved is *Merkle membership*: knowledge of a two-element credential and a Rescue authentication path to a public root. The following are deliberately outside the scope and are discussed as limitations or future work: attribute-based selective disclosure and predicates over credential contents; binding a credential to a holder's key, nullifiers against reuse, and revocation of a single credential within a batch; on-chain proof verification; production-grade security levels; and deployment on a public Ethereum network. All blockchain operations in this work use a local Hardhat network.

The original project proposal named three techniques as inspiration: eSTARK [@estark], Split [@split] and Ligerolight [@ligerolight]. **None of their techniques is implemented in this work.** Chapter 3 discusses them as related work and Appendix F records how each proposed technique maps onto what was actually built. In particular, the prover mode named `split` in the code is an ablation of the compact commitment storage and has no relation to the Split paper's circuit partitioning.

Table 1.1 summarises the status of the principal components.

Table: Table 1.1: Status of the principal components of this work.

| Component | Status | Where |
|:--|:--|:--|
| Rescue Merkle-membership AIR (7 columns, 8-row hash cycle) | Implemented; adapted from Winterfell's Merkle example | Ch. 5, 9 |
| Leaf assertion, depth pinning, parameter pinning, canonical encodings | Implemented (fixes to the original verifier) | Ch. 8, 9 |
| Index-column blinding in the non-zero-knowledge modes | Implemented | Ch. 6 |
| Identification attack on unmasked proofs | Implemented as a test | Ch. 6 |
| Trace randomization, telescoping chunk masks, batching mask | Implemented; taken from HK24 [@hk24] | Ch. 7 |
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
