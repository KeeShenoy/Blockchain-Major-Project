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

## Read this before using the manuscript

- The equation-level comparison with ePrint 2024/1037 could not be re-checked against the paper's
  full text in this session (the IACR server showed a bot check). The manuscript words this
  comparison conservatively. **Verify it before submission** (essential item E1 in the report).
- Author names, affiliations, and the repository URL are placeholders.
- Claims are bounded by Table III of the manuscript: HVZK of the IOP is proved; NIZK in the ROM is
  argued; soundness is estimated; security is 84 bits conjectured and 41 bits proven.
