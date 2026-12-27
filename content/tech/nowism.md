+++
categories = ["Tech"]
tags = ["Twitter", "Math", "Language", "Humor"]
title = "Are we running out of tweets?"
date = "2021-06-13"
coverImage = "/img/tweets.png"
draft = true 
+++

Twitter’s 280 character limit raises an interesting question: **how many tweets are possible before nothing new can be said**?

<!--more-->

With 26 English letters, ten digits, and 33 special symbols, we have on the order of 70 unique characters to tweet with (ignoring upper and lower case and other languages, of course). The total number of possible tweets can thus be calculated by raising 70 to the 280th power. This is a *really* big number. How big? For the non-exponentially inclined, that’s basically 4.24 followed by 516 zeros.

But this estimate drastically overstates the number of tweets because the vast majority of those random combinations of letters would never be typed by any human being, with the possible exception of Donald Trump. So how do we limit our count to only tweets involving legitimate English words?

There are roughly 170,000 commonly used words in the English language. Let’s exclude the words that only Ken Jennings knows and reduce that to 20,000, which is thought to be, roughly, the size of the average English speaker’s working vocabulary. 

The average length of an English word is about five letters and let's ignore the fact that young people like to use short words that people like me have to look up on Urban Dictionary ("u r my BFF, LOL"). Next, let's divide the available 280 characters by six (five letters plus one space character after each word), which gives us ~47. Thus, we could approximate the number of tweets using only legitimate English words by choosing up to 47 words from a pool of roughly 20,000, which is 20,000 to the 47th power.

That’s 1.4 followed by 202 zeroes. But we still have a problem – the vast majority of those tweets would be nonsense, a random sequence of words with no semblance to the rules of English grammar. In other words, they would look like a typical teenager’s text messages.

Even if only one out of every million of those random strings of words makes a coherent sentence, the result is 1.4 followed by 196 zeroes, which is still a ridiculous number.

To get a sense of how big this is, let’s compare it to some other large quantities:

<br>

* The number of stars in the observable universe is 10 to the 21st power ([source](https://web.archive.org/web/20260407120818/http://scienceline.ucsb.edu/getkey.php?key=3775)). This is not even a close match for the observable universe of tweets 
* The number of possible chess games is 10 to the 120th power ([the Shannon number](https://en.wikipedia.org/wiki/Shannon_number)), and the number of plausible games is only 10 to the 40th power. Compared to our twitter limit, that’s a minor league number.
* Even the number of atoms in the universe (one followed by 81 zeroes) is dwarfed by the Tweetspace.

It's useful to adopt a unit befitting a number this big. A googol, which inspired the differently spelled and far more profitable search engine, is defined as a one followed by 100 zeroes. Thus, the number of meaningful tweets, give or take a few [vigintillion](https://en.wikipedia.org/wiki/Names_of_large_numbers), is approximately 2 googols.

So rest easy, tweeters, there's plenty of time and space for your original tweets. But that's true only if Trump remains banned, because he was on pace to use up the available Tweetspace by next October.
