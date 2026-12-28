// E1.7: plate maths and estimated 1-rep max. Pure, so tests need no browser. Weights stored in kg inside; shown in her unit.
export const PLATES = { imperial: [45, 35, 25, 10, 5, 2.5], metric: [25, 20, 15, 10, 5, 2.5, 1.25] };
export const DEFAULT_BAR = { imperial: 45, metric: 20 };
const LB = 2.2046226;

/** What goes on each side. `shown` = total weight in her unit; `bar` = the bar in her unit. Greedy, biggest plate first.
 *  Returns { perSide: [{ plate, count }], bar, total, left } where `left` is any weight per side the plates cannot make (0 when it is exact). */
export function plateLoad(shown, units = 'imperial', bar = DEFAULT_BAR[units === 'metric' ? 'metric' : 'imperial']) {
  const u = units === 'metric' ? 'metric' : 'imperial';
  const total = +shown; const b = +bar;
  if (!(total > 0) || !(b >= 0) || total < b) return { perSide: [], bar: b, total, left: 0, belowBar: total > 0 && total < b };
  let side = Math.round(((total - b) / 2) * 1000) / 1000;
  const perSide = [];
  for (const p of PLATES[u]) {
    const n = Math.floor(side / p + 1e-9);
    if (n > 0) { perSide.push({ plate: p, count: n }); side = Math.round((side - n * p) * 1000) / 1000; }
  }
  return { perSide, bar: b, total, left: side, belowBar: false };
}

/** Epley estimated 1-rep max, only from sets of 1 to 10 reps. Same unit in as out. Returns null otherwise. */
export function epley(weight, reps) {
  const w = +weight, r = Math.round(+reps);
  if (!(w > 0) || !(r >= 1 && r <= 10)) return null;
  return r === 1 ? w : w * (1 + r / 30);
}

/** One row per session that included this lift: the best estimated 1RM that day (kg), oldest first. `best` marks the highest (first one wins a tie). */
export function e1rmHistory(history, exId) {
  const rows = [];
  for (const h of history || []) {
    const e = (h.exercises || []).find((x) => x.exId === exId);
    if (!e) continue;
    let top = null;
    for (const s of e.sets || []) {
      if (!s.done) continue;
      const v = epley(s.weight, s.reps);
      if (v != null && (!top || v > top.kg)) top = { kg: v, weight: +s.weight, reps: Math.round(+s.reps) };
    }
    if (top) rows.push({ date: h.date, ...top });
  }
  let bi = -1;
  rows.forEach((r, i) => { if (bi < 0 || r.kg > rows[bi].kg + 1e-9) bi = i; });
  rows.forEach((r, i) => { r.best = i === bi; });
  return rows;
}
export const kgToShown = (kg, units) => (units === 'metric' ? kg : kg * LB);

/** E1.8: last session's finished sets for this lift, in order (weights in kg). Empty when there is none. `before` (a YYYY-MM-DD) skips today's own entry. */
export function lastSets(history, exId, before) {
  for (let i = (history || []).length - 1; i >= 0; i--) {
    const h = history[i];
    if (before && h.date && h.date >= before) continue;
    const e = (h.exercises || []).find((x) => x.exId === exId);
    const done = (e?.sets || []).filter((x) => x.done && +x.reps > 0);
    if (done.length) return done.map((x) => ({ weight: +x.weight || 0, reps: Math.round(+x.reps) }));
  }
  return [];
}

export const SET_TARGET = { low: 10, high: 20 };
/** Hard sets per muscle group between two dates (inclusive YYYY-MM-DD). `groups` is [{id,name,muscles}], `byId` maps exId to a move with `primary`.
 *  A hard set is a finished set with reps, not marked 4+ reps in reserve. Each set counts once, for its first primary muscle's group. */
export function weeklyHardSets(history, from, to, groups, byId) {
  const of = {};
  for (const g of groups) for (const m of g.muscles) of[m] = g.id;
  const out = groups.map((g) => ({ id: g.id, name: g.name, sets: 0 }));
  for (const h of history || []) {
    const d = h.date; if (!d || d < from || d > to) continue;
    for (const e of h.exercises || []) {
      const gid = of[(byId[e.exId]?.primary || [])[0]]; if (!gid) continue;
      const n = (e.sets || []).filter((s) => s.done && +s.reps > 0 && !(s.rir >= 4)).length;
      out.find((x) => x.id === gid).sets += n;
    }
  }
  return out.map((x) => ({ ...x, status: x.sets === 0 ? 'none' : x.sets < SET_TARGET.low ? 'under' : x.sets <= SET_TARGET.high ? 'on' : 'over' }));
}
