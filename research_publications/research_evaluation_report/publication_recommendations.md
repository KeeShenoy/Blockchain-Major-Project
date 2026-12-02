# Publication recommendations (revision 2, 20 November 2026)

## Decision

| | |
|---|---|
| Papers justified | **1** |
| Papers generated | **1** (`../paper_1/`, revised) |
| First target | **IEEE Access** |
| Readiness | **Requires substantial improvements.** Downgraded from "moderate revisions" after the full-text comparison with ePrint 2024/1037 |
| Why downgraded | The construction is HK24's recipe plus one narrow short-trace adaptation; the Ligerolight context figures were unverifiable and removed; there is no external baseline and no measured ablation |

## What changed in the claims

| Claim | Revision 1 | Revision 2 |
|---|---|---|
| Shifted mask column | Possibly novel construction (in the title) | An adaptation absent from HK24; novelty not claimed; benefit only for short traces |
| 512 vs. 1,024 domain at depth 7 | Doubled masks overflow the domain | Doubled masks violate HK24's `h ≤ |H|`; HK24 §5's `h ≪ |H|` fails; the alternative opens fewer elements |
| HVZK | Proved | Proved, **statistical** (HK24's is perfect; `z ∈ D` not excluded) |
| NIZK | Argued | Argued. HK24 also does not prove the compiler step; leaves are unsalted |
| Security | 84 / 41 bits | 84 / 41 bits, with verified provenance; **not production-grade**; 100 bits needs blowup 16 at depth 7 |
| Ligerolight | 160 s / 1.75 s / 131 KB / 100 bits | Abstract-level only: "32 leaves", about 131 KB |

## Venues, in order

1. **IEEE Access**, after B1, C1 (or an accepted analytical ablation), B2, and A11 (see
   `final_evaluation_report.md` §9–10).
2. **ACM Distributed Ledger Technologies: Research and Practice**, if the credential layer is
   strengthened (C5).
3. **International Journal of Information Security** (Springer). Confirm the scope on the official
   page.
4. **Not suitable now:** IACR Communications in Cryptology, IEEE TDSC.

## Pre-submission checklist

- [x] Full-text comparison with HK24; claims corrected (A1–A9)
- [ ] B1 External baseline on the same machine
- [ ] C1 Implemented and measured doubled-mask ablation (or explicitly accept the analytical one)
- [ ] B2 Second hardware platform; B3 ≥ 5 witnesses per depth
- [ ] A11 Authors, affiliations, repository URL; compile with pdflatex/bibtex (IEEEtran); switch to the IEEE Access template
- [ ] A12 Read ePrint 2024/1553 in full
- [ ] A10 Correct the HK24 §5 regime in `docs/` (+17%, not +22%)
- [ ] Faculty-guide and cryptographer review of §V–VI
- [ ] Optional: C2 (exclude `z ∈ D`, for perfect HVZK); C3 (salted leaves)
- [ ] Do not publish the optimization or Ethereum results as a separate paper

## Safe statements for a viva or poster

- Unmasked STARK proofs reveal which credential was used, to a verifier who knows the batch
  (demonstrated).
- The `zk` mode instantiates Haböck and Al Kindi's recipe on Winterfell without a fork, with one
  adaptation for short traces. Statistical honest-verifier ZK is proved; non-interactive ZK is
  argued.
- Cost at 128 credentials: +16.4% proving, +28.6% verification, +48.2% proof size, +42.0% heap. It
  is as fast end to end as the original implementation.
- Security: 84 bits conjectured and 41 bits proven, estimated. This is a research configuration.
