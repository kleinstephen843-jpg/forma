// E4.8 Prep: posing practice timer. Her own pose list (editable defaults), hold time, rest time, rounds. Pure helpers, no DOM.
// Stored in optional `posing` ({ poses?: [{ id, name }], hold?, rest?, rounds?, log?: [{ id, date, rounds, seconds }] }).
export const DEFAULT_POSES = ['Front double biceps', 'Front lat spread', 'Side chest', 'Back double biceps', 'Back lat spread', 'Side triceps', 'Abs and thigh', 'Most muscular', 'Quarter turns'];
const txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
const num = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : d; };
const P = (s) => (s && s.posing && typeof s.posing === 'object' ? s.posing : {});
/** Her poses; the nine defaults until she edits the list (she may empty it on purpose). */
export function posesOf(s) {
  const p = P(s);
  if (!Array.isArray(p.poses)) return DEFAULT_POSES.map((name, i) => ({ id: 'd' + i, name }));
  return p.poses.map((x, i) => { const name = txt(x && x.name, 40); return name ? { id: (x && typeof x.id === 'string' && x.id) || 'p' + i, name } : null; }).filter(Boolean).slice(0, 30);
}
export const settingsOf = (s) => { const p = P(s); return { hold: num(p.hold, 3, 120, 10), rest: num(p.rest, 0, 120, 5), rounds: num(p.rounds, 1, 20, 2) }; };
/** The timeline: [{ kind: 'hold'|'rest', name, secs, round }]. No rest after the very last hold. */
export function buildSteps(s) {
  const poses = posesOf(s), { hold, rest, rounds } = settingsOf(s), out = [];
  for (let r = 1; r <= rounds; r++) poses.forEach((p, i) => {
    out.push({ kind: 'hold', name: p.name, secs: hold, round: r });
    if (rest > 0 && !(r === rounds && i === poses.length - 1)) out.push({ kind: 'rest', name: 'Rest', secs: rest, round: r });
  });
  return out;
}
export const totalSeconds = (s) => buildSteps(s).reduce((a, x) => a + x.secs, 0);
/** Save one practice session (mutates the store document). */
export function logSession(d, day, rounds, seconds, now = Date.now()) {
  if (!d.posing || typeof d.posing !== 'object') d.posing = {};
  const log = Array.isArray(d.posing.log) ? d.posing.log : [];
  d.posing.log = [...log, { id: 'q' + now.toString(36), date: day, rounds: num(rounds, 0, 99, 0), seconds: num(seconds, 0, 86400, 0) }].slice(-200);
}
export const sessionsOn = (s, day) => (Array.isArray(P(s).log) ? P(s).log : []).filter((x) => x && x.date === day);
