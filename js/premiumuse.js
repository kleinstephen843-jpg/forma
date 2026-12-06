// "Your Premium": a private, on-phone count of what a member used this month (nothing is sent anywhere). Resets each month.
import { store } from './store.js';
import { ymd } from './calc.js';

export const USE_LABELS = [
  ['scan', 'meals scanned'], ['describe', 'meals described in words'], ['label', 'labels read'], ['ask', 'questions asked'],
  ['week', 'weekly notes'], ['plan', 'plan adjustments'], ['fridge', 'new meal ideas'],
];
const month = (d = new Date()) => ymd(d).slice(0, 7);

/** Count one use (or n). Never throws: counting must not break a feature. */
export function bump(kind, n = 1) {
  try {
    store.update((s) => {
      const u = s.settings.premiumUse;
      const cur = u && u.month === month() ? u : { month: month(), counts: {} };
      cur.counts = { ...cur.counts, [kind]: (cur.counts[kind] || 0) + n };
      s.settings.premiumUse = cur;
    });
  } catch { /* ignore */ }
}
/** [{ kind, label, n }] for this month, only things she used. */
export function usageThisMonth(s, now = new Date()) {
  const u = s.settings?.premiumUse;
  if (!u || u.month !== month(now)) return [];
  return USE_LABELS.map(([kind, label]) => ({ kind, label, n: u.counts?.[kind] || 0 })).filter((x) => x.n > 0);
}
/** The note shown in the last 3 days of a free trial. Null when it does not apply. Prices are passed in, never typed here. */
export function trialNote(p, prices, now = new Date()) {
  if (!p || p.status !== 'trialing' || !p.trialEnd || p.cancelAtPeriodEnd) return null;
  const days = (p.trialEnd - now.getTime()) / 86400000;
  if (days < 0 || days > 3) return null;
  const amount = p.plan === 'year' ? `$${prices.year}/year` : `$${prices.month}/month`;
  return { key: String(p.trialEnd), endMs: p.trialEnd, amount };
}
