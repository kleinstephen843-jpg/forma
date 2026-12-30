// E6.2: Monthly recap. Pure: a story of last month from what the person logged; nothing invented.
// recapFor(state, today) -> { key, label, cards: [{ id, title, big?, lines: [string] }], share: { title, stats: [[n, label]], win } } | null
// Months are worked out from local day strings (YYYY-MM-DD), never from timestamps, so time zones and short months cannot shift a day.
import { trackOf } from './track.js';
import { startOfWeek, parseYmd, ymd, calDays, histDay, personalRecords, activeWeeksStreak, isMinor } from './calc.js';
import { answers, FACES } from './capable.js';
import { avgEndingOn } from './weightavg.js';

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const arr = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const pad = (n) => String(n).padStart(2, '0');

/** The month before the one `today` (YYYY-MM-DD) is in: { key: '2026-11', label: 'November', from: '2026-11-01', to: '2026-11-30', days: 30 }. */
export function prevMonth(today) {
  const [y, m] = String(today).split('-').map(Number);
  const py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
  const days = new Date(Date.UTC(py, pm, 0)).getUTCDate(); // day 0 of the next month = last day of this one
  const key = `${py}-${pad(pm)}`;
  return { key, label: MONTH_NAMES[pm - 1], from: `${key}-01`, to: `${key}-${pad(days)}`, days };
}
const inMonth = (d, mo) => typeof d === 'string' && d >= mo.from && d <= mo.to;

export function recapFor(state, today) {
  const s = state || {}, mo = prevMonth(today), track = trackOf(s.profile);
  const sessions = arr(s.history).filter((h) => { try { return inMonth(histDay(h), mo); } catch { return false; } });
  if (!sessions.length) return null;
  const days = [...new Set(sessions.map(histDay))].sort();
  const weeks = new Set(days.map((d) => ymd(startOfWeek(parseYmd(d)))));
  // longest run of days in a row
  let run = 1, best = 1;
  for (let i = 1; i < days.length; i++) { run = calDays(parseYmd(days[i - 1]), parseYmd(days[i])) === 1 ? run + 1 : 1; if (run > best) best = run; }
  // personal bests set in the month (first logged best for a move does not count as a "new" best)
  const before = personalRecords(arr(s.history).filter((h) => { try { return histDay(h) < mo.from; } catch { return false; } }));
  const after = personalRecords(arr(s.history).filter((h) => { try { return histDay(h) <= mo.to; } catch { return false; } }));
  const prs = Object.values(after).filter((p) => p.weight > 0 && before[p.exId] && before[p.exId].weight > 0 && p.weight > before[p.exId].weight && inMonth(p.date, mo));
  const cards = [];
  // 1. biggest win
  let win;
  if (prs.length) win = `A new personal best on ${prs[0].name}.`;
  else if (best >= 3) win = `${plural(best, 'day')} in a row.`;
  else win = `${plural(sessions.length, 'workout')} done.`;
  cards.push({ id: 'win', title: `Your ${mo.label}`, big: '★', lines: [win] });
  // 2. workouts
  cards.push({ id: 'workouts', title: 'Workouts', big: String(sessions.length), lines: [sessions.length === 1 ? 'You showed up. That counts.' : `On ${plural(days.length, 'different day')}.`] });
  // 3. streak or weeks in a row
  const wk = activeWeeksStreak(s, parseYmd(mo.to));
  cards.push({ id: 'rhythm', title: wk >= 2 ? 'Weeks in a row' : 'Active weeks', big: String(wk >= 2 ? wk : weeks.size), lines: [wk >= 2 ? 'A steady rhythm.' : `${plural(weeks.size, 'week')} with a workout this month.`] });
  // 4. strength or capable trend (only if there is something true to say)
  const a = answers(s).filter((x) => inMonth(x.week, mo));
  if (track === 'gentle' && a.length >= 1) cards.push({ id: 'trend', title: 'How capable you felt', lines: [`Most recently: ${FACES[a[a.length - 1].v - 1]}.`] });
  else if (prs.length) cards.push({ id: 'trend', title: 'Getting stronger', big: String(prs.length), lines: [prs.length === 1 ? 'new personal best.' : 'new personal bests.'] });
  // 5. next month
  const goal = sessions.length + 1;
  cards.push({ id: 'next', title: `Into ${prevMonthName(mo)}`, lines: [track === 'gentle' ? 'Same kind pace, at your own speed.' : `Beat it by one: aim for ${plural(goal, 'workout')}.`] });
  return { key: mo.key, label: mo.label, track, cards, share: shareModel({ label: mo.label, workouts: sessions.length, days: days.length, run: best, win, wk }, s) };
}
function prevMonthName(mo) { return MONTH_NAMES[mo.key.slice(5) * 1 % 12]; } // the month after mo.

/** What the share picture may hold: counts and a win line only. Never weight, food or photos (and never photos for under-18s). */
export function shareModel(f, state) {
  const stats = [[f.workouts, f.workouts === 1 ? 'workout' : 'workouts'], [f.days, f.days === 1 ? 'active day' : 'active days']];
  if (f.run >= 3) stats.push([f.run, 'days in a row']);
  const win = /\d+(\.\d+)?\s*(kg|lb)/i.test(f.win || '') ? '' : (f.win || '');
  return { title: `My ${f.label}`, stats, win, photos: false, minor: isMinor(state && state.profile) };
}

/** Show the recap card on Home: last month had workouts, and she has not dismissed that month's recap. */
export function recapDue(state, today) {
  const r = recapFor(state, today);
  return !!r && !(state.settings && state.settings.recapSeen === r.key);
}

/** Draw the share picture (palette: black, grey, white, gold, orange). */
export function drawRecap(canvas, share) {
  const W = 1080, H = 1350; canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  c.fillStyle = '#111111'; c.fillRect(0, 0, W, H); c.textAlign = 'center';
  c.fillStyle = '#F28C28'; c.font = '700 72px Inter, system-ui, sans-serif'; c.fillText(share.title, W / 2, 200);
  const gap = W / (share.stats.length + 1);
  share.stats.forEach(([n, l], i) => { const x = gap * (i + 1); c.fillStyle = '#F2F2F2'; c.font = '700 150px Inter, system-ui, sans-serif'; c.fillText(String(n), x, 640); c.fillStyle = '#D4A63A'; c.font = '400 38px system-ui, sans-serif'; c.fillText(l, x, 700); });
  if (share.win) { c.fillStyle = '#F2F2F2'; c.font = '400 46px system-ui, sans-serif'; c.fillText(share.win, W / 2, 900, W - 160); }
  c.fillStyle = '#F28C28'; c.font = '700 50px Inter, system-ui, sans-serif'; c.fillText('Kindstart', W / 2, 1230);
  return canvas;
}
export async function shareRecap(share) {
  const canvas = drawRecap(document.createElement('canvas'), share);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png')), file = new File([blob], 'my-month.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: share.title + ' on Kindstart' }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-month.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}

// E6.4: "4 weeks ago vs now". Once a month, only good or neutral news. null means: show nothing.
// "Now" is the 28 days ending today; "then" is the 28 days before that. Day strings only (no timestamps).
const dayAdd = (ds, n) => ymd(new Date(parseYmd(ds).getTime() + n * 86400000 + 3600000 * 3));
const MAIN_IDS = ['barbell-back-squat', 'bench-press', 'deadlift', 'overhead-press', 'barbell-row'];
export function thenNowFor(state, today) {
  const s = state || {}, track = trackOf(s.profile);
  const nowFrom = dayAdd(today, -27), thenFrom = dayAdd(today, -55), thenTo = dayAdd(today, -28);
  const hist = arr(s.history).filter((h) => { try { return !!histDay(h); } catch { return false; } });
  const inR = (d, a, b) => d >= a && d <= b;
  const sess = (a, b) => hist.filter((h) => inR(histDay(h), a, b));
  const nowS = sess(nowFrom, today), thenS = sess(thenFrom, thenTo);
  const perWeek = (n) => Math.round((n / 4) * 10) / 10;
  const dayCount = (l) => new Set(l.map(histDay)).size;
  const mk = (lines) => ({ key: today.slice(0, 7), title: '4 weeks ago vs now', lines });
  if (track === 'gentle') {
    if (!thenS.length || !nowS.length) return null;
    const a = perWeek(thenS.length), b = perWeek(nowS.length);
    if (b < a) return null; // never a scolding comparison
    const lines = [b > a ? `Workouts a week: ${a} then, ${b} now.` : `Workouts a week: ${b}, and steady.`];
    const cs = answers(s), t = cs.find((x) => inR(x.week, thenFrom, thenTo)), n = cs.slice().reverse().find((x) => inR(x.week, nowFrom, today));
    if (t && n && n.v >= t.v) lines.push(n.v > t.v ? `How capable you feel: ${FACES[t.v - 1]} then, ${FACES[n.v - 1]} now.` : `How capable you feel: ${FACES[n.v - 1]}, steady.`);
    return mk(lines);
  }
  if (track === 'lockin') {
    const a = dayCount(thenS), b = dayCount(nowS);
    if (!a || !b || b < a) return null;
    return mk([b > a ? `Active days: ${a} then, ${b} now.` : `Active days: ${b} each month, and steady.`]);
  }
  if (track === 'lift') {
    const top = (list, id) => { let m = 0; for (const h of list) for (const e of arr(h.exercises)) if (e.exId === id) for (const x of arr(e.sets)) if (x.done !== false && +x.weight > m) m = +x.weight; return m; };
    const units = s.profile && s.profile.units;
    for (const id of MAIN_IDS) {
      const a = top(thenS, id), b = top(nowS, id);
      if (a > 0 && b >= a) {
        const nm = id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()), u = units === 'metric' ? 'kg' : 'lb', f = (kg) => Math.round(units === 'metric' ? kg : kg * 2.20462);
        return mk([b > a ? `${nm}: best set ${f(a)} ${u} then, ${f(b)} ${u} now.` : `${nm}: best set ${f(b)} ${u}, held steady.`]);
      }
    }
    return null;
  }
  if (track === 'prep') {
    const a = avgEndingOn(s.weights, thenTo, 7), b = avgEndingOn(s.weights, today, 7);
    if (a == null || b == null) return null;
    const units = s.profile && s.profile.units, u = units === 'metric' ? 'kg' : 'lb', f = (kg) => (Math.round((units === 'metric' ? kg : kg * 2.20462) * 10) / 10);
    return mk([`7-day average weight: ${f(a)} ${u} then, ${f(b)} ${u} now.`]); // plain numbers, no verdict
  }
  return null;
}
export const thenNowDue = (state, today) => !!thenNowFor(state, today) && !(state.settings && state.settings.thenNowSeen === today.slice(0, 7));
