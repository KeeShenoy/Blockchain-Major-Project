#!/usr/bin/env bash
# Builds Major_Project_Demo_Package.zip. Run inside WSL/Linux:
#   bash demo/make_package.sh <musl-release-dir> <frontend-dist-dir> <output-dir>
# Stages in the Linux file system (files written to /mnt/c from WSL can be truncated).
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
BINSRC="$1"; DIST="$2"; OUT="$3"
STAGE="$(mktemp -d)"; P="$STAGE/credential-zkp-project"
mkdir -p "$P" "$OUT"

copy() { mkdir -p "$P/$(dirname "$1")"; cp -a "$SRC/$1" "$P/$1"; }
for f in Cargo.toml Cargo.lock README.md .gitignore .gitattributes; do copy "$f"; done
for d in merkle-core issuer prover-verifier docs evaluation/fixtures evaluation/reference evaluation/results; do copy "$d"; done
for f in evaluation/plot_graphs.py evaluation/requirements.txt evaluation/run_benchmarks.py evaluation/run_e2e.sh; do copy "$f"; done
for d in ethereum/contracts ethereum/scripts ethereum/test ethereum/artifacts ethereum/cache; do copy "$d"; done
for f in ethereum/hardhat.config.js ethereum/package.json ethereum/package-lock.json; do copy "$f"; done
for d in frontend/src frontend/server; do copy "$d"; done
for f in frontend/index.html frontend/package.json frontend/package-lock.json frontend/postcss.config.js \
         frontend/tailwind.config.js frontend/vite.config.js frontend/setup.sh; do copy "$f"; done
cp -rL "$DIST" "$P/frontend/dist"
mkdir -p "$P/demo/bin/linux-x86_64"
for f in setup.sh start_demo.sh stop_demo.sh selftest.mjs README_FIRST.txt; do cp "$SRC/demo/$f" "$P/demo/"; done
cp "$BINSRC/issuer" "$BINSRC/prover-verifier" "$P/demo/bin/linux-x86_64/"
chmod +x "$P/demo/bin/linux-x86_64/"* "$P/demo/"*.sh
cp "$SRC/demo/README_FIRST.txt" "$STAGE/README_FIRST.txt"
# Never ship generated or private state.
rm -rf "$P/issuer/output" "$P/ethereum/deployment.json" "$P/frontend/.demo-data"
find "$P" -name '*Zone.Identifier' -delete

OUT="$(cd "$OUT" && pwd)"
export ZIPOUT="$OUT/Major_Project_Demo_Package.zip"
rm -f "$ZIPOUT"
(cd "$STAGE" && python3 - <<'PY'
import os, zipfile, stat
with zipfile.ZipFile(os.environ.get("ZIPOUT"), "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for root, dirs, files in os.walk("."):
        dirs.sort()
        for name in sorted(files):
            full = os.path.join(root, name)
            arc = os.path.relpath(full, ".")
            info = zipfile.ZipInfo.from_file(full, arc)
            info.compress_type = zipfile.ZIP_DEFLATED
            with open(full, "rb") as fh:
                z.writestr(info, fh.read())
PY
)
echo "staged: $P"
du -sh "$P"
ls -la "$OUT/Major_Project_Demo_Package.zip"
rm -rf "$STAGE"
