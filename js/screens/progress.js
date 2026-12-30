// PROGRESS screen.
import { html, useState, useEffect, useRef } from '../lib.js';
import { useStore, store, uid } from '../store.js';
import { nav } from '../nav.js';
import { InfoTip, Empty, Art, Skeleton, Icon, Sheet, NumInput, toast, Seg, Confirm, Notice } from '../ui.js';
import { cleanText } from '../clean.js';
import { LineChart, BarChart, bigText } from '../charts.js';
import {
  ymd, parseYmd, addDays, histDay, fmtShort as fS, fmtDate as fD, startOfWeek, MONTHS, DOW, currentTargets, dayTotals,
  weightOut, weightIn, wUnit, lenOut, lenIn, lUnit, personalRecords, activeWeeksStreak, round1,
  strengthHighlights, photoPair, sinceStarted, bestWeek, lbToKg, POSES, poseName, lastOfPose, posePhotos, fourWeekPair,
} from '../calc.js';
// A date keeps its day number on the line of its month.
const nb = (f) => (x) => f(x).replace(/ (?=\d+$)/, '\u00a0'), fmtShort = nb(fS), fmtDate = nb(fD);
import { goalSentence, validGoalKg, passedGoal } from '../goalweight.js';
// LB4 W9: range buttons say "1 month"; "1M" only where the words cannot fit.
const rangeOptions = () => { let short = false; try { short = parseFloat(getComputedStyle(document.documentElement).fontSize) * 20 > innerWidth; } catch {}
  return [{ id: '30', label: short ? '1M' : '1 month' }, { id: '90', label: short ? '3M' : '3 months' }, { id: '365', label: short ? '1Y' : '1 year' }, { id: 'all', label: 'All' }]; };
import { CapableTrend } from './capableui.js';
import { resultsFor } from '../results.js';
import { MomentsLog } from './momentsui.js';
import { RecapRow } from './recapui.js';
import { putPhoto, getPhoto, delPhoto } from '../photos.js';
import { queuePhotoDelete } from '../photosync.js';
import { account } from '../account.js';
import { shrinkImage } from '../ai.js';
import { StepsWeek } from './healthui.js';
import { milestonesFor, earnedMilestones } from '../milestones.js';
import { confetti } from '../ui.js';
import { trackOf } from '../track.js';
import { badgeTitle } from '../names.js';
import { avgEndingOn } from '../weightavg.js';
import { MEASURES, measureKeys, shownKeys, series, changeSince } from '../measures.js';
import { e1rmHistory, weeklyHardSets, SET_TARGET } from '../lifts.js';
import { GROUPS, byId as exById } from '../data/exercises.js';
import { LevelCard } from './levelui.js';
import { ChallengeBadges } from './challengeui.js';
import { RecoveryTrend } from './recoveryui.js';
import { weekSummary, drawWeekCard, shareWeekCard } from '../weekcard.js';

// Saved data is a new object after each change.
const memo = new WeakMap();
function memoFor(state, key, make) {
  let m = memo.get(state);
  if (!m) memo.set(state, (m = {}));
  return key in m ? m[key] : (m[key] = make());
}

export function Progress({ params = {} }) {
  const s = useStore();
  const units = s.profile.units;
  const [sheet, setSheet] = useState(params.open === 'weight' ? 'weight' : null);
  const [liftHist, setLiftHist] = useState(null); // E1.7: exId whose estimated 1RM history is open
  const [range, setRange] = useState('90');
  const t = currentTargets(s);
  const hideN = !!s.settings.hideNumbers;

  // weight
  const weights = [...s.weights].sort((a, b) => a.date.localeCompare(b.date));
  const cutoff = range === 'all' ? '' : ymd(addDays(new Date(), -Number(range)));
  const wShown = weights.filter((w) => w.date >= cutoff);
  const goalOn = validGoalKg(s.profile?.goalKg);
  const first = weights[0], last = weights[weights.length - 1];
  const starterW = !!(s.settings.starterDefaults && weights.length === 1 && Math.abs(last.kg - lbToKg(150)) < 0.05);
  const change = first && last ? weightOut(last.kg, units) - weightOut(first.kg, units) : 0;

  // consistency: last 8 weeks
  const wk0 = startOfWeek(new Date());
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const start = addDays(wk0, (i - 7) * 7), end = addDays(start, 7);
    const n = s.history.filter((h) => histDay(h) >= ymd(start) && histDay(h) < ymd(end)).length + (s.activities || []).filter((x) => x.date >= ymd(start) && x.date < ymd(end)).length;
    return { label: bigText() ? `${start.getMonth() + 1}/${start.getDate()}` : fmtShort(ymd(start)), full: 'Week of ' + fmtShort(ymd(start)), value: n };
  });
  const plannedPerWeek = Object.keys(s.schedule.weekly).length || null;

  // nutrition: last 14 days
  const days = Array.from({ length: 14 }, (_, i) => ymd(addDays(new Date(), i - 13)));
  const cal = days.map((d) => ({ label: DOW[parseYmd(d).getDay()][0], full: fmtDate(d), value: dayTotals(s.diary[d]).calories }));
  const prot = days.map((d) => ({ label: DOW[parseYmd(d).getDay()][0], full: fmtDate(d), value: dayTotals(s.diary[d]).protein }));
  const logged = cal.filter((c) => c.value > 0);
  const avgCal = logged.length ? Math.round(logged.reduce((a, b) => a + b.value, 0) / logged.length) : 0;
  const avgProt = logged.length ? Math.round(prot.filter((p, i) => cal[i].value > 0).reduce((a, b) => a + b.value, 0) / logged.length) : 0;

  const earned = memoFor(s, 'earned', () => earnedMilestones(s));
  const [allBadges_, setAllBadges] = useState(false);
  const allBadges = milestonesFor(s);
  const nextStreak = allBadges.find((m) => m.id.startsWith('streak-') && !earned.has(m.id));
  const shownBadges = allBadges_ ? allBadges : allBadges.filter((m) => !m.id.startsWith('streak-') || earned.has(m.id) || m === nextStreak);
  const seen = s.settings.badgesSeen || [];
  const fresh = milestonesFor(s).filter((m) => earned.has(m.id) && !seen.includes(m.id));
  useEffect(() => {
    if (!fresh.length) return;
    confetti();
    toast(fresh.length === 1 ? `New badge: ${fresh[0].title}!` : `${fresh.length} new badges. Well done!`);
    store.update((st) => { st.settings.badgesSeen = [...new Set([...(st.settings.badgesSeen || []), ...fresh.map((m) => m.id)])]; });
  }, [fresh.map((m) => m.id).join()]);

  const prs = memoFor(s, 'prs', () => Object.values(personalRecords(s.history)).filter((p) => p.weight > 0).sort((a, b) => b.date.localeCompare(a.date)));

  return html`<div class="screen">
    <div class="topbar"><div><div class="eyebrow">Progress</div><h1>Your progress</h1></div>
      <span class="tag gray" style="margin-top:8px"><${Icon} name="lock" size=${13} /> Private</span></div>

    <${YourResults} s=${s} />
    ${s.history.length === 0 && html`<button id="first-step" class="btn block mt8" style="min-height:52px" onClick=${() => nav.go('workouts')}>Start my first workout</button>`}
    <${RecapRow} s=${s} today=${ymd()} />
    <${MomentsLog} s=${s} />

    <div class="grid3 f3">
      <div class="card center" style="padding:14px 4px"><div class="stat"><div class="n">${s.history.length}</div><div class="l">Workouts</div></div></div>
      <div class="card center" style="padding:14px 4px"><div class="stat"><div class="n">${activeWeeksStreak(s)}</div><div class="l">Weeks in a row</div></div></div>
      <div class="card center" style="padding:14px 4px"><div class="stat"><div class="n">${prs.length}</div><div class="l">Personal bests</div></div></div>
    </div>

    ${weeks[7].value > 0 && html`<button class="btn secondary block mt12" style="min-height:52px" onClick=${() => setSheet('weekcard')}>Share my week</button>`}
    ${sheet === 'weekcard' && html`<${WeekCardSheet} s=${s} onClose=${() => setSheet(null)} />`}

    <!-- Badges -->
    <div class="section-title"><h2>Your badges</h2><span class="tiny">${earned.size} of ${milestonesFor(s).length}</span></div>
    <div class="badges" id="badge-grid">
      ${shownBadges.map((m) => html`<${Badge} m=${{ ...m, title: badgeTitle(m, trackOf(s.profile)) }} on=${earned.has(m.id)} />`)}
    </div>
    ${shownBadges.length < allBadges.length && html`<button class="u-mh48 link" id="badges-all" onClick=${() => setAllBadges(true)}>See all badges</button>`}

    <${SinceStarted} units=${units} />
    <${HowFar} units=${units} />
    <${CapableTrend} s=${s} />

    <!-- Weight -->
    <div class="section-title"><h2>Body weight</h2><button class="link" onClick=${() => setSheet('weight')}>+ Log</button></div>
    <div class="card">
      ${hideN ? html`<p id="nums-hidden-weight" style="margin:0">Your weight numbers are hidden. You can still log a weight, and show the numbers again in Profile.</p>` : html`      <div class="row between u-wrap">
        <div><div class="big-num">${last ? weightOut(last.kg, units) : '—'}<span class="small"> ${wUnit(units)}</span></div>
          <div class="tiny mt8">${starterW ? 'Starter number. Log your real weight when you like.' : last ? `Last logged ${fmtDate(last.date)}` : 'No entries yet'}</div></div>
        ${weights.length > 1 && html`<span class=${'tag ' + (change <= 0 ? '' : 'peach')}>${change > 0 ? '+' : ''}${round1(change)} ${wUnit(units)} since ${fmtShort(first.date)}</span>`}
      </div>
      <div class="mt12"><${Seg} value=${range} onChange=${setRange} options=${rangeOptions()} /></div>
      <div class="mt12">${wShown.length >= 2
        ? html`<${LineChart} id="wchart" points=${wShown.map((w) => ({ label: fmtShort(w.date), value: weightOut(w.kg, units) }))} unit=${' ' + wUnit(units)} target=${goalOn ? weightOut(s.profile.goalKg, units) : null} avg=${trackOf(s.profile) === 'prep' ? wShown.map((w) => weightOut(avgEndingOn(weights, w.date), units)) : null} />`
        : html`<${Empty} action="Log my weight" onAction=${() => setSheet('weight')}>Log your weight a couple of times to see a trend.<br />Once a week, same time of day, works best.<//>`}</div>
      ${trackOf(s.profile) === 'prep' && wShown.length > 0 && html`<div id="avg-legend" class="tiny mt8"><span style="display:inline-block;width:18px;border-top:3px solid var(--peach);vertical-align:middle"></span> 7-day average (days you skip are left out)</div>`}
      ${goalOn && html`<p id="goal-sentence" class="mt12" style="font-size:16px;line-height:1.45;margin-bottom:0">${goalSentence(s.profile.goalKg, weights, (kg) => `${weightOut(kg, units)} ${wUnit(units)}`)}</p>
        ${passedGoal(s.profile.goalKg, weights) && s.profile.goal && s.profile.goal !== 'maintain' && html`<button id="keep-steady" class="btn secondary block mt8" style="min-height:52px" onClick=${() => { store.update((st) => { st.profile.goal = 'maintain'; }); toast('Plan set to keep your weight steady'); }}>Keep my weight steady</button>`}
        <div class="tiny mt8"><span style="display:inline-block;width:18px;border-top:2px dashed var(--peach);vertical-align:middle"></span> Your goal: ${weightOut(s.profile.goalKg, units)} ${wUnit(units)}</div>`}`}
      <div class="row mt8" style="gap:16px;flex-wrap:wrap">
        ${!hideN && weights.length > 0 && !starterW && html`<button class="u-mh48 link" onClick=${() => setSheet('weights')}>See all entries</button>`}
        <button id="goal-btn" class="u-mh48 link" onClick=${() => setSheet('goal')}>${goalOn ? 'Change my goal' : 'Set a goal (optional)'}</button>
      </div>
    </div>

    <!-- Consistency -->
    <div class="section-title"><h2>Workout consistency</h2><span class="small">per week</span></div>
    <div class="card">
      ${weeks.some((w) => w.value > 0) ? html`<${BarChart} unit=" workouts" bars=${weeks} target=${plannedPerWeek} color="var(--sage)" overColor="var(--sage)" />` : html`<p class="small first-week-line" style="margin:4px 0">Your first week will show here.</p>`}
      ${weeks.some((w) => w.value > 0) && html`<p class="tiny" style="margin:6px 0 0">${plannedPerWeek ? `The dashed line is your plan (${plannedPerWeek} per week).` : 'Set a weekly routine in Workouts, under Plan, to see your target.'}</p>`}
    </div>

    <${StepsWeek} s=${s} />

    <!-- Nutrition -->
    <div class="section-title"><h2>Calories</h2><span class="small">last 14 days</span></div>
    <div class="card">
      ${hideN ? html`<p id="nums-hidden-cal" style="margin:0">${logged.length} ${logged.length === 1 ? 'day' : 'days'} logged in the last 14. Calorie numbers are hidden.</p>` : html`      <div class="row between u-wrap"><div><div class="tiny">Average on logged days</div><b class="u-fs125">${avgCal ? avgCal.toLocaleString() : '—'}</b><span class="small"> / ${t.calories.toLocaleString()} kcal</span></div>
        <span class="tag gray u-nw">${logged.length} days logged</span></div>
      <div class="mt12">${logged.length ? html`<${BarChart} unit=" kcal" bars=${cal} target=${t.calories} />` : html`<p class="small first-week-line" style="margin:4px 0">Your first week will show here.</p>`}</div>`}
    </div>
    <div class="section-title"><h2>Protein</h2><span class="small">last 14 days</span></div>
    <div class="card">
      <div><div class="tiny">Average on logged days</div><b class="u-fs125">${avgProt || '—'}</b><span class="small"> / ${t.protein} g</span></div>
      <div class="mt12">${logged.length ? html`<${BarChart} unit=" g" bars=${prot} target=${t.protein} color="var(--protein)" overColor="var(--protein)" />` : html`<p class="small first-week-line" style="margin:4px 0">Your first week will show here.</p>`}</div>
    </div>

    <${LevelCard} s=${s} />
    <${ChallengeBadges} s=${s} />
    <${RecoveryTrend} s=${s} today=${ymd()} />
    ${trackOf(s.profile) === 'lift' && html`<${TrainingWeek} history=${s.history} />`}

    <!-- PRs -->
    <div class="section-title"><h2>Personal bests <${InfoTip} id="pr" /></h2></div>
    <div class="card" style="padding:6px 16px">
      ${!prs.length && html`<${Empty} emoji="🏆" action="Go to Workouts" onAction=${() => nav.go('workouts')}>Enter the weight you use during workouts and your best lifts will show up here.<//>`}
      ${prs.map((p) => html`<div class="list-item"><span class="thumb" style="background:var(--gold-soft);color:var(--gold-text)"><${Icon} name="trophy" size=${20} /></span>
        <div class="grow"><b>${p.name}</b><div class="tiny">${fmtDate(p.date)}</div>${trackOf(s.profile) === 'lift' && e1rmHistory(s.history, p.exId).length > 0 && html`<button class="u-mh48 link" style="text-align:left" data-e1rm=${p.exId} onClick=${() => setLiftHist(p.exId)}>Estimated 1-rep max</button>`}</div>
        <span class="pr-badge">${weightOut(p.weight, units)} ${wUnit(units)} × ${p.reps}</span></div>`)}
    </div>

    <!-- Measurements -->
    <div class="section-title"><h2>Measurements</h2><button class="link" onClick=${() => setSheet('measure')}>+ Add</button></div>
    <${Measurements} units=${units} onAdd=${() => setSheet('measure')} />

    <!-- Photos -->
    <div class="section-title"><h2>Progress photos</h2><button class="link" onClick=${() => setSheet('photo')}>+ Add</button></div>
    <${Photos} onAdd=${() => setSheet('photo')} />
    <${PhotoCompare} />

    ${liftHist && html`<${LiftHistorySheet} exId=${liftHist} history=${s.history} units=${units} onClose=${() => setLiftHist(null)} />`}
    ${sheet === 'weight' && html`<${WeightSheet} units=${units} onClose=${() => setSheet(null)} />`}
    ${sheet === 'goal' && html`<${GoalSheet} units=${units} onClose=${() => setSheet(null)} />`}
    ${sheet === 'weights' && html`<${WeightListSheet} units=${units} onClose=${() => setSheet(null)} />`}
    ${sheet === 'measure' && html`<${MeasureSheet} units=${units} onClose=${() => setSheet(null)} />`}
    ${sheet === 'photo' && html`<${PhotoSheet} onClose=${() => setSheet(null)} />`}
  </div>`;
}

function WeightSheet({ units, onClose }) {
  const s = useStore();
  const last = [...s.weights].sort((a, b) => a.date.localeCompare(b.date)).pop();
  const [v, setV] = useState(last ? weightOut(last.kg, units) : '');
  const [date, setDate] = useState(ymd());
  const kgOk = v !== '' && weightIn(v, units) >= 25 && weightIn(v, units) <= 350;
  function save() {
    if (!kgOk || !date) return;
    store.update((st) => {
      st.weights = st.weights.filter((w) => w.date !== date);
      st.weights.push({ date, kg: Math.round(weightIn(v, units) * 1000) / 1000 });
    });
    toast('Weight logged'); onClose();
  }
  return html`<${Sheet} title="Log weight" onClose=${onClose}>
    <label class="field"><span>Weight</span><${NumInput} value=${v} onChange=${setV} unit=${wUnit(units)} ariaLabel="Weight" /></label>
    <label class="field"><span>Date</span><input class="input" type="date" value=${date} max=${ymd()} onChange=${(e) => setDate(e.target.value)} /></label>
    <p class="tiny">Tip: weigh in the morning, after the bathroom, before eating. Day-to-day changes of 1–3 ${wUnit(units)} are normal water shifts.</p>
    ${v !== '' && !kgOk && html`<p class="tiny">Please enter a weight between ${Math.round(weightOut(25, units))} and ${Math.round(weightOut(350, units))} ${wUnit(units)}.</p>`}
    <button class="btn block mt8" disabled=${!kgOk || !date} onClick=${save}>Save</button>
  </${Sheet}>`;
}

function GoalSheet({ units, onClose }) {
  const s = useStore();
  const cur = validGoalKg(s.profile?.goalKg) ? weightOut(s.profile.goalKg, units) : '';
  const [v, setV] = useState(cur);
  const kg = weightIn(v, units);
  const ok = v !== '' && validGoalKg(kg);
  function save() { store.update((st) => { st.profile.goalKg = Math.round(kg * 1000) / 1000; }); toast('Goal saved'); onClose(); }
  function clear() { store.update((st) => { delete st.profile.goalKg; }); toast('Goal removed'); onClose(); }
  return html`<${Sheet} title="My goal weight" onClose=${onClose}>
    <p class="small">Completely optional. It adds a soft dotted line to your chart and one kind note. No deadline, ever.</p>
    <label class="field"><span>Goal weight</span><${NumInput} value=${v} onChange=${setV} unit=${wUnit(units)} ariaLabel="Goal weight" /></label>
    ${v !== '' && !ok && html`<p class="tiny">Please enter a weight between ${weightOut(30, units)} and ${weightOut(300, units)} ${wUnit(units)}.</p>`}
    <button class="btn block mt8" disabled=${!ok} onClick=${save}>Save goal</button>
    ${cur !== '' && html`<button class="btn secondary block mt8" style="min-height:52px" onClick=${clear}>Remove my goal</button>`}
  </${Sheet}>`;
}

function WeightListSheet({ units, onClose }) {
  const s = useStore();
  const [shown, setShown] = useState(40); // a year of weights is 100+ rows: draw 40, then more on request
  const list = [...s.weights].sort((a, b) => b.date.localeCompare(a.date));
  return html`<${Sheet} title="Weight entries" onClose=${onClose}>
    <div class="card" style="padding:4px 16px">${list.slice(0, shown).map((w) => html`<div class="list-item">
      <span class="grow">${fmtDate(w.date)}</span><b>${weightOut(w.kg, units)} ${wUnit(units)}</b>
      <button class="u-danger icon-btn plain" aria-label="Delete entry" onClick=${() => { store.update((st) => { st.weights = st.weights.filter((x) => x.date !== w.date); });
        toast('Weight entry removed', 'ok', { action: 'Undo', ms: 6000, onAction: () => store.update((st) => { if (!st.weights.some((x) => x.date === w.date)) st.weights.push({ ...w }); }) }); }}><${Icon} name="trash" size=${18} /></button>
    </div>`)}</div>
    ${list.length > shown && html`<button class="btn secondary block mt12" id="wt-more" onClick=${() => setShown((n) => n + 40)}>Show more (${list.length - shown} older)</button>`}
  </${Sheet}>`;
}

function Measurements({ units, onAdd }) {
  const s = useStore();
  const [pick, setPick] = useState(null);
  const list = s.measurements || [];
  if (!list.length) return html`<div class="card"><${Empty} emoji="📏" action="Add my first measurement" onAction=${onAdd}>Track the places you care about: waist, chest, arms, thighs and more. It is often more telling than the scale.<//></div>`;
  const keys = shownKeys(list, trackOf(s.profile));
  const sel = keys.includes(pick) ? pick : keys[0];
  const ser = sel ? series(list, sel) : [];
  return html`<div class="card" data-testid="measures">
    <div class="tiny">Latest · ${fmtDate([...list].sort((a, b) => a.date.localeCompare(b.date)).pop().date)}</div>
    ${keys.map((k) => {
      const sr = series(list, k), d = changeSince(list, k);
      const dd = d == null ? null : Math.round((lenOut(sr[sr.length - 1].cm, units) - lenOut(sr[0].cm, units)) * 10) / 10;
      return html`<button class="list-item plain" style="width:100%;background:none;border:0;font:inherit;color:inherit;text-align:left;${k === sel ? 'font-weight:600' : ''}" aria-pressed=${k === sel} data-m=${k} onClick=${() => setPick(k)}><span class="grow">${MEASURES[k]}</span><span class="row u-nw"><b>${lenOut(sr[sr.length - 1].cm, units)} ${lUnit(units)}</b>
        ${dd != null && html`<span class="tag ${dd <= 0 ? '' : 'gray'}" style="min-width:58px;justify-content:center">${dd > 0 ? '+' : ''}${dd}</span>`}</span></button>`;
    })}
    ${ser.length > 1 && html`<div class="mt12"><${LineChart} id="mchart" points=${ser.map((x) => ({ label: fmtShort(x.date), value: lenOut(x.cm, units) }))} unit=${' ' + lUnit(units)} /></div>
      <p class="tiny">${MEASURES[sel]}: change since ${fmtDate(ser[0].date)}.</p>`}
    ${ser.length === 1 && keys.length > 0 && html`<p class="tiny">Add another reading to see ${MEASURES[sel].toLowerCase()} over time.</p>`}
  </div>`;
}
function MeasureSheet({ units, onClose }) {
  const s = useStore();
  const [f, setF] = useState({});
  const [date, setDate] = useState(ymd());
  const keys = measureKeys(trackOf(s.profile));
  const okLen = (x) => x !== '' && x !== undefined && lenIn(x, units) >= 5 && lenIn(x, units) <= 300;
  function save() {
    if (!date) return;
    const entry = { id: uid(), date };
    for (const k of keys) if (okLen(f[k])) entry[k] = Math.round(lenIn(f[k], units) * 10) / 10;
    store.update((st) => { st.measurements.push(entry); });
    toast('Measurements saved'); onClose();
  }
  return html`<${Sheet} title="Add measurements" onClose=${onClose}>
    <p class="u-mtn4 sub">Fill in any you like. Measure at the widest point, tape snug but not tight.</p>
    <div class="grid2" style="align-items:end">${keys.map((k) => html`<label class="field"><span>${MEASURES[k]}</span>
      <${NumInput} value=${f[k] ?? ''} onChange=${(v) => setF((x) => ({ ...x, [k]: v }))} unit=${lUnit(units)} ariaLabel=${MEASURES[k]} /></label>`)}</div>
    <label class="field"><span>Date</span><input class="input" type="date" value=${date} max=${ymd()} onChange=${(e) => setDate(e.target.value)} /></label>
    <button class="btn block" disabled=${!date || !keys.some((k) => okLen(f[k]))} onClick=${save}>Save</button>
  </${Sheet}>`;
}

function SinceStarted({ units }) {
  const s = useStore();
  const r = sinceStarted(s);
  if (!r) return null;
  const weeks = Math.round(r.days / 7);
  const bw = bestWeek(s);
  return html`<div class="section-title"><h2>Since you started</h2></div>
    <div class="card">
      <p style="margin:0;font-size:1.0625rem">You began on <b>${fmtDate(r.firstDate)}</b>. That's about ${weeks} weeks of showing up for yourself.</p>
      <div class="grid2 mt12">
        <div class="stat center"><div class="n">${r.workouts}</div><div class="l">${r.workouts === 1 ? 'workout' : 'workouts'}</div></div>
        <div class="stat center"><div class="n">${weeks}</div><div class="l">weeks</div></div>
      </div>
      ${bw && html`<p class="u-mb0 small mt12">🌟 Your best week so far: <b>${bw.workouts} workouts</b>, the week of ${fmtDate(bw.weekStart)}.</p>`}
      ${r.best && html`<div class="list-item mt12"><span class="thumb" style="background:var(--sage-soft);color:var(--sage)"><${Icon} name="trophy" size=${20} /></span>
        <div class="grow"><b>${r.best.name}</b><div class="tiny">${weightOut(r.best.firstKg, units)} → ${weightOut(r.best.bestKg, units)} ${wUnit(units)}</div></div>
        <span class="pr-badge">+${weightOut(r.best.gainKg, units)} ${wUnit(units)}</span></div>`}
    </div>`;
}
function HowFar({ units }) {
  const s = useStore();
  const pair = photoPair(s.photos);
  // 'Since you started' already shows her biggest lift gain.
  const wins = strengthHighlights(s.history, 4).slice(sinceStarted(s)?.best ? 1 : 0);
  if (!pair && !wins.length) return null;
  return html`<div class="section-title"><h2>Look how far you've come</h2></div>
    <div class="card">
      ${pair && html`<div class="compare">
        ${[['First', pair.first], ['Latest', pair.latest]].map(([l, p]) => html`<div><div class="ph"><${PhotoImg} id=${p.id} /></div>
          <div class="cap"><b>${l}</b><br />${fmtDate(p.date)}</div></div>`)}
      </div>
      <p class="tiny" style="margin:8px 0 0"><${Icon} name="lock" size=${13} /> Only on this phone. Never uploaded.</p>`}
      ${wins.length > 0 && html`<div class=${pair ? 'mt12' : ''}>
        <b>You've got stronger</b>
        ${wins.map((w) => html`<div class="list-item"><span class="thumb" style="background:var(--sage-soft);color:var(--sage)"><${Icon} name="trophy" size=${20} /></span>
          <div class="grow"><b>${w.name}</b><div class="tiny">${weightOut(w.firstKg, units)} → ${weightOut(w.bestKg, units)} ${wUnit(units)}</div></div>
          <span class="pr-badge">+${weightOut(w.gainKg, units)} ${wUnit(units)}</span></div>`)}
      </div>`}
    </div>`;
}
function Photos({ onAdd }) {
  const s = useStore();
  const [view, setView] = useState(null);
  if (!s.photos.length) return html`<div class="card"><${Empty} art="photo" action="Add first photo" onAction=${onAdd}>${account()?.photos ? 'Photos are backed up to your account, and private to you.' : 'Photos stay on this phone for now.'}<//></div>`;
  return html`<div class="photo-grid">
    ${[...s.photos].reverse().map((p) => html`<button class="ph" onClick=${() => setView(p)}><${PhotoImg} id=${p.id} /><span>${fmtShort(p.date)}</span></button>`)}
    ${view && html`<${PhotoView} p=${view} onClose=${() => setView(null)} />`}
  </div>`;
}
function PhotoCompare() {
  const photos = useStore().photos;
  const poses = POSES.filter((k) => posePhotos(photos, k).length >= 2);
  const [pose, setPose] = useState(null);
  const [mode, setMode] = useState('side');
  const [sel, setSel] = useState(null); // { thenId, nowId } or null = shortcut
  const [pos, setPos] = useState(50);
  const [open, setOpen] = useState(false);
  if (!poses.length) return null;
  const k = poses.includes(pose) ? pose : poses[0];
  const list = posePhotos(photos, k);
  const fw = fourWeekPair(photos, k);
  const byId = (id) => list.find((p) => p.id === id);
  const now = (sel && byId(sel.nowId)) || (fw ? fw.now : list[list.length - 1]);
  const then = (sel && byId(sel.thenId)) || (fw ? fw.then : list[0]);
  if (!open) return html`<button class="btn secondary block mt12" onClick=${() => setOpen(true)}>Compare two photos</button>`;
  const opt = (p) => html`<option value=${p.id}>${fmtShort(p.date)}</option>`;
  return html`<div class="card mt12" data-testid="photo-compare">
    <b>Then vs now</b>
    <div class="chips mt8" role="group" aria-label="Pose">${poses.map((x) => html`<button class=${'chip' + (x === k ? ' on' : '')} aria-pressed=${x === k} onClick=${() => { setPose(x); setSel(null); }}>${poseName(x)}</button>`)}</div>
    <div class="grid2 fit7 mt8">
      <label class="small">Then<select class="input" value=${then.id} onChange=${(e) => setSel({ thenId: e.target.value, nowId: now.id })}>${list.map(opt)}</select></label>
      <label class="small">Now<select class="input" value=${now.id} onChange=${(e) => setSel({ thenId: then.id, nowId: e.target.value })}>${list.map(opt)}</select></label>
    </div>
    ${fw && html`<button class="link mt8" onClick=${() => setSel(null)}>4 weeks ago vs today</button>`}
    <div class="chips mt8" role="group" aria-label="View">
      <button class=${'chip' + (mode === 'side' ? ' on' : '')} aria-pressed=${mode === 'side'} onClick=${() => setMode('side')}>Side by side</button>
      <button class=${'chip' + (mode === 'slide' ? ' on' : '')} aria-pressed=${mode === 'slide'} onClick=${() => setMode('slide')}>Slider</button></div>
    ${mode === 'side' ? html`<div class="compare mt8">${[['Then', then], ['Now', now]].map(([l, p]) => html`<div><div class="ph"><${PhotoImg} id=${p.id} /></div><div class="cap"><b>${l}</b><br />${fmtDate(p.date)}</div></div>`)}</div>`
      : html`<div class="slide-cmp mt8"><div class="ph"><${PhotoImg} id=${now.id} /></div>
        <div class="slide-top" style=${'clip-path:inset(0 ' + (100 - pos) + '% 0 0)'}><${PhotoImg} id=${then.id} /></div>
        <div class="slide-bar" style=${'left:' + pos + '%'} aria-hidden="true"></div></div>
        <input type="range" min="0" max="100" value=${pos} aria-label="Slide between then and now" style="width:100%;min-height:48px" onInput=${(e) => setPos(+e.target.value)} />
        <div class="small" style="display:flex;justify-content:space-between"><span>Then · ${fmtShort(then.date)}</span><span>Now · ${fmtShort(now.date)}</span></div>`}
    <p class="tiny" style="margin:8px 0 0"><${Icon} name="lock" size=${13} /> Only on this phone. Never uploaded or shared.</p>
    <button class="link mt8" onClick=${() => setOpen(false)}>Close</button>
  </div>`;
}
function PhotoImg({ id }) {
  const [src, setSrc] = useState(null);
  const [bad, setBad] = useState(false);
  useEffect(() => { getPhoto(id).then((v) => (typeof v === 'string' && v.startsWith('data:image') ? setSrc(v) : setBad(true))).catch(() => setBad(true)); }, [id]);
  if (bad) return html`<div class="photo-missing" role="img" aria-label="Photo unavailable" style="padding:12px;text-align:center;font-size:.875rem;color:var(--muted)"><${Art} name="photo" size=${44} /><br />Can’t open this photo</div>`;
  return src ? html`<img src=${src} alt="Progress photo" onError=${() => { setSrc(null); setBad(true); }} />` : html`<${Skeleton} h="100%" w="100%" r=${0} label="Loading photo" />`;
}
function PhotoView({ p, onClose }) {
  const [ask, setAsk] = useState(false);
  return html`<${Sheet} title=${fmtDate(p.date)} onClose=${onClose}>
    <div style="border-radius:18px;overflow:hidden"><${PhotoImg} id=${p.id} /></div>
    ${p.note && html`<p>${p.note}</p>`}
    <button class="btn danger block mt12" onClick=${() => setAsk(true)}><${Icon} name="trash" size=${18} /> Delete photo</button>
    ${ask && html`<${Confirm} title="Delete this photo?" message=${account()?.photos ? 'It will be permanently removed from this phone and your account.' : 'It will be permanently removed from this phone.'} onClose=${() => setAsk(false)}
      onConfirm=${async () => { await delPhoto(p.id).catch(() => {}); queuePhotoDelete(p.id); store.update((st) => { st.photos = st.photos.filter((x) => x.id !== p.id); }); onClose(); toast('Photo deleted'); }} />`}
  </${Sheet}>`;
}
function PhotoSheet({ onClose }) {
  const [img, setImg] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [pose, setPose] = useState('front');
  const [ghost, setGhost] = useState(true);
  const photosList = useStore().photos;
  const last = lastOfPose(photosList, pose);
  const cam = useRef(), lib = useRef();
  async function pick(e) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    try { setImg(await shrinkImage(f, 1080, 0.82)); } catch (err) { toast('That photo couldn’t be opened. Try another one from Photos.', 'error'); }
  }
  async function save() {
    setBusy(true);
    const id = 'prog-' + uid();
    try {
      await putPhoto(id, img);
      store.update((st) => { st.photos.push({ id, date: ymd(), note: cleanText(note, 120), pose }); });
      toast('Photo saved privately'); onClose();
    } catch {
      toast('Couldn’t save that photo. Your phone may be low on space, so try again after clearing some.', 'error'); setBusy(false);
    }
  }
  return html`<${Sheet} title="Progress photo" onClose=${onClose}>
    <input ref=${cam} type="file" accept="image/*" capture="user" hidden onChange=${pick} />
    <input ref=${lib} type="file" accept="image/*" hidden onChange=${pick} />
    <${Notice} kind="info">Saved only on this phone. Same spot, same light, same time of day.</${Notice}>
    <div class="row mt12" role="group" aria-label="Pose" style="gap:8px">${POSES.map((k) => html`<button class=${'chip' + (pose === k ? ' on' : '')} aria-pressed=${pose === k} onClick=${() => setPose(k)}>${poseName(k)}</button>`)}</div>
    ${img ? html`<div class="mt12 pose-wrap" style="border-radius:18px;overflow:hidden;max-height:50vh;position:relative"><img src=${img} alt="Preview" style="width:100%;object-fit:cover" />
        ${last && ghost && html`<div class="pose-ghost" aria-hidden="true"><${PhotoImg} id=${last.id} /></div>`}</div>
      ${last && html`<button class="link mt8" onClick=${() => setGhost(!ghost)}>${ghost ? 'Hide' : 'Show'} the outline of your last ${poseName(pose).toLowerCase()} photo</button>`}`
      : html`${last ? html`<div class="pose-ref mt12"><div class="ph"><${PhotoImg} id=${last.id} /></div><p class="small">Your last ${poseName(pose).toLowerCase()} photo (${fmtShort(last.date)}). Stand so you line up with it.</p></div>` : html`<p class="small mt12">No ${poseName(pose).toLowerCase()} photo yet. This one will be your starting point.</p>`}<div class="grid2 bw mt12"><button class="btn" onClick=${() => cam.current.click()}><${Icon} name="camera" size=${20} /> Camera</button>
          <button class="btn secondary" onClick=${() => lib.current.click()}><${Icon} name="image" size=${20} /> Photos</button></div>`}
    ${img && html`<label class="field mt12"><span>Note (optional)</span><input class="input" value=${note} onInput=${(e) => setNote(e.target.value)} placeholder="How are you feeling?" /></label>
      <button class="btn block" disabled=${busy} onClick=${save}>${busy ? 'Saving…' : 'Save photo'}</button>`}
  </${Sheet}>`;
}

const BADGE_ICON = {
  'first-workout': 'M-9 0h18M-12-6v12M12-6v12M-16-3v6M16-3v6',
  'ten-workouts': '',
  'first-pr': 'M-10-10h20v6a10 10 0 0 1-20 0zM0 6v6M-6 12h12',
  'food-week': 'M-10 2a10 10 0 0 0 20 0zM-4-10c0 4 8 4 8 8M0-12v4',
  'thirty-days': 'M0-11l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z',
};
function Badge({ m, on }) {
  return html`<div class=${'badge' + (on ? ' on' : '')} aria-label=${m.title + (on ? ', earned' : ', not yet. ' + m.hint)}>
    <svg viewBox="-24 -24 48 48" width="64" height="64" aria-hidden="true">
      <circle r="22" style=${on ? null : 'fill:var(--track)'} fill=${on ? m.color : '#E3E3E3'} />
      <circle r="18" fill="none" stroke="#FFFFFF" stroke-opacity=${on ? 0.55 : 0.8} stroke-width="1.5" stroke-dasharray="3 3" />
      ${m.id.startsWith('streak-') && html`<text y=${m.id.length > 9 ? 6 : 7} text-anchor="middle" font-size=${m.id.length > 9 ? 15 : 19} font-weight="700" font-family="inherit" fill=${on ? '#FFFFFF' : '#B3B3B3'}>${m.id.slice(7)}</text>`}
      ${m.id === 'ten-workouts' && html`<text y="7" text-anchor="middle" font-size="19" font-weight="700" font-family="inherit" fill=${on ? '#FFFFFF' : '#B3B3B3'}>10</text>`}
      <path d=${BADGE_ICON[m.id]} fill=${m.id === 'thirty-days' ? (on ? '#FFFFFF' : '#B3B3B3') : 'none'} stroke=${on ? '#FFFFFF' : '#B3B3B3'} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <b>${m.title}</b>
    <span class="tiny">${on ? 'Earned' : m.hint}</span>
  </div>`;
}


/** Preview and share the "My week" picture. Nothing personal on it except counts. */
function WeekCardSheet({ s, onClose }) {
  const ref = useRef(null);
  const sum = weekSummary(s);
  useEffect(() => { if (ref.current) drawWeekCard(ref.current, sum); }, []);
  const go = async () => { const r = await shareWeekCard(ref.current); if (r === 'downloaded') toast('Saved. You can post it from your photos.'); };
  return html`<${Sheet} title="My week" onClose=${onClose}>
    <canvas ref=${ref} aria-label="Your week picture" style="width:100%;max-width:320px;display:block;margin:0 auto;border-radius:16px"></canvas>
    <p class="small center mt8">Only your counts and the muscles you trained. No weight, food or photos.</p>
    <button class="btn block mt12" style="min-height:52px" onClick=${go}>Share</button>
  </${Sheet}>`;
}

/** E1.7: estimated 1-rep max per session (Epley, sets of 1 to 10 reps); the best one is the personal best. */
function LiftHistorySheet({ exId, history, units, onClose }) {
  const rows = e1rmHistory(history, exId);
  const name = history.flatMap((h) => h.exercises).find((e) => e.exId === exId)?.name || 'This lift';
  return html`<${Sheet} title=${name} onClose=${onClose}>
    <div id="e1rm-sheet">
      <p class="small">Estimated 1-rep max for each session, worked out from your best set of 1 to 10 reps. It is an estimate, not a test.</p>
      ${rows.length === 0 && html`<p class="u-ink2 mt8">Log a set of 1 to 10 reps with a weight and it will show here.</p>`}
      ${rows.slice().reverse().map((r) => html`<div class="list-item"><div class="grow"><b>${weightOut(r.kg, units)} ${wUnit(units)}</b><div class="tiny">${fmtDate(r.date)} · ${weightOut(r.weight, units)} ${wUnit(units)} × ${r.reps}</div></div>${r.best && html`<span class="pr-badge" data-best="1">Personal best</span>`}</div>`)}
    </div>
  </${Sheet}>`;
}

/** E1.8: hard sets per muscle group this week (Mon to today) against a 10 to 20 set target. */
function TrainingWeek({ history }) {
  const mon = startOfWeek(new Date());
  const rows = weeklyHardSets(history, ymd(mon), ymd(), GROUPS, exById);
  const word = { none: 'None yet', under: 'Under', on: 'On target', over: 'Over' };
  return html`<div id="training-week">
    <div class="section-title"><h2>This week’s training</h2><span class="small">hard sets</span></div>
    <div class="card">
      <p class="small" style="margin:0 0 8px">Finished sets this week for each muscle group. About ${SET_TARGET.low} to ${SET_TARGET.high} a week is a good range for most people.</p>
      ${rows.map((r) => html`<div class="mt8" data-mg=${r.id} data-status=${r.status}><div class="row between u-wrap"><b style="overflow-wrap:normal">${r.name}</b><span class="tiny u-nw" style="margin-left:auto">${r.sets} · ${word[r.status]}</span></div>
        <div style="height:8px;background:var(--line);border-radius:4px;position:relative;overflow:hidden" role="img" aria-label=${`${r.name}: ${r.sets} hard sets, ${word[r.status]}`}>
          <div style=${`height:100%;width:${Math.min(100, Math.round(r.sets / (SET_TARGET.high * 1.25) * 100))}%;background:${r.status === 'on' ? 'var(--gold)' : r.status === 'over' ? 'var(--peach)' : 'var(--muted)'}`}></div></div></div>`)}
    </div>
  </div>`;
}

/** E6.1: "Your results", tuned to the track. Each card hides until there is data. */
function YourResults({ s }) {
  const r = resultsFor(s, ymd(), s.profile.units);
  return html`<div id="your-results" data-track=${r.track}>
    <div class="section-title"><h2>Your results</h2></div>
    ${r.cards.length === 0 ? html`<div class="card" id="results-hint"><p class="small u-ink2" style="margin:0">${r.hint}</p></div>` : r.cards.map((c) => html`<div class="card mt8" data-result=${c.id}>
      <div class="row between u-wrap"><b>${c.title}</b>${c.big && html`<span class="n" style="font-weight:700;font-size:min(1.4em,10vw);overflow-wrap:normal;margin-left:auto">${c.big}</span>`}</div>
      ${c.lines.map((l) => html`<div class="small mt8">${l}</div>`)}</div>`)}
  </div>`;
}
