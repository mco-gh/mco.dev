#!/usr/bin/env python3
"""Checks the short links after Hugo has built the site.

Run as: python3 scripts/check-shortlinks.py public

Reads the short link rules Hugo wrote to public/_redirects (from
data/shortlinks.yaml) and fails the build if any of them is broken or
would never be used:

  - a key is listed twice, or has characters other than a-z, 0-9 and dashes
  - a destination is not an http(s) URL, or has a space in it
  - mco.dev/<key> is already a page of the site, so the link would never
    fire (pick another key)
  - a [[redirects]] rule in netlify.toml has the same path

Plain Python with no packages, as it runs in Netlify's build.
"""
import os
import re
import sys

public = sys.argv[1] if len(sys.argv) > 1 else "public"
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

with open(os.path.join(public, "_redirects")) as f:
    rules = [l.split() for l in f if l.startswith("/")]

with open(os.path.join(root, "netlify.toml")) as f:
    toml_paths = set(re.findall(r'^\s*from\s*=\s*"/([^"/*]+)', f.read(), re.M))

problems = []
seen = set()
for rule in rules:
    key, dest = rule[0][1:], " ".join(rule[1:-1])
    if key in seen:
        problems.append(f"{key}: listed twice")
    seen.add(key)
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", key):
        problems.append(f"{key}: keys may only have a-z, 0-9 and dashes")
    if not re.match(r"https?://\S+$", dest):
        problems.append(f"{key}: url must be an http(s) address with no spaces")
    if any(os.path.exists(os.path.join(public, p)) for p in (key, key + ".html")):
        problems.append(f"{key}: mco.dev/{key} is already a page; pick another key")
    if key in toml_paths:
        problems.append(f"{key}: netlify.toml already redirects /{key}")

if problems:
    print("Short link problems (data/shortlinks.yaml):", file=sys.stderr)
    for p in problems:
        print("  " + p, file=sys.stderr)
    sys.exit(1)
print(f"Short links OK: {len(rules)} links.")
