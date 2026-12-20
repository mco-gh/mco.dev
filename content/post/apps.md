+++
description = ""
tags = ["apps"]
title = "Apps"
url = "/apps"
showMeta = false
showActions = false
+++

These are small, free web apps I've built. They run entirely in your browser: there's nothing to install, no account to create and no ads. Your progress and settings are saved in your browser, not on a server ([more about privacy](/privacy)). If you'd like to learn how to build your own apps, like these, check out [my course](https://mco.dev/build).

<style>
/* The theme sets 1rem = 10px. */
/* Half the theme's gap between the "Apps" title and the intro paragraph (about 45px down to 22px). */
.post .post-content { margin-top: 1rem; }
.post .post-content > .main-content-wrap > p:first-child { margin-top: 1.25rem; }
/* The cards flow into as many columns as fit: one on phones, two or three on wider windows.
   The theme's post column is only 750px wide, so the grid widens past it (up to 1200px),
   staying centred on the column; the 4rem leaves room for a scrollbar at the window edges. */
.app-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 34rem), 1fr)); gap: 3.2rem; align-items: stretch; margin: 2.8rem 0 4.8rem; }
@media (min-width: 800px) { .app-grid { inline-size: min(calc(100vw - 4rem), 120rem); margin-inline-start: 50%; translate: -50% 0; } }
/* Leave room for the sidebar: 75px icon strip at 768–1023px, 180px from 1024px (static/css/mco-style.css). */
@media (min-width: 800px) and (max-width: 1023px) { .app-grid { inline-size: min(calc(100vw - 75px - 4rem), 120rem); } }
@media (min-width: 1024px) { .app-grid { inline-size: min(calc(100vw - 180px - 4rem), 120rem); } }
/* Category jump links above the grid, as pill buttons. */
.app-cats { display: flex; flex-wrap: wrap; gap: 1rem; margin: 2.4rem 0 0; scroll-margin-top: 8rem; }
.app-cats button { display: inline-flex; align-items: center; gap: .6rem; min-height: 44px; padding: 0 1.8rem; border: 2px solid #349ef3; border-radius: 999px; background: #fff; color: #349ef3; font-family: "Open Sans", sans-serif; font-size: 1.5rem; font-weight: 700; cursor: pointer; transition: background-color .15s, color .15s; }
.app-cats button:hover { background: #eef6fe; color: #1f86d8; }
.app-cats button[aria-pressed="true"] { background: #349ef3; color: #fff; }
.app-cat-count { padding: .1rem .8rem; border-radius: 999px; background: #eef6fe; color: #349ef3; font-size: 1.2rem; }
.app-cats button[aria-pressed="true"] .app-cat-count { background: rgba(255,255,255,.25); color: #fff; }
/* The filter hides whole sections and their cards. */
.app-grid .app-card[hidden] { display: none; }
/* Each card's tags, as small chips; clicking one filters to that tag. */
.post .post-content .app-card .app-card-body > p.app-tags { display: flex; flex-wrap: wrap; gap: .6rem; margin: 0 0 1.6rem; }
.app-tags button { display: inline-flex; align-items: center; gap: .4rem; padding: .3rem 1rem; border: 0; border-radius: 999px; background: #eef6fe; color: #1f86d8; font-family: "Open Sans", sans-serif; font-size: 1.25rem; font-weight: 700; line-height: 1.6; cursor: pointer; }
.app-tags button:hover { background: #dcecfc; }
/* Each card is a column, so the buttons line up along the bottom of every card in a row. */
.app-card { display: flex; flex-direction: column; margin: 0; border: 1px solid #e3e7ea; border-radius: 18px; background: #fff; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,.06), 0 1px 3px rgba(0,0,0,.04); }
.app-card > a { display: block; border-bottom: 1px solid #e3e7ea; }
.app-card .app-shot { display: block; width: 100%; height: auto; }
.app-card-body { flex: 1; display: flex; flex-direction: column; padding: 2.4rem 2.8rem 2.8rem; }
.app-card h3 { margin: 0; font-size: 2.6rem; line-height: 1.3; }
.app-card h3 a, .app-card h3 a:visited { color: #349ef3; }
.app-card h3 a { display: inline-flex; align-items: center; gap: .9rem; }
.post .post-content .app-card h3 img.app-icon { display: block; flex: none; width: 3.2rem; height: 3.2rem; margin: 0; border: 0; box-shadow: none; }
/* Scoped under .post .post-content to outrank the theme's paragraph spacing. */
.post .post-content .app-card .app-card-body > p { margin: 0 0 2rem; }
.post .post-content .app-card .app-card-body > p.app-tagline { margin: .4rem 0 1.6rem; font-family: "Open Sans", sans-serif; font-size: 1.7rem; font-weight: 600; letter-spacing: -.01em; color: #909ba2; line-height: 1.5; }
.app-tech { margin: 0 0 2.4rem; padding: 1.4rem 1.8rem; border-left: 4px solid #349ef3; border-radius: 8px; background: #f4f8fb; font-size: 1.4rem; line-height: 1.75; }
.app-tech strong { color: #4a4a4a; }
.app-actions { display: flex; flex-wrap: wrap; gap: 1rem; margin-top: auto; padding-top: 2.4rem; border-top: 1px solid #e3e7ea; }
.app-card a.app-btn, .app-card a.app-btn:visited { display: inline-flex; align-items: center; gap: .6rem; min-height: 44px; padding: 0 2rem; border: 2px solid #349ef3; border-radius: 8px; font-family: "Open Sans", sans-serif; font-size: 1.5rem; font-weight: 700; line-height: 1; text-decoration: none; transition: background-color .15s, color .15s; }
.app-card a.app-btn-primary, .app-card a.app-btn-primary:visited { background: #349ef3; color: #fff; }
.app-card a.app-btn-primary:hover { background: #1f86d8; border-color: #1f86d8; color: #fff; text-decoration: none; }
.app-card a.app-btn-secondary, .app-card a.app-btn-secondary:visited { background: #fff; color: #349ef3; }
.app-card a.app-btn-secondary:hover { background: #eef6fe; color: #1f86d8; text-decoration: none; }
@media (max-width: 500px) { .app-card-body { padding: 2rem 1.8rem 2.2rem; } .app-card h3 { font-size: 2.2rem; } }
/* Side by side (from about 750px), the cards are narrower: slightly smaller type and padding keep them from getting tall. */
@media (min-width: 750px) {
  .app-card-body { padding: 2rem 2.2rem 2.4rem; }
  .app-card h3 { font-size: 2.3rem; }
  .post .post-content .app-card .app-card-body > p { margin-bottom: 1.6rem; font-size: 1.5rem; line-height: 1.6; }
  .post .post-content .app-card .app-card-body > p.app-tagline { margin-bottom: 1.2rem; font-size: 1.5rem; }
  .app-tech { margin-bottom: 2rem; padding: 1.1rem 1.4rem; font-size: 1.3rem; line-height: 1.6; }
  .app-actions { padding-top: 2rem; }
}
</style>

<div class="app-cats" role="group" aria-label="Show apps by tag">
<button type="button" data-filter="all" aria-pressed="true">All <span class="app-cat-count">27</span></button>
<button type="button" data-filter="justice" aria-pressed="false"><span aria-hidden="true">🏛️</span>Justice <span class="app-cat-count">2</span></button>
<button type="button" data-filter="tools" aria-pressed="false"><span aria-hidden="true">🧰</span>Tools <span class="app-cat-count">9</span></button>
<button type="button" data-filter="learning" aria-pressed="false"><span aria-hidden="true">🧠</span>Learning <span class="app-cat-count">4</span></button>
<button type="button" data-filter="music" aria-pressed="false"><span aria-hidden="true">🎸</span>Music <span class="app-cat-count">5</span></button>
<button type="button" data-filter="games" aria-pressed="false"><span aria-hidden="true">🎲</span>Games <span class="app-cat-count">9</span></button>
</div>

<div class="app-grid">

<div class="app-card" data-tags="justice">
<a href="/laws/"><img class="app-shot" src="/img/apps/laws.jpg" alt="The Unequal by Law home page: the headline How Israeli law treats Palestinians differently, with the last word highlighted in yellow, above three counts: 14 laws that discriminate in their text, 16 by design and 19 in practice" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="laws"><a href="/laws/"><img class="app-icon" src="/laws/icons/icon.svg" alt="" width="32" height="32">Unequal by Law</a></h3>
<p class="app-tagline">How Israeli law treats Palestinians differently</p>
<p class="app-tags"><button type="button" data-filter="justice"><span aria-hidden="true">🏛️</span>Justice</button></p>
<p>A close look at 49 Israeli laws and military orders that affect Palestinians' citizenship, land, votes, speech, courts and jobs. Each entry says what the law does and to whom, how Israel justifies it and what the courts have said, with links to its sources. Search the laws or filter them by subject and by who they affect. Around them is the bigger picture: seven techniques that keep coming back, four examples of how the laws combine in one person's life, and the legal definition of apartheid taken element by element, with the arguments on both sides.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and a little JavaScript, a Node build script that turns one data file into a page that works without JavaScript, native details elements for the entries, an installable offline web app (service worker)</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/laws/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/laws" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="justice">
<a href="/aipac/"><img class="app-shot" src="/img/apps/aipac.jpg" alt="The AIPAC Money in Congress home page: totals for AIPAC PAC gifts, earmarked donations and super PAC spending for and against candidates in four colored cards, above search and filter controls" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="aipac"><a href="/aipac/"><img class="app-icon" src="/aipac/icons/icon.svg" alt="" width="32" height="32">AIPAC Money in Congress</a></h3>
<p class="app-tagline">What AIPAC spent on each member of Congress</p>
<p class="app-tags"><button type="button" data-filter="justice"><span aria-hidden="true">🏛️</span>Justice</button></p>
<p>"Funded by AIPAC" can mean four very different things, so this site keeps them apart: contributions from AIPAC's own PAC, donors' gifts that AIPAC collects and passes on to candidates, and what its super PAC spent to help or to defeat them, including money it routed through other PACs. Look up any member of Congress or candidate by name or zip code, sort by any column, and share anyone's page. Every number comes from Federal Election Commission filings and links to the report it came from, and the site checks for new filings every night.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, a Node build script that reads FEC bulk files and committees' raw electronic filings (.fec), the OpenFEC API, Census zip-to-district data, a nightly GitHub Actions rebuild, share pages with link previews, an installable web app (service worker)</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/aipac/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/aipac" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="tools">
<a href="/memex/"><img class="app-shot" src="/img/apps/memex.jpg" alt="The Memex app with sample articles: a search box, tag filters like food, science and cities, and saved articles with notes and tags, above tabs for Discover and Watching" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="memex"><a href="/memex/"><img class="app-icon" src="/memex/icons/icon.svg" alt="" width="32" height="32">Memex</a></h3>
<p class="app-tagline">Save what you read, find more like it</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>Save any article in one click with the Memex extension for Chrome and Firefox, add tags and a note, and find it again in seconds with a search that understands tags, sites and exact phrases. Tell Memex which sites you like and every night it reads what's new on them and suggests the articles closest in meaning to the ones you saved. Save a suggestion or wave one off and tomorrow's picks adjust: it learns what you like. There's no Memex server: your library lives in your own private GitHub repo, and discovery runs in your own GitHub account, with the language model running right there, so nothing you save is sent to an AI service. You can try it first with sample articles.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, the GitHub REST API with fine-grained tokens, a Manifest V3 browser extension for Chrome and Firefox, a nightly GitHub Actions workflow in Node with RSS/Atom discovery, Readability and robots.txt, sentence embeddings (all-MiniLM-L6-v2 via Transformers.js) for semantic matching, IndexedDB, an installable offline web app with a share target</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/memex/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/memex" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="tools">
<a href="/starweight/"><img class="app-shot" src="/img/apps/starweight.jpg" alt="The Starweight demo: made-up cordless phone search results re-ranked by best reviewed, each with a badge showing its rank, score, star rating and how far it moved from Amazon's order, such as Amazon #22 up 21" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="starweight"><a href="/starweight/"><img class="app-icon" src="/starweight/site/icon.svg" alt="" width="32" height="32">Starweight</a></h3>
<p class="app-tagline">The best-reviewed product in any Amazon search</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>A free browser extension that re-ranks Amazon's search results by how well-reviewed each product really is. Amazon's star sort puts three perfect ratings above three thousand 4.7s; Starweight weighs every product's stars by how many people gave them, so the one buyers really like rises to the top, even from page 5. Every product gets a badge showing how far it moved from Amazon's order, and one switch hides the sponsored listings. It's a revival of a search engine I built in 2010. Try the live demo on its page, then add it to Chrome or Firefox in one click (it works in Edge and Brave too).</p>
<div class="app-tech"><strong>Tech stack:</strong> A Manifest V3 browser extension in plain JavaScript with no build step, a Bayesian-average score, unit tests with node:test, and a landing page whose live demo runs the real extension code on made-up results</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/starweight/"><span aria-hidden="true">🧩</span>Get the extension</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/starweight" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="tools">
<a href="/pomo/"><img class="app-shot" src="/img/apps/pomo.jpg" alt="The Pomo timer mid-way through a focus session: a smiling tomato inside a coral and gold progress ring at 17:39, with three tomatoes in today's harvest" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="pomo"><a href="/pomo/"><img class="app-icon" src="/pomo/icons/icon.svg" alt="" width="32" height="32">Pomo</a></h3>
<p class="app-tagline">A cheerful Pomodoro timer</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>Focus for 25 minutes, take a short break, and after four rounds take a long one. Every focus session you finish drops a tomato into today's harvest, with a burst of confetti and a little tomato who cheers you on and naps through your long breaks. Each timer has its own colors, and the whole page glides from one to the next. Set your own timers and daily goal, start breaks automatically, pick a chime, marimba or bell, get a notification when time's up, and see your streak and the last week in your stats. It keeps time in a background tab, works offline and can be installed like a native app.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, an installable offline web app (service worker), Web Audio for the alerts, the Notifications and Screen Wake Lock APIs, a canvas for the confetti, localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/pomo/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/pomo" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<!-- Talk is switched off for now (see netlify.toml).
<div class="app-card" data-tags="tools">
<a href="/talk/"><img class="app-shot" src="/img/apps/talk.jpg" alt="The Talk landing page, with a language picker and a Start a call button" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="talk"><a href="/talk/"><img class="app-icon" src="/talk/icon.svg" alt="" width="32" height="32">Talk</a></h3>
<p class="app-tagline">Video calls that translate your voice as you speak</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>Video call a friend who speaks another language. Talk translates what each of you says as you speak, in a voice that sounds like yours, with captions on screen. It works in English, French, German and Spanish. Send your friend a link to start: the call runs directly between your two browsers. Translation uses Google's Gemini with your own API key, and only one of you needs one.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, WebRTC (PeerJS), Google's Gemini 3.5 Live Translate over a WebSocket, Web Audio (AudioWorklet), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/talk/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/talk" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

-->

<div class="app-card" data-tags="tools">
<a href="/bookshelf/"><img class="app-shot" src="/img/apps/bookshelf.jpg" alt="The Bookshelf landing page, showing a photo of a shelf of games and puzzle books" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="bookshelf"><a href="/bookshelf/"><img class="app-icon" src="/bookshelf/icons/icon.svg" alt="" width="32" height="32">Bookshelf</a></h3>
<p class="app-tagline">Turn a photo of your shelf into a clickable catalogue</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>Turn a photo of a bookshelf into an interactive catalogue. Upload a picture and every spine becomes a hotspot: hover over it to see the title, or click for details and places to find the book. Scanning uses Anthropic's Claude with your own API key, and you can try it first on an example shelf without one.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, Anthropic's Claude API (Claude Opus 5.5 vision) called from the browser with your key, IndexedDB</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/bookshelf/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/bookshelf" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="tools music">
<a href="/playlist/"><img class="app-shot" src="/img/apps/playlist.jpg" alt="The Playlist app with sample data: colorful stat tiles above a big 29, a slider over a chart of how many songs were played at least that often, 102 songs found and a Make the playlist button" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="playlist"><a href="/playlist/"><img class="app-icon" src="/playlist/icons/icon.svg" alt="" width="32" height="32">Playlist</a></h3>
<p class="app-tagline">Every song you've played N times or more</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button><button type="button" data-filter="music"><span aria-hidden="true">🎸</span>Music</button></p>
<p>Pick a number and get a Spotify playlist of every song you've played at least that many times, going back to your very first play. Spotify's apps only remember your last 50 plays, so Playlist walks you through asking Spotify for your complete listening history, then reads the file right in your browser and counts every play. Drag the slider to watch the list grow and shrink, see how many hours of your life those songs add up to, and make the playlist in one click. It never uploads your history: the only thing that leaves your device is the playlist itself, sent straight to your Spotify account. Making the playlist needs your own free Spotify developer Client ID, and you can try it first with sample data.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, an in-browser ZIP reader (DecompressionStream), IndexedDB, Spotify sign-in with Authorization Code + PKCE and the Spotify Web API, an SVG chart, a canvas for the confetti, an installable offline web app (service worker)</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/playlist/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/playlist" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="tools">
<a href="/modelage/"><img class="app-shot" src="/img/apps/modelage.jpg" alt="The Modelage landing page in French, with a box for describing a sculpture, idea chips and a choice of clay" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="modelage"><a href="/modelage/"><img class="app-icon" src="/modelage/icons/icon.svg" alt="" width="32" height="32">Modelage</a></h3>
<p class="app-tagline">From lump of clay to finished sculpture</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>A studio aid for sculpture students. Describe a sculpture, or show a reference image, and Modelage imagines the finished piece in clay, then works backwards to the stages of its making: the first rough mass, the blocked-in structure, the details emerging, and the finished work. Play the stages as a slideshow or export them as a PDF. It's in French by default, with English one tap away. Images are made by OpenAI's GPT Image (or Google's Gemini) with your own API key.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, OpenAI's GPT Image 2.6 Sunburst image generation and editing API (or Gemini 3 Pro Image) called from the browser with your key, jsPDF, IndexedDB</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/modelage/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/modelage" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="tools">
<a href="/fb/"><img class="app-shot" src="/img/apps/fb.jpg" alt="The Fringe Benefits landing page, with genre chips, trip dates and a slider for watching demo sales" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="fb"><a href="/fb/"><img class="app-icon" src="/fb/icons/icon.svg" alt="" width="32" height="32">Fringe Benefits</a></h3>
<p class="app-tagline">The Fringe shows everyone's booking</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>Find the Edinburgh Festival Fringe shows that are selling out fastest. Pick the genres you like and the days you're there, and Fringe Benefits gives every show a heat score from how much of its run has sold out, how far ahead, how recently, whether it has added dates and whether the act has moved to a bigger room. It tells you which shows to book now, while there are still seats on your dates. This is a prototype: it runs on a made-up Fringe with simulated sales, and a slider lets you watch it sell out from June to the last night.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, a demand simulation in Node for the demo data, the Edinburgh Festivals Listings API (signed with HMAC-SHA1) for real listings, localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/fb/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/fb" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="tools">
<a href="/hush/"><img class="app-shot" src="/img/apps/hush.jpg" alt="The Hush home page: the question What do you need?, with choices such as sleep, focus and relax, six ready-made mixes including Rainy night and Beach house, and a player bar with a volume slider and a timer" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="hush"><a href="/hush/"><img class="app-icon" src="/hush/icons/icon.svg" alt="" width="32" height="32">Hush</a></h3>
<p class="app-tagline">A white noise machine</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>Say what you need (sleep, focus, relaxing, meditating, a calmer baby or less noise from next door) and pick a ready-made mix, or layer your own from 40 sounds: rain, waves and crickets, every color of noise, a café, a purring cat, a wandering piano, even a pulsar and the hum of the Sun. Each sound has its own volume, and a timer fades it all out gently. None of it is recorded: your device makes every sound as you listen, so it never loops.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, 40 synthesizers running in Web Audio worklets, Media Session controls, an installable web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/hush/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/hush" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="tools">
<a href="/progress/"><img class="app-shot" src="/img/apps/progress.jpg" alt="The AI Progress home page: the headline How fast is AI improving?, above four figures for the highest score, the pace of progress, the longest task AI can do and how far open models trail, and the top of a chart of model scores over time" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="progress"><a href="/progress/"><img class="app-icon" src="/progress/icons/icon.svg" alt="" width="32" height="32">AI Progress</a></h3>
<p class="app-tagline">How fast is AI improving?</p>
<p class="app-tags"><button type="button" data-filter="tools"><span aria-hidden="true">🧰</span>Tools</button></p>
<p>New AI models arrive every few weeks, each claiming to be the best. This site puts the most useful public measurements in one place: an index that combines dozens of benchmarks, the length of task AI can handle, what people prefer, what it costs and how much computing power goes into it. It also says which benchmarks still mean something, which are maxed out and which reviewers found flawed. Look up any model or benchmark to see its results. It checks for new ones every night.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, hand-drawn SVG charts, a Node script that reads and checks open data from Epoch AI, METR, Arena and OpenRouter, a nightly GitHub Actions update, an installable web app (service worker)</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/progress/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/progress" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="learning">
<a href="/delay/"><img class="app-shot" src="/img/apps/delay.jpg" alt="The Delay home page: the headline Hear yourself late, try to keep talking, above a diagram of someone counting to six, hearing 3 just as they say 4, with a slider that sets the delay" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="delay"><a href="/delay/"><img class="app-icon" src="/delay/icons/icon.svg" alt="" width="32" height="32">Delay</a></h3>
<p class="app-tagline">Try talking while you hear yourself late</p>
<p class="app-tags"><button type="button" data-filter="learning"><span aria-hidden="true">🧠</span>Learning</button></p>
<p>Put on headphones, hear your own voice a fifth of a second late, and try to keep talking. Most people slow down, get louder, stretch their words or grind to a halt. Set the delay with a slider, add some background noise to cover your real voice, and time yourself reading aloud with and without it. It's a homage to Delayed Speech, an exhibit at San Francisco's Exploratorium, and the page explains the science behind it.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, Web Audio delay lines that crossfade, generated speech-shaped noise, an installable web app (service worker)</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/delay/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/delay" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="learning">
<a href="/words/"><img class="app-shot" src="/img/apps/words.jpg" alt="The Words landing page, showing a flashcard for the word 'ball'" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="words"><a href="/words/"><img class="app-icon" src="/words/icons/icon.svg" alt="" width="32" height="32">Words</a></h3>
<p class="app-tagline">Daily flashcards for the words you'll use most</p>
<p class="app-tags"><button type="button" data-filter="learning"><span aria-hidden="true">🧠</span>Learning</button></p>
<p>Learn the most common words in English, French, Spanish, German or Japanese in just a few minutes a day. Words is a flashcard app with spaced repetition: each day it mixes a few new words with the ones you're due to review, and it explains them in the language of your choice. It works offline and can be installed on your phone like a native app.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, an installable offline web app (service worker), the browser's speech synthesis for pronunciation, localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/words/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/words" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="learning">
<a href="/geo/"><img class="app-shot" src="/img/apps/geo.jpg" alt="The Geo landing page, showing a map flashcard with France highlighted and the prompt Name this country" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="geo"><a href="/geo/"><img class="app-icon" src="/geo/icons/icon.svg" alt="" width="32" height="32">Geo</a></h3>
<p class="app-tagline">Know your way around the world</p>
<p class="app-tags"><button type="button" data-filter="learning"><span aria-hidden="true">🧠</span>Learning</button></p>
<p>Learn the world's countries and capitals, oceans, seas and lakes, islands, mountain ranges, deserts and regions in a few minutes a day. Each card shows a small globe with one place highlighted; name it, then flip the card to check, with the capital marked on the map. Geo is a sibling of Words, with the same spaced repetition: each day it mixes a few new places with the ones you're due to review, starting with the famous ones. Choose which topics to study, browse all 580 places on the map, and use it offline or install it on your phone like a native app.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, maps drawn as inline SVG with d3-geo (an orthographic globe turned and zoomed to each place), public-domain Natural Earth map data, an installable offline web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/geo/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/geo" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="learning music">
<a href="/frets/"><img class="app-shot" src="/img/apps/frets.jpg" alt="The Frets landing page, showing an electric guitar fretboard flashcard with one note highlighted, the prompt Name this note, and note keys from C to B" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="frets"><a href="/frets/"><img class="app-icon" src="/frets/icons/icon.svg" alt="" width="32" height="32">Frets</a></h3>
<p class="app-tagline">Know your way around the neck</p>
<p class="app-tags"><button type="button" data-filter="learning"><span aria-hidden="true">🧠</span>Learning</button><button type="button" data-filter="music"><span aria-hidden="true">🎸</span>Music</button></p>
<p>Learn the name of every note on the guitar fretboard in a few minutes a day. Each card shows an electric guitar neck with one spot highlighted; tap the note you think it is, then flip the card to check it and see every other place on the neck with the same note. Frets is a sibling of Words and Geo, with the same spaced repetition: each day it mixes a few new notes from anywhere on the neck with the ones you're due to review. Choose how many frets your guitar has, whether to include sharps and flats, which strings to study, and a rosewood, ebony or maple fretboard. See the whole neck at once, colored by how well you know each note, and use it offline or install it on your phone like a native app.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, fretboards drawn as inline SVG (with a wood-grain filter), an installable offline web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/frets/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/frets" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="music">
<a href="/turntable/"><img class="app-shot" src="/img/apps/turntable.jpg" alt="The Turntable app: a walnut record player between two speakers on a striped 1970s wall, playing a demo record, with the album's track list below and a crate of records to choose from" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="turntable"><a href="/turntable/"><img class="app-icon" src="/turntable/icons/icon.svg" alt="" width="32" height="32">Turntable</a></h3>
<p class="app-tagline">Any album on Spotify, played the old way</p>
<p class="app-tags"><button type="button" data-filter="music"><span aria-hidden="true">🎸</span>Music</button></p>
<p>A retro record player for Spotify. Search for any album and click it: the sleeve flies over, the record slides out and drops onto the platter, the tone arm swings across and the needle comes down, and the music streams while the record turns and the arm creeps toward the middle, track by track. Show synced lyrics that follow along line by line, skip tracks and watch the arm move to the right groove, and pick a walnut, teak, white or black turntable, colored or splatter vinyl, 33⅓ or 45, and a little vinyl crackle. Play through your browser or any Spotify Connect speaker. It needs Spotify Premium and your own free Spotify developer Client ID, and you can try the demo records without either.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, the Spotify Web API (PKCE sign-in) and Web Playback SDK, LRCLIB synced lyrics, Web Animations, Web Audio for the crackle, SVG</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/turntable/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/turntable" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="music">
<a href="/drum/"><img class="app-shot" src="/img/apps/drum.jpg" alt="The Drum app: a big play button and tempo control, a grid of colorful style buttons from Rock to Waltz, Feel sliders for energy, complexity, swing and humanize, and eight colored drum pads" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="drum"><a href="/drum/"><img class="app-icon" src="/drum/icons/icon.svg" alt="" width="32" height="32">Drum</a></h3>
<p class="app-tagline">A drummer for your songs</p>
<p class="app-tags"><button type="button" data-filter="music"><span aria-hidden="true">🎸</span>Music</button></p>
<p>A colorful drum machine for guitarists and songwriters. Pick one of 18 styles, from rock, funk and blues shuffle to bossa nova, jazz swing and a 6/8 ballad, set the tempo (or tap it), and lay out your song: intro, verses, choruses, a bridge, an outro. Drum plays it the way a drummer would, with a bigger beat in the chorus, fills at the end of each section and a crash on the one. Turn up the energy or complexity, add swing, make it more human, and choose an acoustic, rock, brushes, 808 or lo-fi kit. Want something exact? Fine-tune any section's beat or fill on the grid, with accents and ghost notes. Loop a section to practice, play along on the pads, then export the track as MP3, WAV or a MIDI drum part for your DAW. Every sound is synthesized in your browser, and it works offline.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, Web Audio (synthesized drum kits, a look-ahead scheduler and OfflineAudioContext rendering), a hand-written MIDI file writer, lamejs for MP3, an installable offline web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/drum/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/drum" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="music">
<a href="/sheet/"><img class="app-shot" src="/img/apps/sheet.jpg" alt="The Sheet landing page, with a row of colorful instrument buttons, a song search box and suggested pieces to try" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="sheet"><a href="/sheet/"><img class="app-icon" src="/sheet/icons/icon.svg" alt="" width="32" height="32">Sheet</a></h3>
<p class="app-tagline">Free sheet music for the instrument you play</p>
<p class="app-tags"><button type="button" data-filter="music"><span aria-hidden="true">🎸</span>Music</button></p>
<p>Pick your instrument, type the name of a song or piece, and Sheet searches IMSLP, the Mutopia Project and the Internet Archive's sheet music scans all at once. Scores written for your instrument come first, then pieces where it plays with others and pages with an arrangement for it, with every other version a click away. Mutopia's typeset editions open straight to a PDF or MIDI file, and for recent songs that are still under copyright Sheet points you to MuseScore and 8notes, where players share their own arrangements. Links are shareable, and it installs on your phone like a native app.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, a Netlify function that searches IMSLP's MediaWiki API and Mutopia's catalog and is cached at the CDN, the Internet Archive's search API called from the browser, oklch() colors derived from each instrument's hue, the URL as app state, an installable web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/sheet/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/sheet" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/quiz/"><img class="app-shot" src="/img/apps/quiz.jpg" alt="The Quiz landing page, with boxes to join a game with a code or to host a quiz" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="quiz"><a href="/quiz/"><img class="app-icon" src="/quiz/icon.svg" alt="" width="32" height="32">Quiz</a></h3>
<p class="app-tagline">Trivia night for everyone in the room</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>Host a live trivia quiz for a room full of people. Pick any topic and Claude writes the questions, with an optional second pass that double-checks every answer. Players join from their phones with a code or a QR code. The big screen shows each question, how everyone voted and an animated leaderboard, with confetti for the winners. Play together in real time, or let everyone go at their own pace. Your quizzes are saved in your browser, and you can export them to share. It works in English, French, Spanish and German. A peer-to-peer successor to my earlier Quizaic app, with no server at all.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, WebRTC data channels via PeerJS (the host's browser runs the game), Anthropic's Claude API (Claude Opus 5.5 with structured output) called from the browser with your key, view transitions, an installable offline web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/quiz/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/quiz" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/chess/"><img class="app-shot" src="/img/apps/chess.jpg" alt="The Chess landing page, with a colorful chess board mid-game, a color picker and a Start a game button" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="chess"><a href="/chess/"><img class="app-icon" src="/chess/icon.svg" alt="" width="32" height="32">Chess</a></h3>
<p class="app-tagline">Your move, wherever you are</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>Play chess with anyone, wherever they are. Pick white or black, start a game and send your friend the code: there's nothing to sign up for. Tap or drag the pieces and they glide across the board, with every legal move marked for you. Add a chess clock with your own time and increment if you like, turn on video or chat while you play, and recolor the board and pieces to taste. Moves travel directly between your two browsers. No friend around? Play the computer, from Beginner up through Elo ratings to full-strength Stockfish. When a game ends, open it in Analyze for a move-by-move post-mortem.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, a small hand-written rules engine, Stockfish 19 (WebAssembly, in a Web Worker), WebRTC data and media channels (PeerJS), inline SVG pieces with CSS transitions, localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/chess/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/chess" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/analyze/"><img class="app-shot" src="/img/apps/analyze.jpg" alt="Analyze reviewing Morphy's Opera Game, with an evaluation bar, a great-move badge on the board, accuracy for each player and the engine's top lines" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="analyze"><a href="/analyze/"><img class="app-icon" src="/analyze/icon.svg" alt="" width="32" height="32">Analyze</a></h3>
<p class="app-tagline">Every chess move, explained</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>A free chess game review, right in your browser. Paste a game from Lichess, Chess.com or anywhere else (PGN, a list of moves or a FEN), or open one straight from Chess when it ends, and step through it with Stockfish. An evaluation bar and graph show who was winning at every moment, every move is graded from great to blunder with the better move drawn on the board, and each player gets an accuracy score. The engine keeps thinking about whatever position you're on, and you can move the pieces to try your own ideas.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, Stockfish 19 (WebAssembly) in two Web Workers (one reviews the game, one analyzes the current position), a hand-written PGN, FEN and SAN parser, Lichess-style winning-chance and accuracy formulas, inline SVG board and graph, an installable offline web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/analyze/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/analyze" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/bg/"><img class="app-shot" src="/img/apps/bg.jpg" alt="The BG landing page, with a colorful backgammon board, a color picker and a Start a game button" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="bg"><a href="/bg/"><img class="app-icon" src="/bg/icon.svg" alt="" width="32" height="32">BG</a></h3>
<p class="app-tagline">Backgammon with a friend, anywhere</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>Play backgammon with anyone, wherever they are. Start a game, pick your color and send your friend the code: there's nothing to sign up for. The dice tumble, the checkers glide, and you can turn on video or chat while you play. Moves travel directly between your two browsers, and you can recolor the board and checkers to taste. No friend around? Play the computer at five strengths, from Beginner to Expert.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, WebRTC data and media channels (PeerJS), CSS container units and transitions for the board, localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/bg/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/bg" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/four/"><img class="app-shot" src="/img/apps/four.jpg" alt="The Four landing page, with a blue board of red and yellow discs mid-game, a choice of who goes first and a Start a game button" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="four"><a href="/four/"><img class="app-icon" src="/four/icon.svg" alt="" width="32" height="32">Four</a></h3>
<p class="app-tagline">Four in a row, wherever you are</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>Play four in a row with anyone, wherever they are. Choose who goes first, start a game and send your friend the code: there's nothing to sign up for. No one around? Play the computer instead, at Easy, Medium or Hard. Discs drop and bounce into place, the winning four light up, and a running score keeps track over rematches. Turn on video or chat while you play, and recolor the board and discs to taste. Moves travel directly between your two browsers, and you can install it on your phone like a native app.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, WebRTC data and media channels (PeerJS) with a TURN relay fallback, CSS container units and the Web Animations API for the board, an installable offline web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/four/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/four" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/code/"><img class="app-shot" src="/img/apps/code.jpg" alt="The Code landing page, with a board of colored guesses and scoring pegs below a hidden code, a level picker and a Start a game button" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="code"><a href="/code/"><img class="app-icon" src="/code/icon.svg" alt="" width="32" height="32">Code</a></h3>
<p class="app-tagline">Crack the code, wherever you are</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>A code-breaking race for two. You each hide a secret row of colored pegs, then race to crack each other's code. Every guess tells you how many pegs are the right color in the right place, and how many are the right color in the wrong place. Fewest tries wins. Pick from three levels, start a game and send your friend the code: there's nothing to sign up for. No one around? Play the computer instead, at Easy, Medium or Hard. Your code never leaves your browser until the round is over, and each side's code is checked against a fingerprint at the end, so nobody can fib. Turn on video or chat while you play, and install it on your phone like a native app.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, WebRTC data and media channels (PeerJS) with a TURN relay fallback, SHA-256 commitments (Web Crypto) for fair play, an installable offline web app (service worker), sessionStorage and localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/code/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/code" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/gin/"><img class="app-shot" src="/img/apps/gin.jpg" alt="The Gin landing page, with a fanned hand of cards grouped into colored melds, a choice of how many points to play to and a Start a game button" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="gin"><a href="/gin/"><img class="app-icon" src="/gin/icon.svg" alt="" width="32" height="32">Gin</a></h3>
<p class="app-tagline">Gin rummy with a friend, anywhere</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>Play gin rummy with anyone, wherever they are. Choose how many points to play to, start a game and send your friend the code: there's nothing to sign up for. No one around? Play the computer instead, at Easy, Medium or Hard. Cards fly from the stock to your hand, which sorts itself into melds, each in its own color, or stays in whatever order you drag it into. Your deadwood is counted as you go. Build a 4-3-3, three melds of four, three and three, and the moment you throw your spare card, it's gin: no knocking, nothing to claim, and the scoring is worked out for you. Turn on video or chat while you play, recolor the table and cards to taste, and install it on your phone like a native app. Cards travel directly between your two browsers.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, a small hand-written rules engine, WebRTC data and media channels (PeerJS) with a TURN relay fallback, CSS container units, 3D transforms and transitions for the cards, an installable offline web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/gin/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/gin" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/bridge/"><img class="app-shot" src="/img/apps/bridge.jpg" alt="The Bridge landing page, with a fanned bridge hand, a name box, Chicago or rubber scoring, a Learning mode switch and buttons to play with the computer or start a table" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="bridge"><a href="/bridge/"><img class="app-icon" src="/bridge/icon.svg" alt="" width="32" height="32">Bridge</a></h3>
<p class="app-tagline">Contract bridge with friends, anywhere</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>Play contract bridge with up to three friends, wherever they are. Start a table and send them the code: there's nothing to sign up for, and the computer plays any seat nobody takes, or all three if you'd rather play alone. If someone drops out mid-deal, the computer keeps their seat warm until they rejoin. Bid with a tap-friendly bidding box, watch the dummy go down after the opening lead, and chat as you play. Choose Chicago or rubber scoring and the score is kept for you. Turn on learning mode and a coach comments on every bid and card: it says what the computer's Standard American system would bid and why, explains any bid in the auction, compares your card with the best one across dozens of possible layouts of the hidden cards, and lets you take things back or replay the deal.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, a hand-written rules engine and rule-based bidding system that explains its own bids, DDS (the double-dummy solver) compiled to WebAssembly in a Web Worker for Monte Carlo card play, WebRTC data channels (PeerJS) in a star with the host's browser as the table, CSS container units, 3D transforms and transitions for the cards, an installable offline web app (service worker), localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/bridge/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/bridge" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>

<div class="app-card" data-tags="games">
<a href="/riffle/"><img class="app-shot" src="/img/apps/riffle.jpg" alt="A solved Riffle puzzle: the letter strip coloured by word, CONTAIN, FALSE and UPPER found, and a Perfect riffle result with a colour barcode to share" width="1280" height="860" loading="lazy"></a>
<div class="app-card-body">
<h3 id="riffle"><a href="/riffle/"><img class="app-icon" src="/riffle/icons/icon.svg" alt="" width="32" height="32">Riffle</a></h3>
<p class="app-tagline">Three words, shuffled like cards. Pull them apart.</p>
<p class="app-tags"><button type="button" data-filter="games"><span aria-hidden="true">🎲</span>Games</button></p>
<p>A new word puzzle every day. Three words have been riffled together like a deck of cards: each keeps its letters in order, but they're mixed in with the others. Tap letters from left to right to pull out any word you can find, and clear the strip in as few words as possible. Par is 3, and a long word that wasn't hidden can put you under par. Grab easy words too soon and you may strand letters you can't use. When you're done, share your result as a colour barcode that doesn't give away the answer.</p>
<div class="app-tech"><strong>Tech stack:</strong> HTML, CSS and JavaScript modules with no build step, daily puzzles generated in the browser from a seeded random number generator, the public-domain ENABLE word list, localStorage</div>
<div class="app-actions">
<a class="app-btn app-btn-primary" href="/riffle/"><span aria-hidden="true">🚀</span>Live app</a>
<a class="app-btn app-btn-secondary" href="https://github.com/mco-gh/riffle" target="_blank" rel="noopener"><span aria-hidden="true">💻</span>Source code</a>
</div>
</div>
</div>
</div>

<script>
/* Tag filter: each card lists its tags in data-tags (an app can have several). The tag buttons
   above the grid toggle on and off independently, and the grid shows every app with any selected
   tag; All (or turning the last tag off) shows everything. A tag chip on a card selects just that
   tag. The selection is kept in the URL hash (#games+music), so a link opens filtered; an app's
   own hash (#chess) shows All. */
(function () {
  var bar = document.querySelector('.app-cats');
  var buttons = bar.querySelectorAll('button');
  var cards = document.querySelectorAll('.app-grid .app-card');
  var byTag = {};
  buttons.forEach(function (b) { if (b.dataset.filter !== 'all') byTag[b.dataset.filter] = b; });
  var selected = [];
  function render() {
    buttons.forEach(function (b) {
      var f = b.dataset.filter;
      b.setAttribute('aria-pressed', String(f === 'all' ? !selected.length : selected.indexOf(f) >= 0));
    });
    cards.forEach(function (c) {
      c.hidden = selected.length > 0 && !c.dataset.tags.split(' ').some(function (t) { return selected.indexOf(t) >= 0; });
    });
  }
  function save() {
    history.replaceState(null, '', selected.length ? '#' + selected.join('+') : location.pathname + location.search);
  }
  function set(tags) {
    /* Keep the buttons' order, so the hash reads the same whatever order you click. */
    selected = Object.keys(byTag).filter(function (t) { return tags.indexOf(t) >= 0; });
    render();
  }
  function fromHash() { set(location.hash.slice(1).split('+')); }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filter;
      if (f === 'all') set([]);
      else if (selected.indexOf(f) >= 0) set(selected.filter(function (t) { return t !== f; }));
      else set(selected.concat(f));
      save();
    });
  });
  document.querySelectorAll('.app-tags button').forEach(function (b) {
    b.addEventListener('click', function () {
      set([b.dataset.filter]);
      save();
      bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
</script>
