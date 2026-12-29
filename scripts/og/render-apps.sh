#!/bin/bash
# Make the Apps page's two pictures:
#   static/img/apps-share.jpg   1200x630, shown when the page is shared, and as its header on phones
#   static/img/apps-header.png  2400x600, its header on wider screens (layouts/partials/page-header.html)
# They show the icon of every app that has a card in content/apps.md, so run it again after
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
    background: linear-gradient(110deg, #1a7089, #2a3f8c); color: #fff; font-family: "Open Sans", "Helvetica Neue", Arial, sans-serif; }
  h1 { margin: 0; font-size: 168px; font-weight: 800; letter-spacing: -.045em; line-height: .95; }
  p { margin: 30px 0 0; font-size: 40px; font-weight: 600; line-height: 1.3; color: #e6f1f7; }
  .url { margin-top: 44px; font-size: 34px; font-weight: 700; color: #ffd27a; }
  .grid { display: grid; grid-template-columns: repeat($cols, 1fr); gap: 18px; width: 530px; flex: none; }
  .grid img { width: 100%; aspect-ratio: 1; display: block; border-radius: 22%;
    filter: drop-shadow(0 0 1px rgb(255 255 255 / .75)) drop-shadow(0 5px 9px rgb(0 0 0 / .4)); } /* some icons are as blue as the background */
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

# The header: three rows of icons, set like bricks. One spare app goes in the middle row, two in the outer rows.
third=$((count / 3)); outer=$third; middle=$third
case $((count % 3)) in 1) middle=$((third + 1)) ;; 2) outer=$((third + 1)) ;; esac
rows="$(printf '%s' "$icons" | sed 's/></>\
</g' | awk -v a="$outer" -v b="$((outer + middle))" '
  NR == 1 { print "<div>" } NR == a + 1 || NR == b + 1 { print "</div><div>" } { print } END { print "</div>" }')"
most=$((outer > middle ? outer : middle))

cat > "$tmp/header.html" <<HTML
<!doctype html>
<meta charset="utf-8">
<style>
  html, body { margin: 0; }
  body { width: 1200px; height: 300px; overflow: hidden; display: flex; align-items: center;
    justify-content: space-between; box-sizing: border-box; padding: 0 30px 0 48px;
    background: linear-gradient(110deg, #1a7089, #2a3f8c); color: #fff; font-family: "Open Sans", "Helvetica Neue", Arial, sans-serif; }
  h1 { margin: 0; font-size: 116px; font-weight: 800; letter-spacing: -.045em; line-height: .95; }
  p { margin: 20px 0 0; font-size: 26px; font-weight: 600; line-height: 1.3; color: #e6f1f7; white-space: nowrap; }
  .rows { --gap: 14px; --size: min(72px, calc((760px - ($most - 1) * var(--gap)) / $most));
    display: flex; flex-direction: column; gap: var(--gap); }
  .rows div { display: flex; justify-content: center; gap: var(--gap); }
  .rows img { width: var(--size); height: var(--size); display: block; border-radius: 22%;
    filter: drop-shadow(0 0 1px rgb(255 255 255 / .75)) drop-shadow(0 5px 9px rgb(0 0 0 / .4)); } /* some icons are as blue as the background */
</style>
<body>
  <div>
    <h1>Apps</h1>
    <p>Small, free web apps.<br>Nothing to install, no ads.</p>
  </div>
  <div class="rows">$rows</div>
</body>
HTML

shoot() { # page, width, height, scale
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor="$4" --allow-file-access-from-files \
    --window-size="$2,$3" --screenshot="$tmp/$1.png" "file://$tmp/$1.html" 2>/dev/null
}
shoot card 1200 630 1
shoot header 1200 300 2
sips -s format jpeg -s formatOptions 90 "$tmp/card.png" --out static/img/apps-share.jpg >/dev/null
cp "$tmp/header.png" static/img/apps-header.png
echo "wrote static/img/apps-share.jpg and static/img/apps-header.png ($count apps)"
