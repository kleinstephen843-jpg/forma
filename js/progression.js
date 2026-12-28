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
    out.push({ effort: history[i].effort || null, weight: Math.max(...weights), reps: done.map((x) => +x.reps || 0), sets: done.length });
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
  if (toughTwice) { kind = 'down'; shown = Math.max(step, roundTo(shownLast - step, step)); }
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
