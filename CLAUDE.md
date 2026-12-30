# mco.dev

A Hugo blog plus a set of web apps. Each app is its own repo (mco-gh/<app>), mounted as a git
submodule at `apps/<app>` and served at mco.dev/<app>/. Prototypes (fb, mcd, modelage, mpsg, practice, sheet, talk)
are in `apps/proto/<app>` instead: same addresses, a "Prototype" tag beside the app's name, and no card on
the Apps page or in the carousel. `apps/proto` also holds three sites made for other people (djam, lmt, migal);
they are plain folders in this repo, not submodules, and have no tests. Below, `apps/<app>` means either place. Pushing `master` deploys the site.
This repo and the app repos are public, so keep anything private out of them.

This file is also read by sessions opened in an app's folder.

## Which folder a session belongs in

- **About one app** (its code, tests, content or release): open it in that app's folder, `apps/<app>`.
- **Everything else** (the blog, the Apps page, Netlify, several apps at once, a new app before it has
  a folder, or a question that has nothing to do with this site): open it here, in `mco.dev`.

This matters because a folder's hooks and settings apply to every session opened there. For
example, sessions opened in `apps/words` run the Words tests.

On Marc's first message in a session, before anything else, compare the work with the folder the
session was opened in:

- **General work in an app's folder, or work on one app in `mco.dev` or another app's folder:** don't
  start on it. Make no tool calls (no task list either). Reply only with one sentence naming the
  right folder and a question, then end the turn and wait for his answer. This goes for questions
  too, even quick ones and ones that have nothing to do with the site.
  For example, "Tell me about the chess app" in `apps/words` gets only: "This session is in the
  Words folder; Chess work belongs in `apps/chess`. Move this session there, or carry on here?"
- **The right folder, or it isn't clear:** say nothing about folders. General work in `mco.dev` is
  always in the right folder.

If he wants the other folder, move this session there; don't start a new one. Use the desktop app's
`change_directory` tool (`mcp__ccd_directory__change_directory`, loaded with ToolSearch) with the
folder's absolute path. Then do his original request in the same turn, so he doesn't have to retype
it. The move only takes effect when the turn ends, so until then use absolute paths, and read and
follow the new folder's own CLAUDE.md, if it has one, before changing anything there. If the tool
is missing or the move fails, tell him and ask before doing anything else.

If he'd rather stay, do the request here. Raise it once per session at most, and never in a session
that another session started.

## Working across repos

- To publish an app change: commit and push in the app's repo (`main`), then commit the new
  submodule pointer here and push `master`. The last step is part of the app's work, so it
  doesn't need a session of its own.
- To run every app's tests, one app after another: `scripts/test-all.sh` (or name some:
  `scripts/test-all.sh chess words`). It takes several minutes, so run it in the background.
- After adding an app, run `python3 scripts/setup-claude-folders.py`. It gives the app's folder the
  shared notes and the local preview.
- To remove an app, remove its submodule and push. The build clears out the old files.
