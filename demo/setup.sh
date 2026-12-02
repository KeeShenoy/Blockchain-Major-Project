#!/usr/bin/env bash
# One-time setup for the demonstration. Run from anywhere:   bash demo/setup.sh
#
# Needs: Linux, WSL2 (Ubuntu) or macOS; Node.js 18 or newer (20/22 LTS recommended); internet
# access once, to download the Ethereum tool packages (Hardhat, ethers) with npm.
# Rust is NOT needed when the bundled Linux binaries are used. Pass --build-from-source to build
# the binaries with cargo instead (needed on macOS and on ARM computers).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
say() { printf '\n\033[1m== %s\033[0m\n' "$1"; }
fail() { printf '\n\033[31mSETUP FAILED: %s\033[0m\n' "$1"; exit 1; }

case "$ROOT" in
  /mnt/*) echo "WARNING: the project is on the Windows drive ($ROOT)."
          echo "         Under WSL, copy it into your Linux home first (see README_FIRST.txt);"
          echo "         npm can corrupt large files on /mnt/c." ;;
esac

say "Checking Node.js"
command -v node >/dev/null || fail "Node.js is not installed (see the guide, step 2)."
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
[ "$NODE_MAJOR" -ge 18 ] || fail "Node.js $(node -v) is too old; install 20 or 22 LTS."
echo "node $(node -v), npm $(npm -v)"

say "Installing Ethereum tools (Hardhat, ethers) - needs internet, about 1-3 minutes"
(cd ethereum && npm ci --no-audit --no-fund) || fail "npm ci failed in ethereum/ (internet connection?)"

BIN="$ROOT/demo/bin/linux-x86_64"
if [ "${1:-}" = "--build-from-source" ]; then
  say "Building the Rust binaries from source (needs Rust; 2-5 minutes)"
  command -v cargo >/dev/null || fail "cargo not found; install Rust from https://rustup.rs"
  cargo build --release -p prover-verifier -p issuer
  BIN="$ROOT/target/release"
fi

say "Checking the prover binaries"
chmod +x "$ROOT"/demo/bin/linux-x86_64/* "$ROOT"/demo/*.sh 2>/dev/null || true
[ -x "$BIN/prover-verifier" ] || fail "binaries not found in $BIN"
TMP=$(mktemp -d)
if ! "$BIN/issuer" 7 5 --seed 1 --output "$TMP/b" >/dev/null 2>&1; then
  rm -rf "$TMP"
  fail "the bundled binaries do not run on this computer ($(uname -sm)). Re-run with --build-from-source."
fi
rm -rf "$TMP"
echo "OK: $BIN"
echo "$BIN" > "$ROOT/demo/.bin-dir"

say "Setup complete"
echo "Start the demonstration with:   bash demo/start_demo.sh"
