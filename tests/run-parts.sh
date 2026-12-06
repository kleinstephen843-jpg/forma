#!/usr/bin/env bash
# Runs the full suite as N parts at once (default: one fewer than the CPU count, between 2 and 5; with 3 or more parts the last runs only the slow b4 test), each in its own private network, and prints one total.
#   bash tests/run-parts.sh [N] > /tmp/parts.txt 2>&1 &
cd "$(dirname "$0")/.." || exit 1
cpus=$(nproc 2>/dev/null || echo 2); auto=$(( cpus < 3 ? 2 : (cpus > 6 ? 5 : cpus - 1) ))   # about one part per CPU, leaving one for the browsers (N3)
n=${1:-$auto}; start=$(date +%s); pids=()
for i in $(seq 1 "$n"); do bash tests/run-all.sh "$i/$n" > "/tmp/forma-part-$i.txt" 2>&1 & pids+=($!); done
fail=0; for p in "${pids[@]}"; do wait "$p" || fail=$((fail+$?)); done
cat /tmp/forma-part-*.txt | grep -E "FAIL|part "
total=$(ls tests/*.mjs | wc -l)
echo "TOTAL: $(( total - $(cat /tmp/forma-part-*.txt | grep -c 'TEST FAIL') )) of $total tests passed, took $(( $(date +%s) - start ))s"
[ "$fail" -eq 0 ] && echo "ALL PASS" || echo "SOME FAILED"
exit $((fail>0))
