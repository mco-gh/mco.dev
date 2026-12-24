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
git clean -ffdx static
