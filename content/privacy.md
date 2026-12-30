+++
description = "What mco.dev and its apps store, what they send, and where it goes."
tags = ["Privacy"]
title = "Privacy"
url = "/privacy"
showMeta = false
showActions = false
+++

This page covers mco.dev: the blog, the course pages and all the apps. *Last updated 29 December 2026.*

<!--more-->

## The short version

* There are no accounts and no ads, and I don't sell or share anything about you.
* What you do in the apps (your progress, settings, history and files) is kept **in your own browser**. I can't see it.
* A few apps need another service to do their job, such as Spotify or an AI model. They're listed [below](#apps).
* I count visits, without cookies, to see which pages people use.

## Counting visits {#visits}

I use [Plausible](https://plausible.io/data-policy), a privacy-friendly analytics service based in the EU. It sets no cookies, stores nothing on your device and doesn't follow you from one day to the next or to other sites. For each visit, it's told:

* which page you opened, how far you scrolled and how long it was open;
* the site that sent you here;
* your browser, operating system and type of device;
* your approximate location, worked out from your IP address, which isn't kept;
* on most pages, if you follow a link to another site, download a file or submit a form (but not what you typed).

Page addresses are trimmed before they're sent, so searches, game codes and sign-in codes in them are left out. In Memex, Playlist, Practice and Sheet, the links you follow aren't reported either.

**Don't want to be counted?** Open [mco.dev/?ignore-me](https://mco.dev/?ignore-me) once in each browser you use. To undo it, open [mco.dev/?count-me](https://mco.dev/?count-me).

## The website {#website}

* **Hosting:** the site is hosted by [Netlify](https://www.netlify.com/privacy/). Like any web host, it sees your IP address when it sends you a page.
* **Fonts and code:** blog pages load some standard code from public libraries such as Cloudflare's cdnjs, so those services see your IP address too. Of the apps, only Modelage and Riffle load fonts from Google.
* **Search:** the search box on the home page works in your browser. What you type there isn't sent to me or anyone else.
* **Embeds:** some posts include videos, music or posts from sites like YouTube, Vimeo, Spotify and Twitter. Those sites may set cookies and count your visit under their own policies.
* **My Memex:** the pictures on the [My Memex page](/my-memex) come from the sites the articles are on, so those sites see your IP address when you open it.
* **Newsletter and course:** these are handled by [Buttondown](https://buttondown.com/legal/privacy) and [Stripe](https://stripe.com/privacy). The sign-up form on the [newsletter page](/newsletter) comes from Buttondown, so it sees your IP address when you open that page. If you sign up, they pass me what I need to run them, such as your email address. I never see your card number.

## The apps {#apps}

The apps keep their data in your browser's storage for mco.dev. Clearing your browser's data for this site deletes it. (Memex also keeps your articles in your own GitHub repository.)

### Nothing you do leaves your browser {#local}

<span id="laws"></span><span id="delay"></span><span id="drum"></span><span id="fb"></span><span id="frets"></span><span id="geo"></span><span id="hush"></span><span id="mpsg"></span><span id="pitch"></span><span id="pomo"></span><span id="progress"></span><span id="riffle"></span><span id="words"></span><span id="ai"></span>

AI Progress, Delay, Drum, Frets, Fringe Benefits, Geo, Hush, MPSG, Pitch, Pomo, Riffle, Unequal by Law, Words and the course's student site. The only thing sent is the [visit count](#visits). Delay uses your microphone to play your own voice back to you, and doesn't record it. Pitch uses it to measure the notes you play, and doesn't record them.

### Games and quizzes with other people {#games}

<span id="bg"></span><span id="bridge"></span><span id="chess"></span><span id="code"></span><span id="four"></span><span id="gin"></span><span id="pegs"></span><span id="quiz"></span>

BG, Bridge, Chess, Four, Gin, Pegs and Quiz connect players' browsers directly to each other.

* A public server run by [PeerJS](https://peerjs.com/) introduces the browsers, using the game code.
* After that, moves, chat, video and sound go straight between you. Connecting this way shows your IP address to the people you play with.
* If a direct connection isn't possible, a relay run by [Metered](https://www.metered.ca/) passes the traffic along. It's encrypted, so the relay can't read it.
* Google or Metered helps your browser find its own address on the internet, which the connection needs.
* Games, chats and calls aren't recorded. Your camera and microphone are only used if you turn them on.

In **Quiz**, the host can ask Claude to write questions. The topic goes to [Anthropic](https://www.anthropic.com/legal/privacy), using the host's own key.

### Apps that use another service {#services}

* <span id="aipac"></span>**AIPAC Money in Congress** loads photos of members of Congress from GitHub.
* <span id="analyze"></span>**Analyze** runs its chess engine in your browser. If you give it a Lichess link, it fetches that game from Lichess. If you ask it to read a picture of a board, the picture goes to [Anthropic](https://www.anthropic.com/legal/privacy).
* <span id="bookshelf"></span>**Bookshelf** sends your photo to [Anthropic](https://www.anthropic.com/legal/privacy) to read the spines. It looks up the titles and covers of books at [Open Library](https://openlibrary.org/). If you share a link to a shelf, Bookshelf saves a copy, photo included, in your own [Google Drive](https://policies.google.com/privacy), where anyone with the link can see it. It asks Google only for access to the files it makes itself, uses that only to save, update and delete your shared shelves, and never sends me anything from your Drive. Choosing “Stop sharing” deletes the copy. Opening someone's shared shelf loads it from Google.
* <span id="memex"></span>**Memex** saves your articles to your own private GitHub repository. If you ask for a summary, that article's address, title and text go to [Anthropic](https://www.anthropic.com/legal/privacy). It has its own [privacy policy](https://mco.dev/memex/privacy.html), which also covers the browser extension.
* <span id="modelage"></span>**Modelage** sends your pictures and instructions to [OpenAI](https://openai.com/policies/privacy-policy/) or [Google](https://policies.google.com/privacy), whichever you choose.
* <span id="playlist"></span>**Playlist** reads your listening history in your browser and never uploads it. When you make a playlist, its name and songs go to [Spotify](https://www.spotify.com/legal/privacy-policy/).
* <span id="encore"></span><span id="practice"></span>**Practice** saves your violin recordings and notes in your own [Google Drive](https://policies.google.com/privacy). It asks Google only for access to the files it makes itself, and uses that only to save, list, play, share and delete your sessions. Only you can open a session until you end it. After that, anyone with its link can watch it and send written, audio or video comments, which are saved in your Google Drive too. The commenter's browser keeps the comments until they're sent, and a copy afterwards. Commenting needs no account, but Google sees the IP address of anyone who opens the link. Your camera and microphone are only on while you're recording or getting ready to. Deleting a session stops its link and moves it to your Drive's bin.
* <span id="sheet"></span>**Sheet** sends your searches to the Internet Archive and, by way of mco.dev, to IMSLP and the Mutopia Project.
* <span id="snippet"></span>**Snippet** plays songs in YouTube’s own player, so [Google](https://policies.google.com/privacy) can see which ones you play, may set cookies and may show ads. When you search for a genre, your words go by way of mco.dev to YouTube’s API services, without your name or address. To skip to the music, it asks [SponsorBlock](https://sponsor.ajay.app/), a public database, using a partial code that several videos share, so it isn't told which one you're playing. The genres and players' names you add stay in your browser. If you switch on “Don’t count silence”, it measures how loud the tab is, in your browser, and records nothing.
* <span id="starweight"></span>**Starweight** is a browser extension that collects nothing. It has its own [privacy policy](https://mco.dev/starweight/privacy.html).
* <span id="turntable"></span>**Turntable** plays music through [Spotify](https://www.spotify.com/legal/privacy-policy/). It looks up lyrics at LRCLIB, and record labels at MusicBrainz and the Cover Art Archive.

### Your keys and sign-ins {#keys}

Some apps ask for your own API key, or a Spotify or Google sign-in. These are kept in your browser and sent only to the service they belong to, never to me.

## Questions and changes {#questions}

If this page changes, the date at the top will too. If you have a question or spot a mistake, please [open an issue on GitHub](https://github.com/mco-gh/mco.dev/issues).
