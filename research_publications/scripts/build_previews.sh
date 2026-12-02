#!/usr/bin/env bash
# Builds the HTML previews that print_pdf.ps1 turns into PDFs (no TeX in the authoring environment).
# Needs Node and KaTeX 0.16.11:  npm install katex@0.16.11  (in $KATEX_HOME, default ~/.cache/research-build)
set -euo pipefail
cd "$(dirname "$0")/.."
KATEX_HOME="${KATEX_HOME:-$HOME/.cache/research-build}"
export KATEX_DIR="$KATEX_HOME/node_modules/katex"
python3 -I paper_1/scripts/generate_assets.py > /dev/null
(cd paper_1 && node ../scripts/tex2html.js manuscript.tex manuscript.html)
node scripts/md2html.js research_evaluation_report/final_evaluation_report.md research_evaluation_report/final_evaluation_report.html 2>/dev/null || echo "md2html: skipped"
