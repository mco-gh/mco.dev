#!/usr/bin/env python3
"""Make Claude Code sessions work the same from mco.dev or from any app's folder.

Run it once per computer, and again after adding an app:

    python3 scripts/setup-claude-folders.py

By default Claude keeps separate notes for every git repo, so a session opened in
one app wouldn't know what was learned in another. This gives mco.dev and each app:
  - .claude/settings.local.json, pointing at one shared notes folder
  - .claude/launch.json, so any session can start the local preview (apps only;
    mco.dev has its own, committed)

In the apps these files stay on this computer: they are listed in each repo's
.git/info/exclude, because everything committed in an app is published.
Files that already exist are kept; only the notes setting is added to them.
"""
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Words' own notes folder, where the notes already were. Words needs no setting.
PROJECT = str(ROOT / "static/words").replace("/", "-").replace(".", "-")
NOTES = f"~/.claude/projects/{PROJECT}/memory"
LOCAL_FILES = [".claude/settings.local.json", ".claude/launch.json"]


def git(folder, *args):
    return subprocess.run(["git", "-C", str(folder), *args], check=True,
                          capture_output=True, text=True).stdout.strip()


def share_notes(folder):
    path = folder / ".claude/settings.local.json"
    settings = json.loads(path.read_text()) if path.exists() else {}
    settings["autoMemoryDirectory"] = NOTES
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(settings, indent=2) + "\n")


def keep_out_of_git(folder, files):
    exclude = folder / git(folder, "rev-parse", "--git-path", "info/exclude")
    exclude.parent.mkdir(parents=True, exist_ok=True)
    text = exclude.read_text() if exclude.exists() else ""
    missing = [f for f in files if f not in text.splitlines()]
    if missing:
        if text and not text.endswith("\n"):
            text += "\n"
        exclude.write_text(text + "\n".join(missing) + "\n")


if not pathlib.Path(NOTES).expanduser().is_dir():
    raise SystemExit(f"No notes folder at {NOTES}")

share_notes(ROOT)
keep_out_of_git(ROOT, LOCAL_FILES[:1])

launch = (ROOT / ".claude/launch.json").read_text()
done = []
for line in git(ROOT, "config", "-f", ".gitmodules", "--get-regexp", r"\.path$").splitlines():
    app = ROOT / line.split(" ", 1)[1]
    if app.name == "words" or not (app / ".git").exists():
        continue
    keep_out_of_git(app, LOCAL_FILES)
    share_notes(app)
    if not (app / ".claude/launch.json").exists():
        (app / ".claude/launch.json").write_text(launch)
    done.append(app.name)
print(f"Set up mco.dev and {len(done)} apps: {', '.join(done)}")
