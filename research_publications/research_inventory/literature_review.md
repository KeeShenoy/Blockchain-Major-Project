# Literature review and novelty assessment

Searches were run on 19 November 2026. Each reference below was checked for title, authors, venue,
year, and DOI or official URL. The **Verified** column records how. "Metadata" means the
bibliographic record was confirmed from an official or bibliographic source (publisher, DOI
resolver, DBLP, IACR, Dagstuhl, Project Euclid, NSF PAR). "Content" means a specific claim was
checked against the text or abstract. A reference is cited in the manuscript only for statements
its abstract, or a source we could read, supports.

> **Update, 20 November 2026.** The full PDF of ePrint 2024/1037 (version of 20 February 2025,
> 21 pages) was supplied by the team and read in full. The equation-level comparison is in
> `hk24_equation_comparison.md`, and the earlier caveat no longer applies to HK24. The earlier notes
> were checked against the paper. They were correct about Protocols 1 and 2, Lemma 2, Remark 3,
> eq. (10), §4.1, and §5, with one correction: the project's notes applied HK24's §5 cost estimate
> in the wrong regime (`1 + 4/(3 log|H|)`; the applicable one is `1 + 1/log|H|`, because
> `d·|H| < |D|` here). The full text of ePrint 2024/1553 was **still not read**; only its abstract.
> Its link to Winterfell's proven-security estimator was confirmed from Winterfell's source code.
>
> **Original limitation, 19 November.** IACR's server answered automated requests with a Cloudflare
> bot check, which was not bypassed.

## 1. Verified reference list

### Foundations: interactive proofs, zero knowledge, Fiat–Shamir

| Key | Reference | Venue / year | DOI or URL | Verified | Used for |
|---|---|---|---|---|---|
| GMR89 | S. Goldwasser, S. Micali, C. Rackoff, "The knowledge complexity of interactive proof systems" | SIAM J. Comput. 18(1):186–208, 1989 | 10.1137/0218012 | Metadata (DBLP, DOI) | Definition of zero knowledge |
| FS86 | A. Fiat, A. Shamir, "How to prove yourself: Practical solutions to identification and signature problems" | CRYPTO '86, LNCS 263, pp. 186–194 (published 1987) | 10.1007/3-540-47721-7_12 | Metadata | Fiat–Shamir transform |
| BR93 | M. Bellare, P. Rogaway, "Random oracles are practical: A paradigm for designing efficient protocols" | ACM CCS 1993, pp. 62–73 | 10.1145/168588.168596 | Metadata, abstract | Random-oracle model |
| BCS16 | E. Ben-Sasson, A. Chiesa, N. Spooner, "Interactive oracle proofs" | TCC 2016-B, LNCS 9986, pp. 31–60 | 10.1007/978-3-662-53644-5_2 | Metadata, abstract (compiler from public-coin IOPs to NI proofs in the ROM) | IOP model, BCS transform |
| CY24 | A. Chiesa, E. Yogev, *Building Cryptographic Proofs from Hash Functions* | Book, 2024 (open, snargsbook.org) | https://snargsbook.org | Metadata, scope | Rigorous treatment of hash-based proofs in the ROM, incl. zero knowledge |

### STARKs, FRI, DEEP, proximity gaps, soundness

| Key | Reference | Venue / year | DOI or URL | Verified | Used for |
|---|---|---|---|---|---|
| BBHR18-ePrint | E. Ben-Sasson, I. Bentov, Y. Horesh, M. Riabzev, "Scalable, transparent, and post-quantum secure computational integrity" | IACR ePrint 2018/046 | https://eprint.iacr.org/2018/046 | Metadata | STARK, AIR |
| BBHR19 | Same authors, "Scalable zero knowledge with no trusted setup" | CRYPTO 2019, LNCS 11694, pp. 701–732 | 10.1007/978-3-030-26954-8_23 | Metadata (DBLP, OpenAlex, zbMATH) | Peer-reviewed STARK reference |
| BBHR18-FRI | Same authors, "Fast Reed–Solomon interactive oracle proofs of proximity" | ICALP 2018, LIPIcs 107, 14:1–14:17 | 10.4230/LIPIcs.ICALP.2018.14 | Metadata (Dagstuhl) | FRI |
| BGKS20 | E. Ben-Sasson, L. Goldberg, S. Kopparty, S. Saraf, "DEEP-FRI: Sampling outside the box improves soundness" | ITCS 2020, LIPIcs 151, 5:1–5:32 | 10.4230/LIPIcs.ITCS.2020.5 | Metadata, abstract (DEEP-ALI, out-of-domain sampling) | DEEP-ALI |
| BCIKS23 | E. Ben-Sasson, D. Carmon, Y. Ishai, S. Kopparty, S. Saraf, "Proximity gaps for Reed–Solomon codes" | J. ACM 70(5), art. 31, 2023 (FOCS 2020 version: 10.1109/FOCS46700.2020.00088) | 10.1145/3614423 | Metadata, abstract (proximity gaps for affine spaces) | Batched proximity testing with an affine mask term |
| ethSTARK | E. Ben-Sasson, "ethSTARK documentation" | IACR ePrint 2021/582 | https://eprint.iacr.org/2021/582 | Metadata | Conjectured-security formula convention |
| BGKTTZ23 | A. R. Block, A. Garreta, J. Katz, J. Thaler, P. R. Tiwari, M. Zając, "Fiat–Shamir security of FRI and related SNARKs" | ASIACRYPT 2023, LNCS 14439, pp. 3–40 | 10.1007/978-981-99-8724-5_1 | Metadata, abstract | Non-interactive soundness of FRI |
| BT24 | A. R. Block, P. R. Tiwari, "On the concrete security of non-interactive FRI" | SCN 2024 (LNCS); ePrint 2024/1161 | 10.1007/978-3-031-71070-4_13 | Metadata, abstract (provable security of deployed parameters 21–63 bits below conjectured) | Caveat on conjectured security |
| HK24 | U. Haböck, Al Kindi, "A note on adding zero-knowledge to STARKs" (the PDF title says "STARK") | IACR ePrint 2024/1037 (preprint; 4 revisions; PDF dated 20 Feb 2025) | https://eprint.iacr.org/2024/1037 | **Full text read** | ZK recipe: Protocol 1 (trace randomization), Protocol 2 (batching mask; Lemma 2, Remark 3), eqs. (3), (9), (10), Section 4.1, Section 5, Theorems 4/6/7/8; gaps found in Plonky2, RISC Zero, Triton (§1; footnote 2: not exploitable) |
| ASK24 | S. Atapoor, C. Delpech de Saint Guilhem, Al Kindi, "STARK-based signatures from the RPO permutation" | IACR ePrint 2024/1553; published version DOI 10.62056/absgbn-3y (ISSN 3006-5496, which appears to be IACR Communications in Cryptology; confirm) | https://eprint.iacr.org/2024/1553 | Metadata, abstract (ZK STARK, DEEP-ALI + BCS in ROM, Blake3, 113/122-bit parameter sets). Winterfell's `security.rs` cites its Theorems 2 and 3 for the proven estimates | Closest worked ZK-STARK; source of Winterfell's proven-security formulas. **Full text not read** |
| Hab22 | U. Haböck, "A summary on the FRI low degree test" | IACR ePrint 2022/1216 | https://eprint.iacr.org/2022/1216 | Metadata. HK24 states that an earlier version misinterpreted the masking step and that the summary has since been updated | Cited only for HK24's statement about it |
| PLONK | A. Gabizon, Z. J. Williamson, O. Ciobotaru, "PLONK: Permutations over Lagrange-bases for oecumenical noninteractive arguments of knowledge" | IACR ePrint 2019/953 | https://eprint.iacr.org/2019/953 | Metadata | Telescoping blinding of quotient pieces |
| eSTARK | H. Masip-Ardevol, M. Guzmán-Albiol, J. Baylina-Melé, J. L. Muñoz-Tapia, "eSTARK: Extending STARKs with arguments" | IACR ePrint 2023/474 (journal version listed by the author in *Designs, Codes and Cryptography*; **journal DOI not found, so cite the ePrint**) | https://eprint.iacr.org/2023/474 | Metadata | Explains what was *not* implemented |
| Aurora (BSCR+19) | E. Ben-Sasson, A. Chiesa, M. Riabzev, N. Spooner, M. Virza, N. P. Ward, "Aurora: Transparent succinct arguments for R1CS" | EUROCRYPT 2019, LNCS 11476 (volume from HK24's reference list); ePrint 2018/828. DOI not retrieved | https://eprint.iacr.org/2018/828 | Metadata; its role confirmed by HK24 §2 (the masking construction HK24 revisits) | Original masking construction for FRI-based IOPs |
| Winterfell | Winterfell STARK prover/verifier (Meta, later Polygon Miden), crate 0.13.1 | Software, MIT licence | https://github.com/facebook/winterfell | README states "succinct proofs but NOT perfect zero-knowledge"; issue #9 open. **Source read**: `winter-air-0.13.1/src/proof/security.rs`. Conjectured = ethSTARK Conjecture 1, Eq. (19); proven = 2024/1553 Theorems 2 and 3, round-by-round | Proof system; security estimator ported by the ZK mode |

### Hashes and primitives

| Key | Reference | Venue / year | DOI or URL | Verified | Used for |
|---|---|---|---|---|---|
| Rescue | A. Aly, T. Ashur, E. Ben-Sasson, S. Dhooghe, A. Szepieniec, "Design of symmetric-key primitives for advanced cryptographic protocols" | IACR ToSC 2020(3):1–45 | 10.13154/tosc.v2020.i3.1-45 | Metadata (journal site, DOAJ) | Rescue |
| RescuePrime | A. Szepieniec, T. Ashur, S. Dhooghe, "Rescue-Prime: a standard specification (SoK)" | IACR ePrint 2020/1143 | https://eprint.iacr.org/2020/1143 | Metadata | Rescue-Prime algorithms |
| Poseidon | L. Grassi, D. Khovratovich, C. Rechberger, A. Roy, M. Schofnegger, "Poseidon: A new hash function for zero-knowledge proof systems" | USENIX Security 2021, pp. 519–535 | https://www.usenix.org/conference/usenixsecurity21/presentation/grassi | Metadata | Arithmetization-oriented hashing |
| BLAKE3 | J. O'Connor, J.-P. Aumasson, S. Neves, Z. Wilcox-O'Hearn, "BLAKE3: one function, fast everywhere" | Specification, 2020 | https://github.com/BLAKE3-team/BLAKE3-specs | Metadata (spec, IETF draft) | Commitment and transcript hash |

### Credentials, privacy, and blockchain

| Key | Reference | Venue / year | DOI or URL | Verified | Used for |
|---|---|---|---|---|---|
| CL02 | J. Camenisch, A. Lysyanskaya, "A signature scheme with efficient protocols" | SCN 2002, LNCS 2576, pp. 268–289 | 10.1007/3-540-36413-7_20 | Metadata | Classic anonymous credentials |
| Coconut | A. Sonnino, M. Al-Bassam, S. Bano, S. Meiklejohn, G. Danezis, "Coconut: Threshold issuance selective disclosure credentials with applications to distributed ledgers" | NDSS 2019 | 10.14722/ndss.2019.23272 | Metadata | Ledger-oriented credentials with selective disclosure |
| zkcreds | M. Rosenberg, J. White, C. Garman, I. Miers, "zk-creds: Flexible anonymous credentials from zkSNARKs and existing identity infrastructure" | IEEE S&P 2023 (pages differ between sources: 790–808 vs 1882–1900; check IEEE Xplore) | 10.1109/SP46215.2023.00108 | Metadata; summary ("general-purpose zero-knowledge proofs so that credential issuers need not hold signing keys") | SNARK-based anonymous credentials. v1's "Merkle-tree issuance" wording was removed as unverified |
| Zerocash | E. Ben-Sasson, A. Chiesa, C. Garman, M. Green, I. Miers, E. Tromer, M. Virza, "Zerocash: Decentralized anonymous payments from Bitcoin" | IEEE S&P 2014, pp. 459–474 | 10.1109/SP.2014.36 | Metadata | Merkle membership in ZK, with trusted setup |
| Groth16 | J. Groth, "On the size of pairing-based non-interactive arguments" | EUROCRYPT 2016, LNCS 9666, pp. 305–326 | 10.1007/978-3-662-49896-5_11 | Metadata | Setup-dependent SNARK contrast |
| VCDM2 | W3C, "Verifiable Credentials Data Model v2.0" | W3C Recommendation, 15 May 2025 | https://www.w3.org/TR/vc-data-model-2.0/ | Metadata | Credential data-model context |
| Ligerolight | Z. Zhang, W. Li, X. Liu, X. Chen, Q. Peng, "Ligerolight: Optimized IOP-based zero-knowledge argument for blockchain scalability" | IEEE TDSC 21, 2024 | 10.1109/TDSC.2023.3336717 | Metadata, abstract. The abstract states a benchmark on "an authentication path of a Merkle tree with 32 leaves", a proof of about 131 KB, a prover 30% faster than Aurora, and a verifier twice as fast as Aurora. **Not verified** (full text not available): the project-note figures of 160 s proving, 1.75 s verification, depth 32, 897,551 constraints, 100-bit security, and SHA-256. Removed from the manuscript in v2 | Related ZK Merkle-path argument (context only) |
| Kuznetsov24 | O. Kuznetsov, A. Rusnak, A. Yezhov, D. Kanonik, K. Kuznetsova, S. Karashchuk, "Enhanced security and efficiency in blockchain with aggregated zero-knowledge proof mechanisms" | IEEE Access 12:49228–49248, 2024 | 10.1109/ACCESS.2024.3384705 | Metadata, abstract ("aggregation scheme … applied to the Merkle tree", "real Ethereum block data"). "Recursive"/Plonky2 and "against path length" are from project notes and were **removed** in v2 | Aggregated ZK proofs over Merkle trees on Ethereum data |
| Split | H. Qi, Y. Cheng, M. Xu, D. Yu, H. Wang, W. Lyu, "Split: A hash-based memory optimization method for zk-SNARK" | IEEE Trans. Computers, 2023 | 10.1109/TC.2023.3235975 | Metadata, abstract | Prover-memory optimization (not implemented here) |
| zkOracle | B. Gu, F. Nawab, "zk-Oracle: Trusted off-chain compute and storage for decentralized applications" | Distrib. Parallel Databases 42(4):525–548, 2024 | 10.1007/s10619-024-07444-6 | Metadata, abstract | Digest on-chain, work off-chain |
| Bontekoe25 | T. Bontekoe, D. Karastoyanova, F. Turkmen, "Verifiability for privacy-preserving computing on distributed data — a survey" | Int. J. Inf. Secur. 24(3), 2025 (**DOI not retrieved; check DBLP/Springer**) | DBLP: journals/ijisec/BontekoeKT25 | Metadata (DBLP) | Reporting efficiency metrics |
| Rustemi23 | A. Rustemi, F. Dalipi, V. Atanasovski, A. Risteski, "A systematic literature review on blockchain-based systems for academic certificate verification" | IEEE Access 11:64679–64696, 2023 (**DOI not retrieved**) | DOAJ record | Metadata | Blockchain credential-verification landscape |
| NKA25 | A. Nainwal, A. Kamble, N. Awathare, "A comparative analysis of zk-SNARKs and zk-STARKs: Theory and practice" | arXiv:2512.10020, Dec 2025 (**preprint, no venue**; the project docs call it "SoK STARK", but the actual title has no "SoK") | https://arxiv.org/abs/2512.10020 | Metadata | Context only; not used as a comparison baseline in the paper |

### Statistics

| Key | Reference | Venue / year | DOI | Verified | Used for |
|---|---|---|---|---|---|
| Efron79 | B. Efron, "Bootstrap methods: Another look at the jackknife" | Ann. Statist. 7(1):1–26, 1979 | 10.1214/aos/1176344552 | Metadata | Bootstrap intervals |

### Checked and **not used**

| Item | Reason |
|---|---|
| "Hybrid zk-STARK and zk-SNARK framework for privacy-preserving smart contract data feeds" (Nassar & Hamdy), listed as Paper 6 in the project's literature review | No record found under that title or authors in the searched indices. Do not cite it until the team supplies a verifiable source |
| "Octopus" Merkle multiproofs (ePrint 2017/933), cited in `docs/code-walkthrough.md` | Could not be verified in this session. Winterfell's batch multiproofs are cited through the software instead |
| Halo, Nova, LogaLookup, BPK SNARK, "Sending zero-knowledge proofs to the future" (review papers 3, 4, 10, 11, 12) | Background only; not relevant to any claim in the manuscript |

## 2. What existing work already achieves

| Line of work | Achieves | Relevant limitation for our question |
|---|---|---|
| STARK foundations (BBHR18/19, FRI, DEEP-ALI, proximity gaps, ethSTARK) | Transparent, hash-based arguments; soundness analyses; conjectured-security conventions | Zero knowledge is defined but is not always applied in deployed libraries; Winterfell 0.13.1 provides none |
| HK24 (full text read) | A complete recipe with proofs of **perfect** HVZK for the IOP: Protocol 1 (`ŵ = w + v_H·r`, eq. (1)); Protocol 2 (batching mask `R` of `|H| + h − 1` coefficients before `λ`; Lemma 2, Remark 3); FFT split (eq. (3), Theorem 6); canonical and Lagrange splits (eqs. (7)–(10) and (11)–(17); Theorems 7, 8); the practical regime `h ≪ |H|` (§5). It also reports gaps in Plonky2, RISC Zero, and Triton (since patched; none exploitable) | Covers shifted openings by enlarging every witness mask (factor 2, "due to translates by g"). No soundness analysis. No proof of the non-interactive step, which it states is sufficient by BSCR+19. No measurements |
| ASK24 | A complete ZK STARK (a signature) with DEEP-ALI + BCS in the ROM, Blake3, and 113/122-bit parameter sets (abstract) | Signature over RPO, not membership. Full text not read |
| Ligerolight | IOP-based ZK argument with a batch zk inner-product argument; benchmarked on a Merkle authentication path (abstract: "32 leaves"), about 131 KB proofs | Different arithmetization; absolute timings and security level not verifiable from the abstract |
| Kuznetsov et al. | Aggregation scheme for ZK proofs over Merkle trees, evaluated on Ethereum block data | Privacy against a batch-aware verifier is not its focus (abstract) |
| Zerocash, zk-creds, Coconut, CL | Anonymous payments and credentials with Merkle membership or signatures | Trusted-setup SNARKs (Zerocash, zk-creds), or pairing/RSA assumptions (Coconut, CL); not hash-only |
| Blockchain certificate-verification systems (Rustemi23 review) | On-chain anchoring of certificates | Typically no zero-knowledge membership |

## 3. Comparison of approaches against this implementation

| Property | Unmasked Winterfell (our non-ZK modes) | HK24 canonical recipe, doubled masks (analytical) | **This work (`zk`)** | SNARK credential systems |
|---|---|---|---|---|
| Transparent setup | Yes | Yes | Yes | No (trusted or universal setup) |
| Hash-only assumptions (ROM) | Yes | Yes | Yes | No |
| ZK against a batch-aware verifier | **No**: identification attack succeeds | Perfect HVZK proved in HK24 | Statistical HVZK proved; NIZK argued; attack fails | Yes |
| Evaluation domain at depth 7 | 512 | 1,024 (eq. (10) violates `h ≤ |H|` at 512) | 512 | n/a |
| Proving, depth 7 | 2.24 ms (optimized) | not implemented | 2.63 ms | — |
| Proof size, depth 7 | 12.8 KB | not implemented (fewer opened elements than ours) | 19.0 KB | Hundreds of bytes |
| Conjectured / proven security | 83 / 41 bits | ~85 / 42 bits (analytical) | 84 / 41 bits | Typically 128-bit, group-based |
| Succinct | Yes (FRI) | Yes (FRI) | **No** (`f` sent whole) | Yes |

Ligerolight is omitted from this table because, apart from its proof size and its benchmark
statement as given in the abstract, its figures could not be verified.

## 4. Novelty: what is new, what is incremental, what cannot be claimed

**Defensible as contributions (revised 20 November 2026)**

1. A complete, tested instantiation of HK24's canonical-split recipe for Merkle-membership
   credentials, built on the public crates of an unmodified STARK library, with an
   element-by-element correspondence to HK24 and the non-ZK modes left byte-identical.
2. A short-trace adaptation: the **shifted mask column** `Q′ = Q + m(gX)`, which is **not in
   HK24**. At depth 7, HK24's eq. (10) with `|D| = 512` would need `h = 110 > |H| = 64`, so the
   domain would have to double. With `m` it does not. At depths ≥ 15 the gain is small or absent.
   It is an engineering contribution with a correctness argument; novelty is **not** claimed.
3. A paired, statistically treated measurement of ZK overhead against an optimized non-ZK baseline
   and the original implementation, across four depths.
4. A reproducible identification attack on unmasked proofs, in the credential setting.

**Incremental, or directly from prior work**

- Trace randomization, canonical split with telescoping masks, and the batching mask (HK24).
  Sending `f` whole is licensed by HK24 Lemma 2 / Remark 3.
- The optimizations O1–O3 and the root registry.

**Cannot be claimed**

- That the shifted column is new to the literature: it was not found in HK24, but production
  provers' code was not surveyed.
- Perfect HVZK: `z ∈ D` is not excluded.
- A proof of NIZK: the compiler step is unproved (as in HK24), and the leaves are unsalted.
- Proven soundness for the modified protocol, or production-grade security (84 conjectured / 41
  proven bits).
- Practical deployability as a credential system: no holder binding, no attributes, no
  revocation, no nullifiers, unsalted credential leaves.
- Any performance comparison with Ligerolight beyond the abstract-level facts.