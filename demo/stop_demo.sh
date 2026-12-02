#!/usr/bin/env bash
# Stops the demonstration app and the local chain started by start_demo.sh.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGS="$ROOT/demo/logs"
for name in adapter hardhat; do
  if [ -f "$LOGS/$name.pid" ]; then
    pid=$(cat "$LOGS/$name.pid")
    # Each was started as its own process group (setsid); stop the whole group.
    { kill -- "-$pid" 2>/dev/null || kill "$pid" 2>/dev/null; } && echo "stopped $name (pid $pid)"
    rm -f "$LOGS/$name.pid"
  fi
done
# Fallback for processes started another way.
pkill -f "[f]rontend/server/index.cjs" 2>/dev/null && echo "stopped stray app process"
pkill -f "[h]ardhat node" 2>/dev/null && echo "stopped stray chain process"
echo "All demo processes stopped. (A fresh chain starts empty next time; redeploy from the app.)"
exit 0
