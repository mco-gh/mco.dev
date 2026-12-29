#!/bin/bash
# Make the pictures for the Code, Archives, RSS, Newsletter, Course (build) and My Memex pages from scripts/og/pages.html. For each:
#   static/img/<page>-share.jpg   1200x630, shown when the page is shared, and as its header on phones
#   static/img/<page>-header.png  2400x600, its header on wider screens (layouts/partials/page-header.html)
# Run it for all of them, or name some:  bash scripts/og/render-pages.sh archives rss
# The Archives picture has a volume for each year, so make it again when a new year starts.
set -euo pipefail
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta}"
[ -x "$CHROME" ] || CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# Published posts in each year, such as 2009:9,2010:9
years="$(grep -rLE '^draft *= *true' content/*/ --include='*.md' | tr '\n' '\0' | xargs -0 grep -hE '^date *=' |
  sed -E 's/^date *= *"?([0-9]{4}).*/\1/' | sort | uniq -c | awk '{ printf "%s%s:%s", sep, $2, $1; sep = "," }')"

shoot() { # output, page, height, scale, header
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor="$4" --window-size="1200,$3" \
    --screenshot="$1" "file://$PWD/scripts/og/pages.html?page=$2&years=$years${5:-}" 2>/dev/null
}
[ $# -gt 0 ] || set -- code archives rss newsletter build my-memex
for page in "$@"; do
  shoot "$tmp/share.png" "$page" 630 1
  shoot "$tmp/header.png" "$page" 300 2 "&header"
  sips -s format jpeg -s formatOptions 90 "$tmp/share.png" --out "static/img/$page-share.jpg" >/dev/null
  cp "$tmp/header.png" "static/img/$page-header.png"
  echo "wrote static/img/$page-share.jpg and static/img/$page-header.png"
done
