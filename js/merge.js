// Three-way merge of Kindstart data, so two phones never overwrite each other.
//   base   = the copy both sides last agreed on (what this phone last synced); may be null
//   local  = this phone now        remote = the account now
//   localNewer = true when this phone's latest edit is newer than the account's (breaks real ties)
// Rules: if only one side changed something, that change wins (so a delete on one phone and no edit
// on the other is a delete). Lists of records with ids are merged record by record. If both sides
// changed the very same thing, the newer edit wins. Nothing here touches the stored shape.
import { mergeStreak } from './streak.js';
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function keyOf(r) {
  if (!isObj(r)) return null;
  for (const k of ['id', 'barcode', 'date', 'name']) if (r[k] != null && r[k] !== '') return k + ':' + r[k];
  return null;
}
function keyed(arr) {
  if (!Array.isArray(arr)) return null;
  const m = new Map(); const seen = {};
  for (const r of arr) {
    const k = keyOf(r);
    if (!k) return null;
    const n = seen[k] = (seen[k] || 0) + 1;   // two records with one key (two weigh-ins in a day) stay apart
    m.set(n > 1 ? k + '#' + n : k, r);
  }
  return m;
}

function mergeList(b, l, r, localNewer) {
  const L = keyed(l), R = keyed(r), B = b === undefined ? new Map() : keyed(b);
  if (!L || !R || !B) return localNewer ? l : r;   // plain lists (no ids): the newer side wins
  const out = []; const done = new Set();
  const take = (k) => {
    done.add(k);
    const v = mergeValue(B.get(k), L.get(k), R.get(k), localNewer);
    if (v !== undefined) out.push(v);
  };
  for (const k of L.keys()) take(k);
  for (const k of R.keys()) if (!done.has(k)) take(k);
  // keep dated lists in date order
  if (out.length && out.every((x) => typeof x?.date === 'string')) out.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
  return out;
}

export function mergeValue(b, l, r, localNewer) {
  if (same(l, r)) return l;
  if (same(b, l)) return r;       // only the account changed it
  if (same(b, r)) return l;       // only this phone changed it
  if (l === undefined || r === undefined) return localNewer ? l : r;   // edited on one side, deleted on the other: newer wins
  if (Array.isArray(l) && Array.isArray(r)) return mergeList(Array.isArray(b) ? b : undefined, l, r, localNewer);
  if (isObj(l) && isObj(r)) {
    const bb = isObj(b) ? b : {};
    const out = {};
    for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
      const v = mergeValue(bb[k], l[k], r[k], localNewer);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  return localNewer ? l : r;
}

/** Merge whole documents. Never throws: on anything odd, the newer side's document is used as is. */
export function mergeData(base, local, remote, localNewer) {
  try {
    const out = mergeValue(isObj(base) ? base : undefined, local, remote, !!localNewer);
    // The daily streak is one number made of several days, so it is merged as a whole (never field by field).
    if (isObj(out) && (isObj(local?.streak) || isObj(remote?.streak))) { const m = mergeStreak(local?.streak, remote?.streak); if (m) out.streak = m; }
    return out;
  }
  catch { return localNewer ? local : remote; }
}
