#!/usr/bin/env bash
# Full check: syntax-check every js file, then run every tests/*.mjs one after another (they share ports, so never in parallel).
# SLOW (10+ minutes). Prints one line per test as it goes, so you can watch progress:
#   bash tests/run-all.sh > /tmp/run-all.txt 2>&1 &     then     tail -3 /tmp/run-all.txt
# For day-to-day work use tests/run-fast.sh instead.
# In parts:  bash tests/run-all.sh 2/4   runs the 2nd of 4 parts (every 4th test). Each part runs in its own private
# network (unshare), so parts can use the same ports at the same time. To run all parts at once: bash tests/run-parts.sh 5
cd "$(dirname "$0")/.." || exit 1
part=1; parts=1
if [ -n "$1" ]; then part=${1%/*}; parts=${1#*/}; fi
if [ "$parts" -gt 1 ] && [ -z "$FORMA_NETNS" ]; then
  if unshare -n true 2>/dev/null; then exec env -u HTTPS_PROXY -u https_proxy -u HTTP_PROXY -u http_proxy FORMA_NETNS=1 NODE_OPTIONS="--require $PWD/tests/lib/steady.cjs --require $PWD/tests/lib/offline-net.cjs" unshare -n python3 tests/lib/lo-up.py bash tests/run-all.sh "$1"; fi
  echo "note: cannot make a private network here; do not run parts at the same time"
fi
case "$NODE_OPTIONS" in *steady.cjs*) ;; *) export NODE_OPTIONS="--require $PWD/tests/lib/steady.cjs $NODE_OPTIONS";; esac   # steadier under load (N3)
bad=0; bad_t=0; n=0; total=0; start=$(date +%s); mine=()
# b4 types bad values into ~20 fields and takes minutes alone, so with 3 or more parts the last part is b4 and nothing else
i=0; for t in tests/*.mjs; do
  if [ "$parts" -ge 3 ]; then
    if [ "$t" = tests/b4.mjs ]; then [ "$part" -eq "$parts" ] && mine+=("$t"); continue; fi
    i=$((i+1)); [ "$part" -lt "$parts" ] && [ $(( (i-1) % (parts-1) + 1 )) -eq "$part" ] && mine+=("$t")
  else
    i=$((i+1)); [ $(( (i-1) % parts + 1 )) -eq "$part" ] && mine+=("$t")
  fi
done
total=${#mine[@]}
for f in $(find js sw.js -name '*.js' -not -path 'js/vendor/*'); do
  node --check "$f" >/dev/null 2>&1 || { echo "SYNTAX FAIL $f"; bad=$((bad+1)); }
done
echo "syntax checked"
for t in "${mine[@]}"; do
  n=$((n+1)); lim=170; case "$t" in tests/b4.mjs) lim=900;; esac   # b4 types bad values into ~20 fields, so it needs longer
  if timeout $lim node "$t" >/dev/null 2>&1; then echo "ok   $n/$total $t"; else echo "TEST FAIL $n/$total $t"; bad=$((bad+1)); bad_t=$((bad_t+1)); fi
done
echo "part $part/$parts: $((total-bad_t)) of $total tests passed, took $(( $(date +%s) - start ))s"
[ $bad -eq 0 ] && echo "ALL PASS" || echo "$bad FAILED"
exit $bad
