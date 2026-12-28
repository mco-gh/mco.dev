+++
description = "One Great Thing: Marc Cohen's free weekly email. Sign up here."
title = "One Great Thing"
url = "/newsletter"
shareImage = "img/newsletter-share.jpg"   # link-preview picture; remake it and the header with scripts/og/render-pages.sh
shareImageAlt = "One Great Thing: by email, once a week. Free, with no ads. An open envelope with a film, a book, a song, a puzzle and an article coming out"
showMeta = false
showActions = false

# Published at /newsletter but unlisted, like the RSS page: kept out of the home page,
# tag and archive lists, the RSS feed and the sitemap.
[build]
  list = "never"
+++

{{< page-header name="newsletter" alt="An open envelope with a film, a book, a song, a puzzle and an article coming out" >}}

Once a week I share one great thing by email. It might be an article, or a book review, a political opinion, or a movie you should see. It could be a song, or a poem, or a puzzle. The only common thread is it will be great, according to me 😊. It's free, with no ads, and you can unsubscribe any time.

<!-- Buttondown's own form, so its bot check and its "confirm your email" message appear here too.
     A plain form would send people to buttondown.com for those. -->
<div class="news-form">
<iframe src="https://buttondown.com/mco?as_embed=true" title="Sign up for the newsletter"></iframe>
</div>

**Want a taste first?** Read the [past issues](https://buttondown.com/mco/archive/). If the form above doesn't show up, you can [sign up on Buttondown](https://buttondown.com/mco/), which sends the emails for me. If you'd rather use a feed reader, there's an [RSS feed](/rss) too.

<style>
/* The theme sets 1rem = 10px. The form's page is #fafafa, so the box around it is too. */
.news-form { margin: 2.4rem 0; padding: .8rem; border: 1px solid #c9dde5; border-radius: 14px; background: #fafafa; }
.post .news-form iframe { display: block; width: 100%; height: 26rem; margin: 0; border: 0; }
</style>
