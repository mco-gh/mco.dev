+++
description = "Follow mco.dev in a feed reader: the address of the RSS feed, and what to do with it."
title = "RSS"
url = "/rss"
shareImage = "img/rss-share.jpg"   # link-preview picture; remake it and the header with scripts/og/render-pages.sh
shareImageAlt = "RSS: new posts, straight to your feed reader. The RSS symbol, its waves carrying music, films, puzzles, books and tech"
showMeta = false
showActions = false

# Published at /rss but unlisted: kept out of the home page, tag and archive
# lists, the RSS feed and the sitemap. The feed itself is /index.xml
# (themes/tranquilpeak/layouts/home.rss.xml).
[build]
  list = "never"
+++

{{< page-header name="rss" alt="The RSS symbol, its waves carrying music, films, puzzles, books and tech" >}}

RSS lets you follow lots of sites in one place, with no account here and no algorithm choosing what you see. You need a feed reader, such as [Feedly](https://feedly.com), [Inoreader](https://www.inoreader.com) or [NetNewsWire](https://netnewswire.com). Add this address to it, and new posts will show up there:

<div class="rss-box">
<code id="rss-address">https://mco.dev/index.xml</code>
<button type="button" id="rss-copy" hidden>Copy</button>
</div>
<p id="rss-status" role="status"></p>

The feed has the full text of the 30 latest posts. If you [open it in a browser](/index.xml), you'll see code: it's written for feed readers, not people.

**Don't use a feed reader?** Get the [newsletter](/newsletter) by email instead.

<style>
/* The theme sets 1rem = 10px. */
.rss-box { display: flex; flex-wrap: wrap; align-items: center; gap: 1.2rem; margin: 2.4rem 0 0; padding: 1.6rem 2rem; border-radius: 14px; background: #eaf4f7; }
.post .rss-box code { flex: 1 1 auto; padding: 0; border: 0; background: none; color: #2f3a44; font-size: 1.7rem; overflow-wrap: anywhere; user-select: all; }
.rss-box button { min-height: 4.4rem; padding: 0 2.2rem; border: 0; border-radius: 999px; background: #1a7089; color: #fff; font: 700 1.5rem "Open Sans", sans-serif; cursor: pointer; }
.rss-box button[hidden] { display: none; }
.rss-box button:hover { background: #2a3f8c; }
.rss-box button:focus-visible { outline: 3px solid #349ef3; outline-offset: 2px; }
.post #rss-status { min-height: 2.4rem; margin: .8rem 0 1.6rem; color: #5b6873; font-size: 1.5rem; }
</style>

<script>
(() => {
  const button = document.getElementById('rss-copy');
  const address = document.getElementById('rss-address');
  const status = document.getElementById('rss-status');
  if (!navigator.clipboard) return; // the address can still be selected by hand
  button.hidden = false;
  let timer;
  let repeat = false;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      // Screen readers skip a repeat of the last message, so every other one ends in a no-break space.
      repeat = !repeat;
      status.textContent = 'Copied. Now paste it into your feed reader.' + (repeat ? '' : '\u00A0');
      timer = setTimeout(() => { status.textContent = ''; }, 6000);
    } catch {
      getSelection().selectAllChildren(address);
      status.textContent = 'Your browser blocked copying. The address is selected, so you can copy it yourself.';
    }
  });
})();
</script>
