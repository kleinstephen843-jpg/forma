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
