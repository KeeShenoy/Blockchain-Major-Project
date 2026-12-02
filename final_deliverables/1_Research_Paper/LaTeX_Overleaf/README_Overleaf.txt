RESEARCH PAPER - LaTeX SOURCE (IEEEtran, journal mode)
======================================================

Contents
  manuscript.tex        main file (IEEEtran journal; standard packages only:
                        amsmath, amssymb, amsthm, graphicx, booktabs, cite, url, textcomp)
  references.bib        BibTeX database (IEEEtran bibliography style, ASCII-only accents)
  tables/*.tex          seven tables, \input by manuscript.tex. They are generated from the
                        measured results by research_publications/paper_1/scripts/generate_assets.py
                        in the project repository; edit the generator rather than these files
                        if the data ever change.
  figures/*.pdf         vector figures used by \includegraphics (the PNG and SVG copies are
                        for Word/slides and editing; LaTeX does not need them)

Upload to Overleaf
  1. Overleaf -> New Project -> Upload Project -> choose Paper_LaTeX_Overleaf.zip
     (in the folder above this one). The folder structure must stay as it is.
  2. Menu -> Settings: Compiler = pdfLaTeX, Main document = manuscript.tex,
     TeX Live version = the newest offered.
  3. Click Recompile. Overleaf runs pdflatex -> bibtex -> pdflatex -> pdflatex automatically.

Compile locally (TeX Live or MiKTeX)
  pdflatex manuscript
  bibtex   manuscript
  pdflatex manuscript
  pdflatex manuscript

Before submission, edit in manuscript.tex
  - line ~18: \author{...}  replace "Author One ... Faculty Guide" with the real names
  - line ~19: \thanks{...}  department, institution, corresponding author and e-mail
  - check the target journal's template version and page limits.

Notes
  - This source could not be compiled on the authoring machine (no TeX installation).
    It has been checked to be ASCII-only and to use only packages that ship with TeX Live.
    The PDFs and Word files next to this folder were produced from the same source through a
    separate HTML/Word pipeline; the Overleaf compile is the authoritative typeset version.
    If Overleaf reports a warning or error, it will name the line; please check it there.
  - Table and figure numbers are assigned automatically (Table I is the notation table).
