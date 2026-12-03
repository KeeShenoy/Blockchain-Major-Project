# 7 Zero-Knowledge Construction

This chapter presents $\Pi_{\mathrm{zk}}$, the zero-knowledge membership proof. Its purpose is to make every value the verifier observes independent of the witness, while preserving the polynomial identities that the verifier checks. The construction instantiates the recipe of Haböck and Al Kindi [@hk24] (HK24) for the AIR of Chapter 5, with one adaptation for short traces. It is implemented in `prover-verifier/src/zk/` on the public crates of Winterfell 0.13.1, without modifying the library. The chapter first identifies what must be hidden, then develops each component, states the complete protocol, derives its parameters, and closes with an analysis of when the adaptation matters and an element-by-element correspondence with HK24. The security of the construction is analysed in Chapter 8.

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

This is the PLONK-style telescoping of [@plonk], as used by HK24. Opening the chunks at a point reveals only $Q'$ at that point, the individual chunk values being uniform on the hyperplane defined by (7.6) (Lemma 8.3).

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

![Figure 7.1: The interactive protocol underlying the zero-knowledge proof. Left: prover computation. Arrows: messages. In the non-interactive proof all verifier messages are derived from a Blake3 transcript seeded with the root, the session identifier and the parameters.](PAPER:fig_protocol.png){width=6.3in}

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

further capped by the 128-bit collision resistance of Blake3-256. This is the formula of Winterfell's conjectured-security estimator, which cites ethSTARK [@ethstark], with two changes: the integer $\log_2(\text{blowup})$ is replaced by the real $\log_2(|D|/L)$ of the masked code, and the field term $128$ is replaced by the stricter $128 - \log_2|D|$. The target of 83 bits matches the non-zero-knowledge modes, which reach $\min(128, 3 \cdot 28) - 1 = 83$ bits with 28 queries at blowup 8. Because $L$ depends on $h$ and $h$ on $s$, the implementation searches $s$ from 1 upward with $L = n + s + 2$.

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

Table: Table 7.3: Element-by-element correspondence with Haböck and Al Kindi [@hk24].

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
