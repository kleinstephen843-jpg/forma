// "Get your 4-week plan" for people who already finished onboarding: a short quiz, then the plan
// is added to the Planner and, by default, placed on her workout days. Existing routines are never changed or removed.
import { html, useState } from '../lib.js';
import { store, uid } from '../store.js';
import { Icon, Sheet, toast, confetti } from '../ui.js';
import { DOW } from '../calc.js';
import { trackOf } from '../track.js';
import { EXERCISES } from '../data/exercises.js';
import { buildProgram, planRoutines, planHeading } from '../programs.js';
import { FOCUS, TROUBLE, minutesFor } from './onboarding.js';

const nm = (id) => (EXERCISES.find((e) => e.id === id) || {}).name || id;

export function PlanSheet({ onClose }) {
  const p0 = store.get().profile || {};
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ focuses: p0.focuses || (p0.focus ? [p0.focus] : []), trouble: p0.trouble || [], minutes: p0.minutes || 30 });
  const toggleF = (id) => setF((s) => ({ ...s, focuses: s.focuses.includes(id) ? s.focuses.filter((x) => x !== id) : [...s.focuses, id] }));
  const toggleT = (id) => setF((s) => {
    if (id === 'none') return { ...s, trouble: [] };
    return { ...s, trouble: s.trouble.includes(id) ? s.trouble.filter((x) => x !== id) : [...s.trouble, id] };
  });
  const profile = { ...p0, focus: f.focuses[0] || undefined, focuses: f.focuses.length ? [...f.focuses] : undefined, trouble: f.trouble, minutes: f.minutes };
  const prog = step === 3 ? buildProgram(profile) : null;
  const days = [...(p0.workoutDays || [])].sort();
  // Her workout days usually already point at her current routine, so by default the plan takes
  // those days over in the Planner. Her old workouts stay saved in My workouts either way.
  const busy = days.some((d) => store.get().schedule?.weekly?.[d]);
  const [useDays, setUseDays] = useState(true);

  function add() {
    const program = buildProgram(profile);
    store.update((s) => {
      s.profile = { ...s.profile, focus: profile.focus, focuses: profile.focuses, trouble: profile.trouble, minutes: profile.minutes };
      s.plan = { ...program, startedAt: Date.now() };
      const mk = planRoutines(s, program.weeks[0].workouts, uid);
      // Put the plan on her workout days (or, if she said no, only on days with nothing scheduled).
      // Routines themselves are never changed or removed.
      const weekly = { ...s.schedule.weekly };
      (s.profile.workoutDays || []).slice().sort().forEach((d, i) => {
        if (mk[i] && (useDays || !weekly[d])) weekly[d] = mk[i].id;
      });
      s.schedule = { ...s.schedule, weekly };
    });
    confetti();
    toast('Your plan is in Workouts, under Plan');
    onClose();
  }

  const opt = (on, onClick, emoji, label, sub) => html`<button class=${'option' + (on ? ' on' : '')} onClick=${onClick}>
    <span class="emoji">${emoji}</span><span class="col"><b>${label}</b>${sub && html`<span class="small">${sub}</span>`}</span>
    <span class="check"><${Icon} name="check" size=${14} stroke=${3} /></span></button>`;

  return html`<${Sheet} title=${planHeading(trackOf(p0))} onClose=${onClose}>
    ${step === 0 && html`<h3>What do you want most?</h3><p class="small" style="margin:4px 0 12px">Pick as many as you like. We’ll shape your plan around them.</p>
      ${FOCUS.map((g) => opt(f.focuses.includes(g.id), () => toggleF(g.id), g.emoji, g.label, g.sub))}`}
    ${step === 1 && html`<h3>Anything we should go easy on?</h3><p class="small" style="margin:4px 0 12px">Choose any that bother you. We’ll lean on gentler moves.</p>
      <div class="grid2 fit2">${TROUBLE.map((g) => html`<button class=${'option' + ((g.id === 'none' ? !f.trouble.length : f.trouble.includes(g.id)) ? ' on' : '')}
        style="flex-direction:column;align-items:flex-start;margin:0" onClick=${() => toggleT(g.id)}>
        <span class="emoji">${g.emoji}</span><b>${g.label}</b></button>`)}</div>`}
    ${step === 2 && html`<h3>How long each time?</h3><p class="small" style="margin:4px 0 12px">So your plan fits the time you really have.</p>
      <div class="chips">${minutesFor(trackOf(p0)).map((m) => html`<button class=${'chip' + (f.minutes === m ? ' on' : '')} style="min-width:76px;min-height:48px"
        onClick=${() => setF({ ...f, minutes: m })}>${m} min</button>`)}</div>`}
    ${step === 3 && html`<p class="small" style="margin:0 0 12px">${trackOf(p0) === 'gentle' ? 'A gentle 4-week start, shaped around your answers.' : 'Shaped around your answers.'}</p>
      <div class="u-g8 grid2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,max(6rem,34%)),1fr))">${prog.weeks.map((w) => html`<div class=${'card' + (w.week === 1 ? ' tint' : '')} style="padding:12px;margin:0">
        <div class="small"><b>Week ${w.week}</b></div><div class="u-mt4 small">${w.note}</div></div>`)}</div>
      <h3 style="margin:18px 0 6px">This week</h3>
      ${prog.weeks[0].workouts.map((w, i) => html`<div class="card mt8"><b>${w.name}</b>
        <div class="u-mt4 small">${w.exercises.map((x) => nm(x.exId)).join('\u00a0· ')}</div>
        <div class="tiny" style="margin-top:6px">${w.exercises.length} moves${days[i] != null && (useDays || !busy) ? '\u00a0· ' + DOW[days[i]] : ''}</div></div>`)}
      ${busy && html`<button class="list-item mt12" role="switch" aria-checked=${useDays} onClick=${() => setUseDays(!useDays)}
        style="width:100%;text-align:left;min-height:56px;background:none;border:0;border-top:1px solid var(--line);font:inherit;color:inherit">
        <span class="grow"><b>Use the plan on my workout days</b>
          <div class="small">${useDays ? 'Your current workouts stay saved in My workouts.' : 'Your days stay as they are. The plan’s workouts are saved in My workouts.'}</div></span>
        <span style=${'flex:none;width:52px;height:30px;border-radius:15px;position:relative;background:' + (useDays ? 'var(--sage)' : 'var(--line)')}>
          <span style=${'position:absolute;top:3px;width:24px;height:24px;border-radius:50%;background:#FFFFFF;left:' + (useDays ? '25px' : '3px')}></span></span>
      </button>`}`}
    <div class="mt16">
      ${step < 3
        ? html`${step < 2 && html`<button class="u-mb8 btn ghost block" onClick=${() => setStep(step + 1)}>Skip this one</button>`}
            <button class="btn block" onClick=${() => setStep(step + 1)}>Continue <${Icon} name="right" size=${18} /></button>`
        : html`<button class="btn block" onClick=${add}>Add to my planner</button>`}
      ${step > 0 && html`<button class="btn ghost block mt8" onClick=${() => setStep(step - 1)}>Back</button>`}
    </div>
  </${Sheet}>`;
}
