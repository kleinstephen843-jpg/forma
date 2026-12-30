// E6.3: Big moments. Pure: which moments are waiting (a personal best, a streak milestone, a finished plan, a won challenge) and what they say.
// Nothing is stored here. The screen keeps `settings.momentsSeen` (ids already celebrated) and `settings.momentLog` (the history lines).
import { nextPlanStep } from './planprogress.js';
import { trackOf } from './track.js';

export const STREAK_MOMENTS = [7, 30, 100, 365];
export const LOG_CAP = 100;
const PRI = { plan: 0, challenge: 1, streak: 2, pb: 3 };
const arr = (x) => (Array.isArray(x) ? x : []);

/** Every workout that beat an earlier best weight on a move: [{ id, day, name }], oldest first. */
export function prEvents(history) {
  const best = {}, out = [];
  const sorted = arr(history).filter((h) => h && typeof h === 'object').sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0));
  for (const h of sorted) {
    const today = {};
    for (const ex of arr(h.exercises)) for (const s of arr(ex && ex.sets)) {
      const w = s && s.done ? +s.weight || 0 : 0;
      if (w > ((today[ex.exId] || {}).w || 0)) today[ex.exId] = { w, name: ex.name || ex.exId };
    }
    let hit = null;
    for (const [id, t] of Object.entries(today)) {
      if (best[id] && t.w > best[id]) hit = hit || t.name;
      best[id] = Math.max(best[id] || 0, t.w);
    }
    if (hit) out.push({ id: 'pb-' + (h.startedAt || 0), day: h.date || '', name: hit });
  }
  return out;
}

const words = (track) => ({
  pb: (n) => (track === 'gentle' ? { title: 'A little stronger', lines: [`You lifted more than before on ${n}.`, 'Quiet progress is still progress.'] } : { title: 'New personal best', lines: [`${n}. You lifted more than ever before.`] }),
  streak: (n) => (track === 'gentle' ? { title: `${n} days`, lines: [`${n} days in a row. A real habit is forming.`, 'Be kind to yourself and keep going.'] } : { title: `${n}-day streak`, lines: [`${n} days in a row.`] }),
  plan: () => (track === 'gentle' ? { title: 'Your plan is complete', lines: ['You finished every workout in your plan.', 'Every one of them counted.'] } : { title: 'Plan complete', lines: ['You finished every workout in your plan.'] }),
  challenge: () => (track === 'gentle' ? { title: 'Challenge done', lines: ['You finished this week\'s challenge. Well done.'] } : { title: 'Challenge won', lines: ['You finished this week\'s challenge.'] }),
});

/** All moments that are true right now (seen or not): [{ id, kind, title, lines, pri }]. */
export function allMoments(state) {
  const s = state && typeof state === 'object' ? state : {};
  const w = words(trackOf(s.profile) || 'gentle');
  const out = [];
  const add = (id, kind, t) => out.push({ id, kind, title: t.title, lines: t.lines, pri: PRI[kind] });
  for (const e of prEvents(s.history)) add(e.id, 'pb', w.pb(e.name));
  const cur = +(s.streak && s.streak.current) || 0;
  for (const n of STREAK_MOMENTS) if (cur >= n) add('streak-' + n, 'streak', w.streak(n));
  let step = null; try { step = nextPlanStep(s); } catch { step = null; }
  if (step && step.finished && s.plan) add('plan-' + (s.plan.startedAt || 0), 'plan', w.plan());
  for (const b of arr(s.settings && s.settings.challengeBadges)) if (b && b.week) add('ch-' + b.week, 'challenge', w.challenge());
  return out;
}

/**
 * What to do on this visit: { init, show, log }. `init` = first look (everything true now is recorded as seen, nothing shown, so old data
 * never floods). Otherwise at most ONE moment is shown (the highest priority, then the newest); any others waiting are only logged.
 */
export function plan(state, today) {
  const seenList = state && state.settings && state.settings.momentsSeen;
  const all = allMoments(state);
  if (!Array.isArray(seenList)) return { init: true, show: null, log: [], seen: all.map((m) => m.id) };
  const seen = new Set(seenList);
  const fresh = all.filter((m) => !seen.has(m.id));
  const ordered = [...fresh].sort((a, b) => a.pri - b.pri);   // stable: newest of a kind stays after older ones; take the last of the best kind
  const top = ordered.length ? ordered.filter((m) => m.pri === ordered[0].pri).pop() : null;
  return { init: false, show: top, log: fresh.map((m) => ({ id: m.id, day: today, text: m.title + '. ' + m.lines[0] })), seen: fresh.map((m) => m.id) };
}

/** Apply a plan to settings (mutates `settings`). */
export function record(settings, p) {
  const s = Array.isArray(settings.momentsSeen) ? settings.momentsSeen : [];
  settings.momentsSeen = [...new Set([...s, ...p.seen])].slice(-500);
  if (p.log.length) settings.momentLog = [...arr(settings.momentLog), ...p.log].slice(-LOG_CAP);
}
