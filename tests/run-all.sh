#!/usr/bin/env bash
# One-command check: syntax-check every js file, then run every tests/*.mjs.
cd "$(dirname "$0")/.." || exit 1
bad=0
for f in $(find js sw.js -name '*.js' -not -path 'js/vendor/*'); do
  node --check "$f" >/dev/null 2>&1 || { echo "SYNTAX FAIL $f"; bad=$((bad+1)); }
done
for t in tests/*.mjs; do
  lim=170; case "$t" in tests/b4.mjs) lim=900;; esac   # b4 types bad values into ~20 fields, so it needs longer
  timeout $lim node "$t" >/dev/null 2>&1 || { echo "TEST FAIL $t"; bad=$((bad+1)); }
done
[ $bad -eq 0 ] && echo "ALL PASS" || echo "$bad FAILED"
exit $bad
