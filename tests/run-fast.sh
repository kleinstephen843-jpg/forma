#!/usr/bin/env bash
# Quick check for every task (about 1-2 minutes): syntax-check all js, run the tests that need no browser,
# the smoke test, and any test files you name.   Usage: bash tests/run-fast.sh [tests/extra.mjs ...]
# The slow full suite is tests/run-all.sh; run that in the background once at the end of a run.
cd "$(dirname "$0")/.." || exit 1
root="$(pwd -W 2>/dev/null || pwd)"   # Git Bash on Windows: C:/... instead of /c/..., which Node cannot read (LB13)
export NODE_OPTIONS="--require \"$root/tests/lib/steady.cjs\" $NODE_OPTIONS"   # steadier under load (N3); quoted, so a folder name with a space works
bad=0; start=$(date +%s)
for f in $(find js sw.js -name '*.js' -not -path 'js/vendor/*'); do
  node --check "$f" >/dev/null 2>&1 || { echo "SYNTAX FAIL $f"; bad=$((bad+1)); }
done
list=()
for t in tests/*.mjs; do grep -q "playwright\|chromium\|webkit\|lib/seed" "$t" || list+=("$t"); done   # pure tests: no browser
list+=(tests/smoke.mjs "$@")
seen=" "
for t in "${list[@]}"; do
  case "$seen" in *" $t "*) continue;; esac; seen="$seen$t "
  [ -f "$t" ] || { echo "MISSING $t"; bad=$((bad+1)); continue; }
  if timeout 240 node "$t" >/dev/null 2>&1; then echo "ok   $t"; else echo "TEST FAIL $t"; bad=$((bad+1)); fi
done
echo "took $(( $(date +%s) - start ))s"
[ $bad -eq 0 ] && echo "FAST PASS" || echo "$bad FAILED"
exit $bad
