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

When Marc's first message in a session clearly belongs in a different folder, say so in one
sentence and offer to start a session there, before changing any files. If he says yes, start it with
that folder as its working directory. Don't bring it up for quick questions, or more than once.

## Working across repos

- To publish an app change: commit and push in the app's repo (`main`), then commit the new
  submodule pointer here and push `master`. The last step is part of the app's work, so it
  doesn't need a session of its own.
- After adding an app, run `python3 scripts/setup-claude-folders.py`. It gives the app's folder the
  shared notes and the local preview.
- To remove an app, remove its submodule and push. The build clears out the old files.
