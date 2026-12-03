# Final thesis

- `Major_Project_Final_Thesis.docx` — the thesis (editable Word; native Word equations; fields for contents, figures, tables and algorithms).
- `Major_Project_Final_Thesis.pdf` — the same, exported by Word, for review.
- `source/` — the editable source: one Markdown file per chapter (LaTeX maths), `references.json` (bibliography, numbered in order of first citation, IEEE style).
- `build_thesis.py` — rebuilds the Word file from the source: `python build_thesis.py --pdf` (needs `pypandoc`, `python-docx`; Word for the PDF/field update).

Yellow-highlighted text marks details only the team can supply (names, USNs, guide, degree, dates, HOD and principal names). After editing in Word, right-click the contents lists and choose *Update Field*.
