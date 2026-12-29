// NUTRITION: food diary, AI photo scanner, search, manual entry, macro tracking.
import { html, useState, useEffect, useRef } from '../lib.js';
import { useStore, store, uid, emptyDay } from '../store.js';
import { nav } from '../nav.js';
import { Icon, Ring, MacroBar, Sheet, toast, Seg, NumInput, Notice, Stepper, InfoTip, Empty } from '../ui.js';
import { BarChart } from '../charts.js';
import { targetsForDay, prepOn } from '../prep.js';
import { DayTypeChip } from './prepui.js';
import { ymd, parseYmd, addDays, fmtDate, DOW, MEALS, currentTargets, dayTotals, sumItems, r0, round1 } from '../calc.js';
import { searchFoods, FOODS } from '../data/foods.js';
import { analyzeMealPhoto, shrinkImage, prepareScanPhoto } from '../ai.js';
import { labelToFood } from '../describe.js';
import { lookupBarcode, startScanning, validCode, cleanCode } from '../barcode.js';
import { isPremium, describeMeal, readLabel, freeScansNow, refreshFreeScans, onFreeScans } from '../premium.js';
import { candidatesFor, itemsFromAnswer, MAX_TEXT } from '../describe.js';
import { clampNum, cleanText, cleanMacros, servingAmount } from '../clean.js';
import { useToday } from '../today.js';
import { Paywall } from './premiumui.js';
import { putPhoto, getPhoto } from '../photos.js';
import { buildMealIdeas, loadIdeas, filterIdeas, sortForDiet, FILTERS, SLOTS } from '../mealideas.js';
import { RECIPE_TIME } from '../data/recipes-tags.js';
import { RecipeView, MealArt, mealKind, loadRecipes, recipeNeed } from './recipeview.js';
import { FridgeSheet } from './fridgeui.js';
import { scanRange } from '../scantrust.js';
import { addMyFood, updateMyFood, removeMyFood, hasMyFood, itemToFood, matchMyFoods, idOf, cleanFood, calmName } from '../myfoods.js';
import { proteinIdeas, proteinWhy, proteinHint, waterRichIdeas, lowerSaltIdeas } from '../protein.js';

const scaleItem = (base, qty) => ({
  calories: Math.round(base.calories * qty),
  protein: round1(base.protein * qty),
  carbs: round1(base.carbs * qty),
  fat: round1(base.fat * qty),
});
export function makeItem(base, qty = 1, meta = {}) {
  qty = clampNum(qty, 0.1, 50, 2, 1);
  const safe = cleanMacros(base);
  return { id: uid(), name: cleanText(base.name, 80, 'Food'), serving: cleanText(base.serving, 60, '1 serving'), qty, base: safe, ...scaleItem(safe, qty), source: 'manual', createdAt: Date.now(), ...meta };
}
/** Removes a saved meal, with an Undo that puts it back in the same place. */
function removeSaved(sm) {
  let at = 0;
  store.update((st) => { at = Math.max(0, (st.savedMeals || []).findIndex((x) => x.id === sm.id)); st.savedMeals = (st.savedMeals || []).filter((x) => x.id !== sm.id); });
  toast(`${sm.name} removed`, 'ok', { action: 'Undo', ms: 6000, onAction: () => store.update((st) => { st.savedMeals ||= []; if (!st.savedMeals.some((x) => x.id === sm.id)) st.savedMeals.splice(Math.min(at, st.savedMeals.length), 0, sm); }) });
}

function addItems(date, meal, items) {
  store.update((s) => {
    s.diary[date] ||= emptyDay();
    s.diary[date][meal].push(...items);
    for (const it of items) {
      if (it.source === 'ai-photo' || it.source === 'ai-text') continue;
      s.recentFoods = [{ name: it.name, serving: it.serving, ...it.base, ...(it.qty !== 1 ? { lastQty: it.qty } : {}) }, ...s.recentFoods.filter((r) => r.name !== it.name)].slice(0, 15);
    }
  });
}
function defaultMeal() {
  const h = new Date().getHours();
  return h < 10.5 ? 'breakfast' : h < 15 ? 'lunch' : h < 21 ? 'dinner' : 'snacks';
}

export function Nutrition({ params = {} }) {
  const s = useStore();
  const today = useToday();
  const [date, setDate] = useState(ymd());
  const prevToday = useRef(today);
  // left open past midnight: if she was looking at 'today', follow it to the new day (a day she picked by hand stays put)
  useEffect(() => { if (prevToday.current !== today) { setDate((d) => (d === prevToday.current ? today : d)); prevToday.current = today; } }, [today]);
  const [sheet, setSheet] = useState(params.open === 'scan' ? { kind: 'scan', meal: defaultMeal() } : null);
  const t = targetsForDay(s, date, currentTargets(s));
  const planned = Object.values(s.mealPlan?.days || {}).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
  useEffect(() => { const id = setTimeout(() => { if (typeof navigator !== 'undefined' && navigator.onLine === false) return; loadPlan().catch(() => {}); }, 3000); return () => clearTimeout(id); }, []);
  const day = s.diary[date] || emptyDay();
  const tot = dayTotals(day);
  const left = t.calories - tot.calories;
  const hideN = !!s.settings.hideNumbers;
  const isToday = date === today;
  const logged = MEALS.some((m) => (day[m.id] || []).length > 0);
  const prevDay = s.diary[ymd(addDays(parseYmd(date), -1))] || emptyDay();
  const prevCount = MEALS.reduce((n, m) => n + (prevDay[m.id] || []).length, 0);
  const dayWord = isToday ? 'yesterday' : 'the day before';
  const copyWholeDay = () => { for (const m of MEALS) { const pi = prevDay[m.id] || []; if (pi.length) addItems(date, m.id, pi.map(({ weighed, ...it }) => ({ ...it, id: uid(), createdAt: Date.now() }))); } toast(`Copied the food from ${dayWord}`); };
  const hint = isToday ? proteinHint(tot.protein, t.protein, new Date().getHours(), logged) : null;

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(parseYmd(date), i - 6);
    return { label: DOW[d.getDay()][0], full: fmtDate(ymd(d)), value: dayTotals(s.diary[ymd(d)]).calories, color: ymd(d) === date ? null : undefined, dim: false };
  });
  const mealColors = { breakfast: '#E3B956', lunch: '#E8AA73', dinner: '#6F6F6F', snacks: '#8F8F8F' };

  // One-handed (persona 37): swipe sideways on the diary to change day.
  const swipe = useRef(null);
  const onTs = (e) => { const t = e.touches[0]; const sc = e.target.closest && e.target.closest('input,textarea,select,[data-noswipe]'); swipe.current = !sc && t.clientX > 28 && t.clientX < innerWidth - 28 ? { x: t.clientX, y: t.clientY } : null; };
  const onTe = (e) => { const a = swipe.current; swipe.current = null; if (!a) return; const t = e.changedTouches[0]; const dx = t.clientX - a.x, dy = t.clientY - a.y;
    if (Math.abs(dx) < 80 || Math.abs(dx) < 2.5 * Math.abs(dy)) return;
    if (dx > 0) setDate(ymd(addDays(parseYmd(date), -1))); else if (!isToday) setDate(ymd(addDays(parseYmd(date), 1))); };
  return html`<div class="screen" onTouchStart=${onTs} onTouchEnd=${onTe}>
    <div class="topbar">
      <div><div class="eyebrow">Nutrition</div><h1>Food diary</h1></div>
      <button class="icon-btn soft" aria-label="Scan a meal photo" onClick=${() => setSheet({ kind: 'scan', meal: defaultMeal() })}><${Icon} name="camera" /></button>
    </div>

    <div class="row between card" style="padding:8px">
      <button class="icon-btn plain" aria-label="Previous day" onClick=${() => setDate(ymd(addDays(parseYmd(date), -1)))}><${Icon} name="left" /></button>
      <button class="col center date-btn" onClick=${() => setDate(ymd())}><b>${isToday ? 'Today' : fmtDate(date)}</b>${!isToday && html`<span class="tiny">Tap for today</span>`}</button>
      <button class="icon-btn plain" aria-label="Next day" disabled=${isToday} style=${isToday ? 'opacity:.3' : ''}
        onClick=${() => setDate(ymd(addDays(parseYmd(date), 1)))}><${Icon} name="right" /></button>
    </div>

    <div class="mt12"><${DayTypeChip} s=${s} date=${date} /></div>
    <div class="card mt12">
      ${hideN ? html`<p id="nums-hidden-nutrition" style="margin:0">${tot.calories > 0 ? 'You have logged food today. Well done.' : 'Nothing logged yet today. Add a meal when you are ready.'}</p>` : html`<div class="row u-wrap" style="gap:18px">
        <${Ring} value=${tot.calories} max=${t.calories} size=${132} stroke=${12} color=${left < 0 ? 'var(--peach)' : 'var(--sage)'}>
          <div><div class="u-fs175 big-num">${Math.abs(r0(left)).toLocaleString()}</div><div class="tiny">${left < 0 ? 'over' : 'remaining'}</div></div>
        </${Ring}>
        <div class="u-g8 col grow cal-side">
          <div class="row between"><span class="small">Target</span><b>${t.calories.toLocaleString()}</b></div>
          <div class="row between"><span class="small">Eaten</span><b>${r0(tot.calories).toLocaleString()}</b></div>
          <div class="row between"><span class="small">${left < 0 ? 'Over' : 'Remaining'}</span><b style=${`color:${left < 0 ? 'var(--peach)' : 'var(--sage-d)'}`}>${Math.abs(r0(left)).toLocaleString()}</b></div>
        </div>
      </div>`}
      <!-- calories by meal -->
      ${!hideN && html`<div class="mt16" style="display:flex;height:10px;border-radius:99px;overflow:hidden;background:var(--track)">
        ${MEALS.map((m) => {
          const c = sumItems(day[m.id]).calories;
          const w = Math.min(100, (c / Math.max(t.calories, tot.calories)) * 100);
          return w > 0 && html`<i style=${`width:${w}%;background:${mealColors[m.id]}`} title=${m.label}></i>`;
        })}
      </div>
      <div class="legend g2 mt8">${MEALS.map((m) => html`<span><i style=${`background:${mealColors[m.id]}`}></i>${m.label} ${r0(sumItems(day[m.id]).calories)}</span>`)}</div>`}
      <div class="row between mt16"><span class="small">Protein, carbs and fat</span><${InfoTip} id="macros" /></div>
      <div class="row macro-row mt8" style="gap:14px">
        <${MacroBar} label="Protein" value=${tot.protein} target=${t.protein} color="var(--protein)" />
        <${MacroBar} label="Carbs" value=${tot.carbs} target=${t.carbs} color="var(--carbs)" />
        <${MacroBar} label="Fat" value=${tot.fat} target=${t.fat} color="var(--fat)" />
      </div>
    </div>

    ${hint && html`<div class="card tint mt12"><div class="row" style="gap:12px;align-items:flex-start"><span class="u-fs15">🥚</span>
      <div class="grow"><div class="u-fw5">A gentle protein note</div><div class="u-mt4 small">${hint.text}</div>
      <button class="btn secondary sm mt8" onClick=${() => setSheet({ kind: 'ideas', meal: defaultMeal() })}>See protein ideas</button></div></div></div>`}
    ${!logged && prevCount >= (prepOn(s) ? 1 : 2) && html`<button id="copy-whole-day" class="btn secondary block tc mt12" style="min-height:52px" onClick=${copyWholeDay}>
      <${Icon} name="copy" size=${16} /> Copy all food from ${dayWord}</button>`}

    <button class="card row mt12" style="width:100%;text-align:left;padding:16px" onClick=${() => setSheet({ kind: 'ideas', meal: defaultMeal() })}>
      <span class="thumb" style="background:var(--sage-soft,#E9E9E9);font-size:1.25rem">🥚</span>
      <span class="grow col"><b>Protein ideas</b><span class="tiny">Easy foods that help you reach about ${t.protein} g</span></span>
      <${Icon} name="right" size=${18} />
    </button>

    <button class="card row mt12" id="water-rich-open" style="width:100%;text-align:left;padding:16px" onClick=${() => setSheet({ kind: 'fresh', meal: defaultMeal() })}>
      <span class="thumb" style="background:var(--sage-soft,#E9E9E9);font-size:1.25rem">🍓</span>
      <span class="grow col"><b>Fresh, light snacks</b><span class="tiny">Fruit and vegetables that fill you up gently</span></span>
      <${Icon} name="right" size=${18} />
    </button>

    <button class="card row mt12" id="lower-salt-open" style="width:100%;text-align:left;padding:16px" onClick=${() => setSheet({ kind: 'lowsalt', meal: defaultMeal() })}>
      <span class="thumb" style="background:var(--sage-soft,#E9E9E9);font-size:1.25rem">🥣</span>
      <span class="grow col"><b>Lower-salt picks</b><span class="tiny">Plain, simple foods you cook or prepare yourself</span></span>
      <${Icon} name="right" size=${18} />
    </button>

    <button class="card row mt12" style="width:100%;text-align:left;padding:16px" onClick=${() => setSheet({ kind: 'mealideas', meal: defaultMeal() })}>
      <span class="thumb" style="background:var(--sage-soft,#E9E9E9);font-size:1.25rem">🍽️</span>
      <span class="grow col"><b>Meal ideas</b><span class="tiny">Easy, filling meals. One tap adds the whole meal.</span></span>
      <${Icon} name="right" size=${18} />
    </button>

    <button class="card row mt12" id="meal-plan-open" style="width:100%;text-align:left;padding:16px" onClick=${() => setSheet({ kind: 'mealplan' })}>
      <span class="thumb" style="background:var(--sage-soft,#E9E9E9);font-size:1.25rem">🗓️</span>
      <span class="grow col"><b>This week's meals</b><span class="tiny">${planned ? planned + (planned === 1 ? ' meal' : ' meals') + ' planned. See your shopping list.' : 'Plan a few meals and get one shopping list'}</span></span>
      <${Icon} name="right" size=${18} />
    </button>

    <${WaterCard} date=${date} />

    ${MEALS.map((m) => {
      const prev = (s.diary[ymd(addDays(parseYmd(date), -1))] || emptyDay())[m.id];
      return html`<${MealCard} meal=${m} items=${day[m.id]} prevItems=${prev}
        onAdd=${() => setSheet({ kind: 'add', meal: m.id })}
        onEdit=${(item) => setSheet({ kind: 'edit', meal: m.id, item })}
        dayWord=${dayWord} onCopyPrev=${() => { addItems(date, m.id, prev.map((it) => ({ ...it, id: uid(), createdAt: Date.now() }))); toast(`Copied ${m.label.toLowerCase()} from ${dayWord}`); }}
        onSave=${() => setSheet({ kind: 'savemeal', meal: m.id })} />`;
    })}

    ${!hideN && html`<div class="section-title"><h2>Last 7 days</h2><span class="small">The dashed line is your daily target</span></div>
    <div class="card">${week.some((w) => w.value > 0) ? html`<${BarChart} unit=" kcal" bars=${week} target=${t.calories} />` : html`<p class="small first-week-line" style="margin:4px 0">Your first week will show here.</p>`}</div>`}

    ${sheet?.kind === 'add' && html`<${AddFoodSheet} date=${date} meal=${sheet.meal} onClose=${() => setSheet(null)}
      onScan=${(mode) => setSheet({ kind: 'scan', meal: sheet.meal, mode: mode === 'text' ? 'text' : 'photo' })} />`}
    ${sheet?.kind === 'scan' && html`<${ScanSheet} date=${date} meal=${sheet.meal} mode=${sheet.mode} onClose=${() => setSheet(null)}
      onManual=${() => setTimeout(() => setSheet({ kind: 'add', meal: sheet.meal }), 0)} />`}
    ${sheet?.kind === 'fresh' && html`<${FreshSheet} date=${date} meal=${sheet.meal} onClose=${() => setSheet(null)} />`}
    ${sheet?.kind === 'lowsalt' && html`<${FreshSheet} lowSalt=${true} date=${date} meal=${sheet.meal} onClose=${() => setSheet(null)} />`}
    ${sheet?.kind === 'ideas' && html`<${IdeasSheet} date=${date} meal=${sheet.meal} target=${t.protein} onClose=${() => setSheet(null)} />`}
    ${sheet?.kind === 'mealplan' && html`<${MealPlanLazy} onClose=${() => setSheet(null)} />`}
    ${sheet?.kind === 'mealideas' && html`<${MealIdeasSheet} date=${date} meal=${sheet.meal} onClose=${() => setSheet(null)} />`}
    ${sheet?.kind === 'edit' && html`<${EditItemSheet} date=${date} meal=${sheet.meal} item=${sheet.item} onClose=${() => setSheet(null)} />`}
    ${sheet?.kind === 'savemeal' && html`<${SaveMealSheet} items=${day[sheet.meal]} meal=${sheet.meal} onClose=${() => setSheet(null)} />`}
  </div>`;
}

// ---------- Water ----------
const WATER_GOAL = 8;
function WaterCard({ date }) {
  const s = useStore();
  const n = s.water?.[date] || 0;
  const set = (v) => store.update((st) => { st.water ||= {}; st.water[date] = Math.max(0, Math.min(16, v)); });
  const bump = (d) => store.update((st) => { st.water ||= {}; st.water[date] = Math.max(0, Math.min(16, (st.water[date] || 0) + d)); });
  return html`<div class="card mt12">
    <div class="row between">
      <div><h3 aria-level="2">Water</h3><div class="tiny">${n} of ${WATER_GOAL} glasses${n >= WATER_GOAL ? ' · goal reached 🎉' : ''}</div></div>
      <div class="row gap8">
        <button class="icon-btn soft" aria-label="Remove a glass" onClick=${() => bump(-1)}><${Icon} name="minus" size=${20} /></button>
        <button class="icon-btn soft" aria-label="Add a glass of water" onClick=${() => bump(1)}><${Icon} name="plus" size=${20} /></button>
      </div>
    </div>
    <div class="water-row mt12" role="group" aria-label="Glasses of water">
      ${Array.from({ length: Math.max(WATER_GOAL, n) }, (_, i) => html`<button class=${'glass' + (i < n ? ' on' : '')}
        aria-label=${`${i + 1} glass${i ? 'es' : ''}`} onClick=${() => set(i < n ? i : i + 1)}><span></span></button>`)}
    </div>
  </div>`;
}

// ---------- Saved meals ----------
function SaveMealSheet({ items, meal, onClose }) {
  const hideN = !!useStore().settings.hideNumbers;
  const label = MEALS.find((m) => m.id === meal).label;
  const [name, setName] = useState(items.length === 1 ? items[0].name : `My ${label.toLowerCase()}`);
  const tot = sumItems(items);
  function save() {
    store.update((st) => {
      st.savedMeals ||= [];
      st.savedMeals.unshift({ id: uid(), name: cleanText(name, 40, `My ${label.toLowerCase()}`), createdAt: Date.now(),
        ...(items.length && items.every((i) => i.ideaId && i.ideaId === items[0].ideaId) ? { ideaId: items[0].ideaId } : {}),
        items: items.map(({ name, serving, qty, base, source, estimated, portion }) => ({ name, serving, qty, base, source: source === 'ai-photo' || source === 'ai-text' ? 'saved-meal' : source, estimated, portion })) });
    });
    toast('Meal saved. Find it under Add food, then Meals'); onClose();
  }
  return html`<${Sheet} title="Save as a meal" onClose=${onClose}>
    <p class="u-mtn4 sub">Log all ${items.length} item${items.length > 1 ? 's' : ''} again with one tap next time.</p>
    <label class="field"><span>Meal name</span><input class="input" value=${name} onInput=${(e) => setName(e.target.value)} /></label>
    <div class="card flat" style="padding:4px 14px">${items.map((it) => html`<div class="list-item"><span class="grow">${it.name}</span>${!hideN && html`<span class="small">${r0(it.calories)} kcal</span>`}</div>`)}</div>
    ${!hideN && html`<div class="card tint mt12 row between"><span>Total</span><b>${r0(tot.calories)} kcal</b></div>`}
    <button class="btn block mt16" onClick=${save}>Save meal</button>
  </${Sheet}>`;
}

function MealCard({ meal, items, prevItems = [], dayWord = 'yesterday', onAdd, onEdit, onCopyPrev, onSave }) {
  const hideN = !!useStore().settings.hideNumbers;
  const tot = sumItems(items);
  const prevTot = sumItems(prevItems);
  const [recipe, setRecipe] = useState(null);
  const ideaIds = [...new Set(items.map((it) => it.ideaId).filter(Boolean))].filter((id) => RECIPE_TIME[id]);
  useIdeas(ideaIds.length > 0);
  const ideas = ideaIds.filter((id) => MEAL_IDEAS.some((m) => m.id === id));
  return html`<div class="card mt12">
    <div class="row" style="flex-wrap:wrap;row-gap:8px">
      <span class="thumb" style="width:40px;height:40px;border-radius:12px"><${Icon} name=${meal.icon} size=${20} /></span>
      <div class="grow" style="flex:1 1 7.5em;min-width:min(7.5em,100%)"><h3 aria-level="2">${meal.label}</h3><div class="tiny">${items.length ? `${r0(tot.protein)}g protein · ${r0(tot.carbs)}g carbs · ${r0(tot.fat)}g fat` : 'Nothing logged yet'}</div></div>
      <span class="row" style="flex:none;margin-left:auto;flex-wrap:nowrap">${!hideN && html`<span class="u-nw"><b>${r0(tot.calories)}</b> <span class="tiny">kcal</span></span>`}
      <button class="fab-add" aria-label=${'Add food to ' + meal.label} onClick=${onAdd}><${Icon} name="plus" size=${20} /></button></span>
    </div>
    ${items.length > 0 && html`<div class="mt8">${items.map((it) => html`
      <button class="u-wl list-item" onClick=${() => onEdit(it)}>
        ${it.photoId ? html`<${PhotoThumb} id=${it.photoId} />` : null}
        <div class="grow"><div class="u-fw5 clamp2">${it.name}</div>
          <div class="tiny">${it.grams ? `${it.grams} g` : `${it.qty !== 1 ? `${it.qty} × ` : ''}${it.serving}`}${it.weighed ? html` · <span class="tag" data-weighed="1" style="font-size:10.5px;padding:1px 6px">✓ Weighed</span>` : ''}${it.source === 'ai-photo' || it.source === 'ai-text' ? ' · ' : ''}${(it.source === 'ai-photo' || it.source === 'ai-text') && html`<span class="tag peach" style="font-size:10.5px;padding:1px 6px">AI estimate</span>`}</div></div>
        ${!hideN && html`<span style="font-weight:600">${r0(it.calories)}</span>`}
      </button>`)}</div>`}
    ${ideas.map((id) => html`<button class="u-mh48 btn secondary block mt8" aria-label=${'How to make ' + MEAL_IDEAS.find((m) => m.id === id).name} onClick=${() => setRecipe(id)}>👩‍🍳 How to make it</button>`)}
    ${recipe && html`<${RecipeSheet} ideaId=${recipe} onClose=${() => setRecipe(null)} />`}
    ${items.length > 0 && html`<button class="link mt8" onClick=${onSave}>☆ Save as a meal</button>`}
    ${!items.length && prevItems.length > 0 && html`<button class="btn secondary sm block tc mt12" onClick=${onCopyPrev}>
      <${Icon} name="copy" size=${16} /> Same as ${dayWord} (${prevItems.length} item${prevItems.length > 1 ? 's' : ''}${hideN ? '' : `, ${r0(prevTot.calories)} kcal`})</button>`}
  </div>`;
}

function PhotoThumb({ id }) {
  const [src, setSrc] = useState(null);
  useEffect(() => { getPhoto(id).then(setSrc).catch(() => {}); }, [id]);
  return html`<span class="thumb peach" style="width:40px;height:40px">${src ? html`<img src=${src} alt="" />` : html`<${Icon} name="image" size=${18} />`}</span>`;
}

// ---------- Add food ----------
function AddFoodSheet({ date, meal: meal0, onClose, onScan }) {
  const hideN = !!useStore().settings.hideNumbers;
  const s = useStore();
  const [meal, setMeal] = useState(meal0);
  const [mode, setMode] = useState('search');
  const [q, setQ] = useState('');
  const [typing, setTyping] = useState(false); // KK9a: while she types, the scan cards fold away so the results sit above the keyboard
  const [picked, setPicked] = useState(null);
  const [barcode, setBarcode] = useState(false);
  const [labelOpen, setLabelOpen] = useState(false);
  const [editMine, setEditMine] = useState(null);
  const [recipeFor, setRecipeFor] = useState(null);
  const [showAllMine, setShowAllMine] = useState(false);
  const mine = q ? matchMyFoods(s.myFoods || [], q) : [];
  const found = searchFoods(q, 30, false, true);
  const results = [...mine.map((f) => ({ ...f, source: 'my-food', mine: true })), ...(found.close && mine.length ? [] : found).filter((f) => !mine.some((m) => m.name === f.name && m.serving === f.serving))];
  const label = MEALS.find((m) => m.id === meal).label;

  if (barcode) {
    return html`<${BarcodeSheet} onBack=${() => setBarcode(false)} onClose=${onClose}
      onSave=${(food) => {
        store.update((st) => { st.myFoods = addMyFood(st.myFoods, food, uid); });
        addItems(date, meal, [makeItem(food, 1, { source: 'barcode' })]); toast(`Added to ${label}`); onClose();
      }} />`;
  }
  if (labelOpen) {
    return html`<${LabelSheet} onBack=${() => setLabelOpen(false)} onClose=${onClose}
      onSave=${(food) => {
        store.update((st) => { st.myFoods = addMyFood(st.myFoods, food, uid); });
        addItems(date, meal, [makeItem(food, 1, { source: 'label' })]); toast(`Added to ${label}. Saved in My foods.`); onClose();
      }} />`;
  }
  if (picked) {
    return html`<${ServingSheet} food=${picked} meal=${meal} onBack=${() => setPicked(null)}
      onSave=${(qty, extra) => { addItems(date, meal, [makeItem(picked, qty, { source: picked.source || 'database', ...(extra || {}) })]); toast(`Added to ${label}`); onClose(); }} onClose=${onClose} />`;
  }
  return html`<${Sheet} title="Add food" onClose=${onClose}>
    <div class="u-mb8 chips m4">${MEALS.map((m) => html`<button class=${'chip sm' + (meal === m.id ? ' on' : '')} onClick=${() => setMeal(m.id)}>${m.label}</button>`)}</div>
    ${!(mode === 'search' && (typing || q)) && html`<div id="scan-cards">
    <button class="card peach row" style="width:100%;text-align:left;padding:16px" onClick=${onScan}>
      <span class="thumb peach" style="background:var(--thumb-bg)"><${Icon} name="camera" /></span>
      <span class="grow col"><b>Scan a photo of your meal</b><span class="tiny">The AI makes an estimate. You check it before it’s saved.</span></span>
      <${Icon} name="right" size=${18} />
    </button>
    ${isPremium(s) && html`<button class="card row" style="width:100%;text-align:left;padding:16px;margin-top:10px" onClick=${() => onScan('text')}>
      <span class="thumb" style="background:var(--sage-soft,#E9E9E9)"><${Icon} name="sparkle" /></span>
      <span class="grow col"><b>Describe your meal</b><span class="tiny">Type or say what you ate. You check it before it’s saved.</span></span>
      <${Icon} name="right" size=${18} />
    </button>`}
    ${isPremium(s) && html`<button class="card row" style="width:100%;text-align:left;padding:16px;margin-top:10px" onClick=${() => setLabelOpen(true)}>
      <span class="thumb" style="background:var(--sage-soft,#E9E9E9)"><${Icon} name="camera" /></span>
      <span class="grow col"><b>Read a nutrition label</b><span class="tiny">Take a photo of the label. The exact numbers are saved in My foods.</span></span>
      <${Icon} name="right" size=${18} />
    </button>`}
    <button class="card row" style="width:100%;text-align:left;padding:16px;margin-top:10px" onClick=${() => setBarcode(true)}>
      <span class="thumb" style="background:var(--sage-soft,#E9E9E9)"><${Icon} name="search" /></span>
      <span class="grow col"><b>Scan a barcode</b><span class="tiny">For packaged foods. You can check the numbers before saving.</span></span>
      <${Icon} name="right" size=${18} />
    </button>
    </div>`}
    <div class="mt16"><${Seg} value=${mode} onChange=${setMode} options=${[{ id: 'search', label: 'Search' }, { id: 'meals', label: 'Meals' }, { id: 'recent', label: 'Recent' }, { id: 'manual', label: 'Manual' }]} /></div>

    ${recipeFor && html`<${RecipeSheet} ideaId=${recipeFor} onClose=${() => setRecipeFor(null)} />`}
    ${mode === 'meals' && html`<div class="card mt12" style="padding:4px 14px">
      ${!(s.savedMeals || []).length && html`<${Empty} emoji="⭐" action="Search for a food" onAction=${() => setMode('search')}>Save a meal you eat often (tap “Save as a meal” under any meal in your diary) and add it here in one tap.<//>`}
      ${(s.savedMeals || []).map((sm) => {
        const addSaved = (m, f) => { addItems(date, meal, m.items.map((it) => makeItem({ ...it.base, name: it.name, serving: it.serving }, it.qty * f, { source: 'saved-meal', estimated: it.estimated, portion: it.portion, ...(m.ideaId ? { ideaId: m.ideaId } : {}) }))); toast(`${f === 1 ? '' : 'Half of '}${m.name} added to ${label}`); onClose(); };
        const kcal = sm.items.reduce((t, it) => t + it.base.calories * it.qty, 0);
        return html`<div class="list-item">
          <button class="u-tl grow" onClick=${() => addSaved(sm, 1)}>
            <div class="u-fw5">${sm.name}</div><div class="tiny">${sm.items.length} item${sm.items.length > 1 ? 's' : ''}${hideN ? '' : ` · ${r0(kcal)} kcal`}</div></button>
          <span class="row"><button class="icon-btn plain" aria-label=${'Delete saved meal ' + sm.name} style="color:var(--muted)" onClick=${() => removeSaved(sm)}><${Icon} name="trash" size=${18} /></button>
          <button class="fab-add" aria-label=${'Add ' + sm.name} onClick=${() => addSaved(sm, 1)}><${Icon} name="plus" size=${18} /></button></span>
        </div>
        <button class="u-mh48 link" style="margin-right:16px" aria-label=${'Add half of ' + sm.name} onClick=${() => addSaved(sm, 0.5)}>Add just half</button>
        ${sm.ideaId && RECIPE_TIME[sm.ideaId] && html`<button class="u-mh48 link" aria-label=${'How to make ' + sm.name} onClick=${() => setRecipeFor(sm.ideaId)}>👩‍🍳 How to make it</button>`}`;
      })}
    </div>`}

    ${mode === 'search' && html`<div class="mt12">
      <div class="input-unit"><input class="input" aria-label="Search foods" placeholder="Search foods, e.g. “chicken”" value=${q} onInput=${(e) => { setQ(e.target.value); setTyping(true); }} onPointerDown=${() => setTyping(true)} onBlur=${() => setTimeout(() => setTyping(false), 250)} autofocus />
        <em><${Icon} name="search" size=${18} /></em></div>
      <div class="card mt12" style="padding:4px 14px">
        ${!q && (s.myFoods || []).length > 0 && html`<div class="eyebrow" style="padding:12px 0 2px" id="myfoods-title">My foods</div>
          ${(showAllMine ? s.myFoods : s.myFoods.slice(0, 5)).map((f) => html`<div class="list-item" key=${idOf(f)}>
            <button class="grow" style="text-align:left;min-height:48px" aria-label=${'Add ' + f.name} onClick=${() => setPicked({ ...f, source: 'my-food' })}>
              <div class="u-fw5">${f.name}</div><div class="tiny">${f.serving}${hideN ? '' : ` · ${r0(f.calories)} kcal`}</div></button>
            <span class="row"><button class="icon-btn plain" aria-label=${'Edit ' + f.name} onClick=${() => setEditMine(f)}><${Icon} name="edit" size=${18} /></button>
            <button class="fab-add" aria-label=${'Log ' + f.name} onClick=${() => setPicked({ ...f, source: 'my-food' })}><${Icon} name="plus" size=${18} /></button></span></div>`)}
          ${s.myFoods.length > 5 && html`<button class="u-mh48 link" onClick=${() => setShowAllMine(!showAllMine)}>${showAllMine ? 'Show fewer' : `Show all ${s.myFoods.length}`}</button>`}`}
        ${!q && (s.savedMeals || []).length > 0 && html`<div class="eyebrow" style="padding:12px 0 2px" id="saved-title">Your saved meals</div>
          ${s.savedMeals.slice(0, 3).map((sm) => html`<button class="u-wl list-item" aria-label=${'Add saved meal ' + sm.name} onClick=${() => { addItems(date, meal, sm.items.map((it) => makeItem({ ...it.base, name: it.name, serving: it.serving }, it.qty, { source: 'saved-meal', estimated: it.estimated, portion: it.portion, ...(sm.ideaId ? { ideaId: sm.ideaId } : {}) }))); toast(`${sm.name} added to ${label}`); onClose(); }}>
            <div class="grow"><div class="u-fw5">⭐ ${sm.name}</div><div class="tiny">${sm.items.length} item${sm.items.length > 1 ? 's' : ''}</div></div>
            <span class="row">${!hideN && html`<b>${r0(sm.items.reduce((t, it) => t + it.base.calories * it.qty, 0))}</b>`}<span class="fab-add"><${Icon} name="plus" size=${18} /></span></span></button>`)}`}
        ${!q && !s.recentFoods.length && html`<${Empty} art="bowl">Type to search over 1,000 foods.<//>`}
        ${!q && s.recentFoods.length > 0 && html`<div class="eyebrow" style="padding:12px 0 2px" id="recent-title">Recently logged</div>
          ${s.recentFoods.slice(0, 6).map((f) => html`<button class="u-wl list-item" onClick=${() => setPicked({ ...f, source: 'recent' })}>
            <div class="grow"><div class="u-fw5">${f.name}</div><div class="tiny">${f.serving}</div></div>
            <span class="row">${!hideN && html`<b>${r0(f.calories)}</b>`}<span class="fab-add"><${Icon} name="plus" size=${18} /></span></span></button>`)}`}
        ${q && !results.length && html`<${Empty} action="Add it by hand" onAction=${() => setMode('manual')}>No match yet. Try fewer words, or add it yourself.<//>`}
        ${found.close && !mine.length && results.length > 0 && html`<p class="small" id="food-close" role="status" style="margin:12px 0 4px">No exact match. These are the closest.</p>`}
        ${results.map((f) => html`<button class="u-wl list-item" onClick=${() => setPicked(f)}>
          <div class="grow"><div class="u-fw5">${f.name}${f.mine && html` <span class="tag" style="font-size:0.75rem">My food</span>`}</div><div class="tiny">${f.serving} · ${r0(f.protein)} g protein</div></div>
          <span class="row">${!hideN && html`<b>${f.calories}</b>`}<span class="fab-add"><${Icon} name="plus" size=${18} /></span></span></button>`)}
      </div>
      <p class="tiny mt8">Values are typical averages; brands vary.</p>
    </div>`}

    ${mode === 'recent' && html`<div class="card mt12" style="padding:4px 14px">
      ${!s.recentFoods.length && html`<${Empty} emoji="🕘" action="Search for a food" onAction=${() => setMode('search')}>Foods you add will show up here for quick logging.<//>`}
      ${s.recentFoods.map((f) => html`<button class="u-wl list-item" onClick=${() => setPicked({ ...f, source: 'recent' })}>
        <div class="grow"><div class="u-fw5">${f.name}</div><div class="tiny">${f.serving}</div></div>
        <span class="row">${!hideN && html`<b>${r0(f.calories)}</b>`}<span class="fab-add"><${Icon} name="plus" size=${18} /></span></span></button>`)}
    </div>`}

    ${mode === 'manual' && html`<${ManualForm} askKeep=${true} onSave=${(food, keep) => { if (keep) store.update((st) => { st.myFoods = addMyFood(st.myFoods, food, uid); }); addItems(date, meal, [makeItem(food, 1, { source: 'manual' })]); toast(keep ? `Added to ${label}. Saved in My foods.` : `Added to ${label}.`); onClose(); }} />
      <p class="tiny center">Untick the box for a one-off, like a restaurant meal, and it only goes in the diary.</p>`}
    ${editMine && html`<${MyFoodSheet} food=${editMine} onClose=${() => setEditMine(null)} />`}
  </${Sheet}>`;
}

// ---------- This week's meals (LB3) ----------
// The planner is fetched the first time it is opened, and quietly a moment after this screen appears.
// It stays out of the shell list (first-load size budget); once fetched it is kept for offline use.
let planMod = null;
const loadPlan = () => (planMod ? Promise.resolve(planMod) : import('./mealplanui.js').then((m) => (planMod = m)));
function MealPlanLazy({ onClose }) {
  const [ideas, ideasFailed, retryIdeas] = useIdeas(true);
  const [m, setM] = useState(planMod);
  const [err, setErr] = useState(false);
  const [tries, setTries] = useState(0);
  useEffect(() => { if (!m) loadPlan().then((x) => setM(x)).catch(() => setErr(true)); }, [tries]);
  if (m && ideas.length) return html`<${m.MealPlanSheet} ideas=${ideas} onClose=${onClose} />`;
  return html`<${Sheet} title="This week's meals" onClose=${onClose}>
    ${err || ideasFailed ? html`<p class="u-mt0" id="plan-load-err" role="alert">That did not load. Check your connection, then try again.</p>
        <button class="u-mh48 btn block" onClick=${() => { setErr(false); setTries(tries + 1); retryIdeas(); }}>Try again</button>`
      : html`<p class="small u-mt0" role="status">Getting your week ready…</p>`}
  </${Sheet}>`;
}

// ---------- Meal ideas ----------
// The ideas list loads on first need (KK8). useIdeas() gives [list, failed, tryAgain]; empty until it arrives.
let MEAL_IDEAS = [];
const ensureIdeas = () => loadIdeas().then(() => (MEAL_IDEAS.length ? MEAL_IDEAS : (MEAL_IDEAS = buildMealIdeas(FOODS))));
function useIdeas(on = true) {
  const [, bump] = useState(0); const [failed, setFailed] = useState(false); const [tries, setTries] = useState(0);
  useEffect(() => { if (on && !MEAL_IDEAS.length) ensureIdeas().then(() => bump((n) => n + 1), () => setFailed(true)); }, [on, tries]);
  return [MEAL_IDEAS, failed, () => { setFailed(false); setTries(tries + 1); }];
}
/** "How to make it" for a meal that was saved or logged from a meal idea. */
function RecipeSheet({ ideaId, onClose }) {
  useIdeas(true);
  const m = MEAL_IDEAS.find((x) => x.id === ideaId);
  if (!m || !RECIPE_TIME[ideaId]) return null;
  return html`<${Sheet} title=${m.name} onClose=${onClose}><${RecipeView} meal=${m} /></${Sheet}>`;
}
function MealIdeasSheet({ date, meal, onClose }) {
  const hideN = !!useStore().settings.hideNumbers;
  const s = useStore();
  const [slot, setSlot] = useState(meal);
  const [open, setOpen] = useState(null);
  const [fridge, setFridge] = useState(false);
  const [q, setQ] = useState('');
  const [tags, setTags] = useState([]);
  const [, ideasFailed, retryIdeas] = useIdeas(true);
  useEffect(() => { loadRecipes().then(() => setTags((t) => [...t]), () => {}); }, []);
  if (!MEAL_IDEAS.length) return html`<${Sheet} title="Meal ideas" onClose=${onClose}>
    ${ideasFailed ? html`<p class="u-mt0" id="ideas-load-err" role="alert">That did not load. Check your connection, then try again.</p><button class="u-mh48 btn block" onClick=${retryIdeas}>Try again</button>`
      : html`<p class="small u-mt0" role="status">Getting your meal ideas ready…</p>`}
  </${Sheet}>`;
  const found = filterIdeas(MEAL_IDEAS, { slot, query: q, tags, more: recipeNeed }), fit = sortForDiet(found, s.profile && s.profile.diet); const list = fit.list;
  const label = MEALS.find((x) => x.id === slot).label;
  const toggleTag = (t) => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t]);
  const slotName = (id) => (SLOTS.find(([x]) => x === id) || [id, id])[1];
  const saved = (m) => (s.savedMeals || []).some((x) => x.name === m.name);
  function add(m) {
    addItems(date, slot, m.items.map((it) => makeItem({ ...it.base, name: it.name, serving: it.serving }, it.qty, { source: 'meal-idea', ideaId: m.id })));
    toast(`${m.name} added to ${label}`); onClose();
  }
  function save(m) {
    store.update((st) => { st.savedMeals ||= []; st.savedMeals.unshift({ id: uid(), name: m.name, ideaId: m.id, createdAt: Date.now(), items: m.items.map((it) => ({ ...it, source: 'meal-idea' })) }); });
    toast('Saved. Find it under Add food, then Meals');
  }
  if (fridge && !open) return html`<${FridgeSheet} ideas=${MEAL_IDEAS} onOpen=${(m) => setOpen(m)} onClose=${onClose} onBack=${() => setFridge(false)} />`;
  // "How to make it": the same sheet turns into a step-by-step recipe with a Back button.
  if (open && RECIPE_TIME[open.id]) {
    return html`<${Sheet} title=${open.name} onClose=${onClose}
        right=${html`<button class="icon-btn plain" aria-label="Back to meal ideas" onClick=${() => setOpen(null)}><${Icon} name="left" /></button>`}>
      <${RecipeView} meal=${open} label=${label} onAdd=${() => add(open)} onBack=${() => setOpen(null)} onOpen=${(id) => { const m = MEAL_IDEAS.find((x) => x.id === id); if (m) setOpen(m); }} />
    </${Sheet}>`;
  }
  return html`<${Sheet} title="Meal ideas" onClose=${onClose}>
    ${isPremium(s) && html`<button id="fridge-open" class="card tint row u-mh48" style="width:100%;text-align:left;gap:12px;padding:14px 16px;align-items:center" onClick=${() => setFridge(true)}><span aria-hidden="true">✨</span><span class="grow"><b>What can I make?</b><div class="small">Tick what you have at home</div></span><${Icon} name="right" size=${18} /></button>`}
    <p class="small">Simple meals with plenty of protein.</p>
    <p class="tiny" id="ideas-allergy-note">Kindstart does not check meals for allergies. If you have one, please read every ingredient yourself.</p>
    <div class="input-unit mt12"><input class="input" id="idea-search" type="text" enterkeyhint="search" autocomplete="off" aria-label="Search meal ideas by name or food" placeholder="Search meals" value=${q} onInput=${(e) => setQ(e.target.value)} />
      ${q ? html`<button class="icon-btn plain" id="idea-search-clear" aria-label="Clear search" style="position:absolute;right:2px;top:50%;transform:translateY(-50%)" onClick=${() => setQ('')}><${Icon} name="x" size=${18} /></button>` : html`<em><${Icon} name="search" size=${18} /></em>`}</div>
    ${q.trim() ? html`<p class="tiny mt8" id="idea-search-note">Searching all meals. Tap Add to put one in ${label}.</p>`
      : html`<div class="u-mb8 chips m4 mt12" role="group" aria-label="Which meal">${SLOTS.map(([id, l]) => html`<button class=${'chip sm' + (slot === id ? ' on' : '')} aria-pressed=${slot === id} onClick=${() => setSlot(id)}>${l}</button>`)}</div>`}
    <div class="tiny mt8" aria-hidden="true">Show only</div>
    <div class="chips mt8" id="idea-filters" role="group" aria-label="Show only">${FILTERS.map(([id, l]) => html`<button class=${'chip sm' + (tags.includes(id) ? ' on' : '')} data-tag=${id} aria-pressed=${tags.includes(id)} onClick=${() => toggleTag(id)}>${tags.includes(id) ? '✓ ' : ''}${l}</button>`)}</div>
    ${tags.includes('df') && html`<p class="tiny mt8" id="idea-df-note">Bread, wraps and jarred sauces differ by brand. Check the label if you avoid dairy completely.</p>`}
    <div id="idea-list">
    ${fit.count > 0 && fit.count < list.length && html`<p class="tiny mt12" id="idea-diet-note" style="margin-bottom:0">Meals that fit your eating style (${fit.styles.join(', ')}) come first.</p>`}
    ${found.close && html`<p class="small mt12" id="idea-close" role="status" style="margin-bottom:0">No exact match. These are the closest.</p>`}
    ${list.length === 0 && html`<div class="card flat mt12 center" id="idea-empty"><p style="margin:0 0 8px">No meal ideas match that yet.${q && ' Try one food, like chicken or eggs.'}</p>
      <button class="btn secondary block" onClick=${() => { setQ(''); setTags([]); }}>Show all ${label.toLowerCase()} ideas</button></div>`}
    ${list.map((m) => html`<div class="card mt12" key=${m.id} data-idea=${m.id}>
      <div class="row between" style="align-items:flex-start;gap:10px">
        <${MealArt} kind=${mealKind(m)} size=${48} />
        <span class="grow col" style="min-width:0"><b style="font-size:1.0625rem">${m.name}</b>
          <span class="small idea-nums"><b style="color:var(--protein-text)">${m.protein} g protein</b>${hideN ? '' : ` · ${m.calories} calories`}</span></span>
      </div>
      ${q.trim() && m.slot !== slot ? html`<div class="tiny mt8">A ${slotName(m.slot).toLowerCase()} idea</div>` : null}
      <div class="small mt8">${m.items.map((it) => it.name).join(' · ')}</div>
      <div class="tiny mt8">${m.hint}</div>
      ${RECIPE_TIME[m.id] && html`<button class="u-mh48 btn secondary block mt12" aria-label=${'How to make ' + m.name} onClick=${() => setOpen(m)}>👩‍🍳 How to make it · ${RECIPE_TIME[m.id]}</button>`}
      <div class="row u-wrap mt12" style="gap:10px">
        <button class="btn sm grow" onClick=${() => add(m)}>Add to ${label}</button>
        <button class="btn secondary sm" disabled=${saved(m)} aria-label=${'Save ' + m.name + ' to saved meals'} onClick=${() => save(m)}>${saved(m) ? '★ Saved' : '☆ Save'}</button>
      </div>
    </div>`)}
    </div>
    <p class="tiny mt12">Amounts are typical; adjust to what you actually eat.</p>
  </${Sheet}>`;
}

// ---------- Fresh, light snacks ----------
function FreshSheet({ date, meal, onClose, lowSalt }) {
  const hideN = !!useStore().settings.hideNumbers;
  const [picked, setPicked] = useState(null);
  const [m, setM] = useState(meal);
  const s = useStore();
  const list = lowSalt ? lowerSaltIdeas(FOODS) : waterRichIdeas(FOODS);
  const label = MEALS.find((x) => x.id === m).label;
  // names already in this day's diary, so a tiny tick shows which foods she has had
  const logged = new Set(); const dd = s.diary[date]; if (dd) for (const mm of MEALS) for (const it of dd[mm.id] || []) logged.add(it.name);
  if (picked) {
    return html`<${ServingSheet} food=${picked} meal=${m} onBack=${() => setPicked(null)} onClose=${onClose}
      onSave=${(qty) => { addItems(date, m, [makeItem(picked, qty, { source: 'database' })]); toast(`Added to ${label}`); onClose(); }} />`;
  }
  return html`<${Sheet} title=${lowSalt ? 'Lower-salt picks' : 'Fresh, light snacks'} onClose=${onClose}>
    <p class="small">${lowSalt ? 'Plain foods you cook or prepare yourself usually carry less added salt than packaged, deli or restaurant food. Brands and recipes vary, so check the label if you are watching your salt, and ask your doctor what is right for you.' : 'Fruit and vegetables are mostly water, so they are light and filling, and they bring a little fibre too. Pair one with something that has protein, like yogurt or cheese, for a snack that lasts.'}</p>
    <div class="tiny mt8">Adding to</div>
    <div class="u-mb8 chips m4">${MEALS.map((x) => html`<button class=${'chip sm' + (m === x.id ? ' on' : '')} onClick=${() => setM(x.id)}>${x.label}</button>`)}</div>
    <div class="card mt8" style="padding:4px 14px">
      ${list.map((f) => html`<button class="list-item" style="width:100%;text-align:left;min-height:56px" onClick=${() => setPicked(f)}>
        <div class="grow"><div class="u-fw5">${f.name}</div><div class="tiny">${f.serving}${logged.has(f.name) ? html` · <span class="logged-tick" data-logged="1" style="color:var(--accent-text,inherit)">✓ Already logged</span>` : ''}</div></div>
        <span class="row">${!hideN && html`<b>${f.calories} kcal</b>`}<span class="fab-add"><${Icon} name="plus" size=${18} /></span></span></button>`)}
    </div>
    <p class="tiny mt8">Values are typical averages; brands vary.</p>
  </${Sheet}>`;
}

// ---------- Protein ideas ----------
const IDEA_GROUPS = [['all', 'All'], ['quick', 'Quick'], ['light', 'Under 200 calories'], ['dairy', 'Dairy, eggs'], ['meat', 'Meat, fish'], ['plant', 'Plants']];
function IdeasSheet({ date, meal, target, onClose }) {
  const hideN = !!useStore().settings.hideNumbers;
  const [group, setGroup] = useState('all');
  const [picked, setPicked] = useState(null);
  const [m, setM] = useState(meal);
  const list = proteinIdeas(FOODS, group, useStore().profile?.diet).slice(0, 40);
  const label = MEALS.find((x) => x.id === m).label;
  if (picked) {
    return html`<${ServingSheet} food=${picked} meal=${m} onBack=${() => setPicked(null)} onClose=${onClose}
      onSave=${(qty) => { addItems(date, m, [makeItem(picked, qty, { source: 'database' })]); toast(`Added to ${label}`); onClose(); }} />`;
  }
  return html`<${Sheet} title="Protein ideas" onClose=${onClose}>
    <p class="small">${proteinWhy(target)}</p>
    <div class="row mt12" style="flex-wrap:wrap;gap:8px">${IDEA_GROUPS.map(([id, l]) => html`<button class=${'chip sm' + (group === id ? ' on' : '')} onClick=${() => setGroup(id)}>${l}</button>`)}</div>
    <div class="tiny mt8">Adding to</div>
    <div class="u-mb8 chips m4">${MEALS.map((x) => html`<button class=${'chip sm' + (m === x.id ? ' on' : '')} onClick=${() => setM(x.id)}>${x.label}</button>`)}</div>
    <div class="card mt8" style="padding:4px 14px">
      ${list.map((f) => html`<button class="list-item" style="width:100%;text-align:left;min-height:56px" onClick=${() => setPicked(f)}>
        <div class="grow"><div class="u-fw5">${f.name}</div><div class="tiny">${f.serving}${hideN ? '' : ` · ${f.calories} kcal`}</div></div>
        <span class="row"><b style="color:var(--protein-text)">${r0(f.protein)} g</b><span class="fab-add"><${Icon} name="plus" size=${18} /></span></span></button>`)}
    </div>
    <p class="tiny mt8">Values are typical averages; brands vary.</p>
  </${Sheet}>`;
}

// ---------- Barcode ----------
function BarcodeSheet({ onBack, onClose, onSave }) {
  const [phase, setPhase] = useState('scan'); // scan | looking | found | problem
  const [cam, setCam] = useState('starting'); // starting | on | off
  const [code, setCode] = useState('');
  const [food, setFood] = useState(null);
  const [why, setWhy] = useState('');
  const vid = useRef(null);
  async function go(c) {
    const cc = cleanCode(c);
    if (!validCode(cc)) { setWhy('That number looks too short. Barcodes have 8 to 13 digits.'); setPhase('problem'); return; }
    setPhase('looking');
    const r = await lookupBarcode(cc);
    if (r.ok) { setFood(r.food); setPhase('found'); return; }
    setWhy(r.reason === 'offline' ? 'You’re offline right now. Barcode lookup needs the internet, but you can still add this food by hand.'
      : r.reason === 'notfound' ? 'We couldn’t find that one. You can add it by hand using the label.'
      : 'That didn’t come up this time. Try again, or add it by hand.');
    setPhase('problem');
  }
  useEffect(() => {
    if (phase !== 'scan' || !vid.current) return;
    let stop = null, dead = false;
    setCam('starting');
    startScanning(vid.current, (c) => { if (!dead) go(c); })
      .then((st) => { if (dead) st(); else { stop = st; setCam('on'); } })
      .catch(() => { if (!dead) setCam('off'); });
    return () => { dead = true; if (stop) stop(); };
  }, [phase]);
  const back = html`<button class="icon-btn plain" aria-label="Back" onClick=${onBack}><${Icon} name="left" /></button>`;
  if (phase === 'found') {
    return html`<${Sheet} title="Check the numbers" onClose=${onClose} right=${back}>
      <p class="small">Found it. Numbers come from a shared public list and can be off, so compare with the label.</p>
      <${ManualForm} initial=${{ ...food, calories: String(food.calories), protein: String(food.protein), carbs: String(food.carbs), fat: String(food.fat) }}
        onSave=${(f) => onSave({ ...f, barcode: food.barcode, ...(food.exact && ['calories', 'protein', 'carbs', 'fat'].every((k) => +f[k] === +food[k]) ? { exact: true } : {}) })} />
    </${Sheet}>`;
  }
  if (phase === 'problem') {
    return html`<${Sheet} title="Scan a barcode" onClose=${onClose} right=${back}>
      <div class="card"><p style="margin:0">${why}</p></div>
      <button class="btn block mt16" onClick=${() => setPhase('scan')}>Try again</button>
      <button class="btn ghost block mt8" onClick=${onBack}>Add it by hand</button>
    </${Sheet}>`;
  }
  return html`<${Sheet} title="Scan a barcode" onClose=${onClose} right=${back}>
    <div style=${'border-radius:18px;overflow:hidden;background:#222222;aspect-ratio:4/3;position:relative;' + (cam === 'off' ? 'display:none' : '')}>
      <video ref=${vid} muted playsinline style="width:100%;height:100%;object-fit:cover"></video>
      <div style="position:absolute;left:12%;right:12%;top:38%;bottom:38%;border:3px solid #FFFFFF;border-radius:12px;opacity:.85"></div>
    </div>
    ${cam === 'off' && html`<div class="card"><p style="margin:0">The camera isn’t available, so type the number printed under the barcode instead.</p></div>`}
    ${cam === 'on' && html`<p class="small center mt8">Hold the barcode inside the box.</p>`}
    <label class="field mt16"><span>Or type the number under the barcode</span>
      <input class="input" inputmode="numeric" placeholder="e.g. 012345678905" value=${code} onInput=${(e) => setCode(e.target.value)} /></label>
    <button class="btn block" disabled=${!cleanCode(code) || phase === 'looking'} onClick=${() => go(code)}>${phase === 'looking' ? 'Looking it up…' : 'Look it up'}</button>
  </${Sheet}>`;
}

// Premium: a photo of the printed label -> the numbers exactly as printed, checked by her, saved in My foods.
function LabelSheet({ onBack, onClose, onSave }) {
  const [photo, setPhoto] = useState(null);
  const [phase, setPhase] = useState('pick');   // pick | reading | check | problem
  const [food, setFood] = useState(null);
  const [info, setInfo] = useState(null);
  const [why, setWhy] = useState('');
  const camRef = useRef(), fileRef = useRef();
  const back = html`<button class="icon-btn plain" aria-label="Back" onClick=${onBack}><${Icon} name="left" /></button>`;
  async function onFile(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try { setPhoto(await prepareScanPhoto(file)); setPhase('pick'); setWhy(''); } catch (err) { setWhy(err.message); setPhase('problem'); }
  }
  async function read() {
    setPhase('reading'); setWhy('');
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('You’re offline right now. Reading a label needs the internet. You can still type the numbers in by hand.');
      const r = await readLabel(photo);
      const f = labelToFood(r);
      if (!f) { setWhy('I couldn’t read a nutrition label in that photo. Try again with the whole label flat, in good light, or type the numbers in by hand.'); setPhase('problem'); return; }
      setFood(f.food); setInfo(f); setPhase('check');
    } catch (err) { setWhy(err.message); setPhase('problem'); }
  }
  if (phase === 'check') {
    return html`<${Sheet} title="Check the numbers" onClose=${onClose} right=${back}>
      <p class="small">These come from your photo, for one serving. Compare with the package before you save.</p>
      ${info.missing.length > 0 && html`<${Notice} kind="warn">I couldn’t read the ${info.missing.join(', ')}. Please fill ${info.missing.length > 1 ? 'those' : 'that'} in from the package.</${Notice}>`}
      ${info.perContainer && html`<p class="tiny">The package has about ${info.perContainer} servings.</p>`}
      <${ManualForm} initial=${{ ...info.food, calories: info.food.calories == null ? '' : String(info.food.calories), protein: info.food.protein == null ? '' : String(info.food.protein), carbs: info.food.carbs == null ? '' : String(info.food.carbs), fat: info.food.fat == null ? '' : String(info.food.fat) }} onSave=${onSave} />
    </${Sheet}>`;
  }
  return html`<${Sheet} title="Read a nutrition label" onClose=${onClose} right=${back}>
    <input ref=${camRef} type="file" accept="image/*" capture="environment" hidden onChange=${onFile} />
    <input ref=${fileRef} type="file" accept="image/*" hidden onChange=${onFile} />
    ${!photo && html`<div class="drop mt12">
      <div style="font-size:2.75rem">🏷️</div>
      <h3 class="mt8">Snap the label</h3>
      <p class="small" style="margin:6px 0 18px">Lay the package flat and get the whole Nutrition Facts box in view, in good light.</p>
      <div class="grid2 scanbtns">
        <button class="btn" onClick=${() => camRef.current.click()}><${Icon} name="camera" size=${20} /> Camera</button>
        <button class="btn secondary" onClick=${() => fileRef.current.click()}><${Icon} name="image" size=${20} /> Photos</button>
      </div></div>`}
    ${photo && html`<div class="scan-photo mt12"><img src=${photo} alt="Your label" />${phase === 'reading' && html`<div class="scanline"></div>`}</div>`}
    ${photo && phase === 'pick' && html`<button class="btn block peach mt16" onClick=${read}><${Icon} name="sparkle" size=${20} /> Read the label</button>
      <button class="btn ghost block mt8" onClick=${() => setPhoto(null)}>Choose a different photo</button>`}
    ${phase === 'reading' && html`<div class="card mt16 row"><div class="spinner dark"></div><div><b>Reading the label…</b><div class="small">This usually takes a few seconds.</div></div></div>`}
    ${phase === 'problem' && html`<div class="mt16"><${Notice} kind="err">${why}</${Notice}>
      <div class="grid2 bw mt12"><button class="btn secondary" onClick=${() => { setPhoto(null); setPhase('pick'); }}>New photo</button>
        ${photo ? html`<button class="btn" onClick=${read}>Try again</button>` : html`<button class="btn" onClick=${onBack}>Back</button>`}</div>
      <button class="btn ghost block mt8" onClick=${onBack}>Type the numbers in by hand</button></div>`}
  </${Sheet}>`;
}

function ServingSheet({ food, onBack, onSave, onClose }) {
  const hideN = !!useStore().settings.hideNumbers;
  const amt = servingAmount(food.serving);
  const [qty, setQty] = useState(food.source === 'recent' && food.lastQty >= 0.25 && food.lastQty <= 20 ? food.lastQty : 1);
  const prep = prepOn(useStore()), byGram = prep && amt && amt.unit === 'g'; // E4.3: Prep weighs in grams
  const [weighed, setWeighed] = useState(false);
  const v = scaleItem(food, qty);
  return html`<${Sheet} title=${food.name} onClose=${onClose} right=${html`<button class="icon-btn plain" aria-label="Back" onClick=${onBack}><${Icon} name="left" /></button>`}>
    <div class="card">
      ${byGram && html`<label class="field"><span>Grams</span>
        <${NumInput} value=${Math.round(qty * amt.n * 100) / 100} onChange=${(x) => { const q = Number(x) / amt.n; if (q >= 0.05 && q <= 20) setQty(Math.round(q * 100) / 100); }} unit="g" ariaLabel="Grams eaten" /></label>`}
      <div class=${'row between u-wrap' + (byGram ? ' mt12' : '')}><div><div class="small">Serving</div><b>${food.serving}</b></div>
        <${Stepper} value=${qty} step=${0.25} min=${0.25} max=${20} onChange=${setQty} ariaLabel="servings" /></div>
      ${amt && !byGram && html`<label class="field mt12"><span>Or type how much you ate</span>
        <${NumInput} value=${Math.round(qty * amt.n * 100) / 100} onChange=${(x) => { const q = Number(x) / amt.n; if (q >= 0.05 && q <= 20) setQty(Math.round(q * 100) / 100); }} unit=${amt.unit} ariaLabel=${'Amount eaten in ' + amt.unit} /></label>`}
      <div class="divider"></div>
      <div class="f4">
        ${!hideN && html`<div><div class="stat"><div class="n" style="font-size:1.375rem">${v.calories}</div><div class="l">kcal</div></div></div>`}
        <div><div class="stat"><div class="n" style="font-size:1.375rem;color:var(--protein-text)">${r0(v.protein)}<span style="font-size:0.875rem"> g</span></div><div class="l">protein</div></div></div>
        <div><div class="stat"><div class="n" style="font-size:1.375rem;color:var(--carbs-text)">${r0(v.carbs)}<span style="font-size:0.875rem"> g</span></div><div class="l">carbs</div></div></div>
        <div><div class="stat"><div class="n" style="font-size:1.375rem;color:var(--fat-text)">${r0(v.fat)}<span style="font-size:0.875rem"> g</span></div><div class="l">fat</div></div></div>
      </div>
    </div>
    ${prep && html`<label class="row mt12" style="gap:10px"><input type="checkbox" id="weighed-tick" checked=${weighed} onChange=${(e) => setWeighed(e.target.checked)} style="width:22px;height:22px" /><span>Weighed on a scale</span></label>`}
    <button class="btn block mt16" onClick=${() => onSave(qty, { ...(byGram ? { grams: Math.round(qty * amt.n * 100) / 100 } : {}), ...(weighed ? { weighed: true } : {}) })}>Add to diary</button>
  </${Sheet}>`;
}

function ManualForm({ onSave, initial, askKeep }) {
  const [keep, setKeep] = useState(true);
  const [f, setF] = useState(initial || { name: '', serving: '1 serving', calories: '', protein: '', carbs: '', fat: '' });
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  const fromMacros = Math.round((+f.protein || 0) * 4 + (+f.carbs || 0) * 4 + (+f.fat || 0) * 9);
  return html`<div class="mt12">
    <label class="field"><span>Food name</span><input class="input" value=${f.name} placeholder="e.g. Homemade chili" onInput=${(e) => set('name')(e.target.value)} /></label>
    <label class="field"><span>Serving</span><input class="input" value=${f.serving} onInput=${(e) => set('serving')(e.target.value)} /></label>
    <label class="field"><span>Calories</span><${NumInput} value=${f.calories} onChange=${set('calories')} unit="kcal" placeholder="0" ariaLabel="Calories" /></label>
    <div class="grid3">
      <label class="field"><span>Protein</span><${NumInput} value=${f.protein} onChange=${set('protein')} unit="g" placeholder="0" ariaLabel="Protein" /></label>
      <label class="field"><span>Carbs</span><${NumInput} value=${f.carbs} onChange=${set('carbs')} unit="g" placeholder="0" ariaLabel="Carbs" /></label>
      <label class="field"><span>Fat</span><${NumInput} value=${f.fat} onChange=${set('fat')} unit="g" placeholder="0" ariaLabel="Fat" /></label>
    </div>
    ${f.calories === '' && fromMacros > 0 && html`<button class="link" style="margin-bottom:12px" onClick=${() => set('calories')(fromMacros)}>Use ${fromMacros} calories (worked out from protein, carbs and fat)</button>`}
    ${askKeep && html`<label class="row u-mh48" style="gap:12px;margin-bottom:8px"><input type="checkbox" id="keep-myfood" checked=${keep} onChange=${(e) => setKeep(e.target.checked)} style="width:24px;height:24px;flex:none" /><span>Keep in My foods for next time</span></label>`}
    <button class="btn block" disabled=${!f.name.trim() || f.calories === ''} onClick=${() => onSave({ ...f, name: calmName(cleanText(f.name, 80)), serving: cleanText(f.serving, 60, '1 serving'), ...cleanMacros(f) }, keep)}>Save food</button>
  </div>`;
}

// ---------- Edit or delete one of My foods ----------
function MyFoodSheet({ food, onClose }) {
  const id = idOf(food);
  const [f, setF] = useState({ name: food.name, serving: food.serving, calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat });
  const [ask, setAsk] = useState(false);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  return html`<${Sheet} title="Edit My food" onClose=${onClose}>
    <label class="field"><span>Food name</span><input class="input" value=${f.name} onInput=${(e) => set('name')(e.target.value)} /></label>
    <label class="field"><span>Serving</span><input class="input" value=${f.serving} onInput=${(e) => set('serving')(e.target.value)} /></label>
    <label class="field"><span>Calories</span><${NumInput} value=${f.calories} onChange=${set('calories')} unit="kcal" ariaLabel="Calories" /></label>
    <div class="grid3">
      <label class="field"><span>Protein</span><${NumInput} value=${f.protein} onChange=${set('protein')} unit="g" ariaLabel="Protein" /></label>
      <label class="field"><span>Carbs</span><${NumInput} value=${f.carbs} onChange=${set('carbs')} unit="g" ariaLabel="Carbs" /></label>
      <label class="field"><span>Fat</span><${NumInput} value=${f.fat} onChange=${set('fat')} unit="g" ariaLabel="Fat" /></label>
    </div>
    <p class="tiny">Changing a My food does not change meals you already logged.</p>
    <button class="btn block" disabled=${!String(f.name).trim()} onClick=${() => { store.update((st) => { st.myFoods = updateMyFood(st.myFoods, id, f); }); toast('Saved'); onClose(); }}>Save changes</button>
    ${!ask && html`<button class="u-danger btn ghost block mt8" onClick=${() => setAsk(true)}>Delete from My foods</button>`}
    ${ask && html`<div class="grid2 bw mt8"><button class="btn secondary" onClick=${() => setAsk(false)}>Keep it</button><button class="btn danger" onClick=${() => { store.update((st) => { st.myFoods = removeMyFood(st.myFoods, id); }); toast('Deleted'); onClose(); }}>Yes, delete</button></div>`}
  </${Sheet}>`;
}

// ---------- Edit diary item ----------
function EditItemSheet({ date, meal, item, onClose }) {
  const s0 = useStore();
  const [qty, setQty] = useState(item.qty || 1);
  const [base, setBase] = useState(item.base || { calories: item.calories, protein: item.protein, carbs: item.carbs, fat: item.fat });
  const [name, setName] = useState(item.name);
  const [toMeal, setToMeal] = useState(meal);
  const [weighed, setWeighed] = useState(!!item.weighed);
  const v = scaleItem(base, qty);
  const setB = (k) => (val) => setBase((b) => ({ ...b, [k]: val === '' ? 0 : +val }));
  function save() {
    const cb = cleanMacros(base), cq = clampNum(qty, 0.1, 50, 2, 1);
    store.update((s) => {
      const d = s.diary[date];
      const next = { ...item, name: cleanText(name, 80, item.name), qty: cq, base: cb, ...scaleItem(cb, cq), estimated: item.source === 'ai-photo' || item.source === 'ai-text', edited: true };
      if (weighed) next.weighed = true; else delete next.weighed;
      if (next.grams && qty !== item.qty) { const a = servingAmount(item.serving); if (a && a.unit === 'g') next.grams = Math.round(cq * a.n * 100) / 100; else delete next.grams; }
      const at = d[meal].findIndex((i) => i.id === item.id);
      if (toMeal === meal && at >= 0) { d[meal][at] = next; return; } // same meal: keep its place in the list
      d[meal] = d[meal].filter((i) => i.id !== item.id);
      (d[toMeal] ||= []).push(next);
    });
    toast('Saved'); onClose();
  }
  function remove() {
    store.update((s) => { s.diary[date][meal] = s.diary[date][meal].filter((i) => i.id !== item.id); });
    toast('Removed'); onClose();
  }
  return html`<${Sheet} title="Edit food" onClose=${onClose}>
    ${(item.source === 'ai-photo' || item.source === 'ai-text') && html`<${Notice} kind="warn">This was estimated from ${item.source === 'ai-text' ? 'your words' : 'a photo'}${item.portion ? ` (${item.portion})` : ''}. Adjust the numbers if you know better.</${Notice}>`}
    <label class="field mt12"><span>Name</span><input class="input" value=${name} onInput=${(e) => setName(e.target.value)} /></label>
    <div class="row between card flat u-wrap" style="padding:12px 14px;margin-bottom:14px">
      <div><div class="small">Servings of</div><b>${item.serving}</b></div>
      <${Stepper} value=${qty} step=${0.25} min=${0.25} max=${20} onChange=${setQty} ariaLabel="servings" />
    </div>
    <div class="small" style="margin:0 2px 6px;font-weight:600">Per serving</div>
    <div class="grid2">
      <label class="field"><span>Calories</span><${NumInput} value=${base.calories} onChange=${setB('calories')} unit="kcal" ariaLabel="Calories" /></label>
      <label class="field"><span>Protein</span><${NumInput} value=${base.protein} onChange=${setB('protein')} unit="g" ariaLabel="Protein" /></label>
      <label class="field"><span>Carbs</span><${NumInput} value=${base.carbs} onChange=${setB('carbs')} unit="g" ariaLabel="Carbs" /></label>
      <label class="field"><span>Fat</span><${NumInput} value=${base.fat} onChange=${setB('fat')} unit="g" ariaLabel="Fat" /></label>
    </div>
    ${prepOn(s0) && html`<label class="row mb8" style="gap:10px;margin-bottom:12px"><input type="checkbox" id="weighed-tick" checked=${weighed} onChange=${(e) => setWeighed(e.target.checked)} style="width:22px;height:22px" /><span>Weighed on a scale</span></label>`}
    <div class="small" style="margin:0 2px 6px;font-weight:600">Meal</div>
    <div class="chips m4">${MEALS.map((m) => html`<button class=${'chip sm' + (toMeal === m.id ? ' on' : '')} onClick=${() => setToMeal(m.id)}>${m.label}</button>`)}</div>
    <div class="card tint mt16 row between u-wrap"><span>Total</span><b>${v.calories} calories · ${r0(v.protein)}g protein</b></div>
    ${(() => { const f = { ...itemToFood(item), name, calories: base.calories, protein: base.protein, carbs: base.carbs, fat: base.fat }; const have = hasMyFood(s0.myFoods, f);
      return html`<button class="u-mh48 btn secondary block mt12" disabled=${have} onClick=${() => { store.update((st) => { st.myFoods = addMyFood(st.myFoods, f, uid); }); toast('Saved in My foods'); }}>${have ? '✓ In My foods' : '☆ Make this a My food'}</button>`; })()}
    <div class="grid2 bw mt16"><button class="btn danger" onClick=${remove}><${Icon} name="trash" size=${18} /> Remove</button><button class="btn" onClick=${save}>Save</button></div>
  </${Sheet}>`;
}

// ---------- AI photo scanner ----------
function ScanSheet({ date, meal: meal0, onClose, onManual, mode = 'photo' }) {
  const isText = mode === 'text';
  const s = useStore();
  const [meal, setMeal] = useState(meal0);
  const [photo, setPhoto] = useState(null);       // data URL
  const [phase, setPhase] = useState('pick');     // pick | analyzing | review | error
  const [result, setResult] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [hint, setHint] = useState('');
  const [said, setSaid] = useState('');
  const camRef = useRef(), fileRef = useRef();
  const [fs, setFs] = useState(freeScansNow());   // Try 3 scans free: null unless the worker says it is on
  useEffect(() => { const off = onFreeScans(() => setFs(freeScansNow())); if (!isText) refreshFreeScans(); return off; }, []);
  const trial = !isText && !isPremium(s) && fs && fs.left > 0;
  const keyOk = isPremium(s) || trial;
  const manual = () => { onClose(); onManual?.(); };

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const url = await prepareScanPhoto(file);
      setPhoto(url); setPhase('ready'); setError(null);
    } catch (err) { setError(err.message); setPhase('error'); }
  }
  async function describeIt() {
    const text = cleanText(said, MAX_TEXT);
    if (text.length < 3) return;
    setPhase('analyzing'); setError(null);
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('You’re offline right now. Describing needs the internet. Your words are still here, or you can add the food by search.');
      const cands = candidatesFor(text);
      const r = await describeMeal(text, cands);
      const its = itemsFromAnswer(r, cands, uid);
      if (!r.is_food || !its.length) { setError('I couldn’t pick out any foods from that. Try something like “two eggs, toast with butter and a coffee with milk”, or add the food by search.'); setPhase('error'); return; }
      setResult({ meal_title: 'Here’s what I heard', notes: '', scansLeftToday: r.describesLeftToday }); setItems(its); setPhase('review');
    } catch (err) { setError(err.message); setPhase('error'); }
  }
  async function analyze() {
    setPhase('analyzing'); setError(null);
    try {
      const r = await analyzeMealPhoto(photo, { hint: cleanText(hint, 120) });
      if (!r.is_food) {
        setError('I couldn’t see any food in that photo. Try again from above with the whole plate in view and good light, or add the food by search.');
        setPhase('error'); return;
      }
      if (!r.items.length) {
        setError('I couldn’t pick out the foods in that photo. Try a closer, brighter picture, or add the food by search.');
        setPhase('error'); return;
      }
      setResult(r);
      setItems(r.items.map((it) => ({ ...it, key: uid(), scale: 1 })));
      setPhase('review');
    } catch (err) {
      setError(err.message); setPhase('error');
    }
  }
  const upd = (key, patch) => setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const totals = items.reduce((t, x) => ({
    calories: t.calories + x.calories * x.scale, protein: t.protein + x.protein * x.scale,
    carbs: t.carbs + x.carbs * x.scale, fat: t.fat + x.fat * x.scale,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  async function save() {
    const photoId = isText ? null : 'meal-' + uid();
    if (photoId) try { await putPhoto(photoId, await shrinkDataUrl(photo, 240)); } catch {}
    const out = items.map((x) => makeItem(
      { name: x.name, serving: x.portion || '1 portion', calories: x.calories, protein: x.protein, carbs: x.carbs, fat: x.fat },
      x.scale, isText ? (x.matched ? { source: 'database' } : { source: 'ai-text', estimated: true, confidence: x.confidence, portion: x.portion })
        : { source: 'ai-photo', estimated: true, confidence: x.confidence, portion: x.portion, photoId },
    ));
    addItems(date, meal, out);
    toast(`${out.length} item${out.length > 1 ? 's' : ''} added to ${MEALS.find((m) => m.id === meal).label}`);
    onClose();
  }

  return html`<${Sheet} title=${isText ? 'Describe your meal' : 'Scan a meal'} onClose=${onClose} full>
    <input ref=${camRef} type="file" accept="image/*" capture="environment" hidden onChange=${onFile} />
    <input ref=${fileRef} type="file" accept="image/*" hidden onChange=${onFile} />

    ${trial && html`<div class="mt12"><${Notice} kind="info">Try it free: you have ${fs.left} free ${fs.left === 1 ? 'scan' : 'scans'} left. No card needed.</${Notice}></div>`}
    ${!keyOk && fs && !isText && !isPremium(s) && html`<div class="mt12"><${Notice} kind="info">You’ve used your ${fs.total} free scans. Premium keeps them going, and searching for food is always free.</${Notice}></div>`}
    ${!keyOk && html`<${Paywall} onManual=${manual} />`}

    ${keyOk && isText && (phase === 'pick' || phase === 'error') && html`<div class="mt12">
      <label class="field"><span>What did you eat?</span>
        <textarea class="input" rows="4" maxlength=${MAX_TEXT} aria-label="What did you eat?" placeholder="e.g. two eggs, toast with butter and a coffee with milk" value=${said} onInput=${(e) => setSaid(e.target.value)}></textarea></label>
      <p class="tiny">Tip: tap the microphone on your keyboard to say it instead of typing.</p>
      <button class="btn block peach mt8" disabled=${cleanText(said, MAX_TEXT).length < 3} onClick=${describeIt}><${Icon} name="sparkle" size=${20} /> Add it up</button>
    </div>`}

    ${keyOk && !isText && !photo && html`<div class="drop mt12">
      <div style="font-size:2.75rem">📸</div>
      <h3 class="mt8">Snap your plate</h3>
      <p class="small" style="margin:6px 0 18px">Take the photo from above, in good light, with the whole plate in view.</p>
      <div class="grid2 scanbtns">
        <button class="btn" onClick=${() => camRef.current.click()}><${Icon} name="camera" size=${20} /> Camera</button>
        <button class="btn secondary" onClick=${() => fileRef.current.click()}><${Icon} name="image" size=${20} /> Photos</button>
      </div>
    </div>`}

    ${photo && html`<div class="scan-photo mt12"><img src=${photo} alt="Your meal" />${phase === 'analyzing' && html`<div class="scanline"></div>`}</div>`}

    ${!isText && phase === 'ready' && html`<div class="mt16">
      <label class="field"><span>Anything the camera can’t see? (optional)</span>
        <input class="input" placeholder="e.g. cooked in olive oil, 2% milk" value=${hint} onInput=${(e) => setHint(e.target.value)} /></label>
      <button class="btn block peach" disabled=${!keyOk} onClick=${analyze}><${Icon} name="sparkle" size=${20} /> Analyze with AI</button>
      <button class="btn ghost block mt8" onClick=${() => { setPhoto(null); setPhase('pick'); }}>Choose a different photo</button>
    </div>`}

    ${phase === 'analyzing' && html`<div class="card mt16 row"><div class="spinner dark"></div>
      <div><b>${isText ? 'Adding it up…' : 'Identifying foods…'}</b><div class="small">${isText ? 'This usually takes a few seconds.' : 'Estimating portions and nutrition. This usually takes 10–30 seconds — please keep this screen open.'}</div></div></div>`}

    ${phase === 'error' && html`<div class="mt16">
      <${Notice} kind="err">${error}</${Notice}>
      <div class="grid2 bw mt12">
        ${isText ? html`<button class="btn secondary" onClick=${() => setPhase('pick')}>Change my words</button>` : html`<button class="btn secondary" onClick=${() => { setPhoto(null); setPhase('pick'); }}>New photo</button>`}
        ${isText ? html`<button class="btn" onClick=${describeIt}>Try again</button>` : photo && keyOk ? html`<button class="btn" onClick=${analyze}>Try again</button>` : html`<button class="btn" onClick=${onClose}>Close</button>`}
      </div>
      <button class="btn ghost block mt8" onClick=${manual}>Search or type food instead</button>
    </div>`}

    ${phase === 'review' && html`<div class="mt16">
      <h2>${result.meal_title}</h2>
      ${!s.settings.scanTipSeen && html`<div class="card tint mt8" role="note"><b>First time? A quick tip</b>
        <p class="small mt8">${isText ? 'I went by your words, so check the portion.' : 'The AI can be off, so check the portion.'} Tap a size under each food if it looks like more or less than the ${isText ? 'amount you had' : 'photo shows'}.</p>
        <button class="u-mh48 btn secondary sm mt8" onClick=${() => store.update((d) => { d.settings.scanTipSeen = true; })}>Got it</button></div>`}
      <${Notice} kind="warn"><b>These are estimates, not exact values.</b> ${isText ? 'I went by your words, so check each amount.' : 'Photos can’t show hidden oils, sauces or exact amounts.'} Adjust the portion or numbers before saving.</${Notice}>
      ${result.notes && html`<p class="small mt8">${result.notes}</p>`}
      ${items.map((x) => html`<${ScanItem} x=${x} onChange=${(p) => upd(x.key, p)} onRemove=${() => setItems((xs) => xs.filter((y) => y.key !== x.key))} />`)}
      <button class="btn secondary block mt12" onClick=${() => setItems((xs) => [...xs, { key: uid(), name: 'Other item', portion: '1 portion', grams: 0, calories: 0, protein: 0, carbs: 0, fat: 0, confidence: 'low', scale: 1, editing: true }])}>
        <${Icon} name="plus" size=${18} /> Add a missing item</button>

      <div class="card tint mt16">
        <div class="row between u-wrap"><b>Estimated total</b><b class="u-fs125 u-nw">≈ ${r0(totals.calories)} kcal</b></div>
        <div class="small mt8" style="color:var(--sage-d)">${r0(totals.protein)}g protein · ${r0(totals.carbs)}g carbs · ${r0(totals.fat)}g fat</div>
      </div>
      <div class="small mt16" style="font-weight:600;margin-bottom:6px">Add to</div>
      <div class="chips m4">${MEALS.map((m) => html`<button class=${'chip sm' + (meal === m.id ? ' on' : '')} onClick=${() => setMeal(m.id)}>${m.label}</button>`)}</div>
      <button class="btn block mt16" disabled=${!items.length} onClick=${save}><${Icon} name="check" size=${18} /> Add to diary</button>
      <p class="tiny center mt8">Estimated by Claude AI${result.scansLeftToday != null ? ` · ${result.scansLeftToday} ${isText ? 'meals' : 'scans'} left today` : ''}</p>
    </div>`}
  </${Sheet}>`;
}

function ScanItem({ x, onChange, onRemove }) {
  const hideN = !!useStore().settings.hideNumbers;
  const [open, setOpen] = useState(!!x.editing);
  const confN = { low: 1, medium: 2, high: 3 }[x.confidence] || 2;
  const rng = scanRange(x.calories, x.confidence, x.scale);
  const num = (k) => (v) => onChange({ [k]: v === '' ? 0 : +v });
  return html`<div class="u-p14 card mt12">
    <div class="row top">
      <div class="grow">
        <div style="font-weight:600">${x.name}</div>
        <div class="tiny">${x.portion}${x.grams ? ` · ~${x.grams} g` : ''}</div>
        <div class="row mt8 u-wrap" style="gap:6px"><span class="conf" title=${x.confidence + ' confidence'}>${[1, 2, 3].map((i) => html`<i class=${i <= confN ? 'on' : ''}></i>`)}</span>
          <span class="small" style="flex:1 1 min-content;overflow-wrap:normal">${rng.label}</span></div>
        ${!hideN && html`<div class="small" style="color:var(--sage-d)">Probably ${rng.low}–${rng.high} kcal</div>`}
      </div>
      ${!hideN && html`<div style="text-align:right"><b style="font-size:1.125rem">≈${r0(x.calories * x.scale)}</b><div class="tiny">kcal</div></div>`}
    </div>
    <div class="small mt12" style="margin-bottom:6px">Portion size</div>
    <div class="portion-grid">
      ${[0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => html`<button class=${'chip sm' + (x.scale === v ? ' on' : '')} aria-pressed=${x.scale === v} onClick=${() => onChange({ scale: v })}>${v}×</button>`)}
    </div>
    <div class="row between mt12">
      <button class="link" onClick=${() => setOpen(!open)}>${open ? 'Done editing' : 'Edit details'}</button>
      <button class="u-danger link" onClick=${onRemove}>Remove</button>
    </div>
    ${open && html`<div class="mt12">
      <label class="field"><span>Food</span><input class="input" value=${x.name} onInput=${(e) => onChange({ name: e.target.value })} /></label>
      <label class="field"><span>Portion</span><input class="input" value=${x.portion} onInput=${(e) => onChange({ portion: e.target.value })} /></label>
      <div class="grid2 fit7">
        <label class="field"><span>Calories (1×)</span><${NumInput} value=${x.calories} onChange=${num('calories')} unit="kcal" ariaLabel="Calories" /></label>
        <label class="field"><span>Protein</span><${NumInput} value=${x.protein} onChange=${num('protein')} unit="g" ariaLabel="Protein" /></label>
        <label class="field"><span>Carbs</span><${NumInput} value=${x.carbs} onChange=${num('carbs')} unit="g" ariaLabel="Carbs" /></label>
        <label class="field"><span>Fat</span><${NumInput} value=${x.fat} onChange=${num('fat')} unit="g" ariaLabel="Fat" /></label>
      </div>
    </div>`}
  </div>`;
}

async function shrinkDataUrl(dataUrl, max) {
  const blob = await (await fetch(dataUrl)).blob();
  return shrinkImage(blob, max, 0.8);
}
