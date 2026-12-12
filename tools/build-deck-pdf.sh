#!/bin/bash
# Render the five-slide 16:9 executive deck (/deck.html) into otp-dg-deck.pdf via Chrome headless.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
PORT=${PORT:-4529}
OUT="$ROOT/otp-dg-deck.pdf"
CHROME=${CHROME_PATH:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}

if [[ ! -x "$CHROME" ]]; then
  echo "Chrome not found at $CHROME (set CHROME_PATH)" >&2
  exit 1
fi

PORT="$PORT" node "$ROOT/app/server.js" >/tmp/otp-deck-pdf.log 2>&1 &
PID=$!
PROFILE=$(mktemp -d "${TMPDIR:-/tmp}/otp-deck-chrome.XXXXXXXX")
trap 'kill "$PID" 2>/dev/null || true; rm -rf -- "$PROFILE"' EXIT

for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:$PORT/deck.html" >/dev/null 2>&1; then break; fi
  sleep 0.2
done

"$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check --user-data-dir="$PROFILE" \
  --print-to-pdf="$OUT" --no-pdf-header-footer --virtual-time-budget=3000 \
  "http://127.0.0.1:$PORT/deck.html" 2>/dev/null

BYTES=$(wc -c < "$OUT" | tr -d ' ')
node "$ROOT/tools/print-fingerprints.mjs" deck
echo "wrote $OUT ($BYTES bytes)"
