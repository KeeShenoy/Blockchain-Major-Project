# 8 Security Analysis

This chapter analyses the security of $\Pi_{\mathrm{zk}}$ and of the surrounding system. Its guiding principle is to state, for every property, the *level of rigour* with which it is established. Four levels are used: **proved** (a mathematical proof under stated assumptions); **argued** (a structured argument with identified informal steps); **estimated** (a number obtained from a published formula whose applicability to this protocol is argued, not proved); and **tested** (an executable check, which is evidence, not proof). Table 8.4 at the end of the chapter summarises the results.

## 8.1 Completeness

For an honest witness the trace satisfies the AIR (Proposition 5.1), so $\mathcal{Q}$ is a polynomial. Since $\tilde T_i$ agrees with $T_i$ on $H$, the constraints evaluated on the masked columns vanish on the same rows, and $\mathcal{Q}$ computed from the masked columns is still a polynomial. Adding $m(gX)$ preserves this; the chunks recompose exactly by (7.6), so the out-of-domain check (7.10) holds; and $f = R + B$ satisfies (7.11) at every point of $D$. Completeness is therefore perfect, apart from the negligible event that $z \in H$, which the verifier rejects and an honest prover cannot influence. The test `valid_proofs_verify_at_every_supported_depth` confirms that proofs verify at depths 7, 15, 31 and 63. **Status: proved; tested.**

## 8.2 Soundness

We argue soundness structurally and estimate its level. We do not prove a soundness bound for $\Pi_{\mathrm{zk}}$; HK24 does not analyse soundness either. The argument has five parts.

1. **The AIR is enforced as before.** $\tilde T_i$ equals the trace on $H$, so any trace committed through the masked columns is subject to exactly the constraints of Chapter 5.
2. **The shifted column cannot help a cheating prover.** $m(gX)$ is a polynomial committed with the trace before the constraint coefficients are drawn. If the committed trace does not satisfy the AIR, $\mathcal{Q}$ is a rational function that is not a polynomial for all but a negligible fraction of coefficient choices, and adding a fixed polynomial cannot make it one.
3. **The batching mask is committed first.** $R$ is fixed before the weights $a, c$ are drawn, so $f$ tests an affine combination of committed functions, the setting in which proximity gaps for affine spaces apply [@bciks].
4. **Shared weights lose nothing.** For one column, the batched term with a shared weight is $U(X)$ of equation (8.1) below. The numerator vanishes at $z$ if and only if $v_1 = T(z)$, and at $gz$ if and only if $v_2 = T(gz)$, since $z \ne gz$. Hence $U$ is a polynomial if and only if both claimed values are correct, as with independent weights.
5. **The low-degree test is a direct comparison.** With no folding rounds, the test compares an explicit polynomial of fixed length $L$ with the committed combination at $s$ random points of $D$. A combination that is $\delta$-far from every polynomial of degree less than $L$ passes with probability at most $(1 - \delta)^s$.

The shared-weight term of point 4 is

$$U(X) = \frac{T(X) - v_1}{X - z} + \frac{T(X) - v_2}{X - gz} = \frac{T(X)\,(2X - z - gz) - v_1 (X - gz) - v_2 (X - z)}{(X - z)(X - gz)}. $$ (8.1)


**Estimates.** Two kinds of estimate are reported (Table 7.1). The *conjectured* level (7.12) rests on the ethSTARK conjecture [@ethstark], extrapolated to the rate of the masked code. The *proven* levels use Winterfell's implementation of the round-by-round soundness theorems of Atapoor et al. [@ask24] for DEEP-ALI with FRI, with the masked degree bound $L$ in place of $n$, the masked rate $L/|D|$, and no folding-round terms. In the list-decoding regime the estimator searches over a proximity parameter and takes the minimum of an ALI term, a DEEP term, a commitment term and a query term $-s\log_2\!\big((1 + \tfrac{1}{2m})\sqrt{\rho}\big)$; in the unique-decoding regime the query term is $-s \log_2\!\big((1 + \rho^+)/2\big)$ with $\rho^+ = (L + 2)/|D|$. At depth 7 the estimates are 84 conjectured, 41 list-decoding and 27 unique-decoding bits; the non-zero-knowledge modes give 83, 41 and 23 bits. **That these theorems apply to the modified protocol is argued, not proved.**

**These levels are not adequate for production.** A 41-bit round-by-round bound gives no meaningful non-interactive guarantee against an adversary able to evaluate the hash $2^{40}$ times. Even the conjectured level is below the 100 or more bits common in recent systems [@ask24], and Block and Tiwari [@bt24] document gaps of 21 to 63 bits between conjectured and provable non-interactive security for deployed parameters. Table 8.1 shows, analytically, what higher targets would require.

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

The deployed proof replaces the verifier's coins with the Blake3 transcript and the oracles with Merkle trees whose leaves are the *unsalted* committed rows. HK24 states that honest-verifier zero knowledge is sufficient for the final non-interactive proof, relying on the construction of Aurora [@aurora]; it does not prove that step. For $\Pi_{\mathrm{zk}}$, two further steps are needed. We argue them, but we do not prove them.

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

The credential tree uses Rescue-XLIX with 7 rounds, inherited from Winterfell's Merkle example. The source records that 7 rounds give 128-bit security with a 40% margin under the Rescue-Prime round-number algorithm [@rescueprime], whereas the specification recommends a 50% margin (8 rounds). The binding of the credential tree rests on the collision resistance of this instance; this thesis does not re-derive its security. The inherited hasher type also declares a collision-resistance constant of 64 bits for use by Winterfell's security estimator; that constant has no effect here, because Rescue is not used as the STARK's commitment hash, but it indicates that the security of the instance should be reviewed before any production use. The STARK's commitments use Blake3-256, with 128-bit collision resistance, which caps every security estimate at 128 bits. A 192-bit variant would reduce proofs by about 10% but lower collision resistance to 96 bits and was not adopted.

## 8.9 Out of scope

Timing, cache and power side channels on the prover are not addressed; the prover is not written to be constant-time. The proof does not hide the tree depth or the root, which are public by design. Holder binding, nullifiers and attribute disclosure are outside the relation.

## 8.10 Summary

Table 8.4 summarises the status of every security property discussed in this chapter.

Table: Table 8.4: Status of the security properties of $\Pi_{\mathrm{zk}}$ and the system.

| Property | Status | Evidence |
|:--|:--|:--|
| Completeness | Proved | Sec. 8.1; tests at all depths |
| Soundness of the protocol | Argued (structure) | Sec. 8.2, five-part argument |
| Security level, depth 7 | Estimated: 84 conjectured, 41 LDR, 27 UDR bits | Eq. (7.12); estimator of [@ask24] |
| Production adequacy | Not adequate | Sec. 8.2; [@bt24] |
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
