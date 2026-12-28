#!/bin/bash
# Make static/img/apps-share.jpg (1200x630), the picture people see when the Apps page is shared.
# It shows the icon of every app that has a card in content/apps.md, so run it again after
# adding or removing an app:  bash scripts/og/render-apps.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta}"
[ -x "$CHROME" ] || CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

icons="$(grep -o 'class="app-icon" src="[^"]*"' content/apps.md | cut -d'"' -f4 |
  while read -r src; do printf '<img src="file://%s/apps%s">' "$PWD" "$src"; done)"
count="$(grep -c 'class="app-icon"' content/apps.md)"
# As close to a square as fits: 5 columns for up to 25 apps, 6 for up to 36.
cols=1; while [ $((cols * cols)) -lt "$count" ]; do cols=$((cols + 1)); done

cat > "$tmp/card.html" <<HTML
<!doctype html>
<meta charset="utf-8">
<style>
  html, body { margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; display: flex; align-items: center;
    justify-content: space-between; box-sizing: border-box; padding: 0 60px 0 76px;
    background: #14283a; color: #fff; font-family: "Open Sans", "Helvetica Neue", Arial, sans-serif; }
  h1 { margin: 0; font-size: 168px; font-weight: 800; letter-spacing: -.045em; line-height: .95; }
  p { margin: 30px 0 0; font-size: 40px; font-weight: 600; line-height: 1.3; color: #d5e3ef; }
  .url { margin-top: 44px; font-size: 34px; font-weight: 700; color: #ffd27a; }
  .grid { display: grid; grid-template-columns: repeat($cols, 1fr); gap: 18px; width: 530px; flex: none; }
  .grid img { width: 100%; aspect-ratio: 1; display: block; border-radius: 22%; }
</style>
<body>
  <div>
    <h1>Apps</h1>
    <p>Small, free web apps.<br>Nothing to install, no ads.</p>
    <p class="url">mco.dev/apps</p>
  </div>
  <div class="grid">$icons</div>
</body>
HTML

"$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --allow-file-access-from-files \
  --window-size=1200,630 --screenshot="$tmp/card.png" "file://$tmp/card.html" 2>/dev/null
sips -s format jpeg -s formatOptions 90 "$tmp/card.png" --out static/img/apps-share.jpg >/dev/null
echo "wrote static/img/apps-share.jpg ($count apps)"
