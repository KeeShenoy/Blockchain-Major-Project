# Research publications

This folder holds the research output derived from the credential ZK-STARK project. Nothing in the
implementation or in `evaluation/results/` was modified to produce it. Every number comes from run
`evaluation/results/20261109T175338Z`, through `paper_1/scripts/generate_assets.py`, unless a file
says otherwise.

**Outcome:** the implementation supports **one** journal manuscript. Five other directions were
examined and merged or excluded (see `research_inventory/paper_selection_analysis.md`). The
evaluation report recommends IEEE Access as the first target, after the essential revisions it
lists.

## Layout

```
research_publications/
  README.md                         this file
  research_inventory/
    contribution_analysis.md        what is implemented, what is not, and what each part contributes
    paper_selection_analysis.md     candidate papers, selection matrix, why one paper
    literature_review.md            verified references, comparison, novelty assessment
    research_objectives.md          problem, question, objectives mapped to code and evidence
    hk24_equation_comparison.md     element-by-element comparison with ePrint 2024/1037 (rev. 2)
    shifted_mask_assessment.md      novelty, fairness, and scope of the shifted mask column (rev. 2)
    zk_soundness_assessment.md      established / argued / assumed / unproven properties (rev. 2)
  paper_1/
    manuscript.tex                  IEEEtran journal manuscript (source of truth)
    references.bib                  bibliography (all entries verified; notes in literature_review.md)
    manuscript.pdf                  PREVIEW rendering (see below)
    manuscript.html                 the HTML the preview PDF is printed from
    figures/                        fig_*.svg (vector source), fig_*.pdf (for LaTeX), fig_*.html
    tables/                         generated LaTeX tables, \input by the manuscript
    data/extracted.json             every number used, with its source run
    scripts/generate_assets.py      regenerates data/, tables/, figures/ from the recorded run
  research_evaluation_report/
    final_evaluation_report.md      contribution inventory, selection rationale, critical review,
                                    venues, readiness, missing work, recommendation
    final_evaluation_report.pdf     printed from the .md
    publication_recommendations.md  short decision and pre-submission checklist
    revision_log.md                 manuscript changes v1 -> v2, with reasons
  _backup_v1_2026-11-19/            version 1 of the manuscript, tables, and reports
  scripts/
    tex2html.js, md2html.js         preview renderers (Node; KaTeX for maths)
    build_previews.sh               regenerates assets and HTML previews (run in WSL/Linux)
    print_pdf.ps1                   prints HTML to PDF with headless Microsoft Edge (Windows)
```

## About the PDFs

The authoring environment had **no TeX installation**, so `paper_1/manuscript.pdf` is a
preview: the LaTeX source rendered to HTML (maths by KaTeX) and printed by headless Edge. Its
content matches `manuscript.tex`, but its typesetting is only approximately IEEE. For a
submission PDF, compile the source:

```bash
cd research_publications/paper_1
pdflatex manuscript && bibtex manuscript && pdflatex manuscript && pdflatex manuscript
```

This works on Overleaf too: upload `manuscript.tex`, `references.bib`, `figures/*.pdf`, and
`tables/*.tex`. IEEEtran ships with TeX Live and Overleaf.

## Regenerating everything

```bash
python3 -I research_publications/paper_1/scripts/generate_assets.py      # data, tables, SVG figures
bash research_publications/scripts/build_previews.sh                     # + HTML previews (needs KaTeX)
```

Then, on Windows:

```bash
powershell -File research_publications/scripts/print_pdf.ps1 research_publications/paper_1/figures research_publications/paper_1/manuscript.html research_publications/research_evaluation_report/final_evaluation_report.html
```

KaTeX for the preview: `npm install katex@0.16.11` in `~/.cache/research-build` (or set `KATEX_HOME`).

## Revision 2 (20 November 2026)

The manuscript and reports were revised after a full-text, equation-level reading of ePrint
2024/1037 (PDF of 20 February 2025). Version 1 is preserved in `_backup_v1_2026-11-19/`.

- The paper is retitled and reframed as an **instantiation** of Haböck and Al Kindi's recipe. The
  shifted mask column is described as a short-trace adaptation, absent from HK24, and novelty is
  **not** claimed.
- Unverifiable Ligerolight figures were removed. The security provenance was checked against
  Winterfell's source. The analyses of perfect vs. statistical HVZK and of unsalted leaves were
  added.
- The readiness assessment for IEEE Access is **downgraded** to "requires substantial
  improvements".
- New documents in `research_inventory/`: `hk24_equation_comparison.md`,
  `shifted_mask_assessment.md`, `zk_soundness_assessment.md`. New document in
  `research_evaluation_report/`: `revision_log.md` (every change, and why).

## Read this before using the manuscript

- Author names, affiliations, and the repository URL are placeholders.
- Claims are bounded by Table VI (status of security properties) of the manuscript. HVZK of the IOP
  is proved (statistical). NIZK in the ROM is argued. Soundness is estimated. Security is 84 bits
  conjectured and 41 bits proven, which is not production-grade.
- The full text of ePrint 2024/1553 has not been read. Its theorems underlie Winterfell's
  proven-security estimator.
