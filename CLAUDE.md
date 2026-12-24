# mco.dev

A Hugo blog plus a set of web apps. Each app is its own repo (mco-gh/<app>), mounted as a git
submodule at `static/<app>` and served at mco.dev/<app>/. Pushing `master` deploys the site.
This repo and the app repos are public, so keep anything private out of them.

This file is also read by sessions opened in an app's folder.

## Which folder a session belongs in

- **About one app** (its code, tests, content or release): open it in that app's folder, `static/<app>`.
- **Everything else** (the blog, the Apps page, Netlify, several apps at once, a new app before it has
  a folder, or a question that has nothing to do with this site): open it here, in `mco.dev`.

This matters because a folder's hooks and settings apply to every session opened there. For
example, sessions opened in `static/words` run the Words tests.

On Marc's first message in a session, compare the work with the folder the session was opened in:

- **General work in an app's folder, or work on one app in `mco.dev` or another app's folder:** start
  the reply by saying so in one sentence, naming the right folder, and offer to start a session there.
  This includes questions that have nothing to do with the site. If it's a question, answer it as
  well. If it means changing files, wait for his answer first.
- **The right folder, or it isn't clear:** say nothing about folders. General work in `mco.dev` is
  always in the right folder.

If he says yes, start the session with that folder as its working directory. If he'd rather stay,
carry on. Raise it once per session at most, and never in a session that another session started.

## Working across repos

- To publish an app change: commit and push in the app's repo (`main`), then commit the new
  submodule pointer here and push `master`. The last step is part of the app's work, so it
  doesn't need a session of its own.
- After adding an app, run `python3 scripts/setup-claude-folders.py`. It gives the app's folder the
  shared notes and the local preview.
- To remove an app, remove its submodule and push. The build clears out the old files.
