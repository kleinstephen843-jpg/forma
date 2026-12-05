// The "How to make it" view: ingredients, steps, tips, a Watch button, and Cook mode (one big step at a time).
import { html, useState, useEffect, useRef } from '../lib.js';
import { Icon, Notice } from '../ui.js';
import { RECIPES, recipeVideo, stepSeconds } from '../data/recipes.js';
import { keepAwake, chime, unlockAudio } from '../awake.js';

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

function Timer({ seconds }) {
  const [left, setLeft] = useState(null); // null = not started
  const end = useRef(0);
  useEffect(() => { setLeft(null); }, [seconds]);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((end.current - Date.now()) / 1000));
      setLeft(l); if (l === 0) chime();
    }, 500);
    return () => clearInterval(t);
  }, [left === null, left === 0]);
  if (!seconds) return null;
  const start = () => { unlockAudio(); end.current = Date.now() + seconds * 1000; setLeft(seconds); };
  if (left === null) return html`<button class="btn secondary block mt16" style="min-height:56px" onClick=${start}>⏱ Start ${fmt(seconds)} timer</button>`;
  return html`<div class="card mt16 center" role="timer" aria-live="off"><div style="font-size:2.5rem;font-weight:700" id="cook-timer">${left > 0 ? fmt(left) : 'Time is up'}</div>
    <button class="btn ghost" style="min-height:48px" onClick=${() => setLeft(null)}>${left > 0 ? 'Stop timer' : 'Done'}</button></div>`;
}

function CookMode({ meal, onExit }) {
  const r = RECIPES[meal.id]; const [i, setI] = useState(0);
  useEffect(() => keepAwake(), []);
  const last = i === r.steps.length - 1;
  return html`<div id="cook-mode">
    <div class="row between"><span class="chip sm">Step ${i + 1} of ${r.steps.length}</span><button class="btn ghost sm" style="min-height:48px" onClick=${onExit}>Close Cook mode</button></div>
    <p id="cook-step" style="font-size:1.5rem;line-height:1.45;margin:20px 0 4px;font-weight:600">${r.steps[i]}</p>
    <${Timer} seconds=${stepSeconds(r.steps[i])} />
    <div class="row mt16" style="gap:10px">
      <button class="btn secondary grow" style="min-height:56px" disabled=${i === 0} onClick=${() => setI(i - 1)}>Back</button>
      <button class="btn grow" style="min-height:56px" onClick=${() => (last ? onExit() : setI(i + 1))}>${last ? 'Done: enjoy!' : 'Next'}</button>
    </div>
    <p class="tiny center mt12">Your screen stays on while Cook mode is open.</p>
  </div>`;
}

const List = ({ title, items }) => items && items.length ? html`<h3 class="mt16" style="margin-bottom:8px">${title}</h3>
  <ul style="margin:0;padding-left:22px">${items.map((n) => html`<li style="margin:6px 0">${n}</li>`)}</ul>` : null;

/** meal: a meal idea ({ id, name, protein, calories }). */
export function RecipeView({ meal, label, onAdd, onBack }) {
  const r = RECIPES[meal.id]; const [cook, setCook] = useState(false); const [played, setPlayed] = useState(false);
  if (!r) return null;
  const v = recipeVideo(meal);
  if (cook) return html`<${CookMode} meal=${meal} onExit=${() => setCook(false)} />`;
  const need = Array.isArray(r.amounts) && r.amounts.length ? r.amounts : r.need;
  return html`<div>
    <div class="row" style="gap:8px;flex-wrap:wrap" id="recipe-view">
      <span class="chip sm">⏱ ${r.time}</span>${r.serves && html`<span class="chip sm">Serves ${r.serves}</span>`}<span class="chip sm">${meal.protein} g protein</span><span class="chip sm">${meal.calories} calories</span>
    </div>
    ${r.before && r.before.length ? html`<${Notice} kind="info"><b>Before you start:</b> ${r.before.join(' ')}</${Notice}>` : null}
    <${List} title="What you need" items=${need} />
    <button class="btn secondary block mt16" id="cook-start" style="min-height:56px" onClick=${() => setCook(true)}>👩‍🍳 Cook mode: one step at a time</button>
    <h3 class="mt16" style="margin-bottom:8px">Step by step</h3>
    <ol style="margin:0;padding-left:0;list-style:none">${r.steps.map((st, i) => html`<li class="row" style="align-items:flex-start;gap:12px;margin:0 0 14px">
      <span style="flex:none;width:32px;height:32px;border-radius:50%;background:var(--sage);color:#fff;display:grid;place-items:center;font-weight:700">${i + 1}</span>
      <span style="font-size:1.0625rem;line-height:1.5;padding-top:3px">${st}</span></li>`)}</ol>
    ${r.tip && html`<${Notice} kind="info">${r.tip}</${Notice}>`}
    ${r.mistakes && r.mistakes.length ? html`<h3 class="mt16" style="margin-bottom:8px">Common mistakes</h3><ul style="margin:0;padding-left:22px">${r.mistakes.map((m) => html`<li style="margin:6px 0"><b>${m.wrong}</b> ${m.fix}</li>`)}</ul>` : null}
    <${List} title="Easy swaps" items=${r.swaps} />
    ${r.keep && html`<h3 class="mt16" style="margin-bottom:8px">Keeping leftovers</h3><p style="margin:0">${r.keep}</p>`}
    ${v.kind === 'file'
      ? html`<video id="recipe-file" class="mt16" style="width:100%;border-radius:14px;background:#000" controls playsinline preload="none" poster=${v.poster || null} src=${v.url} aria-label=${'Video: how to make ' + meal.name}></video>`
      : html`<a class="btn secondary block mt16" id="recipe-video" href=${v.url} target="_blank" rel="noopener" style="min-height:56px;height:auto;white-space:normal;text-align:center"><span style="flex:none;display:inline-flex;margin-right:8px"><${Icon} name="video" size=${20} /></span><span>${v.label}</span></a>
        <p class="tiny center" style="margin-top:6px">${v.note}</p>`}
    ${onAdd && html`<button class="btn block mt12" onClick=${onAdd}>Add to ${label}</button>`}
    ${onBack && html`<button class="btn ghost block mt8" onClick=${onBack}>Back to meal ideas</button>`}
  </div>`;
}
