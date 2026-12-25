#!/bin/bash
# Start each Netlify build clean, so removed or renamed apps aren't published.
#
# Netlify reuses its working folder between builds, and leftovers can come from:
#  - public/: Hugo adds and updates files there but never deletes old ones.
#    (This is what kept a removed app online in December 2026.)
#  - apps/ and static/: when a submodule is removed, git can leave its folder on disk,
#    and Hugo would copy it again. Anything git doesn't track there is deleted;
#    submodules still in use are not touched.
#
# Only runs on Netlify's servers: on your own machine it would delete new work.
set -euo pipefail
if [ "${NETLIFY:-}" != "true" ] || [ -n "${NETLIFY_LOCAL:-}" ]; then
  echo "clean-removed-apps: not on Netlify, nothing done"
  exit 0
fi
rm -rf public
git clean -ffdx static apps
