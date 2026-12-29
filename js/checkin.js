// E4.7 Prep: the weekly coach check-in. Pure helpers, no DOM. Built on this phone from her own data; Kindstart uploads nothing.
// Photos are never included unless the caller passes them (she must tick the box first).
import { currentTargets, dayTotals, weightOut, wUnit, fmtShort, ymd, parseYmd } from './calc.js';
import { avgEndingOn } from './weightavg.js';
import { weekRange, weekTotals, cardioLabel } from './cardio.js';
import { itemsOf, tickedOn } from './checklist.js';
import { targetsForDay, dayTypeOf, prepOf, dayTypeLabel } from './prep.js';
const cleanNote = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 120);

const days = (from, to) => { const out = []; for (let d = parseYmd(from); ymd(d) <= to; d.setDate(d.getDate() + 1)) out.push(ymd(d)); return out; };
const r1 = (n) => Math.round(n * 10) / 10;
/** A day "hits" when calories are within 10% of target and protein is at least 90% of target. */
export const dayHit = (tot, t) => !!t && t.calories > 0 && Math.abs(tot.calories - t.calories) <= t.calories * 0.1 && (!t.protein || tot.protein >= t.protein * 0.9);

/** Everything for the week containing `today` (up to today). opts.note: her own words; opts.photos: [{ date, dataUrl }] only when she ticked them. */
export function buildCheckin(s, today, opts = {}) {
  const { from, to } = weekRange(today), end = today < to ? today : to, units = (s.profile && s.profile.units) || 'imperial';
  const dl = days(from, end), w = s.weights || [], base = currentTargets(s);
  // weight
  const a = avgEndingOn(w, end, 7), prev = new Date(parseYmd(end)); prev.setDate(prev.getDate() - 7);
  const b = avgEndingOn(w, ymd(prev), 7), n = w.filter((x) => x && x.date >= from && x.date <= end).length;
  const weight = { weighIns: n, avgKg: a, lastAvgKg: b, diffKg: a != null && b != null ? a - b : null, units };
  // macros by day type
  const types = {};
  for (const d of dl) {
    const day = s.diary && s.diary[d], tot = dayTotals(day);
    if (!tot.calories) continue;
    const t = targetsForDay(s, d, base), type = dayTypeOf(prepOf(s.profile), d) || 'usual';
    const k = types[type] || (types[type] = { type, label: type === 'usual' ? 'Usual day' : dayTypeLabel(type), logged: 0, hit: 0 });
    k.logged++; if (dayHit(tot, t)) k.hit++;
  }
  // training
  const hist = (s.history || []).filter((h) => h && h.date >= from && h.date <= end);
  let sets = 0, volumeKg = 0; const prs = [];
  for (const h of hist) { sets += +h.totalSets || 0; volumeKg += +h.volume || 0; for (const p of h.prs || []) prs.push({ date: h.date, name: p.name, weightKg: p.weight, reps: p.reps }); }
  const training = { sessions: hist.length, sets, volumeKg, prs };
  // cardio and steps
  const ct = weekTotals(s, today), cardio = { minutes: ct.minutes, steps: ct.steps, byType: Object.keys(ct.byType).map((k) => ({ type: k, label: cardioLabel(k), minutes: ct.byType[k] })) };
  // checklist
  const items = itemsOf(s), elapsed = dl.length;
  const checklist = items.map((i) => ({ name: i.name, amount: i.amount, ticked: dl.filter((d) => tickedOn(s, d).includes(i.id)).length, of: elapsed }));
  // her notes: workout notes this week plus what she typed now
  const notes = hist.filter((h) => h.note).map((h) => ({ date: h.date, text: h.note }));
  const typed = cleanNote(opts.note);
  const photos = Array.isArray(opts.photos) ? opts.photos.filter((p) => p && p.dataUrl) : [];
  return { from, to: end, units, weight, macros: Object.values(types), training, cardio, checklist, notes, note: typed, photos };
}

const q = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
/** CSV text (Section, Item, Value). Photos are never written to the CSV. */
export function toCsv(c) {
  const u = wUnit(c.units), rows = [['Section', 'Item', 'Value'], ['Check-in', 'Week', c.from + ' to ' + c.to]];
  const wt = c.weight; rows.push(['Weight', 'Weigh-ins', wt.weighIns]);
  if (wt.avgKg != null) rows.push(['Weight', '7-day average (' + u + ')', r1(weightOut(wt.avgKg, c.units))]);
  if (wt.diffKg != null) rows.push(['Weight', 'Change vs last week (' + u + ')', r1(weightOut(wt.avgKg, c.units) - weightOut(wt.lastAvgKg, c.units))]);
  c.macros.forEach((m) => rows.push(['Macros', m.label, m.hit + ' of ' + m.logged + ' days on target']));
  const t = c.training; rows.push(['Training', 'Sessions', t.sessions], ['Training', 'Sets', t.sets], ['Training', 'Volume (' + u + ')', Math.round(weightOut(t.volumeKg, c.units))]);
  t.prs.forEach((p) => rows.push(['Personal best', p.name, r1(weightOut(p.weightKg, c.units)) + ' ' + u + ' x ' + p.reps + ' (' + p.date + ')']));
  rows.push(['Cardio', 'Minutes', c.cardio.minutes]); c.cardio.byType.forEach((x) => rows.push(['Cardio', x.label, x.minutes])); rows.push(['Steps', 'Total', c.cardio.steps]);
  c.checklist.forEach((i) => rows.push(['Checklist', i.name + (i.amount ? ' (' + i.amount + ')' : ''), i.ticked + ' of ' + i.of + ' days']));
  c.notes.forEach((x) => rows.push(['Note', x.date, x.text])); if (c.note) rows.push(['Note', 'Check-in', c.note]);
  return rows.map((r) => r.map(q).join(',')).join('\n') + '\n';
}

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
/** A clean printable page (no app chrome) for "Save as PDF". Photos appear only when c.photos has some. */
export function toHtml(c) {
  const u = wUnit(c.units), wt = c.weight, li = (arr) => '<ul>' + arr.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>';
  const sec = (h, body) => '<h2>' + esc(h) + '</h2>' + body;
  const parts = [
    sec('Weight', li([wt.weighIns + ' weigh-in' + (wt.weighIns === 1 ? '' : 's'), ...(wt.avgKg != null ? ['7-day average: ' + r1(weightOut(wt.avgKg, c.units)) + ' ' + u] : []), ...(wt.diffKg != null ? ['Change vs last week: ' + (r1(weightOut(wt.avgKg, c.units) - weightOut(wt.lastAvgKg, c.units))) + ' ' + u] : [])])),
    sec('Macros by day type', c.macros.length ? li(c.macros.map((m) => m.label + ': ' + m.hit + ' of ' + m.logged + ' days on target')) : '<p>No food logged this week.</p>'),
    sec('Training', li([c.training.sessions + ' sessions, ' + c.training.sets + ' sets, ' + Math.round(weightOut(c.training.volumeKg, c.units)) + ' ' + u + ' total volume', ...c.training.prs.map((p) => 'Personal best: ' + p.name + ' ' + r1(weightOut(p.weightKg, c.units)) + ' ' + u + ' x ' + p.reps)])),
    sec('Cardio and steps', li([c.cardio.minutes + ' cardio minutes', ...c.cardio.byType.map((x) => x.label + ': ' + x.minutes + ' min'), c.cardio.steps.toLocaleString('en-US') + ' steps'])),
    c.checklist.length ? sec('Checklist', li(c.checklist.map((i) => i.name + (i.amount ? ' (' + i.amount + ')' : '') + ': ' + i.ticked + ' of ' + i.of + ' days'))) : '',
    c.notes.length || c.note ? sec('Notes', li([...c.notes.map((x) => fmtShort(x.date) + ': ' + x.text), ...(c.note ? [c.note] : [])])) : '',
    c.photos.length ? sec('Progress photos', c.photos.map((p) => '<figure><img src="' + esc(p.dataUrl) + '" alt="Progress photo, ' + esc(p.date) + '" style="max-width:45%"><figcaption>' + esc(p.date) + '</figcaption></figure>').join('')) : '',
  ];
  return '<!doctype html><html><head><meta charset="utf-8"><title>Weekly check-in</title><style>body{font:15px/1.5 Inter, system-ui, -apple-system, Roboto, sans-serif;margin:24px;color:#222}h1{font-size:22px}h2{font-size:16px;margin:18px 0 4px;border-bottom:1px solid #ccc}ul{margin:4px 0;padding-left:20px}figure{display:inline-block;margin:6px}</style></head><body><h1>Weekly check-in</h1><p>' + esc(c.from) + ' to ' + esc(c.to) + '</p>' + parts.join('') + '<p style="color:#777;font-size:12px">Made on this phone with Kindstart. Nothing was uploaded.</p></body></html>';
}
