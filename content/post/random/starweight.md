+++
categories = ["One Great Thing", "Random"]
tags = ["Apps", "Amazon", "Search", "Product Reviews", "Chrome Extensions", "Claude Code", "AI"]
title = "A better way to search Amazon"
date = "2026-12-09"
coverImage = "/img/starweight.jpg"
draft = false
+++

Amazon's "sort by rating" has been broken for years. A product with three 5-star reviews can rank above one with 6,000 reviews averaging 4.8. In 2010 I built a <a target="_blank" href="https://mco.dev/a-better-way-to-search-amazon.com/">search engine</a> to fix this, but Amazon closed off the data it relied on, and the project died. This week I brought it back in a better form.

<!--more-->

The new version is a free Chrome extension called ⭐ Starweight (<a target="_blank" href="https://mco.dev/starweight">mco.dev/starweight</a>). It works on the Amazon search page you're already looking at. The trick is simple: it treats every product as if it started with 25 average ratings, so a handful of 5-star reviews can't beat thousands of 4.8s. Starweight:

<br>

- Re-ranks results by how well-reviewed each product really is
- Shows how far each product moved from Amazon's order
- Scans the next few pages, so great products buried on page 5 can come to the top
- Hides sponsored listings with one click

Here's the demo from the Starweight page, searching for cordless phones. The best-reviewed phone, 4.8 stars from 6,412 ratings, was #22 in Amazon's order. Starweight moves it to #1, and every product's badge shows how far it moved.

![Starweight re-ranking cordless phone search results: the top pick, 4.8 stars from 6,412 ratings, was #22 in Amazon's order](/img/starweight-demo.jpg)

It collects no data and has no affiliate links, and I make no money from it. It's just a better way to shop. It's in the <a target="_blank" href="https://chromewebstore.google.com/detail/starweight/mmmadkbihgnhpnfcoalnlbfcnpdamnid">Chrome Web Store</a>, and it works in Edge and Brave too.

It took a 15-year-old idea and Claude as my coding partner, which is exactly what I teach in my 5-week live course, Build an App with AI. You go from an idea to a working app you've built yourself, with no programming background needed. All proceeds go to <a target="_blank" href="https://palestinelegal.org/">Palestine Legal</a>. The first cohort starts 30 January. Read more at <a target="_blank" href="https://mco.dev/build">mco.dev/build</a>.
