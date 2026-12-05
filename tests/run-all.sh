#!/usr/bin/env bash
# Full check: syntax-check every js file, then run every tests/*.mjs one after another (they share ports, so never in parallel).
# SLOW (10+ minutes). Prints one line per test as it goes, so you can watch progress:
#   bash tests/run-all.sh > /tmp/run-all.txt 2>&1 &     then     tail -3 /tmp/run-all.txt
# For day-to-day work use tests/run-fast.sh instead.
cd "$(dirname "$0")/.." || exit 1
bad=0; n=0; total=$(ls tests/*.mjs | wc -l); start=$(date +%s)
for f in $(find js sw.js -name '*.js' -not -path 'js/vendor/*'); do
  node --check "$f" >/dev/null 2>&1 || { echo "SYNTAX FAIL $f"; bad=$((bad+1)); }
done
echo "syntax checked"
for t in tests/*.mjs; do
  n=$((n+1)); lim=170; case "$t" in tests/b4.mjs) lim=900;; esac   # b4 types bad values into ~20 fields, so it needs longer
  if timeout $lim node "$t" >/dev/null 2>&1; then echo "ok   $n/$total $t"; else echo "TEST FAIL $n/$total $t"; bad=$((bad+1)); fi
done
echo "took $(( $(date +%s) - start ))s"
[ $bad -eq 0 ] && echo "ALL PASS" || echo "$bad FAILED"
exit $bad
