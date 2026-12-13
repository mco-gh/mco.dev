+++
description = "Marc's short links: easy-to-remember addresses for talks, labs, notebooks and courses."
title = "Short Links"
url = "/links"
comments = false
showMeta = false
showActions = false

# Published at /links but unlisted: kept out of the home page, tag and archive
# lists, the RSS feed and the sitemap.
# "_build" (not "build"): Netlify builds the site with Hugo 0.69, which only knows this name.
[_build]
  list = "never"
+++

Short, easy-to-remember addresses for my talks, labs, notebooks and courses.

<style>
/* The theme sets 1rem = 10px. */
.lk-table { width: 100%; border-collapse: collapse; font-size: 1.5rem; }
.lk-table th { text-align: left; border-bottom: 2px solid #ddd; padding: 0.6rem 0.8rem; }
.lk-table td { border-bottom: 1px solid #eee; padding: 0.6rem 0.8rem; vertical-align: top; }
#links-view td:first-child { white-space: nowrap; font-family: Menlo, Consolas, monospace; font-size: 1.4rem; }
#links-view td:first-child b { font-weight: 600; }
.lk-foot { text-align: right; margin-top: 1.6rem; }
.lk-bar { display: flex; justify-content: space-between; align-items: center; margin: 1.6rem 0 0.8rem; }
#links-count { font-size: 1.4rem; color: #777; }
.lk-edit-btn { font: inherit; font-size: 1.4rem; padding: 0.6rem 1.4rem; border: 1px solid #2a7ae2; border-radius: 6px; background: #fff; color: #2a7ae2; cursor: pointer; }
.lk-edit-btn:hover { background: #2a7ae2; color: #fff; }
.lk-edit-btn:disabled { opacity: 0.5; cursor: default; }
.lk-quiet { background: none; border: 0; padding: 0; color: #999; font-size: 1.3rem; text-decoration: underline; cursor: pointer; }
.lk-quiet:hover { color: #555; }
.lk-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* The editor widens past the theme's 750px post column, up to 1200px, centred on it,
   the way the Apps grid does (content/post/apps.md). */
@media (min-width: 800px) { .lk-editor { inline-size: min(calc(100vw - 4rem), 120rem); margin-inline-start: 50%; translate: -50% 0; } }
@media (min-width: 800px) and (max-width: 1023px) { .lk-editor { inline-size: min(calc(100vw - 75px - 4rem), 120rem); } }
@media (min-width: 1024px) { .lk-editor { inline-size: min(calc(100vw - 180px - 4rem), 120rem); } }
.lk-editor button, .lk-dialog button { font: inherit; font-size: 1.4rem; padding: 0.6rem 1.2rem; border: 1px solid #ccc; border-radius: 6px; background: #fff; cursor: pointer; }
.lk-editor button:hover, .lk-dialog button:hover { background: #f3f3f3; }
.lk-editor .lk-primary, .lk-dialog .lk-primary { background: #2a7ae2; border-color: #2a7ae2; color: #fff; }
.lk-editor .lk-primary:hover, .lk-dialog .lk-primary:hover { background: #1f66c4; }
.lk-editor button:disabled { opacity: 0.45; cursor: default; }
.lk-editor .lk-quiet { border: 0; padding: 0; background: none; font-size: 1.3rem; }
.lk-toolbar { display: flex; flex-wrap: wrap; gap: 0.8rem; align-items: center; position: sticky; top: 0; z-index: 2; background: #fff; padding: 1rem 0; }
.lk-toolbar input { font: inherit; font-size: 1.4rem; padding: 0.6rem 1rem; border: 1px solid #ccc; border-radius: 6px; min-width: 22rem; }
.lk-spacer { flex: 1; }
.lk-status { min-height: 2.2rem; margin: 0.4rem 0 1rem; font-size: 1.4rem; color: #666; }
.lk-status.lk-wait { color: #8a6d00; }
.lk-good, .lk-status.lk-good { color: #1a7f37; }
.lk-bad, .lk-status.lk-bad { color: #c62828; }
.lk-edit-table td { padding: 0.4rem; }
.lk-edit-table td.lk-key { width: 16%; }
.lk-edit-table td.lk-url { width: 46%; }
.lk-edit-table td.lk-desc { width: 30%; }
.lk-edit-table td.lk-actions { white-space: nowrap; text-align: right; }
.lk-edit-table td.lk-actions button { padding: 0.4rem 0.9rem; margin-left: 0.3rem; }
.lk-edit-table input { width: 100%; box-sizing: border-box; font: inherit; font-size: 1.4rem; padding: 0.5rem 0.7rem; border: 1px solid transparent; border-radius: 4px; background: transparent; }
.lk-edit-table input:hover { border-color: #ddd; }
.lk-edit-table input:focus { border-color: #2a7ae2; background: #fff; outline: none; }
.lk-edit-table td.lk-key input { font-family: Menlo, Consolas, monospace; font-size: 1.3rem; }
.lk-edit-table tr.lk-new td { background: #eefbf0; }
.lk-edit-table tr.lk-changed td { background: #fff8e1; }
.lk-edit-table tr.lk-deleted input { text-decoration: line-through; color: #999; }
.lk-error { color: #c62828; font-size: 1.2rem; padding: 0.3rem 0.7rem 0; white-space: normal; }
.lk-dialog { border: 0; border-radius: 10px; padding: 2.4rem; max-width: 48rem; box-shadow: 0 10px 40px rgba(0,0,0,0.25); }
.lk-dialog::backdrop { background: rgba(0,0,0,0.35); }
.lk-dialog h3 { margin-top: 0; }
.lk-dialog p { font-size: 1.4rem; }
.lk-dialog input { width: 100%; box-sizing: border-box; font: inherit; font-size: 1.4rem; padding: 0.8rem 1rem; border: 1px solid #ccc; border-radius: 6px; }
.lk-dialog-buttons { display: flex; flex-direction: row-reverse; justify-content: flex-start; gap: 0.8rem; margin-top: 1.6rem; }
</style>

{{< links >}}
