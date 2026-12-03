# 5 Arithmetization of Rescue Merkle Membership

A STARK proves statements about execution traces. This chapter translates the relation of equation (4.1) into an algebraic intermediate representation: an execution trace, transition constraints and boundary assertions whose satisfaction is equivalent to knowledge of a credential and authentication path leading to the public root. The AIR is adapted from the Merkle example distributed with Winterfell [@winterfell], with two changes introduced in this work and motivated by soundness and privacy: a boundary assertion that forces the first hash to be a genuine leaf, and a relaxation of the index column so that it can be blinded. The description below follows the implementation (`prover-verifier/src/air.rs` and `merkle-core/src/rescue.rs`).

## 5.1 Trace layout

The computation to be proved is the sequence of $d + 1$ Rescue permutations that hash a leaf and then combine it with each of the $d$ siblings. Each permutation is laid out in a *cycle* of 8 rows: one row for the input state and one row after each of the 7 rounds. The last row of a cycle is the permutation output; the transition from it to the first row of the next cycle *loads* the next sibling. The trace therefore has

$$n = 8\,(d + 1) $$ (5.1)

rows and $w = 7$ columns (Figure 5.1). Columns 0 to 5 hold the Rescue state $(x_0, \dots, x_5)$, of which $x_0, \dots, x_3$ form the rate and $x_4, x_5$ the capacity. Column 6 carries the index bit that decides, at each loading step, whether the running digest is the left or the right child.

![Figure 5.1: Layout of the execution trace at depth 7: 8 cycles of 8 rows, 7 columns. Row 0 holds the zero-extended leaf input, each cycle's last row the permutation output, and row 63 the root.](ASSET:diagrams/trace_layout.png){width=5.6in}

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

Three alternatives were considered and not adopted. A *Poseidon*-based tree [@poseidon] would reduce the number of S-box applications per round, but the Rescue AIR was inherited, tested and sufficient, and changing the hash would change the root format of the whole system. Storing the index bits in a *dedicated column constrained in every row* would simplify the constraint but, as Chapter 6 shows, makes the column a deterministic function of the index and leaks it. An *auxiliary trace segment* (as in eSTARK-style extended AIRs [@estark]) would only be needed for lookups or permutations, which this statement does not have.
