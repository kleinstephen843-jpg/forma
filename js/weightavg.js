// E4.4: 7-day average weight. Pure helpers, all in kg. Days with no weigh-in are skipped, never counted as zero.
const DAY = 86400000;
const tm = (ds) => new Date(ds + 'T12:00:00').getTime();
const ok = (w) => w && typeof w.date === 'string' && Number.isFinite(+w.kg) && +w.kg > 0;
const dayStr = (ms) => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/** Average of the weigh-ins in the `days` days ending on `date` (inclusive). null when there are none. */
export function avgEndingOn(weights, date, days = 7) {
  const from = dayStr(tm(date) - (days - 1) * DAY);
  const v = (weights || []).filter((w) => ok(w) && w.date >= from && w.date <= date).map((w) => +w.kg);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/** One average per weigh-in day (the 7 days ending that day), in date order. */
export function avgSeries(weights, days = 7) {
  const list = (weights || []).filter(ok).sort((a, b) => a.date.localeCompare(b.date));
  return list.map((w) => ({ date: w.date, kg: avgEndingOn(list, w.date, days) }));
}

/** This week's average (the 7 days ending today) against the 7 days before. null unless both weeks have a weigh-in. */
export function weekVsLast(weights, today) {
  const a = avgEndingOn(weights, today, 7);
  const b = avgEndingOn(weights, dayStr(tm(today) - 7 * DAY), 7);
  return a == null || b == null ? null : { thisKg: a, lastKg: b, diffKg: a - b };
}
