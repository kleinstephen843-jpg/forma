// Smart progression: a gentle suggestion for next time's weight, from what she logged and how it felt.
// Pure functions (tests/progression.mjs). Suggestions only: nothing changes unless she taps.
import { weightOut, weightIn } from './calc.js';

const roundTo = (v, step) => Math.round(v / step) * step;
const stepFor = (shown, units) => (units === 'metric' ? (shown < 15 ? 1 : 2.5) : (shown < 30 ? 2.5 : 5));

/** Latest sessions (newest first) that include this exercise with finished weighted sets. */
function recent(history, exId, n = 3) {
  const out = [];
  for (let i = history.length - 1; i >= 0 && out.length < n; i--) {
    const e = history[i].exercises?.find((x) => x.exId === exId);
    const done = e?.sets?.filter((x) => x.done) || [];
    if (!done.length) continue;
    const weights = done.map((x) => +x.weight || 0);
    const rirs = done.map((x) => x.rir).filter((v) => Number.isFinite(+v) && v !== null && v !== '').map(Number);
    out.push({ effort: history[i].effort || null, weight: Math.max(...weights), reps: done.map((x) => +x.reps || 0), sets: done.length, rir: rirs.length ? rirs[rirs.length - 1] : null });
  }
  return out;
}

/**
 * Returns null (nothing useful to say) or { kg, shown, kind: 'up'|'same'|'down', text }.
 * Never suggests more than one small step, and never for timed or bodyweight moves.
 */
export function suggestNext(history, exId, { units = 'imperial', unit = 'reps', targetReps = 0 } = {}) {
  if (unit === 'sec') return null;
  const r = recent(history, exId);
  const last = r[0];
  if (!last || !last.weight) return null;
  const shownLast = weightOut(last.weight, units);
  const step = stepFor(shownLast, units);
  const metTarget = !targetReps || last.reps.every((x) => x >= targetReps);
  const sameBefore = r[1] && Math.abs(r[1].weight - last.weight) < 0.01;
  const toughTwice = last.effort === 'tough' && r[1]?.effort === 'tough' && sameBefore;
  let kind = 'same', shown = shownLast;
  // E1.6: reps in reserve, when she logged it (Lift/Prep). 3+ spare at the target reps = one step up; 0 spare twice at the same weight = back off.
  if (last.rir !== null) {
    if (last.rir === 0 && r[1] && r[1].rir === 0 && sameBefore) { kind = 'down'; shown = Math.max(step, roundTo(shownLast - step, step)); }
    else if (last.rir >= 3 && metTarget) { kind = 'up'; shown = roundTo(shownLast + step, step); }
  } else if (toughTwice) { kind = 'down'; shown = Math.max(step, roundTo(shownLast - step, step)); }
  else if (last.effort === 'easy' && metTarget) { kind = 'up'; shown = roundTo(shownLast + step, step); }
  else if (last.effort === 'just-right' && metTarget && sameBefore && r[1].effort !== 'tough') { kind = 'up'; shown = roundTo(shownLast + step, step); }
  if (kind === 'same') return { kg: last.weight, shown: shownLast, kind, text: 'Same weight again, and let it feel smooth.' };
  const kg = weightIn(shown, units);
  return {
    kg, shown, kind,
    text: kind === 'up' ? 'That felt good last time. A tiny step up is optional.' : 'No rush. A little lighter can feel better today.',
  };
}

/** E1.4: warm-up sets from the working weight (kg inside): about 50% x 8, 70% x 5, 85% x 2, rounded to the plate step
 *  (5 lb or 2.5 kg) in the unit she sees. Sets that would round to the empty bar or to the working weight itself are dropped.
 *  Returns [] when there is no working weight. */
export function warmupSets(workingKg, units = 'imperial', barKg = 0) {
  const w = +workingKg; if (!(w > 0)) return [];
  const imp = units !== 'metric';
  const shownWork = imp ? w * 2.2046226 : w;
  const step = imp ? 5 : 2.5;
  const bar = barKg > 0 ? (imp ? barKg * 2.2046226 : barKg) : 0;
  const out = [];
  for (const [pct, reps] of [[0.5, 8], [0.7, 5], [0.85, 2]]) {
    const shown = Math.round((shownWork * pct) / step) * step;
    if (shown < step || shown <= bar || shown >= Math.round(shownWork / step) * step) continue;
    if (out.length && out[out.length - 1].shown === shown) continue;
    out.push({ pct, reps, shown, kg: imp ? shown / 2.2046226 : shown });
  }
  return out;
}

/** E1.5: supersets and drop sets. A row with `ss: true` is linked to the move right after it (pairs only; the last row never is).
 *  Missing `ss` / `drop` = normal sets, so old workouts, history and backups read unchanged. */
export function normalizeSS(list) {
  let prev = false;
  list.forEach((x, i) => {
    const on = !!x.ss && !prev && i < list.length - 1;
    if (on) x.ss = true; else delete x.ss;
    prev = on;
  });
  return list;
}
/** The move to show after finishing a set, and whether to rest. Linked pair A+B: A's set -> B with no rest; B's set -> rest, back to A while A has sets left. */
export function afterSet(exs, idx, setIdx) {
  const ex = exs[idx];
  const nextSet = ex.sets[setIdx + 1];
  if (nextSet?.drop) return { idx, rest: false };                       // a drop set follows straight away
  if (ex.ss && exs[idx + 1]) return { idx: idx + 1, rest: false };        // first of the pair: swap to the partner
  if (idx > 0 && exs[idx - 1].ss && exs[idx - 1].sets.some((x) => !x.done)) return { idx: idx - 1, rest: true }; // partner done: rest, then back
  return { idx, rest: true };
}
/** A lighter set about 20% below the last one (kg inside), rounded to the plate step in the unit she sees. */
export function dropSet(last, units = 'imperial') {
  const w = +last.weight || 0;
  if (!(w > 0)) return { reps: last.reps, weight: last.weight ?? '', done: false, drop: true };
  const imp = units !== 'metric', step = imp ? 5 : 2.5;
  const shown = Math.max(step, Math.round(((imp ? w * 2.2046226 : w) * 0.8) / step) * step);
  return { reps: last.reps, weight: imp ? shown / 2.2046226 : shown, done: false, drop: true };
}

/** E2.1: the "bad day" cut-down. The first 2-3 moves at no more than 2 sets each (about 10-15 minutes). Supersets are kept only when both partners are kept. */
export function shortMoves(moves) {
  const keep = moves.slice(0, moves.length > 3 ? 3 : Math.max(1, Math.min(moves.length, 2)));
  return keep.map((m, i) => {
    const o = { ...m, sets: Math.max(1, Math.min(2, m.sets | 0 || 1)) };
    if (o.ss && i === keep.length - 1) delete o.ss;
    return o;
  });
}
export function shortRoutine(routine) { return { ...routine, exercises: shortMoves(routine.exercises || []) }; }
