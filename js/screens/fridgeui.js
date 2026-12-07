// "What can I make?" (Premium): tick what you have, see your own matching recipes, and ask for one new idea.
import { html, useState, useRef } from '../lib.js';
import { Icon, Sheet, Notice } from '../ui.js';
import { fridgeCall, fridgePhotoCall } from '../premium.js';
import { prepareScanPhoto } from '../ai.js';
import { GROUPS, matchIdeas, wordFor } from '../fridge.js';
import { RECIPE_TIME } from '../data/recipes-ideas.js';

export function FridgeSheet({ ideas, onOpen, onClose, onBack }) {
  const [ticked, setTicked] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [idea, setIdea] = useState(null);
  const [looking, setLooking] = useState(false);
  const [seen, setSeen] = useState(null);   // null, or how many she can tick from the photo
  const camRef = useRef(), fileRef = useRef();
  const matches = matchIdeas(ideas.filter((m) => RECIPE_TIME[m.id]), ticked);
  const toggle = (id) => { setIdea(null); setErr(null); setTicked((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id])); };
  async function more() {
    if (busy || ticked.length < 2) return;
    setBusy(true); setErr(null);
    try { const r = await fridgeCall(ticked.map(wordFor).filter(Boolean)); setIdea(r.idea); }
    catch (e) { setErr(e.message || 'I couldn’t think of an idea just now. Please try again.'); }
    setBusy(false);
  }
  async function onPhoto(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file || looking) return;
    setLooking(true); setErr(null); setSeen(null); setIdea(null);
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('You’re offline right now. Looking at a photo needs the internet. You can still tick what you have.');
      const url = await prepareScanPhoto(file);
      const r = await fridgePhotoCall(url, GROUPS.map((g) => g.id));
      const ids = (r.found || []).filter((id) => GROUPS.some((g) => g.id === id));
      if (!r.is_food || !ids.length) { setSeen(0); }
      else { setTicked((t) => [...new Set([...t, ...ids])]); setSeen(ids.length); }
    } catch (x) { setErr(x.message || 'I couldn’t look at that photo. You can tick things by hand.'); }
    setLooking(false);
  }
  return html`<${Sheet} title="What can I make?" onClose=${onClose}
      right=${html`<button class="icon-btn plain" aria-label="Back to meal ideas" onClick=${onBack}><${Icon} name="left" /></button>`}>
    <p class="small" style="margin-top:0">Tick what you have at home. I will show your recipes that fit.</p>
    <input ref=${camRef} type="file" accept="image/*" capture="environment" hidden onChange=${onPhoto} />
    <input ref=${fileRef} type="file" accept="image/*" hidden onChange=${onPhoto} />
    <div class="grid2 mt12"><button class="btn secondary" id="fridge-cam" style="min-height:48px" disabled=${looking} onClick=${() => camRef.current.click()}><${Icon} name="camera" size=${20} /> ${looking ? 'Looking…' : 'Fridge photo'}</button>
      <button class="btn ghost" id="fridge-pick" style="min-height:48px" disabled=${looking} onClick=${() => fileRef.current.click()}><${Icon} name="image" size=${20} /> From Photos</button></div>
    ${seen === 0 && html`<${Notice} kind="info">I couldn’t see anything I know in that photo. Try a closer one, or tick things by hand.</${Notice}>`}
    ${seen > 0 && html`<${Notice} kind="info">I ticked ${seen} thing${seen === 1 ? '' : 's'} I could see. Please check the list: untick anything that’s wrong and tick anything I missed.</${Notice}>`}
    <div class="chips mt12" role="group" aria-label="What you have" style="gap:8px;flex-wrap:wrap">${GROUPS.map((g) => html`<button key=${g.id} class=${'chip' + (ticked.includes(g.id) ? ' on' : '')} style="min-height:48px" aria-pressed=${ticked.includes(g.id)} onClick=${() => toggle(g.id)}>${g.label}</button>`)}</div>
    ${ticked.length > 0 && matches.length === 0 && html`<${Notice} kind="info">Nothing in your recipes fits just yet. Tick a few more things, or ask for a new idea below.</${Notice}>`}
    ${matches.length > 0 && html`<h3 class="mt16" style="margin-bottom:8px">Your recipes that fit</h3>
      ${matches.map((x) => html`<div class="card mt8 fridge-match"><b style="font-size:1.0625rem">${x.meal.name}</b>
        <div class="small mt8">${x.all ? 'You have everything.' : 'You would still need: ' + x.missing.join(', ') + '.'}</div>
        <button class="btn secondary block mt12" style="min-height:48px" onClick=${() => onOpen(x.meal)}>👩‍🍳 How to make it · ${RECIPE_TIME[x.meal.id]}</button></div>`)}`}
    ${ticked.length >= 2 && html`<button class="btn block mt16" id="fridge-more" style="min-height:48px" disabled=${busy} onClick=${more}>${busy ? 'Thinking of something…' : '✨ Give me a new idea'}</button>`}
    ${err && html`<${Notice} kind="info"><span role="alert">${err}</span></${Notice}>`}
    ${idea && html`<div class="card mt16" id="fridge-idea"><b style="font-size:1.0625rem">${idea.name}</b><div class="tiny mt8">⏱ about ${idea.minutes} minutes · a new idea written by FORMA</div>
      <h3 class="mt12" style="margin-bottom:6px">What you need</h3><ul style="margin:0;padding-left:22px">${idea.need.map((n) => html`<li style="margin:4px 0">${n}</li>`)}</ul>
      <h3 class="mt12" style="margin-bottom:6px">Step by step</h3><ol style="margin:0;padding-left:22px">${idea.steps.map((st) => html`<li style="margin:6px 0">${st}</li>`)}</ol>
      ${idea.tip && html`<p class="small mt12" style="margin-bottom:0">${idea.tip}</p>`}
      <p class="tiny mt12" style="margin-bottom:0">This one is new, so I have not worked out its calories. Cook meat, poultry and fish all the way through.</p></div>`}
  </${Sheet}>`;
}
