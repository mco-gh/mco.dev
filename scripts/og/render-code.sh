#!/bin/bash
# Make the Code page's two pictures from scripts/og/code.html:
#   static/img/code-share.jpg   1200x630, shown when the page is shared, and as its header on phones
#   static/img/code-header.png  2400x600, its header on wider screens (layouts/shortcodes/page-header.html)
# Run:  bash scripts/og/render-code.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta}"
[ -x "$CHROME" ] || CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

shoot() { # output, query, height, scale
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor="$4" \
    --window-size="1200,$3" --screenshot="$1" "file://$PWD/scripts/og/code.html$2" 2>/dev/null
}
shoot "$tmp/share.png" "" 630 1
shoot "$tmp/header.png" "?header" 300 2
sips -s format jpeg -s formatOptions 90 "$tmp/share.png" --out static/img/code-share.jpg >/dev/null
cp "$tmp/header.png" static/img/code-header.png
echo "wrote static/img/code-share.jpg and static/img/code-header.png"
