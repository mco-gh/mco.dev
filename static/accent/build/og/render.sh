#!/bin/bash
# Render og.png (the link-preview image) from card.html with headless Chrome.
# Run from the repo root:  bash build/og/render.sh
set -euo pipefail
CHROME="${CHROME:-/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta}"
[ -x "$CHROME" ] || CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --screenshot="$PWD/og.png" "file://$PWD/build/og/card.html" 2>/dev/null
echo "wrote og.png"
