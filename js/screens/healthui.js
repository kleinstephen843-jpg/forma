// Apple Health on Home and in Profile (H1). Every piece returns nothing unless Apple Health is available (iPhone app, switch on).
import { html, useState } from '../lib.js';
import { useStore } from '../store.js';
import { toast, Sheet } from '../ui.js';
import { connectHealthExtras, importHealthWeight, setHealthWrite, healthAvailable, healthConnected, showHealthCard, connectHealth, hideHealthCard, disconnectHealth, setStepGoal, stepGoal, healthDay, STEP_GOALS } from '../health.js';
import { addDays, ymd, DOW, parseYmd } from '../calc.js';
import { useToday } from '../today.js';

/** One calm card, once, on Home. */
export function HealthCard() {
  const s = useStore(); const [busy, setBusy] = useState(false);
  if (!showHealthCard(s)) return null;
  const go = async () => {
    setBusy(true); const r = await connectHealth(); setBusy(false);
    if (r === 'denied') { hideHealthCard(); toast('No problem. You can connect any time in Profile.'); }
    else if (r === 'error') toast('Apple Health could not be reached. Please try again.');
  };
  return html`<div class="card tint mt12" id="health-card"><h3>Connect Apple Health</h3>
    <p class="small mt8">Kindstart can read your steps, calories burned and workouts from your iPhone or Apple Watch, so you do not have to type them. It only reads. It stays on your phone.</p>
    <div class="row mt12" style="gap:10px"><button class="btn block" style="min-height:52px" disabled=${busy} onClick=${go}>Connect</button>
    <button class="btn ghost block" style="min-height:52px" onClick=${hideHealthCard}>Not now</button></div></div>`;
}

/** "4,812 steps today" with her gentle goal. */
export function StepsToday() {
  const s = useStore(); const today = useToday();
  if (!healthConnected(s)) return null;
  const { steps } = healthDay(s, today); const goal = stepGoal(s);
  if (!steps) return html`<div class="card mt12" id="steps-today"><b>Your steps will show here</b><div class="small">As you move today, Kindstart reads them from Apple Health. Goal ${goal.toLocaleString()}.</div></div>`;
  return html`<div class="card mt12" id="steps-today"><div class="row between"><b>${steps.toLocaleString()} steps today</b><span class="small">Goal ${goal.toLocaleString()}</span></div>
    <div class="bar mt8" style="height:10px;border-radius:6px;background:var(--line);overflow:hidden"><div style=${`height:100%;width:${Math.min(100, Math.round(steps / goal * 100))}%;background:var(--sage)`}></div></div></div>`;
}

/** "Burned today: 310", information only. It never changes her calorie target. */
export function BurnedRow() {
  const s = useStore(); const today = useToday();
  if (!healthConnected(s)) return null;
  const { kcal } = healthDay(s, today); if (!kcal) return null;
  return html`<div class="row between" id="burned-today"><span class="small">Burned today</span><b>${kcal.toLocaleString()}</b></div>`;
}

/** The row and sheet in Profile. */
export function HealthProfile({ Row }) {
  const s = useStore(); const [open, setOpen] = useState(false);
  if (!healthAvailable()) return null;
  const on = healthConnected(s);
  return html`<${Row} icon="heart" label="Apple Health" value=${on ? 'Connected. Steps, calories burned and workouts' : 'Read your steps and workouts from your iPhone'} onClick=${() => setOpen(true)} />
    ${open && html`<${Sheet} title="Apple Health" onClose=${() => setOpen(false)}>
      <p>Kindstart only reads your steps, the calories you burn, and your workouts (type, time, distance). It does not read your heart rate, sleep or anything else. It writes to Apple Health only if you turn on the two choices below. Only the daily totals are kept, on this phone and in your Kindstart account backup if you have one.</p>
      ${on ? html`<label class="field mt12" style="display:block"><span style="display:block;margin-bottom:6px">Daily step goal</span>
          <select id="step-goal" style="width:100%;min-height:52px;font-size:1.0625rem" value=${stepGoal(s)} onChange=${(e) => setStepGoal(e.target.value)}>${STEP_GOALS.map((g) => html`<option value=${g} selected=${g === stepGoal(s)}>${g.toLocaleString()} steps</option>`)}</select></label>
        ${s.health?.extras
          ? html`<button class="btn ghost block mt16" style="min-height:52px" id="health-weight" onClick=${async () => { const w = await importHealthWeight(); toast(w ? 'Added your weight from Apple Health' : 'No weight found in Apple Health'); }}>Use my latest weight from Apple Health</button>
            <label class="row between mt12" style="min-height:52px"><span>Save my finished workouts to Apple Health</span><input id="health-write" type="checkbox" style="width:28px;height:28px" checked=${!!s.health?.writeOn} onChange=${(e) => setHealthWrite(e.target.checked)} /></label>`
          : html`<button class="btn ghost block mt16" style="min-height:52px" id="health-extras" onClick=${async () => { const r = await connectHealthExtras(); toast(r === 'connected' ? 'Done. You can now use your weight and save workouts.' : r === 'denied' ? 'Apple Health access was not allowed.' : 'Apple Health could not be reached right now.'); }}>Also use my weight, and save my workouts</button>`}
        <button class="btn ghost block mt16" style="min-height:52px" id="health-off" onClick=${() => { disconnectHealth(); setOpen(false); toast('Apple Health is disconnected. You can also turn it off in Settings, Health.'); }}>Disconnect Apple Health</button>`
      : html`<button class="btn block mt16" style="min-height:52px" id="health-on" onClick=${async () => { const r = await connectHealth(); if (r !== 'connected') toast(r === 'denied' ? 'Apple Health access was not allowed.' : 'Apple Health could not be reached.'); else setOpen(false); }}>Connect Apple Health</button>`}
    </${Sheet}>`}`;
}

/** Progress: steps for the last 7 days and the weekly average. */
export function StepsWeek({ s }) {
  if (!healthConnected(s)) return null;
  const now = new Date(); const days = Array.from({ length: 7 }, (_, i) => ymd(addDays(now, i - 6)));
  const rows = days.map((d) => ({ d, n: healthDay(s, d).steps })); const goal = stepGoal(s);
  const have = rows.filter((r) => r.n > 0); const avg = have.length ? Math.round(have.reduce((a, r) => a + r.n, 0) / have.length) : 0;
  const top = Math.max(goal, ...rows.map((r) => r.n));
  return html`<div class="section-title" id="steps-week"><h2>Steps</h2><span class="small">last 7 days</span></div>
    <div class="card"><div class="row between"><b>${avg.toLocaleString()} a day</b><span class="small">Goal ${goal.toLocaleString()}</span></div>
      <div class="row mt12" style="gap:6px;align-items:flex-end;height:90px">${rows.map((r) => html`<div class="col grow" style="align-items:center;justify-content:flex-end;height:100%" aria-label=${DOW[parseYmd(r.d).getDay()] + ': ' + r.n.toLocaleString() + ' steps'}>
        <div style=${`width:100%;border-radius:6px;min-height:3px;height:${Math.round(r.n / top * 100)}%;background:${r.n >= goal ? 'var(--sage)' : 'var(--peach)'}`}></div>
        <span class="tiny" style="margin-top:4px">${DOW[parseYmd(r.d).getDay()][0]}</span></div>`)}</div></div>`;
}
