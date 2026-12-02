# Publication recommendations

## Decision

| | |
|---|---|
| Papers justified by the current implementation | **1** |
| Papers generated | **1** (`../paper_1/`) |
| First target | **IEEE Access** |
| Readiness for that target | Requires moderate revisions |
| Second paper | Only after new work: a generalized shifted-mask construction, full NIZK proof, FRI folding, implemented ablation. Target IACR CiC |

## Venues, in order

1. **IEEE Access.** Applied security and blockchain, with evaluation-heavy papers in scope.
   The official APC page lists US$2,160 for 2026; check institutional agreements. Fewer than 20
   pages recommended. Fit: good. Do first: E1, E2, E5, E6, E7 below; ideally E3.
2. **ACM Distributed Ledger Technologies: Research and Practice.** Fits the Ethereum and credential
   framing if the credential model is extended with holder keys, nullifiers, and on-chain cost.
3. **International Journal of Information Security (Springer).** An applied alternative. Confirm
   the scope on the official journal page before choosing it.
4. **IACR Communications in Cryptology** (diamond OA, anonymous submission, `iacrcc` LaTeX class).
   Only for the future cryptographic paper.
5. **IEEE TDSC.** Only after substantial extension: formal guarantees, a richer credential model,
   and external baselines.

## Pre-submission checklist

- [ ] **E1** Read ePrint 2024/1037 and 2024/1553 in full. Correct the comparison in §II-B, §V-C,
  and §II-D, and run the novelty search for the shifted mask column.
- [ ] **E2** Decide how to close the NIZK gap: salted leaves (a code change), a full proof, or a
  downgraded claim.
- [ ] **E3** (strongly advised) Implement and measure the doubled-mask ablation.
- [ ] **E4** (advised) Add a security sensitivity table toward 100 bits.
- [ ] **E5** Verify or remove the Ligerolight figures in Table VIII.
- [ ] **E6** Add authors, affiliations, a funding/acknowledgement section, and the repository
  URL. Compile with pdflatex + bibtex (IEEEtran) on TeX Live or Overleaf, and fix overfull boxes.
  The IEEE Access template differs slightly from plain IEEEtran: use the journal's own template
  at submission.
- [ ] **E7** Internal review by the faculty guide and, ideally, a cryptographer.
- [ ] **E8** (advised) A second hardware platform; ≥5 witnesses per depth for scaling.
- [ ] Confirm that every reference resolves, and that no claim exceeds Table III of the paper.
- [ ] Do not submit the optimization or Ethereum results as a separate paper. They are part of
  Paper 1's evidence.

## What the team can claim in a viva or poster today

- Unmasked STARK membership proofs reveal the credential to a verifier who knows the batch
  (demonstrated).
- The `zk` mode removes this. Honest-verifier zero knowledge of the IOP is proved; NIZK is argued
  in the random-oracle model.
- Cost at 128 credentials: +16.4% proving, +28.6% verification, +48.2% proof size, and +42.0%
  heap versus the optimized prover. It is as fast end to end as the original implementation.
- Security: 84 bits conjectured and 41 bits proven (estimates).
