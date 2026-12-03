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
