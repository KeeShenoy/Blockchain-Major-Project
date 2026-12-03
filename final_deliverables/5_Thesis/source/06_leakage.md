# 6 Information Leakage in Unmasked STARK Proofs

A STARK proof does not contain the witness: none of the field elements of the credential or of the path appears in the proof bytes, and a test in the code base (`proof_bytes_do_not_contain_witness_values`) confirms this for every mode. It is tempting to conclude that the proof is private. This chapter shows that the conclusion is wrong for the membership statement. It analyses what an unmasked proof reveals, describes an identification attack by a verifier who knows the batch, analyses a narrower leak through the index column and the fix applied to it, and discusses the residual risk of credential guessing. The analysis answers research question RQ1 and motivates the zero-knowledge construction of Chapter 7.

## 6.1 What a non-zero-knowledge proof reveals

In the non-zero-knowledge modes the prover is Winterfell's standard prover, with the AIR of Chapter 5. The verifier receives:

1. the Merkle roots of the trace commitment and the composition commitment;
2. at each of the $s = 28$ query positions $x \in \mathcal{X} \subset D$, the full trace row $(T_0(x), \dots, T_6(x))$ and the composition row, with authentication paths;
3. the out-of-domain values $T_i(z)$, $T_i(gz)$ and the composition values at $z$;
4. the FRI layers (or, in the optimized mode, the explicit remainder polynomial).

Every one of these values is a deterministic function of the trace, and the trace is a deterministic function of the witness. Winterfell adds no randomness: its documentation states that it does not provide perfect zero knowledge [@winterfell]. The opened values are therefore *evaluations of known-degree polynomials determined by the witness*. Whether this leaks depends on what else the verifier knows.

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
