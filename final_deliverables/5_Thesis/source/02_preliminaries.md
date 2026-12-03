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

A cryptographic hash function maps strings of arbitrary length to fixed-length digests and is required to be *collision resistant*: no efficient adversary can find two inputs with the same digest except with negligible probability. Generic attacks find collisions in a $b$-bit digest with about $2^{b/2}$ evaluations, so a 256-bit hash offers at most 128 bits of collision resistance. The *random-oracle model* (ROM) [@br93] idealizes a hash function as a uniformly random function to which all parties have oracle access. Security proofs of non-interactive STARKs are carried out in this model; it is an idealization, and real hash functions are only heuristically modelled by it. The thesis is explicit about where an argument depends on it.

The system uses two hash functions, each for the job it is suited to (Table 2.1).

Table: Table 2.1: Roles of the two hash functions.

| Hash | Used for | Reason |
|:--|:--|:--|
| Rescue-XLIX (width 6) [@rescue; @rescueprime] | The credential Merkle tree; arithmetized inside the AIR | Built from field operations: one permutation costs 8 trace rows |
| Blake3-256 [@blake3] | The STARK's Merkle commitments and its Fiat–Shamir transcript | Fast on CPUs; 128-bit collision resistance from a 256-bit digest |

### 2.3.1 Rescue-XLIX

Rescue [@rescue] is an arithmetization-oriented permutation designed so that both its forward and inverse rounds are low-degree polynomial relations. The instance used here, Rescue-XLIX over the 128-bit field, is inherited from Winterfell's Merkle example. Its state has width $t = 6$ field elements, of which 4 form the *rate* and 2 the *capacity*. Round $r$ maps a state $\mathbf{x} \in \mathbb{F}^6$ to

$$\mathbf{y} = M\,\mathbf{x}^{\alpha} + \mathbf{c}^{(1)}_r, \qquad \mathrm{Round}_r(\mathbf{x}) = M\,\mathbf{y}^{1/\alpha} + \mathbf{c}^{(2)}_r, $$ (2.4)

where powers are taken coordinate-wise: an S-box $x \mapsto x^{\alpha}$ with $\alpha = 5$, multiplication by a $6 \times 6$ MDS matrix $M$, addition of round constants, then the inverse S-box $x \mapsto x^{1/\alpha}$ (where $1/\alpha$ denotes $\alpha^{-1} \bmod (p - 1)$), $M$ again, and a second set of constants. The permutation consists of 7 rounds. A comment in the source records that 7 rounds were chosen to give 128-bit security with a 40% margin, computed with the round-number algorithm of the Rescue-Prime specification [@rescueprime], instead of the 50% margin that specification recommends (which would need 8 rounds), primarily to simplify the AIR. This thesis takes the round count from the inherited implementation and does not re-derive it.

The inverse S-box has an exponent of about 128 bits and would be prohibitively expensive as a constraint. The key observation behind Rescue's efficiency in an AIR is that a round can be checked "from both ends": applying the forward half to the current state and the *inverse* of the second half to the next state must give the same intermediate value, and both sides then have degree $\alpha = 5$ (Chapter 5).

The hash of a fixed-length input of $\ell \le 4$ elements is computed by the sponge construction with zero-extension and *no length padding*: the input is added to the rate, the permutation is applied once, and the digest is the first two state elements. A leaf is $\mathrm{Rescue}(v_0, v_1, 0, 0)$ and an internal node is $\mathrm{Rescue}(a_0, a_1, b_0, b_1)$ for children $a, b$. Because the input lengths are fixed and distinguished by the AIR's boundary assertions (Chapter 5), the absence of padding is safe here; it would not be safe for variable-length data.

### 2.3.2 Blake3

Blake3 [@blake3] is a general-purpose hash function based on a reduced-round ChaCha-style compression function in a Merkle-tree mode. The STARK uses its 256-bit output for all Merkle commitments to evaluation tables and to drive the Fiat–Shamir transcript (Section 2.5). Winterfell's Blake3 hasher is used unchanged. A 192-bit truncated variant exists in Winterfell and was measured in this work, but it was not adopted because it lowers collision resistance from 128 to 96 bits (Chapter 11).

## 2.4 Merkle trees

A Merkle tree [@merkle87] over $2^d$ leaves $\ell_0, \dots, \ell_{2^d - 1}$ is a complete binary tree in which every internal node is the hash of its two children. The root $\mathsf{rt}$ is a *binding commitment* to the sequence of leaves: producing two different leaf sequences with the same root requires a collision in the hash function. To show that $\ell_i$ is the $i$-th leaf, one reveals the *authentication path* $\pi_{\mathrm{path}} = (u_1, \dots, u_d)$ of the $d$ siblings on the way from the leaf to the root. The verifier recomputes

$$\mathsf{a}_0 = \ell_i, \qquad \mathsf{a}_{j} = \begin{cases} \mathrm{Rescue}(\mathsf{a}_{j-1}, u_j) & \text{if } b_j = 0,\\ \mathrm{Rescue}(u_j, \mathsf{a}_{j-1}) & \text{if } b_j = 1,\end{cases} \qquad j = 1,\dots,d, $$ (2.5)

where $b_j$ is the $j$-th least significant bit of the index $i$, and accepts if $\mathsf{a}_d = \mathsf{rt}$. Figure 2.1 illustrates a depth-3 example.

![Figure 2.1: A depth-3 Merkle tree. The holder of $v_2$ recomputes the highlighted nodes from its leaf and the three siblings of its authentication path.](ASSET:diagrams/merkle_path.png){width=6.0in}

A Merkle tree is binding but *not hiding*: the root is a deterministic function of the leaves, so anyone who can guess a leaf can test the guess. Two uses of Merkle trees appear in this thesis and must not be confused. The *credential tree* is built by the issuer with Rescue; its root is the public statement. The *commitment trees* are built by the STARK prover with Blake3 over rows of evaluation tables; they are internal to the proof. Winterfell opens several leaves of a commitment tree at once with a *batch multiproof*, which shares common internal nodes between the authentication paths.

## 2.5 Proof systems

### 2.5.1 Relations, completeness and soundness

An NP relation $\mathcal{R}$ is a set of pairs $(x, w)$ of a public *statement* $x$ and a secret *witness* $w$. A proof system for $\mathcal{R}$ is *complete* if an honest prover holding $(x, w) \in \mathcal{R}$ always convinces the verifier, and *sound* if, for $x$ with no witness, no prover convinces the verifier except with small probability, the *soundness error*. A *proof of knowledge* (or *argument of knowledge*, when soundness holds only against efficient provers) additionally guarantees that a convincing prover "knows" a witness, in the sense that one can be extracted from it. Security levels are expressed in bits: a level of $\lambda$ bits means a soundness error of about $2^{-\lambda}$.

### 2.5.2 Interactive oracle proofs and their compilation

STARKs are built from *interactive oracle proofs* (IOPs) [@bcs16]. In each round the prover sends an *oracle*, a function the verifier may query at chosen points rather than read in full, and the verifier replies with public random coins. The BCS transformation [@bcs16] compiles a public-coin IOP into a non-interactive argument in the random-oracle model: each oracle is replaced by a Merkle commitment to its evaluation table, each verifier message by a hash of the transcript so far (the Fiat–Shamir heuristic [@fs86]), and each oracle query by a Merkle opening. Chiesa and Yogev [@cy24] give a systematic treatment of this compilation and its security.

### 2.5.3 Zero knowledge

Zero knowledge [@gmr89] requires that whatever the verifier sees can be produced without the witness. The definitions used in this thesis are the following.

**Definition 2.1** (Verifier's view). For an IOP and a pair $(x, w) \in \mathcal{R}$, the *view* of the honest verifier consists of its random coins, the prover's non-oracle messages, and the answers to its oracle queries.

**Definition 2.2** (Honest-verifier statistical zero knowledge). An IOP for $\mathcal{R}$ is *honest-verifier $\epsilon$-statistical zero knowledge* if there exists an efficient simulator $\mathcal{S}$ such that, for every $(x, w) \in \mathcal{R}$, the view of the honest verifier is within statistical distance $\epsilon$ of $\mathcal{S}(x)$. It is *perfect* if $\epsilon = 0$.

**Definition 2.3** (Non-interactive zero knowledge in the ROM, informal). A non-interactive argument in the ROM is *zero knowledge* if there exists a simulator that, given only $x$ and the ability to program the random oracle, outputs proofs whose distribution, jointly with the oracle, is indistinguishable from real proofs to any adversary making at most $q$ oracle queries.

Honest-verifier zero knowledge of the IOP does not by itself imply zero knowledge of the compiled argument: the Merkle commitments of the BCS transformation are binding but not hiding, so the hashes of unopened rows may leak information unless the committed rows carry enough entropy or the leaves are salted. This distinction is central to Chapter 8.

## 2.6 Algebraic intermediate representations

An *algebraic intermediate representation* (AIR) [@bbhr18] describes a computation as an *execution trace*, a table $T \in \mathbb{F}^{n \times w}$ of $n$ rows (steps) and $w$ columns (registers), together with two kinds of polynomial constraints:

* **Transition constraints** $C_j(\mathbf{t}, \mathbf{t}') = 0$, which relate each row $\mathbf{t}$ to the next row $\mathbf{t}'$ and must hold for every consecutive pair of rows (all but the last);
* **Boundary assertions**, which fix the value of a column at particular rows, for example the public output in the last row.

Constraints may refer to *periodic columns*: fixed public sequences, such as round constants, that repeat with a period dividing $n$. They are interpolated like trace columns and evaluated alongside them.

To prove that a trace satisfies the AIR, the prover identifies the rows with the elements of a subgroup $H = \langle g \rangle$ of order $n$, interpolates each column to $T_i \in \mathbb{F}[X]^{<n}$, and observes that a transition constraint holds on all relevant rows exactly when the polynomial $C_j(T(X), T(gX))$ vanishes on the corresponding subset of $H$, i.e. is divisible by the vanishing polynomial $Z_j$ of that subset. Combining all constraints with random coefficients $\alpha_j$ gives the *composition quotient*

$$\mathcal{Q}(X) = \sum_j \alpha_j \,\frac{C_j\big(T(X),\, T(gX)\big)}{Z_j(X)}, $$ (2.6)

which, except with small probability over the $\alpha_j$, is a polynomial of bounded degree if and only if every constraint holds. Boundary assertions contribute analogous terms $(T_i(X) - y)/(X - g^{r})$ for an assertion that column $i$ equals $y$ in row $r$. The degree of $\mathcal{Q}$ is governed by the constraint degrees: a constraint of degree $e$ in the trace yields a numerator of degree about $e(n-1)$.

## 2.7 DEEP-ALI and FRI

The STARK protocol used by Winterfell, and in this thesis, follows the DEEP-ALI paradigm [@deepfri; @bbhr19]. Its rounds are:

1. **Trace commitment.** The prover evaluates every trace column on $D$ (the *low-degree extension*, LDE) and commits to the rows with a Merkle tree.
2. **Composition commitment.** From the transcript the verifier draws the coefficients $\alpha_j$; the prover computes $\mathcal{Q}$, splits it into polynomials of degree below $n$, evaluates them on $D$ and commits.
3. **Out-of-domain sampling.** The verifier draws a point $z$ outside $D$ and $H$; the prover sends the values of all trace polynomials at $z$ and $gz$ and of the composition pieces at $z$. The verifier checks equation (2.6) at $z$ directly from these values.
4. **DEEP composition.** The verifier draws weights, and the prover forms the *DEEP polynomial* (2.7) below, which is a polynomial of low degree if and only if the claimed out-of-domain values are correct, since each numerator vanishes at the point it is divided by.

$$B(X) = \sum_i a_i\,\frac{T_i(X) - T_i(z)}{X - z} + \sum_i a'_i\,\frac{T_i(X) - T_i(gz)}{X - gz} + \sum_j c_j\,\frac{Q_j(X) - Q_j(z)}{X - z}. $$ (2.7)

5. **Low-degree test.** The prover proves, with FRI, that $B$ is close to a polynomial of the claimed degree, and the verifier spot-checks the relation between $B$ and the committed rows at $s$ random positions.

**FRI** [@fri] proves proximity to a Reed–Solomon code by repeated *folding*. Writing $f(X) = f_e(X^2) + X f_o(X^2)$, a random challenge $\beta$ defines $f'(Y) = f_e(Y) + \beta f_o(Y)$ on the squared domain, halving both the degree bound and the domain; a *folding factor* $\kappa$ generalizes this to $\kappa$ pieces at once. After several folding rounds the prover sends the remaining low-degree *remainder* polynomial in the clear, and the verifier checks consistency between consecutive layers at the query positions. If the original degree bound is already small, the prover can send the polynomial itself as the remainder: there are then no folding layers, and the verifier's only check is that the explicit polynomial agrees with the committed values at the queried positions. This degenerate case is central to both the optimized and the zero-knowledge modes of this thesis.

**Soundness levels.** Deployed systems usually choose the number of queries from a *conjectured* soundness bound. In the form used by Winterfell, following ethSTARK [@ethstark], with $s$ queries, blowup $\beta$, grinding $\gamma$ bits and a field of $b$ bits,

$$\lambda_{\mathrm{conj}} = \min\big(s \log_2 \beta + \gamma,\; b - \log_2 |D|\big) - 1, $$ (2.8)

further capped by the collision resistance of the commitment hash. The query term reflects the conjecture that each query of a rate-$1/\beta$ code catches a far function with probability about $1 - 1/\beta$; the field term bounds the probability of an unlucky out-of-domain sample. *Proven* bounds are lower: they follow from round-by-round soundness theorems in the *unique-decoding regime* (UDR) and the *list-decoding regime* (LDR) [@ask24], and Winterfell implements estimators for both. Block et al. [@bgkttz23] analyse the Fiat–Shamir security of FRI, and Block and Tiwari [@bt24] show that provable non-interactive security can lie 21 to 63 bits below the conjectured value for deployed parameters. This thesis therefore always reports all three numbers: conjectured, proven LDR and proven UDR.

## 2.8 Ethereum, smart contracts and gas

Ethereum [@ethyellow] is a replicated state machine whose state is a mapping from 20-byte addresses to accounts. *Contract accounts* hold code for the Ethereum Virtual Machine (EVM) and persistent storage organised in 32-byte words; Solidity [@soliditydocs] is the dominant high-level language for this code. A *transaction* signed by an externally owned account invokes a contract function and is executed by every node. Execution is metered in *gas*: each EVM operation has a fixed cost, and writing a fresh storage word is among the most expensive operations. Contracts emit *events*, log entries that are not readable by contracts but are recorded in transaction receipts and indexed by clients, which makes them a cheap audit trail.

Two properties of Ethereum matter for this thesis. First, it provides an append-only, publicly verifiable record of which root an issuer published and when, without the issuer having to remain online. Second, on-chain computation is expensive: verifying a STARK of tens of kilobytes in the EVM would cost orders of magnitude more gas than storing and reading a 32-byte root. The design in this thesis therefore uses Ethereum only as a *trust anchor* for the root and performs all proving and verification off-chain. Development and all experiments use Hardhat [@hardhatdocs], which runs a local Ethereum network with pre-funded, publicly known test accounts, and ethers.js [@ethersdocs] as the client library.
