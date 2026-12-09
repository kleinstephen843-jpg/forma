// The "How to make it" view: ingredients, steps, tips, a Watch button, and Cook mode (one big step at a time).
import { html, useState, useEffect, useRef } from '../lib.js';
import { useStore } from '../store.js';
import { Icon, Notice } from '../ui.js';
// R12: recipe text loads on first use.
let R = null, recipesPending = null;
export const recipeNeed = (id) => { const r = (R && R.RECIPES[id]) || {}; return String([r.need, r.amounts]); };
export const loadRecipes = () => (recipesPending ||= import('../data/recipes.js').then((m) => (R = m), (e) => { recipesPending = null; throw e; }));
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
    <button class="u-mh48 btn ghost" onClick=${() => setLeft(null)}>${left > 0 ? 'Stop timer' : 'Done'}</button></div>`;
}

function CookMode({ meal, onExit }) {
  const r = R.RECIPES[meal.id]; const [i, setI] = useState(0);
  useEffect(() => keepAwake(), []);
  const last = i === r.steps.length - 1;
  return html`<div id="cook-mode">
    <div class="row between"><span class="chip sm">Step ${i + 1} of ${r.steps.length}</span><button class="u-mh48 btn ghost sm" onClick=${onExit}>Close Cook mode</button></div>
    <p id="cook-step" style="font-size:1.5rem;line-height:1.45;margin:20px 0 4px;font-weight:600">${r.steps[i]}</p>
    <${Timer} seconds=${R.stepSeconds(r.steps[i])} />
    <div class="row mt16" style="gap:10px">
      <button class="btn secondary grow" style="min-height:56px" disabled=${i === 0} onClick=${() => setI(i - 1)}>Back</button>
      <button class="btn grow" style="min-height:56px" onClick=${() => (last ? onExit() : setI(i + 1))}>${last ? 'Done: enjoy!' : 'Next'}</button>
    </div>
    <p class="tiny center mt12">Your screen stays on while Cook mode is open.</p>
  </div>`;
}

const List = ({ title, items }) => items && items.length ? html`<h3 class="mt16" style="margin-bottom:8px">${title}</h3>
  <ul style="margin:0;padding-left:22px">${items.map((n) => html`<li style="margin:6px 0">${n}</li>`)}</ul>` : null;

// R10: "Cook once, eat twice". A batch recipe points to tomorrow's meal; the leftovers meal points back to the batch.
function TwiceNote({ t, onOpen }) {
  if (!t || typeof t !== 'object' || !t.name) return null;
  const id = t.next || t.from; const where = t.slot ? ` You will find it under ${t.slot} in Meal ideas.` : '';
  return html`<div class="card tint mt16" id="recipe-twice">
    <b>${t.next ? 'Cook once, eat twice' : 'Made from leftovers'}</b>
    <p class="small" style="margin:6px 0 0">${t.next
      ? html`This recipe makes extra on purpose. Tomorrow the leftovers become <b>${t.name}</b>, with almost no work.${onOpen ? '' : where}`
      : html`This uses what you saved when you made <b>${t.name}</b>.${onOpen ? '' : where}`}</p>
    ${t.save && html`<p class="small" style="margin:6px 0 0"><b>Save tonight:</b> ${t.save}</p>`}
    ${onOpen && id && html`<button class="btn secondary block mt12" id="recipe-twice-open" style="min-height:48px;height:auto;white-space:normal" onClick=${() => onOpen(id)}>${t.next ? "See tomorrow's recipe" : 'See the recipe it comes from'}</button>`}
  </div>`;
}

function ShopButton({ meal }) {
  const [note, setNote] = useState(''); const text = R.shoppingText(meal);
  useEffect(() => { setNote(''); }, [meal.id]);
  if (!text) return null;
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;
  async function copy() {
    try { await navigator.clipboard.writeText(text); setNote('Shopping list copied. Paste it into a message or your notes.'); }
    catch { setNote('That did not copy. Press and hold the list above to select it instead.'); }
  }
  async function share() { try { await navigator.share({ text }); } catch (e) { if (!e || e.name !== 'AbortError') copy(); } }
  return html`<button class="btn secondary block mt12" id="recipe-shop" style="min-height:48px;height:auto;white-space:normal" onClick=${canShare ? share : copy}>🛒 ${canShare ? 'Share shopping list' : 'Copy shopping list'}</button>
    ${note && html`<p class="small center" role="status" id="recipe-shop-note" style="margin:8px 0 0">${note}</p>`}`;
}

/** meal: a meal idea ({ id, name, protein, calories }). onOpen(id) opens another recipe (used by "Cook once, eat twice"). */
export function RecipeView(props) {
  const [st, setSt] = useState(R ? 1 : 0);
  const go = () => { setSt(0); loadRecipes().then(() => setSt(1), () => setSt(2)); };
  useEffect(() => { if (!R) go(); }, []);
  if (R) return html`<${RecipeBody} ...${props} />`;
  if (st < 2) return html`<p class="small u-mt0" id="recipe-wait" role="status">Getting the recipe ready…</p>`;
  return html`<p class="u-mt0" id="recipe-load-err" role="alert">The recipe did not load. Check your connection, then try again.</p>
    <button class="btn block" onClick=${go}>Try again</button>
    ${props.onBack && html`<button class="btn ghost block mt8" onClick=${props.onBack}>Back to meal ideas</button>`}`;
}
function RecipeBody({ meal, label, onAdd, onBack, onOpen, cookFor }) {
  const hideN = !!useStore().settings.hideNumbers;
  const r = R.RECIPES[meal.id]; const [cook, setCook] = useState(false); const [played, setPlayed] = useState(false);
  // A recipe always opens at its top, even when she tapped a card far down the Meal ideas list (the sheet keeps its scroll position otherwise).
  const topRef = useRef(null);
  useEffect(() => { const sh = topRef.current && topRef.current.closest && topRef.current.closest('.sheet'); if (sh) sh.scrollTop = 0; }, [meal.id, cook]);
  if (!r) return null;
  const v = R.recipeVideo(meal);
  if (cook) return html`<${CookMode} meal=${meal} onExit=${() => setCook(false)} />`;
  const need = Array.isArray(r.amounts) && r.amounts.length ? r.amounts : r.need;
  return html`<div ref=${topRef}>
    <div class="row" style="gap:12px;margin-bottom:12px" id="recipe-art"><${MealArt} kind=${mealKind(meal)} size=${64} /><span class="tag">${mealKindName(mealKind(meal))}</span></div>
    <div class="row" style="gap:8px;flex-wrap:wrap" id="recipe-view">
      <span class="chip sm">⏱ ${r.time}</span>${r.serves && html`<span class="chip sm">Serves ${r.serves}</span>`}<span class="chip sm">${meal.protein} g protein</span>${!hideN && html`<span class="chip sm">${meal.calories} calories</span>`}
    </div>
    ${cookFor > 1 && html`<${Notice} kind="info"><span id="recipe-cookfor">${/^1 /.test(r.serves || '') ? `Cooking for ${cookFor}? This recipe makes one portion, so multiply every amount by ${cookFor}.` : `Cooking for ${cookFor}? This recipe serves ${r.serves || 'a set number of people'}. Adjust the amounts to match.`}</span></${Notice}>`}
    ${r.before && r.before.length ? html`<${Notice} kind="info"><b>Before you start:</b> ${r.before.join(' ')}</${Notice}>` : null}
    <${TwiceNote} t=${r.twice} onOpen=${onOpen} />
    <${List} title="What you need" items=${need} />
    <${ShopButton} meal=${meal} />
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
    <p class="tiny mt12" id="allergy-note">Kindstart does not check recipes for allergies. If you have one, please read every ingredient yourself.</p>
    ${onAdd && html`<button class="btn block mt12" onClick=${onAdd}>Add to ${label}</button>`}
    ${onBack && html`<button class="btn ghost block mt8" onClick=${onBack}>Back to meal ideas</button>`}
  </div>`;
}

// ---------- Meal pictures ----------
// LB2: a small, friendly picture for each kind of meal, drawn in code in the house style (DESIGN.md). No photos, no outside images.
// mealKind(idea) picks one of 8 kinds; MealArt draws it inside a round tile. Tested in tests/mealart.mjs.
// It lives in this file because the service-worker shell is at its 90-file limit (tests/size.mjs).

export const MEAL_KINDS = ['breakfast', 'lunch', 'dinner', 'snack', 'soup', 'bowl', 'sheetpan', 'nocook'];
const NAMES = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack', soup: 'Soup', bowl: 'Bowl', sheetpan: 'Oven tray meal', nocook: 'Salad or cold plate' };
// Meals whose kind is not simply their time of day.
const KIND = { l1: 'nocook', l16: 'nocook', l3: 'lunch', l11: 'lunch', l15: 'lunch', l4: 'soup', l9: 'soup', l13: 'soup', b1: 'bowl', b4: 'bowl', l6: 'bowl', l12: 'bowl', d6: 'bowl', d7: 'bowl', d1: 'sheetpan', d5: 'sheetpan', d8: 'sheetpan', d9: 'sheetpan', d13: 'sheetpan', d14: 'sheetpan', d10: 'bowl', d12: 'bowl',
  l17: 'bowl', l19: 'bowl', l21: 'bowl', l29: 'bowl', d19: 'bowl', d22: 'bowl', d28: 'bowl', l20: 'soup', d32: 'soup', d25: 'sheetpan', d27: 'sheetpan', d29: 'sheetpan', d31: 'sheetpan',
  l35: 'soup', l36: 'soup', l37: 'soup', l38: 'soup', d37: 'soup', d38: 'soup', d39: 'soup', d40: 'soup' };

/** Which picture a meal idea gets. Never throws; unknown meals get the lunch picture. */
export function mealKind(m) {
  if (!m) return 'lunch';
  if (KIND[m.id]) return KIND[m.id];
  if (m.slot === 'snacks') return 'snack';
  if ((m.slot === 'lunch' || m.slot === 'dinner') && (m.tags || []).includes('nocook')) return 'nocook';
  return MEAL_KINDS.includes(m.slot) ? m.slot : 'lunch';
}
export const mealKindName = (kind) => NAMES[kind] || 'Meal';

// Art colours are fixed (DESIGN.md allows hex inside art). They read on both the light and the dark tile.
const C = { cream: '#FFFDF8', line: '#D9D2C5', sage: '#4F7F6E', leaf: '#7FB092', peach: '#E39A78', tomato: '#DB7559', gold: '#F2B94B', bread: '#E8BE8E', crust: '#C9935F', steel: '#C4CBCD', steelIn: '#E6E9EA' };
const ART = {
  // toast with a fried egg
  breakfast: html`<rect x="10" y="14" width="34" height="36" rx="9" fill=${C.crust} /><rect x="13" y="17" width="28" height="30" rx="7" fill=${C.bread} />
    <ellipse cx="40" cy="38" rx="16" ry="13" fill=${C.cream} stroke=${C.line} stroke-width="1.5" /><circle cx="42" cy="37" r="6" fill=${C.gold} />`,
  // a sandwich
  lunch: html`<path d="M12 28c0-9 9-14 20-14s20 5 20 14z" fill=${C.bread} stroke=${C.crust} stroke-width="1.5" stroke-linejoin="round" />
    <path d="M9 31q4 5 8 0t8 0 8 0 8 0 8 0 6 0v3H9z" fill=${C.leaf} /><rect x="11" y="34" width="42" height="5" rx="2.5" fill=${C.tomato} />
    <rect x="10" y="39" width="44" height="4" rx="2" fill=${C.gold} /><rect x="12" y="43" width="40" height="8" rx="4" fill=${C.bread} stroke=${C.crust} stroke-width="1.5" />`,
  // a plate with a fork and a knife
  dinner: html`<circle cx="32" cy="33" r="17" fill=${C.cream} stroke=${C.line} stroke-width="2" /><circle cx="32" cy="33" r="11" fill="none" stroke=${C.line} stroke-width="1.5" />
    <rect x="25" y="29" width="14" height="8" rx="4" fill=${C.peach} /><circle cx="27" cy="27" r="3" fill=${C.leaf} /><circle cx="37" cy="39" r="3" fill=${C.leaf} />
    <path d="M7 16v9a3 3 0 0 0 6 0v-9M10 16v36" fill="none" stroke=${C.sage} stroke-width="2.5" stroke-linecap="round" />
    <path d="M56 52V16c-4 3-5 9-5 15h5" fill="none" stroke=${C.sage} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />`,
  // an apple
  snack: html`<path d="M32 22c-5-4-16-3-16 10 0 10 7 19 12 19 2 0 3-1 4-1s2 1 4 1c5 0 12-9 12-19 0-13-11-14-16-10z" fill=${C.tomato} />
    <path d="M32 22c0-4 1-7 4-9" fill="none" stroke=${C.crust} stroke-width="2.5" stroke-linecap="round" /><path d="M35 15c2-5 8-6 11-4-1 5-7 7-11 4z" fill=${C.leaf} />
    <ellipse cx="24" cy="31" rx="3" ry="5" fill=${C.cream} opacity=".45" />`,
  // a steaming bowl of soup
  soup: html`<path d="M24 20q-3-4 0-8M32 20q-3-4 0-8M40 20q-3-4 0-8" fill="none" stroke=${C.leaf} stroke-width="2.5" stroke-linecap="round" />
    <path d="M10 30h44c0 12-9 21-22 21S10 42 10 30z" fill=${C.sage} /><ellipse cx="32" cy="30" rx="22" ry="5" fill=${C.gold} />
    <circle cx="25" cy="30" r="2" fill=${C.tomato} /><circle cx="36" cy="29" r="2" fill=${C.cream} /><circle cx="42" cy="31" r="1.6" fill=${C.leaf} /><rect x="24" y="51" width="16" height="3" rx="1.5" fill=${C.sage} />`,
  // a grain bowl from above
  bowl: html`<circle cx="32" cy="32" r="22" fill=${C.sage} /><circle cx="32" cy="32" r="18" fill=${C.cream} />
    <path d="M32 32V14a18 18 0 0 1 15.6 9z" fill=${C.leaf} /><path d="M32 32l15.6-9a18 18 0 0 1 0 18z" fill=${C.peach} /><path d="M32 32l15.6 9A18 18 0 0 1 32 50z" fill=${C.gold} />
    <circle cx="22" cy="26" r="1.6" fill=${C.line} /><circle cx="20" cy="34" r="1.6" fill=${C.line} /><circle cx="25" cy="40" r="1.6" fill=${C.line} /><circle cx="26" cy="32" r="1.6" fill=${C.line} />`,
  // an oven tray with fish and vegetables
  sheetpan: html`<rect x="6" y="14" width="52" height="36" rx="8" fill=${C.steel} /><rect x="10" y="18" width="44" height="28" rx="5" fill=${C.steelIn} />
    <rect x="15" y="23" width="18" height="10" rx="5" fill=${C.peach} /><circle cx="41" cy="26" r="4" fill=${C.leaf} /><circle cx="47" cy="29" r="4" fill=${C.leaf} /><circle cx="42" cy="32" r="3.5" fill=${C.sage} />
    <circle cx="19" cy="40" r="3.5" fill=${C.gold} /><circle cx="28" cy="39" r="3.5" fill=${C.gold} /><circle cx="37" cy="41" r="3.5" fill=${C.gold} />`,
  // a bowl of salad: salads and cold plates
  nocook: html`<path d="M18 30c-4-8 2-14 8-12 1-6 10-7 12-1 6-3 12 3 8 13z" fill=${C.leaf} /><path d="M26 18c1 4 1 8 0 12M38 17c-1 5-1 9 0 13" fill="none" stroke=${C.sage} stroke-width="1.5" stroke-linecap="round" />
    <circle cx="22" cy="28" r="4" fill=${C.tomato} /><circle cx="43" cy="27" r="4" fill=${C.gold} />
    <path d="M10 30h44c0 12-9 21-22 21S10 42 10 30z" fill=${C.peach} /><rect x="24" y="51" width="16" height="3" rx="1.5" fill=${C.peach} />`,
};

/** The picture in its round tile. It is decoration: the meal's name is right beside it, so screen readers skip it. */
export function MealArt({ kind, size = 56 }) {
  const k = ART[kind] ? kind : 'lunch';
  return html`<span class="meal-art" data-kind=${k} aria-hidden="true" style=${`width:${size}px;height:${size}px`}>
    <svg viewBox="0 0 64 64" width=${Math.round(size * 0.78)} height=${Math.round(size * 0.78)} focusable="false">${ART[k]}</svg></span>`;
}
