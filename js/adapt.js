// "A plan that adapts" (Premium). Pure rules, no AI: small, safe steps made once a week from how workouts felt.
// Never more than 2 changes a week, never below 2 sets (or above 4), and every change can be undone.
import { startOfWeek, ymd, addDays, calDays, parseYmd } from './calc.js';
import { byId } from './data/exercises.js';
import { swapOptions } from './swap.js';

const LEVEL = { beginner: 0, intermediate: 1, advanced: 2 };
const MAX_CHANGES = 2, MIN_SETS = 2, MAX_SETS = 4;
const name = (id) => byId[id]?.name || 'that move';
const done = (e) => (e.sets || []).filter((x) => x.done).length;

/** The newest sessions of one routine, newest first. */
const sessionsOf = (history, rid, n) => history.filter((h) => h.routineId === rid).sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0)).slice(-n).reverse();

/** Rule 3: she did no workouts last week although she has been training in the 4 weeks before. */
export function missedWeek(s, now = new Date()) {
  const mon = startOfWeek(now), lastMon = addDays(mon, -7);
  const inRange = (h, a, b) => { const d = parseYmd(h.date || ymd(new Date(h.startedAt))); return d >= a && d < b; };
  const hist = s.history || [];
  if (hist.some((h) => inRange(h, lastMon, mon))) return false;
  return hist.filter((h) => inRange(h, addDays(lastMon, -28), lastMon)).length >= 2;
}

/**
 * What to change for the week starting `now`'s Monday. Returns { weekStart, changes:[{routineId, routineName, exUid, kind, before, after, line}] }.
 * `changes` is empty when nothing is needed (the app then stays silent).
 */
export function planAdaptations(s, now = new Date()) {
  const weekStart = ymd(startOfWeek(now)), changes = [];
  const hist = s.history || [], routines = (s.routines || []).filter((r) => r && r.id && Array.isArray(r.exercises));
  const level = LEVEL[s.profile?.experience] ?? 0;
  if (missedWeek(s, now)) {
    // Back off: one fewer set on the biggest moves of the routines she plans to do, easing back in.
    const used = new Set([...Object.values(s.schedule?.weekly || {}), ...Object.values(s.schedule?.dates || {})]);
    for (const r of routines) {
      if (!used.has(r.id) || changes.length >= MAX_CHANGES) continue;
      const row = r.exercises.find((x) => (+x.sets || 0) > MIN_SETS && !byId[x.exId]?.mobility);
      if (row) changes.push({ routineId: r.id, routineName: r.name, exUid: row.uid, kind: 'backoff', before: +row.sets, after: +row.sets - 1,
        line: `Last week was a quiet one, so I took one set off ${name(row.exId)} in "${r.name}". Ease back in, and we will build up again.` });
    }
    return { weekStart, changes };
  }
  for (const r of routines) {
    if (changes.length >= MAX_CHANGES) break;
    const last = sessionsOf(hist, r.id, 3);
    if (last.length >= 2 && last[0].effort === 'tough' && last[1].effort === 'tough') {
      // Swap the move she finished least often in those two sessions for an easier-or-equal one that trains the same muscle.
      const score = (row) => last.slice(0, 2).reduce((t, h) => { const e = (h.exercises || []).find((x) => x.exId === row.exId); return t + (e ? done(e) / Math.max(1, e.sets.length) : 1); }, 0);
      const cands = r.exercises.filter((x) => byId[x.exId] && !byId[x.exId].mobility).sort((a, b) => score(a) - score(b) || (LEVEL[byId[b.exId].level] ?? 0) - (LEVEL[byId[a.exId].level] ?? 0));
      const row = cands[0];
      if (row) {
        const taken = r.exercises.map((x) => x.exId);
        const lv = (id) => LEVEL[byId[id]?.level] ?? 0;
        const alt = swapOptions(row.exId, s.profile || {}, taken, 8).filter((c) => lv(c.id) <= lv(row.exId)).sort((x, y) => lv(x.id) - lv(y.id))[0];
        if (alt) { changes.push({ routineId: r.id, routineName: r.name, exUid: row.uid, kind: 'swap', before: row.exId, after: alt.id,
          line: `"${r.name}" felt tough twice, so I swapped ${name(row.exId)} for ${alt.name}. It works the same muscles, a little gentler.` }); continue; }
      }
    }
    if (last.length >= 3 && last.every((h) => h.effort === 'easy')) {
      const row = r.exercises.find((x) => (+x.sets || 0) >= 1 && (+x.sets || 0) < MAX_SETS && !byId[x.exId]?.mobility);
      if (row) changes.push({ routineId: r.id, routineName: r.name, exUid: row.uid, kind: 'addset', before: +row.sets, after: +row.sets + 1,
        line: `"${r.name}" has felt easy three times, so I added one set to ${name(row.exId)}. If it is too much, tap Undo.` });
    }
  }
  return { weekStart, changes };
}

/** Apply the changes to a draft state. Returns { weekStart, lines, undo } to remember, or null if nothing was applied. */
export function applyAdaptations(st, plan, s = st) {
  const lines = [], undo = [];
  for (const c of plan.changes) {
    const r = st.routines.find((x) => x.id === c.routineId); const row = r?.exercises.find((x) => x.uid === c.exUid);
    if (!row) continue;
    const snap = structuredClone(row);
    if (c.kind === 'swap') {
      if (row.exId !== c.before || !byId[c.after]) continue;
      const d = byId[c.after].dose[LEVELNAME(s.profile)];
      row.exId = c.after; row.reps = d.reps; row.rest = d.rest;
    } else if (c.kind === 'addset') { if (+row.sets !== c.before) continue; row.sets = c.after; }
    else if (c.kind === 'backoff') { if (+row.sets !== c.before) continue; row.sets = c.after; }
    else continue;
    undo.push({ routineId: r.id, exUid: c.exUid, before: snap, after: structuredClone(row) });
    lines.push(c.line);
  }
  return lines.length ? { weekStart: plan.weekStart, lines, undo, seen: false } : null;
}
const LEVELNAME = (p = {}) => (['beginner', 'intermediate', 'advanced'].includes(p.experience) ? p.experience : 'beginner');

/** Put things back, but only where she has not changed the move herself since. Returns how many were restored. */
export function undoAdaptations(st, rec) {
  let n = 0;
  for (const u of rec?.undo || []) {
    const r = st.routines.find((x) => x.id === u.routineId); const i = r ? r.exercises.findIndex((x) => x.uid === u.exUid) : -1;
    if (i < 0 || JSON.stringify(r.exercises[i]) !== JSON.stringify(u.after)) continue;
    r.exercises[i] = structuredClone(u.before); n++;
  }
  return n;
}
