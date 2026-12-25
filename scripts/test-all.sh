#!/bin/bash
# Run the apps' tests, one app after another, and end with a summary.
#
#   scripts/test-all.sh              every app that has tests
#   scripts/test-all.sh chess words  just these
#
# It uses two browsers at a time, so the computer stays usable: an overloaded one
# makes tests time out. Each app's full output is kept in a temporary folder,
# named at the end.
# Exits with 1 if any app fails.
cd "$(dirname "$0")/.." || exit 1

if [ $# -eq 0 ]; then
  for config in apps/*/playwright.config.js apps/proto/*/playwright.config.js; do
    set -- "$@" "$(basename "$(dirname "$config")")"
  done
fi

# Prototypes are in apps/proto/.
folder() {
  if [ -d "apps/proto/$1" ]; then echo "apps/proto/$1"; else echo "apps/$1"; fi
}

for app in "$@"; do
  if [ ! -f "$(folder "$app")/playwright.config.js" ]; then
    echo "No tests found for \"$app\" (looked in $(folder "$app"))" >&2
    exit 1
  fi
done

logs=$(mktemp -d "${TMPDIR:-/tmp}/mco-tests.XXXXXX") || exit 1
trap 'echo; echo "Stopped. Output so far: $logs"; exit 130' INT
failed=""
start=$SECONDS

for app in "$@"; do
  printf '%-12s' "$app"
  began=$SECONDS
  dir=$(folder "$app")
  if [ ! -d "$dir/node_modules" ]; then
    echo "FAIL  not installed: run npm install in $dir"
    failed="$failed $app"
  elif (cd "$dir" && npm test -- --workers=2) > "$logs/$app.txt" 2>&1 < /dev/null; then
    echo "pass  $((SECONDS - began))s"
  else
    echo "FAIL  $((SECONDS - began))s"
    tail -n 40 "$logs/$app.txt" | sed 's/^/    /'
    failed="$failed $app"
  fi
done

echo
echo "$# apps in $((SECONDS - start))s. Full output: $logs"
if [ -n "$failed" ]; then
  echo "Failed:$failed"
  exit 1
fi
echo "All passed."
