# 3 Literature Review and Research Gap

This chapter situates the work in five bodies of research: blockchain-anchored credential verification, privacy-preserving credentials, zero-knowledge proof systems, zero knowledge and soundness in FRI-based STARKs, and the efficiency techniques that motivated the original project proposal. The review is organised by theme rather than by paper. For each theme it asks what problem the literature solves, under which assumptions, and what it leaves open for the setting of this thesis: a transparent, zero-knowledge proof of membership in an Ethereum-anchored credential batch, built on an existing STARK library and evaluated rigorously. The chapter ends with a comparison of approaches and a precise statement of the research gap.

## 3.1 Blockchain-anchored credential verification

The use of blockchains to verify educational and professional credentials is a mature application area. Rustemi et al. [@rustemi23] review blockchain-based systems for academic certificate verification systematically. The dominant architecture they identify stores a hash of each certificate, or a Merkle root of a batch, on a public or consortium ledger and keeps the documents themselves off-chain; verification compares a presented document with the anchored digest. The ledger replaces the issuer as the online authority, which removes a single point of failure and makes revocation or reissuance publicly visible. The W3C Verifiable Credentials Data Model [@vcdm2] standardises how credentials, issuers, holders and proofs are represented and exchanged, but deliberately leaves the choice of proof mechanism open.

Anchoring a digest on-chain while computing off-chain is a general pattern beyond credentials. Gu and Nawab's zk-Oracle [@zkoracle], for example, provides trusted off-chain computation and storage for decentralised applications, with on-chain commitments to the results. The rationale is economic: storage and computation on Ethereum are metered in gas [@ethyellow], so on-chain state should be small and on-chain computation rare.

The privacy limitation of this architecture follows directly from the verification procedure. To check a document against an anchored hash, the verifier must see the document; to check membership against an anchored Merkle root, it must see the leaf, its path and its index. Hashing the credential before anchoring hides its contents from the public, but not from the verifier, and not the *identity* of the credential from anyone who can recompute leaves. The systems reviewed in [@rustemi23] therefore provide integrity and availability, not unlinkability or minimal disclosure. This thesis keeps the anchoring architecture, a Merkle root in a minimal contract, and replaces the disclosing verification step with a zero-knowledge proof.

## 3.2 Privacy-preserving credentials

Privacy for credentials has a long cryptographic history, and three lines of work are relevant.

**Signature-based anonymous credentials.** Camenisch and Lysyanskaya [@cl02] introduced signature schemes with efficient protocols that allow a holder to prove possession of a signature on committed attributes without revealing the signature or the attributes. Coconut [@coconut] extends this line to threshold issuance and selective disclosure designed for distributed ledgers. These schemes support expressive statements over attributes and per-credential revocation mechanisms, but they rest on number-theoretic assumptions, RSA-type or pairing-based, and require the issuer to hold signing keys and to issue each credential interactively. They do not fit an issuer who wishes simply to publish one commitment to a batch.

**Zero-knowledge membership with SNARKs.** Zerocash [@zerocash] popularised the pattern used in this thesis: a coin (here, a credential) is a leaf of a Merkle tree whose root is public, and the owner proves in zero knowledge that it knows an opening of some leaf, without revealing which. Zerocash used a pairing-based SNARK with a trusted setup. zk-creds [@zkcreds] generalises the idea to anonymous credentials built from general-purpose zkSNARKs and existing identity documents, so that issuers need not hold special signing keys. These systems achieve very small proofs and fast verification, but they inherit the trusted setup and the pairing assumptions of their proof systems.

**Aggregation over Merkle trees.** Kuznetsov et al. [@kuznetsov24] propose a mechanism that aggregates zero-knowledge proofs over Merkle trees and evaluate it on Ethereum block data. Their concern is the efficiency of verifying many proofs; individual membership privacy against a batch-aware verifier is not the subject of that work.

Across these lines, the membership statement itself is well understood. What differs is the proof system and therefore the trust assumptions: signature-based schemes need issuer keys and number-theoretic assumptions, and SNARK-based schemes need a structured reference string. A transparent alternative removes the latter, at the cost of larger proofs and, as this thesis shows, a zero-knowledge property that must be added deliberately.

## 3.3 Zero-knowledge proof systems: from trusted setup to transparency

The theory of zero knowledge begins with Goldwasser, Micali and Rackoff [@gmr89]. For practical systems, the relevant distinction is how the proof system obtains its succinctness and what that costs in trust.

**Pairing-based SNARKs.** Groth16 [@groth16] gives the shortest known pairing-based proofs, three group elements, with verification by a constant number of pairings. Its structured reference string is specific to a circuit and must be generated by a trusted party or a multi-party ceremony. PLONK [@plonk] replaces the circuit-specific setup with a universal and updatable one, and its permutation argument over Lagrange bases has become a template for many later systems; the telescoping style of masking quotient chunks used in Chapter 7 descends from it via [@hk24]. Both rely on pairing-friendly elliptic curves and knowledge-type assumptions, and neither is believed to be post-quantum.

**Transparent hash-based arguments.** Ben-Sasson et al. introduced STARKs [@bbhr18; @bbhr19]: interactive oracle proofs over Reed–Solomon codes, compiled into non-interactive arguments by Merkle commitments and the Fiat–Shamir transformation [@fs86; @bcs16]. Their security rests on collision-resistant hashing in the random-oracle model [@br93], their setup consists of public parameters only, and their prover runs in quasi-linear time. The low-degree test FRI [@fri], the out-of-domain sampling technique DEEP [@deepfri] and proximity gaps for Reed–Solomon codes [@bciks] supply the soundness analysis. Aurora [@aurora] gave transparent succinct arguments for rank-1 constraint systems, built on univariate IOPs with zero-knowledge masking. Chiesa and Yogev [@cy24] provide a comprehensive textbook treatment of building cryptographic proofs from hash functions.

Table 3.1 contrasts the two families on the properties that matter for credential membership.

Table: Table 3.1: Pairing-based SNARKs and hash-based STARKs for a membership statement.

| Property | Pairing-based SNARK (e.g. Groth16 [@groth16]) | Hash-based STARK [@bbhr18; @bbhr19] |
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

The security of a deployed STARK depends on how its parameters are chosen. The ethSTARK documentation [@ethstark] sets parameters from a *conjectured* bound in which each query contributes $\log_2$ of the blowup factor in bits, together with optional proof-of-work grinding; Winterfell implements this formula, with a field-size term and a cap at the commitment hash's collision resistance (Section 2.7). Provable analyses are more conservative. Block, Garreta, Katz, Thaler, Tiwari and Zając [@bgkttz23] analyse the Fiat–Shamir security of FRI and related SNARKs, and Block and Tiwari [@bt24] quantify the concrete security of non-interactive FRI, showing that provable security can be 21 to 63 bits below the conjectured value for deployed parameter sets. Atapoor, Delpech de Saint Guilhem and Al Kindi [@ask24] state round-by-round soundness theorems for DEEP-ALI with FRI in the unique- and list-decoding regimes; Winterfell's proven-security estimator implements them.

Two lessons follow for this thesis. First, a security level must be reported with its regime: a "100-bit" conjectured level and a 40-bit provable level describe the same parameters. Second, protocol modifications, such as masking, change the code rate on which these estimates depend, so the estimates must be recomputed rather than inherited. Chapter 8 does both and is explicit that the estimates for the modified protocol are argued to apply, not proved.

## 3.5 Zero knowledge for FRI-based STARKs

Zero knowledge in univariate IOPs is obtained by masking: committed polynomials are randomized so that the evaluations the verifier sees are distributed independently of the witness, while the polynomial identities the verifier checks still hold. Aurora [@aurora] introduced masking for its univariate sumcheck and low-degree test. Translating such masking correctly to FRI-based STARKs has proved subtle.

Haböck's summary of the FRI low-degree test [@hab22] is a widely used tutorial. Haböck and Al Kindi [@hk24] later revisited zero knowledge for FRI-based STARKs and noted that an earlier version of that tutorial misinterpreted the role of the batching mask: because FRI folding also folds the trace randomizers, a mask on the *batched* polynomial is essential, committed before the batching randomness is drawn. Their note reports gaps in the zero-knowledge treatment of several production codebases (Plonky2, RISC Zero and Triton), which have since been patched, and identifies the decomposition of the quotient polynomial as a recurring source of errors. Their recipe consists of four parts:

1. witness (trace) polynomials randomized outside the trace domain, $\hat w = w + v_H\, r$ (their Protocol 1);
2. a batching mask $R$ with $|H| + h - 1$ coefficients, committed before the batching randomness, so that the batched polynomial is independent of the witness (their Protocol 2, Lemma 2 and Remark 3);
3. three ways of decomposing the quotient. The FFT-type split needs witness masks of size $2d(e\,n_F + n_D) + n_D$ (their eq. (3)); the canonical and Lagrange splits use PLONK-style telescoping masks [@plonk] with witness masks $2(e\,n_F + n_D) \le h \le |H|$ (their eq. (10)), where $e$ is the extension degree, $n_F$ the number of out-of-domain points, $n_D$ the number of FRI queries, and the factor 2 accounts for the evaluation of each trace polynomial at both $x$ and $gx$;
4. perfect honest-verifier zero knowledge of each resulting IOP (their Theorems 4, 6, 7 and 8).

They also observe that when $h \ll |H|$ the evaluation domain need not grow (their Section 5).

Two features of this recipe are decisive for the present work. First, the bound $h \le |H|$ and the remark that $D$ can be kept assume that the trace is long compared with the number of queries. A credential batch of 128 entries gives a Rescue trace of only $n = 64$ rows, while about 37 queries are needed after masking; with the factor 2, the masks would need about 110 coefficients, exceeding $|H|$. The short-trace regime is therefore exactly where the recipe's assumptions fail, and Chapter 7 develops an adaptation for it. Second, [@hk24] treats the IOP; it states that honest-verifier zero knowledge suffices for the final non-interactive proof but does not prove that step. A full proof of non-interactive zero knowledge for a compiled STARK with unsalted Merkle leaves therefore does not exist in the literature this thesis builds on, and Chapter 8 identifies the gap rather than filling it.

Atapoor et al. [@ask24] provide the complete counterpart for a different statement: a zero-knowledge STARK-based signature scheme from the RPO permutation, with DEEP-ALI and the BCS transformation in the random-oracle model, Blake3 as the hash, and parameter sets reported at 113 and 122 bits. Their work demonstrates that a fully specified zero-knowledge STARK is practical, and their soundness theorems underpin the proven estimates used here.

## 3.6 Arithmetization-oriented hashing

The cost of a Merkle-membership proof is dominated by the hash function evaluated inside the statement. Bitwise hashes such as SHA-256 require tens of thousands of constraints per invocation in arithmetic constraint systems. Arithmetization-oriented hashes are designed instead from field operations. Rescue [@rescue] alternates low-degree power maps $x^\alpha$ and their inverses with MDS layers, so that each round is a degree-$\alpha$ relation between consecutive states; Rescue-Prime [@rescueprime] standardises the construction and its round-number algorithm. Poseidon [@poseidon] uses partial S-box layers to reduce cost further, and is widely deployed in SNARK systems. The present work inherits Rescue-XLIX with 7 rounds from Winterfell's Merkle example; one hash costs 8 rows of a 7-column trace. This choice, more than any property of the proof system, explains the small size and fast proving of the statement in this thesis, and it is the main reason why numerical comparisons with systems that prove SHA-256 paths are not meaningful (Section 11.10).

## 3.7 Techniques named in the project proposal

The approved proposal for this project named three techniques as inspiration. A thesis must state clearly how they relate to the work, because none of them is implemented here.

**eSTARK** [@estark] extends STARKs with arguments, lookup, permutation and connection arguments, through an extended AIR. These arguments serve statements with tables or permutations. The Merkle-path statement is a fixed sequence of hash rounds and conditional swaps with no lookups or permutations, so plain AIR suffices; adding an auxiliary trace segment would introduce a second commitment round for no benefit.

**Split** [@split] reduces SNARK prover memory by partitioning a large circuit into components connected by hash circuits. Applied to this statement, splitting the proof into one STARK per path segment would divide peak memory roughly by the number of segments but multiply proof size and verification time by about the same factor, which conflicts with the efficiency objectives at the sizes studied. The memory reduction actually achieved here comes from *compact commitment storage*, discarding and recomputing the lowest Merkle levels of the prover's commitment trees (Chapter 9). This is a hash-based memory saving in the general spirit of Split, but not its technique. The prover mode called `split` in the code base is an ablation of compact storage and should not be confused with the Split paper.

**Ligerolight** [@ligerolight] is an IOP-based zero-knowledge argument with a batch zero-knowledge inner-product argument, benchmarked on a Merkle authentication path; its abstract reports a tree with 32 leaves and a proof of about 131 KB. Its batch inner-product argument exists because Ligero's linear and quadratic tests reduce to inner products, a structure that an AIR does not have. The generic ideas it shares with STARKs, hashing all evaluations at a position into one Merkle leaf, one low-degree test for many polynomials, and compressed multi-openings, are already present in Winterfell's design. Ligerolight's benchmark uses SHA-256 inside the statement, which makes its numbers incomparable with a Rescue-based statement.

Appendix F maps each proposed technique onto what was built. The accurate description of this work is *a transparent STARK with AIR, compact commitment storage, batched openings through Merkle multiproofs and DEEP composition, and a measured FRI configuration*, together with a zero-knowledge mode.

## 3.8 Evaluation methodology

Performance claims in the applied zero-knowledge literature are often reported as single measurements or means of a few runs, on heterogeneous hardware, for statements of different size. Such numbers support order-of-magnitude comparisons at best. Two methodological tools address this within a single study. *Paired designs* run the configurations under comparison in alternating order on the same machine, so that slow drift and background load affect them alike. *Bootstrap confidence intervals* [@efron79] quantify the uncertainty of a median difference without distributional assumptions. This thesis adopts both (Chapter 10) and reports a difference as established only when its 95% interval excludes zero. It also distinguishes resident memory, which at the sizes studied is dominated by the program image, from the peak heap held by the proving algorithm, which earlier project measurements had conflated.

## 3.9 Synthesis and research gap

Table 3.2 compares the approaches discussed in this chapter with the work of this thesis along the dimensions that define the problem.

Table: Table 3.2: Positioning of this work. Entries for other systems are restricted to properties stated in the cited works.

| Approach | Membership privacy | Setup | Assumptions | Zero-knowledge status for STARKs | Evaluation against a baseline |
|:--|:--|:--|:--|:--|:--|
| Anchored digest or root [@rustemi23] | No | None | Hashing | n/a | n/a |
| CL / Coconut credentials [@cl02; @coconut] | Yes | Issuer keys | RSA / pairings | n/a | n/a |
| Zerocash, zk-creds [@zerocash; @zkcreds] | Yes | Trusted SRS | Pairings | n/a | n/a |
| HK24 recipe [@hk24] | (generic) | Transparent | Hashing, ROM | Perfect HVZK of the IOP; assumes $h \ll \lvert H\rvert$ | Not measured |
| RPO-STARK signatures [@ask24] | (different statement) | Transparent | Hashing, ROM | Complete ZK STARK | Parameter sets reported |
| Ligerolight [@ligerolight] | Yes (zero knowledge) | Transparent | Hashing | Different proof system | Single system |
| **This thesis** | **Yes** | **Transparent** | **Hashing, ROM** | **Statistical HVZK proved; NIZK argued; short traces** | **Paired, original vs optimized vs ZK** |

The review establishes that the components needed for a transparent, zero-knowledge credential membership proof exist in the literature: the membership pattern [@zerocash], the STARK machinery [@bbhr19; @fri; @deepfri], arithmetization-oriented hashing [@rescue] and a careful zero-knowledge recipe [@hk24]. It also establishes four gaps, which define the contribution of this thesis.

1. **No demonstrated risk in the credential setting.** The literature warns that STARK libraries do not randomize their outputs, but we did not find a study that demonstrates what an unmasked STARK *membership* proof reveals, and to whom, in a credential setting where the issuer knows the whole batch.
2. **No account of instantiating the recipe on an existing library.** The recipe of [@hk24] is stated abstractly. We did not find an element-by-element account of how it is instantiated on the public interfaces of an existing STARK library, without forking it, together with the engineering consequences.
3. **The short-trace regime is unaddressed.** The recipe's mask bound and its remark on keeping the evaluation domain assume $h \ll |H|$. For realistic credential batches this assumption fails, and how to keep the domain small in that regime has not been examined.
4. **No measured cost against an optimized baseline.** The overhead of zero knowledge for STARK membership proofs has not, to our knowledge, been measured against both the original and an optimized non-zero-knowledge prover with paired statistics and scaling across tree depths.

The contribution of this thesis is an *instantiation, analysis and evaluation* that addresses these four gaps for one concrete statement. It is not a new zero-knowledge technique, and it does not claim to advance the provable security of STARKs.
