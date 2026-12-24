#!/bin/bash
# Delete what removed or renamed apps leave behind in static/.
#
# Netlify reuses its checkout between builds. When a submodule is removed, git
# stops tracking it but leaves its folder on disk ("unable to rmdir: Directory
# not empty"), so Hugo would go on publishing it. Anything in static/ that git
# doesn't track is such a leftover. Submodules still in use are not touched.
#
# Only runs on Netlify's servers: on your own machine it would delete new work.
set -euo pipefail
if [ "${NETLIFY:-}" != "true" ] || [ -n "${NETLIFY_LOCAL:-}" ]; then
  echo "clean-removed-apps: not on Netlify, nothing done"
  exit 0
fi
report=$(mktemp)
{
  echo "public/ before build: $([ -d public ] && echo yes || echo no), public/jingle: $([ -d public/jingle ] && echo yes || echo no)"
  echo "static/jingle: $([ -d static/jingle ] && echo yes || echo no)"
  echo "public/img/apps/lag.jpg: $([ -f public/img/apps/lag.jpg ] && echo yes || echo no)"
  echo "commit $(git rev-parse --short HEAD)"
  git status --short static | head -20
  echo "clean:"
  git clean -ffdx static 2>&1 | head -40
} > "$report" 2>&1 || true
cp "$report" static/build-report.txt
