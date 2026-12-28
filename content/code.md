+++
description = "Marc Cohen's open source projects: a lock for the whole internet, a link shortener, and more."
title = "Open Source"
url = "/code"
shareImage = "img/code-share.jpg"   # link-preview picture; remake it and the header with scripts/og/render-pages.sh
shareImageAlt = "Open Source: read it, copy it, improve it, beside a code editor showing gcslock, a lock written as a shell script"
showMeta = false
showActions = false

# Published at /code but unlisted, like the RSS page: kept out of the home page,
# tag and archive lists, the RSS feed and the sitemap.
[build]
  list = "never"
+++

{{< page-header name="code" alt="A code editor showing part of gcslock, a lock written as a shell script" >}}

<script>
// Pegs used to be here. Old invitations (/code/#abc-def) and installed copies of the game go to its new home.
if (/^#[a-z0-9]{3}-?[a-z0-9]{3}$/i.test(location.hash) || matchMedia("(display-mode: standalone)").matches)
  location.replace("/pegs/" + location.search + location.hash);
// Let a returning player's browser replace the game's old offline copy (static/code/sw.js).
navigator.serviceWorker?.getRegistration("/code/").then((old) => { if (old?.scope.endsWith("/code/")) old.update(); });
</script>

Nearly everything I build is open source, so you're welcome to read it, copy it (subject to licensing restrictions) or improve it. These are some favorites. You can find the code for the rest of my web apps on the [Apps page](/apps/).

## Projects

<div class="gh-cards">
<section class="gh-card">
<h3>gcslock</h3>
<p>A lock that programs anywhere on the internet can share, so only one of them does a job at a time. It grew out of a grad school homework problem, and it's my most popular project.</p>
<p class="gh-meta"><a target="_blank" rel="noopener" href="https://github.com/mco-gh/gcslock">Code<i> for gcslock</i></a></p>
</section>
<section class="gh-card">
<h3>mco.fyi</h3>
<p>A short link service like bit.ly, in about 300 lines, using Cloud Run and Firestore.</p>
<p class="gh-meta"><a target="_blank" rel="noopener" href="https://github.com/mco-gh/mco.fyi">Code<i> for mco.fyi</i></a> <a href="/build-your-own-bit.ly/">Article<i> about mco.fyi</i></a></p>
</section>
<section class="gh-card">
<h3>wikidata</h3>
<p>How to process 10 TB of Wikipedia page views, to see what the world is reading about.</p>
<p class="gh-meta"><a target="_blank" rel="noopener" href="https://github.com/mco-gh/wikidata">Code<i> for wikidata</i></a> <a href="/processing-10tb-of-wikipedia-page-views-part-1/">Article<i> about wikidata</i></a></p>
</section>
<section class="gh-card">
<h3>Presto</h3>
<p>A Spotify remote and a clock that sets itself, for the Pimoroni Presto, a small desktop touchscreen.</p>
<p class="gh-meta"><a target="_blank" rel="noopener" href="https://github.com/mco-gh/Presto">Code<i> for Presto</i></a></p>
</section>
</div>

## Apps

<div class="gh-cards">
<section class="gh-card">
<h3>Memex</h3>
<p>Save the articles you read, find them again in seconds, and get suggestions for more like them every night.</p>
<p class="gh-meta"><a target="_blank" rel="noopener" href="https://github.com/mco-gh/memex">Code<i> for Memex</i></a> <a target="_blank" href="/memex/">App<i>: Memex</i></a></p>
</section>
<section class="gh-card">
<h3>Starweight</h3>
<p>A browser extension that re-ranks Amazon's search results by how well-reviewed each product really is.</p>
<p class="gh-meta"><a target="_blank" rel="noopener" href="https://github.com/mco-gh/starweight">Code<i> for Starweight</i></a> <a target="_blank" href="/starweight/">App<i>: Starweight</i></a></p>
</section>
<section class="gh-card">
<h3>Unequal by Law</h3>
<p>A close look at 49 Israeli laws and military orders, and how they treat Palestinians differently.</p>
<p class="gh-meta"><a target="_blank" rel="noopener" href="https://github.com/mco-gh/laws">Code<i> for Unequal by Law</i></a> <a target="_blank" href="/laws/">App<i>: Unequal by Law</i></a></p>
</section>
<section class="gh-card">
<h3>Chess</h3>
<p>Play a friend anywhere, with video and chat, or take on the computer. Moves go directly between your browsers.</p>
<p class="gh-meta"><a target="_blank" rel="noopener" href="https://github.com/mco-gh/chess">Code<i> for Chess</i></a> <a target="_blank" href="/chess/">App<i>: Chess</i></a></p>
</section>
</div>

<p class="gh-all"><a target="_blank" rel="noopener" href="https://github.com/mco-gh">See everything on GitHub</a></p>

<style>
/* The theme sets 1rem = 10px. The cards match the Categories page's (static/css/tags.css). */
.gh-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 28rem), 1fr)); gap: 1.6rem; margin: 1.6rem 0 3.2rem; }
.gh-card { display: flex; flex-direction: column; padding: 1.8rem 2rem 1.4rem; border: 1px solid #e3e9ee; border-top: 4px solid #1a7089; border-radius: 14px; background: #fff; }
.post .gh-cards .gh-card h3 { margin: 0 0 .6rem; color: #2a3f8c; font-size: 2rem; line-height: 1.3; }
.post .gh-cards .gh-card p { margin: 0 !important; font-size: 1.6rem; line-height: 1.6; }
.post .gh-cards .gh-card .gh-meta { display: flex; flex-wrap: wrap; align-items: center; gap: .4rem 1.8rem; margin-top: auto !important; padding-top: 1rem; font: 700 1.4rem "Open Sans", sans-serif; }
.post .gh-meta a { padding: .8rem 0; color: #1a7089; text-decoration: none; }
.post .gh-meta a:hover { text-decoration: underline; }
.gh-meta i { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.post .gh-all a { display: inline-block; padding: 1.1rem 2.2rem; border-radius: 999px; background: linear-gradient(100deg, #1a7089, #2a3f8c); color: #fff; font: 700 1.5rem "Open Sans", sans-serif; text-decoration: none; }
.post .gh-all a:hover { background: #2a3f8c; }
</style>
