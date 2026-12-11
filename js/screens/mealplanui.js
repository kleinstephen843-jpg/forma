// "This week's meals" (LB3): plan a few meals by day and get one shopping list to share or copy.
import { html, useState } from '../lib.js';
import { useStore, store } from '../store.js';
import { Icon, Sheet, Notice, toast } from '../ui.js';
import { filterIdeas, SLOTS } from '../mealideas.js';
import { RecipeView } from './recipeview.js';
import { RECIPE_TIME } from '../data/recipes-tags.js';
import { PLAN_DAYS, MAX_PER_DAY, dayKey, readPlan, planCount, planAdd, planRemove, planClear, planCook, MAX_COOK, shoppingList, shoppingText } from '../mealplan.js';

const backBtn = (label, onClick) => html`<button class="icon-btn plain" aria-label=${label} onClick=${onClick}><${Icon} name="left" /></button>`;

export function MealPlanSheet({ ideas, onClose }) {
  const s = useStore();
  const hideN = !!s.settings.hideNumbers;
  const [view, setView] = useState('week');       // 'week' | 'pick' | 'list' | 'recipe'
  const [open, setOpen] = useState(null);         // the planned meal whose recipe is showing (W36)
  const [day, setDay] = useState(null);
  const [slot, setSlot] = useState('dinner');
  const [q, setQ] = useState('');
  const [note, setNote] = useState(null);
  const [sure, setSure] = useState(false);
  const plan = readPlan(s, ideas);
  const count = planCount(plan);
  const today = dayKey();
  const byId = (id) => ideas.find((m) => m.id === id);
  const dayName = (k) => (PLAN_DAYS.find(([x]) => x === k) || [k, k])[1];
  // Back on the week, show the day she was working on rather than wherever the last list was scrolled to.
  const toWeek = () => { setView('week'); setQ(''); setNote(null); const d = day; setTimeout(() => { try { document.querySelector('.sheet [data-day="' + d + '"]')?.scrollIntoView({ block: 'center' }); } catch {} }, 0); };

  if (view === 'pick') {
    const found = filterIdeas(ideas, { slot, query: q }), list = found.filter((m) => !plan.days[day].includes(m.id));
    const pick = (m) => { store.update((st) => { planAdd(st, day, m.id); }); toast(`${m.name} planned for ${dayName(day)}`); toWeek(); };
    return html`<${Sheet} title=${'A meal for ' + dayName(day)} onClose=${onClose} right=${backBtn('Back to this week', toWeek)}>
      <p class="small u-mt0">Tap a meal to plan it for ${dayName(day)}. Dinners show first; tap Breakfast, Lunch or Snacks to see those.</p>
      <div class="input-unit mt12"><input class="input" id="plan-search" type="text" enterkeyhint="search" autocomplete="off" aria-label="Search meals by name or food" placeholder="Search meals" value=${q} onInput=${(e) => setQ(e.target.value)} /><em><${Icon} name="search" size=${18} /></em></div>
      ${!q.trim() && html`<div class="u-mb8 chips mt12" role="group" aria-label="Which meal">${SLOTS.map(([id, l]) => html`<button class=${'chip sm' + (slot === id ? ' on' : '')} aria-pressed=${slot === id} onClick=${() => setSlot(id)}>${l}</button>`)}</div>`}
      <div id="plan-pick-list">
      ${found.close && list.length > 0 && html`<p class="small mt12" id="plan-close" role="status" style="margin-bottom:0">No exact match. These are the closest.</p>`}
      ${list.length === 0 && html`<div class="card flat mt12 center"><p style="margin:0">No meals match that. Try another word.</p></div>`}
      ${list.map((m) => html`<button class="card row mt12 plan-pick" key=${m.id} data-pick=${m.id} style="width:100%;text-align:left;padding:14px 16px;gap:12px;min-height:56px" aria-label=${'Plan ' + m.name + ' for ' + dayName(day)} onClick=${() => pick(m)}>
        <span class="grow col" style="min-width:0"><b style="font-size:1.0625rem">${m.name}</b><span class="tiny">${m.protein} g protein${hideN ? '' : ` · ${m.calories} calories`}</span></span>
        <${Icon} name="plus" size=${20} /></button>`)}
      </div>
    </${Sheet}>`;
  }

  if (view === 'recipe' && open) {
    // W36: a planned meal opens its recipe, so she can cook from the plan without hunting for the meal again.
    return html`<${Sheet} title=${open.name} onClose=${onClose} right=${backBtn('Back to this week', toWeek)}>
      <${RecipeView} meal=${open} cookFor=${plan.cook} onOpen=${(id) => { const m = byId(id); if (m) setOpen(m); }} />
      <button class="u-mh48 btn ghost block mt16" id="plan-recipe-back" onClick=${toWeek}>Back to this week</button>
    </${Sheet}>`;
  }

  if (view === 'list') {
    const list = shoppingList(plan, ideas);
    const text = shoppingText(list, count, plan.cook);
    const canShare = typeof navigator !== 'undefined' && !!navigator.share;
    async function copy() {
      try { await navigator.clipboard.writeText(text); setNote('Copied. Paste it into a message or your notes.'); }
      catch { setNote('That did not copy. Press and hold the list to select it instead.'); }
    }
    async function share() {
      try { await navigator.share({ text }); } catch (e) { if (!e || e.name !== 'AbortError') copy(); }
    }
    return html`<${Sheet} title="Shopping list" onClose=${onClose} right=${backBtn('Back to this week', toWeek)}>
      <p class="small u-mt0">Everything for your ${count} planned ${count === 1 ? 'meal' : 'meals'}, added together. Check what you already have at home before you shop.</p>
      <ul id="plan-list" class="card mt12" style="list-style:none;margin:0;padding:6px 18px;user-select:text;-webkit-user-select:text">
        ${list.map((r, i) => html`<li key=${r.name} style=${'padding:12px 0' + (i ? ';border-top:1px solid var(--line)' : '')}><b>${r.name}</b><div class="small">${r.amount}${r.meals > 1 ? ' · in ' + r.meals + ' meals' : ''}</div></li>`)}
      </ul>
      <p class="tiny mt12">${plan.cook > 1 ? `Amounts are for ${plan.cook} people and are a guide.` : 'Amounts are for one person and are a guide.'} Meat and fish are listed as cooked weight, so buy a little more raw. Rice, pasta and other grains are listed cooked too: about half that much dry is plenty.</p>
      ${note && html`<${Notice} kind="info"><span role="status" id="plan-note">${note}</span></${Notice}>`}
      ${canShare
        ? html`<button class="u-mh48 btn block mt12" id="plan-share" onClick=${share}>Share list</button><button class="u-mh48 btn secondary block mt12" id="plan-copy" onClick=${copy}>Copy list</button>`
        : html`<button class="u-mh48 btn block mt12" id="plan-copy" onClick=${copy}>Copy list</button>`}
    </${Sheet}>`;
  }

  return html`<${Sheet} title="This week's meals" onClose=${onClose}>
    <p class="small u-mt0">Pick a few meals for the week. You will get one shopping list for all of them.</p>
    <div class="card mt12" role="group" aria-label="Cooking for"><b>Cooking for</b>
      <div class="chips mt8">${[1, 2, 3, 4].map((n) => html`<button class=${'chip' + (plan.cook === n ? ' on' : '')} style="min-height:48px;min-width:48px" aria-pressed=${plan.cook === n} aria-label=${n === 1 ? 'Cooking for 1 person' : `Cooking for ${n} people`} onClick=${() => store.update((st) => { planCook(st, n); })}>${n}</button>`)}</div>
      <div class="tiny mt8">${plan.cook > 1 ? `The shopping list is for ${plan.cook} people, and recipes remind you to scale up. Your food diary still logs one portion.` : 'The shopping list is for one person. Pick more if you cook for others.'}</div></div>
    ${count > 0
      ? html`<button class="u-mh48 btn block mt12" id="plan-list-open" onClick=${() => { setNote(null); setView('list'); }}>Shopping list for ${count} ${count === 1 ? 'meal' : 'meals'}</button>`
      : html`<${Notice} kind="info"><span id="plan-empty">Nothing planned yet. Tap “Add a meal” under any day to begin.</span></${Notice}>`}
    ${PLAN_DAYS.map(([k, name]) => html`<section class="card mt12" key=${k} data-day=${k} aria-label=${name}>
      <h3 style="margin:0 0 4px">${name}${k === today ? html` <span class="tiny" style="font-weight:600">· Today</span>` : null}</h3>
      ${plan.days[k].length === 0 && html`<div class="tiny">Nothing planned</div>`}
      ${plan.days[k].map((id) => { const m = byId(id); return html`<div class="row between plan-meal" key=${id} data-planned=${id} style="gap:8px;padding:6px 0;align-items:center">
        ${RECIPE_TIME[id]
          ? html`<button class="grow col plan-recipe" style="min-width:0;min-height:48px;text-align:left;background:none;border:0;padding:0;color:inherit;font:inherit;justify-content:center" aria-label=${'How to make ' + m.name} onClick=${() => { setDay(k); setOpen(m); setView('recipe'); }}><b>${m.name}</b><span class="tiny">${m.protein} g protein${hideN ? '' : ` · ${m.calories} calories`}</span><span class="tiny" style="color:var(--sage-d);font-weight:600">See the recipe ›</span></button>`
          : html`<span class="grow col" style="min-width:0"><b>${m.name}</b><span class="tiny">${m.protein} g protein${hideN ? '' : ` · ${m.calories} calories`}</span></span>`}
        <button class="icon-btn plain" style="min-width:48px;min-height:48px" aria-label=${'Remove ' + m.name + ' from ' + name} onClick=${() => store.update((st) => { planRemove(st, k, id); })}><${Icon} name="x" size=${20} /></button></div>`; })}
      ${plan.days[k].length < MAX_PER_DAY && html`<button class="u-mh48 btn secondary block mt8 plan-add" aria-label=${'Add a meal for ' + name} onClick=${() => { setDay(k); setSure(false); setView('pick'); }}>＋ Add a meal</button>`}
    </section>`)}
    ${count > 0 && html`<button class="u-mh48 btn ghost block mt16" id="plan-clear" onClick=${() => { if (!sure) { setSure(true); return; } store.update((st) => { planClear(st); }); setSure(false); toast('Week cleared'); }}>${sure ? 'Tap again to clear every day' : 'Clear the week'}</button>`}
  </${Sheet}>`;
}
