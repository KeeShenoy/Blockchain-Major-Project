#!/usr/bin/env bash
# Starts the local Ethereum chain (Hardhat) and the demonstration web app, then opens the browser.
#   bash demo/start_demo.sh            # chain + app
#   bash demo/start_demo.sh --no-chain # app only (verification falls back to the issuer's root)
# Stop everything with:  bash demo/stop_demo.sh
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGS="$ROOT/demo/logs"
mkdir -p "$LOGS"
cd "$ROOT"

[ -d ethereum/node_modules ] || { echo "Run setup first:  bash demo/setup.sh"; exit 1; }
BIN="$(cat demo/.bin-dir 2>/dev/null || echo "$ROOT/demo/bin/linux-x86_64")"
[ -x "$BIN/prover-verifier" ] || chmod +x "$BIN"/* 2>/dev/null || true

port_busy() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
wait_for() { # url, seconds
  for _ in $(seq 1 "$2"); do node -e "fetch('$1',{method:'${3:-GET}',headers:{'content-type':'application/json'},body:${4:-undefined}}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" && return 0; sleep 1; done
  return 1
}

if [ "${1:-}" != "--no-chain" ]; then
  if port_busy 8545; then
    echo "A local chain is already listening on port 8545; using it."
  else
    echo "Starting the local Ethereum chain (Hardhat) on 127.0.0.1:8545 ..."
    # setsid: the chain gets its own process group, so stop_demo.sh can stop npx and its children.
    (cd ethereum && exec setsid nohup npx hardhat node --hostname 127.0.0.1 --port 8545         > "$LOGS/hardhat.log" 2>&1 < /dev/null) &
    echo $! > "$LOGS/hardhat.pid"
    wait_for "http://127.0.0.1:8545" 60 POST "'{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"eth_chainId\",\"params\":[]}'" \
      || { echo "The chain did not start; see demo/logs/hardhat.log"; exit 1; }
    echo "Chain is up."
  fi
fi

if port_busy 8787; then
  echo "Something is already listening on port 8787 (an earlier demo?). Run: bash demo/stop_demo.sh"
  exit 1
fi
echo "Starting the demonstration app on http://127.0.0.1:8787 ..."
PV_BIN_DIR="$BIN" setsid nohup node frontend/server/index.cjs > "$LOGS/adapter.log" 2>&1 < /dev/null &
echo $! > "$LOGS/adapter.pid"
wait_for "http://127.0.0.1:8787/api/status" 30 || { echo "The app did not start; see demo/logs/adapter.log"; exit 1; }

URL="http://127.0.0.1:8787"
echo
echo "================================================================"
echo "  Demo running:  $URL"
echo "  Stop with:     bash demo/stop_demo.sh"
echo "================================================================"
if grep -qi microsoft /proc/version 2>/dev/null; then
  (cmd.exe /c start "" "$URL" >/dev/null 2>&1 || explorer.exe "$URL" >/dev/null 2>&1) || true
elif command -v xdg-open >/dev/null; then xdg-open "$URL" >/dev/null 2>&1 || true
elif command -v open >/dev/null; then open "$URL" >/dev/null 2>&1 || true
fi
