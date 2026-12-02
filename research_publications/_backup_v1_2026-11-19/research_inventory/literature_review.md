# Literature review and novelty assessment

Searches were run on 19 November 2026. Each reference below was checked for title, authors, venue,
year, and DOI or official URL. The **Verified** column records how. "Metadata" means the
bibliographic record was confirmed from an official or bibliographic source (publisher, DOI
resolver, DBLP, IACR, Dagstuhl, Project Euclid, NSF PAR). "Content" means a specific claim was
checked against the text or abstract. A reference is cited in the manuscript only for statements
its abstract, or a source we could read, supports.

> **Access limitation.** The full PDFs of ePrint 2024/1037 and 2024/1553 could not be retrieved in
> this session: IACR's server answered with a Cloudflare bot check, which was not bypassed. Their
> metadata and abstracts were verified. The **equation-level** comparison with 2024/1037 below
> (Protocol 1, Protocol 2, Lemma 2, Remark 3, eq. (10), §4.1, §5) is taken from the project's own
> comparison in `docs/code-walkthrough.md` §5.4 and `docs/zero-knowledge.md`, which was written
> earlier with the paper at hand. **Re-verify it against the current version of the paper before
> submission.** The manuscript words this comparison conservatively for that reason.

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
| HK24 | U. Haböck, Al Kindi, "A note on adding zero-knowledge to STARKs" | IACR ePrint 2024/1037 (preprint; 4 revisions, last 2025-02-22) | https://eprint.iacr.org/2024/1037 | Metadata, abstract. **Full text not re-read (see box above)** | ZK recipe: base-field randomization, quotient decomposition |
| ASK24 | S. Atapoor, C. Delpech de Saint Guilhem, Al Kindi, "STARK-based signatures from the RPO permutation" | IACR ePrint 2024/1553; published version DOI 10.62056/absgbn-3y (ISSN 3006-5496, IACR Communications in Cryptology) | https://eprint.iacr.org/2024/1553 | Metadata, abstract (ZK STARK, DEEP-ALI + BCS in ROM, Blake3 instantiation) | Closest worked ZK-STARK; soundness formulas (per project docs) |
| Hab22 | U. Haböck, "A summary on the FRI low degree test" | IACR ePrint 2022/1216 | https://eprint.iacr.org/2022/1216 | Metadata, snippet (a separate blinding polynomial must be added to the batch) | Background on FRI blinding |
| PLONK | A. Gabizon, Z. J. Williamson, O. Ciobotaru, "PLONK: Permutations over Lagrange-bases for oecumenical noninteractive arguments of knowledge" | IACR ePrint 2019/953 | https://eprint.iacr.org/2019/953 | Metadata | Telescoping blinding of quotient pieces |
| eSTARK | H. Masip-Ardevol, M. Guzmán-Albiol, J. Baylina-Melé, J. L. Muñoz-Tapia, "eSTARK: Extending STARKs with arguments" | IACR ePrint 2023/474 (journal version listed by the author in *Designs, Codes and Cryptography*; **journal DOI not found, so cite the ePrint**) | https://eprint.iacr.org/2023/474 | Metadata | Explains what was *not* implemented |
| Aurora | E. Ben-Sasson, A. Chiesa, M. Riabzev, N. Spooner, M. Virza, N. P. Ward, "Aurora: Transparent succinct arguments for R1CS" | EUROCRYPT 2019; ePrint 2018/828 (**proceedings DOI not found, so cite the ePrint**) | https://eprint.iacr.org/2018/828 | Metadata | Earlier masking techniques for RS-IOPs |
| Winterfell | Winterfell STARK prover/verifier (Meta, later Polygon Miden), crate 0.13.1 | Software, MIT licence | https://github.com/facebook/winterfell | Repository README (states "succinct proofs but NOT perfect zero-knowledge"); issue #9 "Implement perfect zero-knowledge" open | Proof system used |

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
| zkcreds | M. Rosenberg, J. White, C. Garman, I. Miers, "zk-creds: Flexible anonymous credentials from zkSNARKs and existing identity infrastructure" | IEEE S&P 2023 (pages differ between sources: 790–808 vs 1882–1900; check IEEE Xplore) | 10.1109/SP46215.2023.00108 | Metadata | SNARK-based credentials with Merkle-tree issuance |
| Zerocash | E. Ben-Sasson, A. Chiesa, C. Garman, M. Green, I. Miers, E. Tromer, M. Virza, "Zerocash: Decentralized anonymous payments from Bitcoin" | IEEE S&P 2014, pp. 459–474 | 10.1109/SP.2014.36 | Metadata | Merkle membership in ZK, with trusted setup |
| Groth16 | J. Groth, "On the size of pairing-based non-interactive arguments" | EUROCRYPT 2016, LNCS 9666, pp. 305–326 | 10.1007/978-3-662-49896-5_11 | Metadata | Setup-dependent SNARK contrast |
| VCDM2 | W3C, "Verifiable Credentials Data Model v2.0" | W3C Recommendation, 15 May 2025 | https://www.w3.org/TR/vc-data-model-2.0/ | Metadata | Credential data-model context |
| Ligerolight | Z. Zhang, W. Li, X. Liu, X. Chen, Q. Peng, "Ligerolight: Optimized IOP-based zero-knowledge argument for blockchain scalability" | IEEE TDSC 21, 2024 | 10.1109/TDSC.2023.3336717 | Metadata, abstract | Same statement (Merkle authentication path), ZK, SHA-256 |
| Kuznetsov24 | O. Kuznetsov, A. Rusnak, A. Yezhov, D. Kanonik, K. Kuznetsova, S. Karashchuk, "Enhanced security and efficiency in blockchain with aggregated zero-knowledge proof mechanisms" | IEEE Access 12:49228–49248, 2024 | 10.1109/ACCESS.2024.3384705 | Metadata, abstract | Merkle-inclusion proofs on Ethereum data, recursive aggregation |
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
| STARK foundations (BBHR18/19, FRI, DEEP-ALI, proximity gaps, ethSTARK) | Transparent, hash-based arguments; soundness analyses; conjectured-security conventions | Zero knowledge is defined but is not always applied in deployed libraries. Winterfell 0.13.1 provides none |
| HK24 | Practical recipe for ZK STARKs over small fields: base-field randomization `w + v_H·r`, a batching mask, careful quotient decomposition. It warns that decomposition is "a source for mistakes" in literature and software | A recipe and analysis at the IOP level. The current version could not be re-read here; the project's notes record that trace masks cover both `z` and `g·z` openings by enlarging each mask |
| ASK24 | A complete ZK STARK (a signature) with concrete soundness, BCS in the ROM, Blake3, and measured times | A signature statement over the Goldilocks field and RPO; not membership, not credentials |
| Ligerolight | ZK proof of a Merkle authentication path (SHA-256, depth 32), a batch zk-IPA, and 100-bit conjectured security | Different arithmetization (R1CS/Ligero); a bitwise hash; 160 s proving |
| Kuznetsov et al. | Merkle-inclusion proofs over Ethereum data with recursive aggregation (Plonky2) | No privacy of the leaf against a batch-aware verifier is analysed |
| Zerocash, zk-creds, Coconut, CL | Anonymous credentials and payments with Merkle membership or signatures | Pairing-based or SNARK-based with trusted or universal setup (zk-creds uses Groth16-style SNARKs); not transparent and hash-only |
| Blockchain certificate-verification systems (Rustemi23 review) | On-chain anchoring of certificates | Typically no zero-knowledge membership, or a SNARK with setup |

## 3. Comparison of approaches against this implementation

| Property | Unmasked Winterfell (our non-ZK modes) | HK24 recipe, doubled masks (analytical) | **This work (`zk`)** | Ligerolight | SNARK credential systems |
|---|---|---|---|---|---|
| Transparent setup | Yes | Yes | Yes | Yes | No (Groth16) or universal setup |
| Hash-only assumptions (ROM) | Yes | Yes | Yes | Yes | No (pairings) |
| Zero knowledge vs. batch-aware verifier | **No**: identification attack succeeds | Yes (per HK24) | Yes, argued (simulation sketch) and tested | Yes | Yes |
| Evaluation domain at depth 7 | 512 | 1,024 (analytical) | 512 | n/a | n/a |
| Proving, depth 7 | 2.24 ms (optimized) | not implemented | 2.63 ms | n/a | — |
| Proof size | 12.8 KB | not implemented | 19.0 KB | 131 KB (depth 32, as reported) | Hundreds of bytes |
| Conjectured / proven security | 83 / 41 bits | ~85 / 42 (analytical) | 84 / 41 bits | 100 bits conjectured (as reported) | Typically 128-bit (group-based) |
| Succinct | Yes (FRI) | Yes (FRI) | **No** (`f` sent whole) | Yes | Yes |

## 4. Novelty: what is new, what is incremental, what cannot be claimed

**Defensible as contributions**

1. A complete, tested instantiation of the HK24 recipe for Merkle-membership credentials, built on
   the public crates of an unmodified STARK library, with the non-ZK modes left byte-identical.
2. The **shifted mask column** (`Q′ = Q + m(gX)` with one extra committed column) as a way to
   cover next-row dependence without doubling every trace mask. It comes with a degree analysis
   showing *when* it matters: at depth 7 it keeps `|D| = 512`, where doubled masks need `|D| = 1,024`
   and about 2.1× the committed evaluations. At depths 15–63 the gain is small, and at 63 it is
   roughly break-even.
3. A paired, statistically treated measurement of ZK overhead against an optimized non-ZK baseline
   and an original baseline, across four depths.
4. A reproducible identification attack on the unmasked modes, in the credential setting.

**Incremental**

- The masking recipe itself (HK24), the PLONK-style quotient masks, the batching mask, and sending
  the final polynomial in the clear (FRI's remainder step).
- The optimizations O1–O3 and the root registry.

**Cannot currently be claimed**

- That the shifted mask column is new to the literature. A full-text check of HK24, ASK24, Aurora,
  and StarkWare/Polygon implementations is required.
- A formal proof of NIZK. Only a simulation sketch exists, with gaps in commitment hiding and
  random-oracle programming.
- Proven soundness for the custom protocol. The bounds are adapted estimates, and the proven level
  is only 41 bits.
- Practical deployability as a credential system: there is no holder binding, no attributes, no
  revocation, and no nullifiers.
- Any performance ranking against Ligerolight or SNARK systems. The statements, hashes, fields,
  security levels, and hardware differ.
