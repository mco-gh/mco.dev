+++
description = "A five-week, hands-on course: go from an idea to a working web app you can share, with AI doing the heavy lifting."
title = "Build an App with AI"
url = "/build"
comments = false
showMeta = false
showActions = false
thumbnailImage = "/img/build-preview.jpg"   # link-preview image (og:image); the page is unlisted so no list shows it
price = "£100 · $100 · €100"   # shown in the dates list; Stripe charges the buyer's local one

# Published at /build but unlisted: kept out of the home page, tag and
# archive lists, the RSS feed and the sitemap. Only people with the link find it.
# "_build" (not "build"): Netlify builds the site with Hugo 0.69, which only knows this name.
[_build]
  list = "never"

# Upcoming offerings, listed by the "Upcoming dates" button in the banner.
# One block per course run, in date order.
#   start    – first lesson date (YYYY-MM-DD); the last lesson is shown 4 weeks later
#   schedule – day, time and time zone of the weekly lesson
#   link     – the Stripe Payment Link for this run (https://book.stripe.com/...)
#   status   – "open", "full" (shows "Full", no button) or "soon" (shows "Coming soon")
[[offerings]]
  start = "2027-01-30"
  schedule = "Saturdays, 3–5pm UK time"
  link = "https://book.stripe.com/fZu3cv3P2bnddgX67Bf3a02"
  status = "open"
# Hidden for now; uncomment to show the April run again.
# [[offerings]]
#   start = "2027-04-03"
#   schedule = "Saturdays, 3–5pm UK time"
#   link = "https://book.stripe.com/aFa8wP3P2aj9dgXanRf3a03"
#   status = "open"
+++

<style>
/* The theme sets 1rem = 10px. */
.bab { --sys: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", system-ui, sans-serif; --blue:#349ef3; --violet:#7c5cff; --pink:#e84c8a; --orange:#f59e0b; --green:#10b981; --teal:#06b6d4; --ink:#2f3a44; --muted:#6b7780; --line:#e3e7ea; }
/* The theme's page title is hidden visually (kept for search and screen readers); the banner shows it instead, styled like the link-preview image. */
.post-header { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.bab-hero { position: relative; overflow: hidden; overflow: clip; isolation: isolate; scroll-margin-top: 2rem; margin: 0 0 4rem; padding: 4.4rem 4.4rem 3.6rem; border-radius: 22px; color: #fff; background: linear-gradient(125deg, #349ef3 0%, #7c5cff 55%, #e84c8a 100%); box-shadow: 0 10px 30px rgba(124,92,255,.25); }
.bab-glow { position: absolute; z-index: -1; border-radius: 50%; background: #fff; filter: blur(8px); pointer-events: none; }
.bab-glow.g1 { width: 30rem; height: 30rem; right: -9rem; top: -11rem; opacity: .22; }
.bab-glow.g2 { width: 19rem; height: 19rem; right: 12rem; bottom: -12rem; opacity: .13; }
.bab-mark { display: block; width: 5.6rem; height: 5.6rem; margin: 0 0 2rem; }
.post .post-content .bab-hero p { margin: 0; color: #fff; }
.post .post-content .bab-hero p.bab-title { margin: 0 0 1.4rem; font-family: var(--sys); font-size: 5.6rem; font-weight: 800; line-height: 1.05; letter-spacing: -.022em; }
.post .post-content .bab-hero p.bab-lede { margin: 0 0 2.6rem; max-width: 60rem; font-family: var(--sys); font-weight: 400; font-size: 2.6rem; line-height: 1.32; letter-spacing: -.005em; opacity: .95; }
.post .post-content .bab-pills { display: flex; flex-wrap: wrap; gap: 1.2rem; margin: 0 0 2.8rem; padding: 0; list-style: none; }
.post .post-content .bab-hero p.bab-charity { margin: 2.6rem 0 0; font-family: var(--sys); font-size: 1.95rem; font-weight: 700; opacity: .92; }
.bab-charity > span:first-child { margin-right: .5rem; }
.post .post-content .bab-charity a, .post .post-content .bab-charity a:visited { color: #fff; text-decoration: underline; }
@media (max-width: 560px) { .bab-hero { padding: 3rem 2.2rem 2.8rem; } .post .post-content .bab-hero p.bab-title { font-size: 3.8rem; } .post .post-content .bab-hero p.bab-lede { font-size: 2.1rem; } .bab-mark { width: 4.6rem; height: 4.6rem; margin-bottom: 1.6rem; } .post .post-content .bab-hero .bab-pills { gap: .7rem; } .post .post-content .bab-hero .bab-pills li { font-size: 1.5rem; padding: .5rem 1.3rem; } .post .post-content .bab-hero p.bab-charity { font-size: 1.65rem; } }
.post .post-content .bab-pills li { margin: 0; padding: .8rem 2rem; border-radius: 999px; background: rgba(255,255,255,.18); border: 2px solid rgba(255,255,255,.45); font-family: var(--sys); font-size: 1.95rem; font-weight: 700; }
.bab a.bab-btn, .bab a.bab-btn:visited { display: inline-flex; align-items: center; gap: .6rem; min-height: 44px; padding: 1rem 2.4rem; line-height: 1.3; border-radius: 10px; background: #fff; color: #5b3fe0; font-family: "Open Sans", sans-serif; font-size: 1.6rem; font-weight: 700; text-decoration: none; }
.bab a.bab-btn:hover { background: #f1edff; text-decoration: none; }

/* Upcoming dates: a <details> whose summary is the banner button; the list opens inside the banner. */
.bab-cal > summary { list-style: none; cursor: pointer; }
.bab-cal > summary::-webkit-details-marker { display: none; }
.bab .bab-cal > summary.bab-btn { display: inline-flex; align-items: center; gap: .6rem; min-height: 44px; padding: 1rem 2.4rem; line-height: 1.3; border-radius: 10px; background: #fff; color: #5b3fe0; font-family: "Open Sans", sans-serif; font-size: 1.75rem; font-weight: 700; }
.bab .bab-hero .bab-cal > summary.bab-btn { font-family: var(--sys); }
.bab .bab-cal > summary.bab-btn:hover { background: #f1edff; }
.bab .bab-cal > summary.bab-btn::after { content: "▾"; margin-left: .8rem; transition: transform .2s; }
.bab .bab-cal[open] > summary.bab-btn::after { transform: rotate(180deg); }
.bab-cal-panel { margin-top: 1.6rem; padding: .8rem 2rem 1.6rem; border-radius: 14px; background: #fff; color: var(--ink); box-shadow: 0 6px 20px rgba(40,20,120,.18); }
.post .post-content .bab-cal-list { list-style: none; margin: 0; padding: 0; }
.post .post-content .bab-cal-row { display: flex; align-items: center; gap: 1.6rem; margin: 0; padding: 1.4rem 0; border-bottom: 1px solid var(--line); }
.bab-cal-date { flex: none; width: 5.6rem; border-radius: 10px; overflow: hidden; text-align: center; border: 1px solid var(--line); font-family: "Open Sans", sans-serif; }
.bab-cal-date span { display: block; padding: .2rem 0; background: var(--pink); color: #fff; font-size: 1.2rem; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; }
.bab-cal-date b { display: block; padding: .3rem 0 .4rem; font-size: 2.2rem; color: var(--ink); line-height: 1.2; }
.bab-cal-info { flex: 1; min-width: 0; }
.bab-cal-info strong { display: block; font-size: 1.6rem; }
.bab-cal-info span { display: block; font-size: 1.4rem; color: var(--muted); }
.bab-cal-sample { display: inline-block; margin-top: .3rem; padding: 0 .8rem; border-radius: 999px; background: #fff3d6; color: #9a6400; font-size: 1.2rem; font-style: normal; font-weight: 700; }
.bab a.bab-cal-btn, .bab a.bab-cal-btn:visited { flex: none; display: inline-flex; align-items: center; min-height: 44px; padding: 0 1.8rem; border-radius: 10px; background: #7c5cff; color: #fff; font-family: "Open Sans", sans-serif; font-size: 1.5rem; font-weight: 700; text-decoration: none; white-space: nowrap; }
.bab a.bab-cal-btn:hover { background: #5b3fe0; color: #fff; text-decoration: none; }
.bab-cal-tag { flex: none; padding: .6rem 1.4rem; border-radius: 10px; background: #eef1f4; color: var(--muted); font-family: "Open Sans", sans-serif; font-size: 1.4rem; font-weight: 700; }
.post .post-content .bab-hero p.bab-cal-foot, .post .post-content .bab-hero p.bab-cal-empty { margin: 1.4rem 0 0; font-size: 1.4rem; line-height: 1.5; color: var(--muted); max-width: none; }
.post .post-content .bab-cal-foot a { color: #5b3fe0; }
@media (max-width: 560px) { .post .post-content .bab-cal-row { flex-wrap: wrap; } .bab a.bab-cal-btn, .bab-cal-tag { margin-left: 7.2rem; } .bab-cal-panel { padding: .4rem 1.4rem 1.4rem; } }

.bab-three { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: 1.6rem; margin: 2.4rem 0 4rem; }
.bab-tile { padding: 2.2rem 2.2rem 2rem; border-radius: 16px; border-top: 5px solid var(--c); background: color-mix(in srgb, var(--c) 7%, #fff); }
.post .post-content .bab-tile h3 { margin: 0 0 .8rem; font-size: 1.9rem; color: var(--ink); }
.post .post-content .bab-tile p { margin: 0; font-size: 1.5rem; line-height: 1.6; color: var(--muted); }
.bab-tile .bab-icon { font-size: 2.8rem; line-height: 1; margin-bottom: 1rem; }

.bab-weeks { list-style: none; margin: 2.4rem 0 4rem; padding: 0; counter-reset: wk; }
.post .post-content .bab-weeks > li { position: relative; margin: 0 0 1.4rem; padding: 1.8rem 2.2rem 1.8rem 8.4rem; border: 1px solid var(--line); border-radius: 14px; background: #fff; }
.bab-weeks > li::before { counter-increment: wk; content: counter(wk); position: absolute; left: 2rem; top: 1.8rem; width: 4.4rem; height: 4.4rem; border-radius: 50%; display: grid; place-items: center; background: var(--c); color: #fff; font-family: "Open Sans", sans-serif; font-size: 2rem; font-weight: 700; }
.bab-weeks strong { display: block; font-size: 1.8rem; color: var(--ink); }
.bab-weeks span { display: block; margin-top: .3rem; font-size: 1.5rem; line-height: 1.55; color: var(--muted); }

.bab-new { margin: 2.4rem 0 4rem; padding: 2.6rem 2.8rem; border-radius: 16px; background: #fff8eb; border-left: 5px solid var(--orange); }
.post .post-content .bab-new ul { margin: 1rem 0 0; }
.post .post-content .bab-new li { margin: .6rem 0; }

.bab-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: 1.2rem; margin: 2.4rem 0 4rem; }
.bab-fact { padding: 1.8rem; border-radius: 14px; text-align: center; background: color-mix(in srgb, var(--c) 10%, #fff); }
.bab-fact b { display: block; font-family: "Open Sans", sans-serif; font-size: 2.6rem; color: var(--c); line-height: 1.2; }
/* The price fills its bubble: as big as the bubble allows, never bigger than the other numbers. */
.bab-fact.bab-price { container-type: inline-size; padding-left: .8rem; padding-right: .8rem; }
.bab-fact.bab-price b { white-space: nowrap; font-size: 2rem; font-size: min(2.6rem, 11.8cqi); }
.bab-fact small { font-size: 1.4rem; color: var(--muted); }
.bab-note { display: flex; gap: 1.4rem; align-items: flex-start; margin: -2.4rem 0 4rem; padding: 1.8rem 2.2rem; border-radius: 14px; background: #fff8eb; border-left: 5px solid var(--orange); }
.bab-note > span { font-size: 2.6rem; line-height: 1.2; }
.post .post-content .bab-note p { margin: 0; font-size: 1.7rem; line-height: 1.55; }

.bab-me { display: flex; gap: 2.4rem; align-items: center; margin: 2.4rem 0 4rem; padding: 2.4rem; border-radius: 16px; background: #f4f8fb; }
.bab-me img { flex: none; width: 11rem; height: 11rem; border-radius: 50%; object-fit: cover; border: 4px solid #fff; box-shadow: 0 4px 14px rgba(0,0,0,.1); margin: 0 !important; }
.post .post-content .bab-me p { margin: 0; font-size: 1.6rem; line-height: 1.65; }
@media (max-width: 560px) { .bab-me { flex-direction: column; text-align: center; } .post .post-content .bab-weeks > li { padding-left: 7.4rem; } }


.bab-faq { margin: 2.4rem 0 4rem; }
.bab-faq details { margin: 0 0 1rem; padding: 0 2rem; border: 1px solid var(--line); border-radius: 14px; background: #fff; }
.bab-faq summary { cursor: pointer; padding: 1.4rem 0; font-size: 1.7rem; font-weight: 700; color: var(--ink); }
.bab-faq details[open] summary { border-bottom: 1px solid var(--line); }
.post .post-content .bab-faq p { margin: 1.2rem 0 1.6rem; font-size: 1.6rem; line-height: 1.6; color: var(--muted); }
.bab-cta { margin: 4rem 0 2rem; padding: 3.2rem; border-radius: 18px; text-align: center; background: linear-gradient(125deg, #e8f3fe, #f1edff 60%, #fde8f1); }
.post .post-content .bab-cta p { margin: 0 0 2rem; font-size: 1.8rem; color: var(--ink); }
.bab-cta a.bab-btn, .bab-cta a.bab-btn:visited { background: #7c5cff; color: #fff; }
.bab-cta a.bab-btn:hover { background: #5b3fe0; color: #fff; }
</style>

<div class="bab">

<div class="bab-hero" id="book">
  <span class="bab-glow g1" aria-hidden="true"></span><span class="bab-glow g2" aria-hidden="true"></span>
  <svg class="bab-mark" viewBox="0 0 64 64" aria-hidden="true"><rect x="1" y="1" width="62" height="62" rx="16" fill="rgba(255,255,255,.2)" stroke="rgba(255,255,255,.6)" stroke-width="2"/><path d="M18 22l-8 10 8 10M46 22l8 10-8 10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 16l3.2 9.3L44 28l-8.8 3.2L32 40l-3.2-8.8L20 28l8.8-2.7z" fill="#fff"/></svg>
  <p class="bab-title" aria-hidden="true">Build an App with AI</p>
  <p class="bab-lede">Have an idea for an app? Learn to build it and put it on the web, with AI doing the heavy lifting.</p>
  <ul class="bab-pills">
    <li>5 weeks × 2 hours</li>
    <li>Live online</li>
    <li>Beginner friendly</li>
  </ul>
  <details class="bab-cal" id="dates">
    <summary class="bab-btn"><span aria-hidden="true">📅</span> Upcoming dates &amp; sign up</summary>
    {{< offerings >}}
  </details>
  <p class="bab-charity"><span role="img" aria-label="Palestinian flag">🇵🇸</span> All proceeds go to <a target="_blank" href="https://palestinelegal.org/">Palestine Legal</a></p>
</div>

## Is this course for you?

This course is for anyone who's curious and has an idea they'd like to build: a tool, a hobby, a game, something for a club or small business, or just an experiment. **You don't need any maths, programming, or technical background.** You'll need a Mac or Windows laptop or desktop: tablets, phones, and Chromebooks can't run the tools we use.

This isn't a programming course, and you won't come out of it a professional developer. But you'll build a real, working app, and you'll understand enough to keep going.

<div class="bab-facts">
  <div class="bab-fact" style="--c:var(--blue)"><b>5</b><small>weekly lessons</small></div>
  <div class="bab-fact" style="--c:var(--violet)"><b>2 hours</b><small>live online lesson</small></div>
  <div class="bab-fact" style="--c:var(--pink)"><b>~2 hours</b><small>homework per week</small></div>
  <div class="bab-fact bab-price" style="--c:var(--green)"><b>£100 · $100 · €100</b><small>plus Claude Pro</small></div>
</div>

<div class="bab-note"><span aria-hidden="true">🤖</span><p><strong>You’ll also need a Claude Pro subscription, set up before the first lesson.</strong> It’s what gives you Claude Code, the AI agent we build with, and costs <strong>$20/month</strong>, or the equivalent in your local currency. It’s paid to Anthropic, separately from the course fee, and you can cancel it once the course ends.</p></div>

## Apps I've built this way

Every one of these free apps was built with AI tools, using the same approach you'll learn in the course. Each one runs in your browser, so tap a card to try it.

{{< apps-carousel >}}

## What kind of apps can you build?

The apps you'll build in this course are **static** web apps. They run entirely in the browser: there's no dynamic, server-side behaviour, no back end, and no database to set up, pay for, or look after. That keeps them simple, free to host, and quick to build. And because they only need a web browser, they work on **any device**: desktops, laptops, tablets, phones, and everything in between.

<div class="bab-three">
  <div class="bab-tile" style="--c:var(--green)">
    <div class="bab-icon">🌐</div>
    <h3>Static, runs in the browser</h3>
    <p>The server just hands over files; everything else happens on the visitor’s own device. Anyone with the link can use it, on any device with a browser.</p>
  </div>
  <div class="bab-tile" style="--c:var(--blue)">
    <div class="bab-icon">💾</div>
    <h3>Remembers on your device</h3>
    <p>Settings, scores, and progress are saved in the browser’s local storage, so they’re still there next time.</p>
  </div>
  <div class="bab-tile" style="--c:var(--orange)">
    <div class="bab-icon">📱</div>
    <h3>One device at a time</h3>
    <p>The key trade-off: with no database, accounts, or cloud storage, your history and progress stay on the device where you saved them.</p>
  </div>
</div>

That leaves plenty of room: games, quizzes, flashcards, trackers, calculators, timers, personal tools, and many other kinds of apps.

## What you'll learn

Not long ago, building an app meant months or years of learning to code, then weeks or months of effort to turn your vision into reality. **That's changed.** Today's AI agents can plan a project, write the code, fix their own mistakes, and put the result online, as long as someone gives them a clear idea and good direction. This course teaches you how to be that person: how to install and use the latest AI agent and supporting tools, describe what you want to build, check what the AI built, and guide it towards your vision.

<div class="bab-three">
  <div class="bab-tile" style="--c:var(--blue)">
    <div class="bab-icon">🌐</div>
    <h3>Understand the Web, GitHub, and Netlify</h3>
    <p>Learn how web pages and web apps work, how to manage your code, and how to serve your apps.</p>
  </div>
  <div class="bab-tile" style="--c:var(--violet)">
    <div class="bab-icon">🤖</div>
    <h3>Work with AI agents</h3>
    <p>Use AI to plan, write, test, debug, and explain code, and learn which tasks it’s good at and where it needs your help.</p>
  </div>
  <div class="bab-tile" style="--c:var(--pink)">
    <div class="bab-icon">🚀</div>
    <h3>Ship your own app</h3>
    <p>Plan, build, and deploy your idea as a working app, then show it to the class and share it with the world.</p>
  </div>
</div>

## The five weeks

Each class features a lecture, a live demo, and time to work on your own project, with some homework between sessions to keep things moving.

<ol class="bab-weeks">
  <li style="--c:var(--blue)"><strong>Your First Website</strong><span>Learn about web fundamentals, install Claude Code, and build a first draft of your personal website.</span></li>
  <li style="--c:var(--teal)"><strong>Save and Publish Your Website</strong><span>Store your website safely on GitHub, then publish it live on the web with Netlify.</span></li>
  <li style="--c:var(--violet)"><strong>Build Your App</strong><span>Understand web pages vs. web apps vs. mobile apps, then turn your plan into a first working version of your app, live on your website.</span></li>
  <li style="--c:var(--pink)"><strong>Improve Your App</strong><span>Testing, debugging, and acting on feedback, so your app works well for real users.</span></li>
  <li style="--c:var(--green)"><strong>Final Topics and Show &amp; Tell</strong><span>Costs, keeping your app running, and what’s next. Then everyone demos what they built.</span></li>
</ol>

## Your teacher

<div class="bab-me">
  <img src="/img/mco.png" alt="Marc Cohen">
  <p>I’m Marc Cohen, an American software engineer based in London. I’ve spent over 40 years as a developer and engineering manager at Bell Labs, Lucent, and Google, and I now build tools, tutorials, and courses that make computing more accessible to everyone. I built the <a href="/apps">free apps on this site</a> with the same AI tools and techniques you’ll learn in this course.</p>
</div>

## Questions

<div class="bab-faq">
<details><summary>Which kind of computer do I need?</summary><p>A Mac or Windows laptop or desktop with an up-to-date web browser. Tablets, phones, and Chromebooks can’t run Claude Code.</p></details>
<details><summary>Is there anything to do before the first class?</summary><p>Yes, about half an hour of setup: subscribe to Claude Pro, install the Claude app, and open free GitHub and Netlify accounts. You’ll get step-by-step instructions when you book, so class time focuses on building.</p></details>
<details><summary>Do I need to know how to code?</summary><p>No. You’ll describe what you want in plain English and learn to guide the AI. You’ll pick up how the pieces fit together along the way.</p></details>
<details><summary>How big is the class?</summary><p>Up to 12 people, so there’s time to help everyone with their own project.</p></details>
<details><summary>What time are classes held where I live?</summary><p>Lessons are on Saturdays, 3–5pm UK time, chosen so people in Europe, India, and the US can all join live: that’s 4–6pm in Central Europe, 8:30–10:30pm in India, 10am–12pm on the US East Coast, and 7–9am on the US West Coast. Every lesson is recorded too, in case the time doesn’t suit you.</p></details>
<details><summary>Where do the lessons happen?</summary><p>Live on Google Meet. You’ll get the link by email before the first class.</p></details>
<details><summary>What if I miss a class?</summary><p>Every lesson is recorded, so you can watch the video and catch up. You can email me questions at any time.</p></details>
<details><summary>What does it cost in total?</summary><p>£100 (or $100 / €100), plus a Claude Pro subscription ($20/month, or the equivalent in your currency) for the length of the course: usually two monthly payments. GitHub and Netlify are free. Stripe charges in the currency for where you are when you pay, so if you’re travelling, <a href="mailto:marc@mco.dev">email me</a> first. Concession pricing is also available: <a href="mailto:marc@mco.dev">email me</a> to discuss it.</p></details>
<details><summary>Can I get a refund?</summary><p>Yes. If you decide after the first class that the course isn’t for you, let me know and I’ll refund you.</p></details>
<details><summary>Where do the proceeds go?</summary><p>All proceeds from the course go to <a target="_blank" href="https://palestinelegal.org/">Palestine Legal</a>, an independent US legal organisation founded in 2012. It protects the rights of people who speak out for Palestinian freedom, mostly students, teachers, and grassroots activists, with legal advice, Know Your Rights training, advocacy, and support in court, and it documents attempts to silence them.</p></details>
</div>

<div class="bab-cta">
  <p><strong>Ready to build your app?</strong><br>Pick a start date that suits you and book your place.</p>
  <a class="bab-btn" href="#book" onclick="document.getElementById('dates').open = true"><span aria-hidden="true">📅</span> See upcoming dates</a>
</div>

</div>
