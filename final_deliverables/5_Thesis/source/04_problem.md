# 4 Problem Formulation, System Model and Methodology

This chapter makes the problem of Chapter 1 precise. It defines the parties and their interactions, the relation that is proved, the security goals and the adversaries against which they must hold, and the design requirements that follow. It then justifies the principal design decisions against their alternatives and describes the research methodology used throughout the thesis.

## 4.1 Parties and workflow

The system involves three parties and one shared component (Figure 4.1).

![Figure 4.1: System architecture. The issuer publishes the batch root to the CredentialRegistry contract and gives each holder its credential and path off-chain. The verifier reads the root from the contract, fixes the depth and proof parameters itself, optionally issues a session identifier, and verifies the proof off-chain.](PAPER:fig_architecture.png){width=6.2in}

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

**A STARK library rather than a new prover.** Winterfell [@winterfell] provides a production-quality STARK prover and verifier with public extension points for AIRs, trace storage and constraint commitments. Writing a prover from scratch would multiply the engineering effort and the risk of soundness errors. The decision was to use Winterfell 0.13.1 unchanged for the non-zero-knowledge modes.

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

![Figure 4.2: Project workflow. Each optimization and claim is checked by measurement or by a test before it is kept.](ASSET:diagrams/workflow.png){width=6.4in}

Three principles guided the work. *Measurement before optimization*: no change was made to improve a number that had not first been shown to be measured correctly. *Adversarial testing*: every security-relevant property has a test that attempts to violate it. *Explicit status*: what is implemented, adapted, analysed or left as future work is stated wherever it matters, and the original proposal's wording is not allowed to override what the code does (Appendix F).
