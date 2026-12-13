+++
description = "Marc's short links: easy-to-remember addresses for talks, labs, notebooks and courses."
title = "Short Links"
url = "/short"
comments = false
showMeta = false
showActions = false

# Published at /short but unlisted: kept out of the home page, tag and archive
# lists, the RSS feed and the sitemap.
# "_build" (not "build"): Netlify builds the site with Hugo 0.69, which only knows this name.
[_build]
  list = "never"
+++

Short, easy-to-remember addresses for my talks, labs, notebooks and courses.

<style>
/* The theme sets 1rem = 10px. */
.sl-table { width: 100%; border-collapse: collapse; font-size: 1.5rem; }
.sl-table th { text-align: left; border-bottom: 2px solid #ddd; padding: 0.6rem 0.8rem; }
.sl-table td { border-bottom: 1px solid #eee; padding: 0.6rem 0.8rem; vertical-align: top; }
.sl-table td:first-child { white-space: nowrap; font-family: Menlo, Consolas, monospace; font-size: 1.4rem; }
.sl-table td:first-child b { font-weight: 600; }
</style>

{{< shortlinks >}}
