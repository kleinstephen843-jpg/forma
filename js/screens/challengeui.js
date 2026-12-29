// E2.5: the weekly challenge ring on Home and a small card on Progress.
import { html, useEffect } from '../lib.js';
import { store } from '../store.js';
import { challengeOn, weekStartOf, pickFor, progressFor, CHALLENGES, badgeCount } from '../challenge.js';

function useChallenge(s) {
  if (!challengeOn(s)) return null;
  const ws = weekStartOf(new Date());
  const cur = s.settings.challenge;
  const pick = cur && cur.week === ws ? cur : pickFor(s, ws);
  const pr = progressFor(s, pick);
  const won = Array.isArray(s.settings.challengeBadges) && s.settings.challengeBadges.some((b) => b.week === pick.week);
  useEffect(() => {
    if (!cur || cur.week !== ws) store.update((d) => { d.settings.challenge = pick; });
    if (pr.done && !won) store.update((d) => { d.settings.challengeBadges = [...(d.settings.challengeBadges || []), { week: pick.week, id: pick.id }]; });
  }, [ws, pr.done, won]);
  return { pick, pr, won: won || pr.done, title: CHALLENGES[pick.id].title(pick.target) };
}
const Ring = ({ pr }) => { const pct = pr.target ? pr.have / pr.target : 0, r = 16, c = 2 * Math.PI * r;
  return html`<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r=${r} fill="none" stroke="var(--line)" stroke-width="5" /><circle cx="20" cy="20" r=${r} fill="none" stroke="var(--gold)" stroke-width="5" stroke-linecap="round" stroke-dasharray=${`${c * pct} ${c}`} transform="rotate(-90 20 20)" /></svg>`; };

export function ChallengeCard({ s }) {
  const C = useChallenge(s);
  if (!C) return null;
  const { pr, won, title } = C;
  return html`<div class="card" id="challenge-card"><div class="row between" style="align-items:center;gap:12px"><${Ring} pr=${pr} />
    <div style="flex:1"><div class="eyebrow">This week's challenge</div><b>${title}</b>
      <div class="small" id="challenge-status">${won ? 'Done. Badge earned.' : `${pr.have} of ${pr.target} so far.`}</div></div></div></div>`;
}
export function ChallengeBadges({ s }) {
  const C = useChallenge(s);
  if (!C) return null;
  const n = badgeCount(s);
  return html`<div class="card" id="challenge-progress"><div class="row between u-wrap"><b class="u-nw">Weekly challenge</b><span class="small">${C.title}</span></div>
    <div class="small mt8">${C.won ? 'Done this week.' : `${C.pr.have} of ${C.pr.target} so far.`}</div>
    <div class="tiny mt8" id="challenge-badges">${n ? `Challenges won: ${n}` : 'Win one to earn your first badge. Missing a week costs nothing.'}</div></div>`;
}
