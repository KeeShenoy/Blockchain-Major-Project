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
{{DEGREE, e.g. Bachelor of Technology}} in Computer and Communication Engineering
:::

::: {custom-style="Title Text"}
by
:::

::: {custom-style="Title Names"}
{{STUDENT NAME 1 (USN)}}\
{{STUDENT NAME 2 (USN)}}\
{{STUDENT NAME 3 (USN)}}\
{{STUDENT NAME 4 (USN)}}
:::

::: {custom-style="Title Text"}
Under the supervision of
:::

::: {custom-style="Title Names"}
{{GUIDE NAME, DESIGNATION}}
:::

::: {custom-style="Title Text"}
{{MONTH YEAR OF SUBMISSION}}
:::

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
Certificate
:::

This is to certify that the thesis entitled *An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential Verification on Ethereum*, submitted by {{STUDENT NAMES AND USNs}} in partial fulfilment of the requirements for the award of the degree of {{DEGREE}} in Computer and Communication Engineering, is a record of work carried out by them under my supervision during the academic year {{ACADEMIC YEAR}}.

::: {custom-style="Signature Block"}
{{GUIDE NAME}}\
{{DESIGNATION}}, Department of Computer and Communication Engineering\
Supervisor

{{HEAD OF DEPARTMENT NAME}}\
Head, Department of Computer and Communication Engineering

{{PRINCIPAL / DEAN NAME}}\
{{DESIGNATION}}

External examiners: 1. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_   2. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
:::

[[PAGEBREAK]]

::: {custom-style="Front Heading"}
Declaration
:::

We declare that this thesis is our own work and that it has not been submitted, in whole or in part, for any other degree or qualification. Work by others is acknowledged and cited where it is used. The implementation described here builds on the open-source Winterfell library and on the zero-knowledge recipe of Haböck and Al Kindi, as stated in the text. Every measured value reported in this thesis was produced by the benchmark harness described in Chapter 10 on the platform described there, and is traceable to the result files listed in Appendix D.

::: {custom-style="Signature Block"}
{{STUDENT NAME 1 (USN)}}   \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\
{{STUDENT NAME 2 (USN)}}   \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\
{{STUDENT NAME 3 (USN)}}   \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\
{{STUDENT NAME 4 (USN)}}   \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

Place: {{PLACE}}   Date: {{DATE}}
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

We thank our supervisor, {{GUIDE NAME}}, for advising us to treat this project as a research problem rather than a software exercise, and for the questions that shaped the evaluation and the honesty of its claims. We thank {{HEAD OF DEPARTMENT NAME}} and the faculty and staff of the Department of Computer and Communication Engineering for their support and facilities. We are grateful to the authors and maintainers of the open-source software on which this work depends, in particular Winterfell, the Rust toolchain, Hardhat and ethers.js, and to the authors of the research cited in this thesis. Finally, we thank our families and friends for their patience and encouragement. {{ADD OR EDIT PERSONAL ACKNOWLEDGEMENTS}}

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
| HK24 | Haböck and Al Kindi, *A note on adding zero-knowledge to STARKs* [@hk24] |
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
