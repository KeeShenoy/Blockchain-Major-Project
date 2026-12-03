# Final deliverables

All final documentation, presentation and demonstration files for the major project
*An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential
Verification on Ethereum*. Every number in these files comes from the recorded benchmark runs in
`evaluation/results/` (mainly `20261109T175338Z`; `20261109T134412Z` for the non-zero-knowledge
comparison). Nothing was re-measured or changed for these documents.

| Folder | File | What it is |
|---|---|---|
| `1_Research_Paper/` | `Research_Paper_Two_Column.docx` / `.pdf` | IEEE-style two-column Word version (14 pages), native Word equations |
| | `Research_Paper_Single_Column.docx` / `.pdf` | Single-column Word version (22 pages) |
| | `LaTeX_Overleaf/`, `Paper_LaTeX_Overleaf.zip` | Editable IEEEtran source: `manuscript.tex`, `references.bib`, `tables/`, `figures/`, `README_Overleaf.txt`. Upload the ZIP to Overleaf |
| `2_Final_Report/` | `Major_Project_Final_Report.docx` / `.pdf` | Final report in the department's format (62 pages, 10 chapters, 17 figures, 24 tables, 40 references) |
| `3_Presentations/` | `Major_Project_Final_Evaluation_Presentation.pptx` / `.pdf` | 28-slide evaluation deck, speaker notes on every slide |
| | `Major_Project_Project_Expo_Presentation.pptx` / `.pdf` | 11-slide Expo deck, about 9 minutes including a 2-minute live demo |
| | `Major_Project_Presentation_Script.docx` / `.pdf` | Script for both decks, timings, demo script, 16 anticipated questions |
| `4_Laptop_Demo/` | `Major_Project_Demo_Package.zip` | Complete project + ready-to-run Linux binaries + scripts (3.8 MB) |
| | `README_FIRST.txt` | Short instructions (also inside the ZIP) |
| | `Laptop_Setup_and_Execution_Guide.docx` / `.pdf` | Full setup and execution guide (17 pages) |
| `5_Thesis/` | `Major_Project_Final_Thesis.docx` / `.pdf` | Thesis-style report (140 pages, 13 chapters, 6 appendices, 41 references); Markdown source and build script in the same folder |
| `assets/` | screenshots, diagrams, charts, logo | Images used by the documents and decks |
| `_build/` | `*.js`, `*.ps1` | Generators for every document and deck (see below) |

## Inputs still needed from the team

Highlighted in **yellow** in the Word files and decks:

- Student names and USNs (title page, certificate, declaration, acknowledgement, deck title slides,
  script speaker assignments); the paper's `\author{}` and `\thanks{}` (LaTeX) and the author line
  in the Word versions.
- Guide's name and designation.
- Degree name (written as *Bachelor of Technology*; change it if the certificate should say
  *Bachelor of Engineering*), academic year (2026-2027) and the declaration date.
- The HOD and Principal names were taken from the 2025-26 reference reports; confirm they are
  current.

## How the files were checked

- Paper: both Word versions and their PDFs were rendered and inspected page by page. The LaTeX
  source was **not compiled** (no TeX installation here); it is ASCII-only and uses standard
  packages. Compile it once on Overleaf.
- Report, guide and script: built with docx-js, fields and contents updated in Microsoft Word,
  exported to PDF and inspected page by page.
- Decks: built with pptxgenjs (theme, layouts, native charts, speaker notes), passed the OOXML
  validator, opened in PowerPoint, exported to PDF and inspected slide by slide.
- Demo package: extracted into an empty folder under WSL2 and run end to end (`setup.sh`,
  `start_demo.sh`, `selftest.mjs`: all checks passed, `stop_demo.sh`) on Windows 10, WSL2
  Ubuntu 24.04, Node.js 18. Not tested on another laptop, with Node.js 22, or on macOS.

## Rebuilding

From this folder, with `NODE_PATH` pointing at a `node_modules` that has `docx`, `pptxgenjs`,
`sharp`, `image-size` and `puppeteer-core`:

```
node _build/diagrams.js        # assets/diagrams
node _build/report.js          # 2_Final_Report
node _build/guide.js           # 4_Laptop_Demo guide
node _build/eval_deck.js       # evaluation deck (+ script_eval.json)
node _build/expo_deck.js       # Expo deck (+ script_expo.json)
node _build/script.js          # presentation script
powershell -File _build/word_finalize.ps1 <docx> <pdf>   # update contents fields, export PDF
```

The paper's Word versions are built by `research_publications/scripts/build_paper_docx.py`; the
demo ZIP by `demo/make_package.sh` (run inside WSL/Linux).
