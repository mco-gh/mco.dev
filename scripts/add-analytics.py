#!/usr/bin/env python3
"""Adds the Plausible analytics script to every page after Hugo has built the site.

Run as: python3 scripts/add-analytics.py public

Doing it here, rather than in the theme, covers the apps as well as the
blog, without putting this site's tracking script in each app's public repo.
Only the production build runs it (see netlify.toml), so previews and local
runs are not counted.

Skipped: redirect pages (the visit counts on the page they lead to), pages
with no </head>, the apps' own build files, which nobody visits, sites
made for other people (NOT_COUNTED), and pages shown inside other people's
websites (EMBEDS).

To leave your own visits out, open mco.dev/?ignore-me once in each browser
(mco.dev/?count-me undoes it).

Plain Python with no packages, as it runs in Netlify's build.
"""
import os
import re
import sys

SNIPPET = b"""<!-- Privacy-friendly analytics by Plausible -->
<script>
  // Opening any page with ?ignore-me stops counting visits from this browser;
  // ?count-me starts again. This comes first, so that visit isn't counted either.
  (function () {
    var q = new URLSearchParams(location.search), off = q.has('ignore-me');
    if (!off && !q.has('count-me')) return;
    var say = off ? 'Visits from this browser are no longer counted.' : 'Visits from this browser are counted again.';
    try { off ? localStorage.setItem('plausible_ignore', 'true') : localStorage.removeItem('plausible_ignore'); }
    catch (e) { say = 'This browser would not save the setting.'; }
    addEventListener('load', function () { alert(say); });
  })();
</script>
<script async src="https://plausible.io/js/pa-_sqX1vYix_AoC2uMWGrrf.js"></script>
<script>
  window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
  plausible.init({%s
    // Report addresses without their query or #fragment, which can hold searches,
    // sign-in codes or shared links. Campaign tags stay.
    transformRequest: function (e) {
      var clean = function (a) {
        var u = new URL(a), q = new URLSearchParams();
        u.searchParams.forEach(function (v, k) { if (/^(utm_\\w+|ref|source)$/.test(k)) q.append(k, v); });
        u.search = q; u.hash = '';
        return u.href;
      };
      e.u = clean(e.u);
      if (e.r && e.r.indexOf(location.origin) === 0) e.r = clean(e.r);
      return e;
    }
  })
</script>
"""
# Apps where the links people open give away private things (saved articles,
# music, searches, recordings), so clicks on links aren't reported.
PRIVATE_LINKS = {"memex", "playlist", "practice", "sheet"}
NO_LINKS = b" outboundLinks: false, fileDownloads: false,"
MARKER = b"plausible.io/js/"
SKIP_DIRS = {"build", "dist", "store-assets", "node_modules", ".git"}
# Sites made for other people, whose visits aren't counted.
NOT_COUNTED = {"djam", "lmt", "mcd", "migal"}
# Pages other websites show in a frame: their visitors aren't ours to count.
EMBEDS = {os.path.join("memex", "embed.html")}
HEAD_END = re.compile(rb"</head\s*>", re.I)
REFRESH = re.compile(rb"<meta[^>]+http-equiv=[\"']?refresh", re.I)

public = sys.argv[1] if len(sys.argv) > 1 else "public"
added = already = skipped = 0

for folder, dirs, files in os.walk(public):
    # /build/ at the top is the course page; deeper ones are apps' build files.
    if folder == public:
        dirs[:] = [d for d in dirs if d not in NOT_COUNTED]
    else:
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
    app = os.path.relpath(folder, public).split(os.sep)[0]
    snippet = SNIPPET % (NO_LINKS if app in PRIVATE_LINKS else b"")
    for name in files:
        if not name.endswith(".html"):
            continue
        path = os.path.join(folder, name)
        if os.path.relpath(path, public) in EMBEDS:
            skipped += 1
            continue
        with open(path, "rb") as f:
            page = f.read()
        if MARKER in page:
            already += 1
            continue
        end = HEAD_END.search(page)
        if not end or REFRESH.search(page[:end.start()]):
            skipped += 1
            continue
        with open(path, "wb") as f:
            f.write(page[:end.start()] + snippet + page[end.start():])
        added += 1

print(f"Analytics added to {added} pages, {already} already had it, {skipped} skipped")
if not added and not already:
    sys.exit("No pages got the analytics script: is the folder right?")
