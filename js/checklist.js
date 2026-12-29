// E4.6 Prep: her own daily checklist (water, sodium, supplements). Kindstart suggests no items and no amounts.
// Stored in optional `checklist` ([{ id, name, amount }]) and `checklog` ({ 'YYYY-MM-DD': [itemId, ...] }). Pure helpers, no DOM.
import { ymd, parseYmd } from './calc.js';
const okDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
/** A safe item { id, name, amount } (both her own words), or null. */
export function cleanItem(a, now = Date.now()) {
  const name = txt(a && a.name, 40);
  if (!name) return null;
  return { id: (a && typeof a.id === 'string' && a.id) || 'k' + now.toString(36) + Math.random().toString(36).slice(2, 5), name, amount: txt(a && a.amount, 30) };
}
export const itemsOf = (s) => (Array.isArray(s && s.checklist) ? s.checklist : []).map((i) => cleanItem(i)).filter(Boolean).slice(0, 30);
/** Ids ticked on a day (only ids still on her list). */
export function tickedOn(s, day) {
  const log = s && s.checklog && typeof s.checklog === 'object' ? s.checklog : {};
  const ids = new Set(itemsOf(s).map((i) => i.id));
  return (Array.isArray(log[day]) ? log[day] : []).filter((x) => ids.has(x));
}
/** Tick or untick one item for a day (mutates the store document). */
export function setTick(d, day, id, on) {
  if (!okDay(day)) return;
  if (!d.checklog || typeof d.checklog !== 'object') d.checklog = {};
  const cur = new Set(Array.isArray(d.checklog[day]) ? d.checklog[day] : []);
  if (on) cur.add(id); else cur.delete(id);
  if (cur.size) d.checklog[day] = [...cur]; else delete d.checklog[day];
}
/** The 7 days ending at `today`, oldest first: [{ day, done, total }]. Water is only ever tracked; nothing here tells anyone to drop it. */
export function sevenDays(s, today) {
  const total = itemsOf(s).length, out = [], t = parseYmd(today);
  for (let i = 6; i >= 0; i--) { const x = new Date(t); x.setDate(x.getDate() - i); const day = ymd(x); out.push({ day, done: tickedOn(s, day).length, total }); }
  return out;
}
