#!/usr/bin/env bash
# Runs every tests/*.mjs in WebKit (iPhone Safari's engine). Needs: npx playwright install webkit (and install-deps).
# Set PLAYWRIGHT_BROWSERS_PATH if WebKit was installed somewhere else. Usage: tests/run-webkit.sh [file ...]
cd "$(dirname "$0")/.." || exit 1
bad=0
files=("$@"); [ ${#files[@]} -eq 0 ] && files=(tests/*.mjs)
for t in "${files[@]}"; do
  # offline.mjs: Playwright WebKit cannot serve a service-worker page while setOffline is on (its own limit), so that one is checked on a real iPhone (QA.md).
  [ "$t" = tests/offline.mjs ] && [ -z "$*" ] && continue
  # swupdate.mjs: same kind of limit, the update toast never shows in Playwright WebKit (QA.md X3); checked on a real iPhone.
  [ "$t" = tests/swupdate.mjs ] && [ -z "$*" ] && continue
  lim=240; case "$t" in tests/b4.mjs) lim=900;; esac
  FORMA_BROWSER=webkit timeout $lim node --import ./tests/lib/webkit-preload.mjs "$t" >/tmp/wk-$(basename "$t").log 2>&1 || { echo "WEBKIT FAIL $t"; bad=$((bad+1)); }
done
[ $bad -eq 0 ] && echo "WEBKIT ALL PASS" || echo "$bad FAILED in WebKit"
exit $bad
