#!/bin/bash
# Render a tracked A4 PDF from its HTML.
# Usage: tools/build-pdf.sh [report|tap]
#
# report.pdf is a build output. It is never hand-edited, and it is never left
# stale: app/pdf.test.js fails when it is older than the report it was made
# from. Run this after touching app/public/report.html or report.css.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
chrome="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
port="${OTP_PDF_PORT:-4521}"
case "${1:-report}" in
  report) page=report.html; out="$root/report.pdf" ;;
  tap) page=tap.html; out="$root/app/public/tap-guide.pdf" ;;
  *) echo "Usage: $0 [report|tap]" >&2; exit 2 ;;
esac

if [[ ! -x "$chrome" ]]; then
  echo "build-pdf: no Chrome at $chrome — set CHROME_PATH" >&2
  exit 1
fi

profile=$(mktemp -d "${TMPDIR:-/tmp}/otp-a4-chrome.XXXXXXXX")
PORT="$port" node "$root/app/server.js" &
server=$!
trap 'kill "$server" 2>/dev/null || true; rm -rf -- "$profile"' EXIT

for _ in $(seq 1 40); do
  if curl -sf "http://127.0.0.1:$port/$page" >/dev/null; then break; fi
  sleep 0.25
done

"$chrome" --headless --disable-gpu --user-data-dir="$profile" --no-pdf-header-footer --virtual-time-budget=4000 \
  --print-to-pdf="$out" "http://127.0.0.1:$port/$page" >/dev/null 2>&1

echo "wrote $out ($(wc -c <"$out") bytes)"
