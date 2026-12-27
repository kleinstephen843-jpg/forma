// Ask Kindstart (Premium): a simple coach chat. Type or use the keyboard's microphone. The chat stays on this phone.
import { html, useState, useEffect, useRef } from '../lib.js';
import { useStore } from '../store.js';
import { Icon, Sheet, Notice } from '../ui.js';
import { isPremium, askForma } from '../premium.js';
import { byId } from '../data/exercises.js';
import { RECIPE_TIME } from '../data/recipes-tags.js';
import { programById } from '../library.js';
import { STARTERS, DISCLAIMER, MAX_Q, pickCatalog, buildContext, loadChat, saveChat, clearChat, recipeIdeas, loadRecipeIdeas } from '../coach.js';
import { ExerciseSheet } from './workouts.js';
import { RecipeView } from './recipeview.js';
import { ProgramsSheet } from './programs.js';

function LinkChips({ links, onOpen }) {
  const rows = (links || []).map((l) => {
    if (l.type === 'exercise' && byId[l.id]) return { ...l, label: byId[l.id].name, icon: '💪' };
    if (l.type === 'recipe') { const m = recipeIdeas().find((x) => x.id === l.id); return m && RECIPE_TIME[l.id] ? { ...l, label: m.name, icon: '🍽️' } : null; }
    if (l.type === 'program' && programById[l.id]) return { ...l, label: programById[l.id].name, icon: '📚' };
    return null;
  }).filter(Boolean);
  if (!rows.length) return null;
  return html`<div class="col mt8" style="gap:8px">${rows.map((r) => html`<button class="btn secondary block ask-link" style="min-height:48px;justify-content:flex-start;text-align:left" onClick=${() => onOpen(r)}>
    <span aria-hidden="true">${r.icon}</span> <span class="grow">${r.label}</span> <${Icon} name="right" size=${18} /></button>`)}</div>`;
}

export function AskSheet({ onClose }) {
  const s = useStore();
  const [chat, setChat] = useState(loadChat);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [soon, setSoon] = useState(false);
  const [open, setOpen] = useState(null);
  const [, setIdeasIn] = useState(0);
  // The meal list loads on demand; chips that point at a recipe appear when it has arrived.
  useEffect(() => { loadRecipeIdeas().then(() => setIdeasIn(1), () => {}); }, []);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'end' }); }, [chat.length, busy]);

  async function send(text) {
    const question = String(text ?? q).trim().slice(0, MAX_Q);
    if (question.length < 3 || busy) return;
    setBusy(true); setErr(null); setQ('');
    const next = [...chat, { role: 'me', text: question }];
    setChat(next); saveChat(next);
    try {
      await loadRecipeIdeas().catch(() => {});
      const r = await askForma(question, buildContext(s), pickCatalog(question));
      const done = [...next, { role: 'coach', text: r.answer, links: r.links || [], left: r.asksLeftToday }];
      setChat(done); saveChat(done);
    } catch (e) {
      if (e.kind === 'soon') setSoon(true);
      setErr(e.kind === 'daily_limit' || e.kind === 'busy' ? { text: e.message, keep: true } : { text: e.message });
      setQ(question);
      const back = next.slice(0, -1); setChat(back); saveChat(back);
    }
    setBusy(false);
  }
  function openLink(l) { setOpen(l); }

  if (open?.type === 'exercise') return html`<${ExerciseSheet} ex=${byId[open.id]} readOnly onBack=${() => setOpen(null)} onClose=${onClose} />`;
  if (open?.type === 'recipe') {
    const m = recipeIdeas().find((x) => x.id === open.id);
    if (!m) return null;
    return html`<${Sheet} title=${m.name} onClose=${onClose}
      right=${html`<button class="icon-btn plain" aria-label="Back to Ask Kindstart" onClick=${() => setOpen(null)}><${Icon} name="left" /></button>`}><${RecipeView} meal=${m} /></${Sheet}>`;
  }
  if (open?.type === 'program') return html`<${ProgramsSheet} onClose=${() => setOpen(null)} />`;

  const last = [...chat].reverse().find((m) => m.role === 'coach');
  return html`<${Sheet} title="✨ Ask Kindstart" onClose=${onClose}>
    <div id="ask-chat" aria-live="polite">
      ${!chat.length && html`<p class="small" style="margin:0 0 12px">Ask me about a workout, a meal, or getting back on track. Type, or tap the microphone on your keyboard to speak.</p>
        <div class="col" style="gap:8px">${STARTERS.map((t) => html`<button class="btn secondary block ask-starter" style="min-height:52px;text-align:left;justify-content:flex-start;white-space:normal;line-height:1.3" onClick=${() => send(t)}>${t}</button>`)}</div>`}
      ${chat.map((m, i) => m.role === 'me'
        ? html`<div key=${i} class="ask-me" style="margin:12px 0 0 auto;max-width:85%;background:var(--sage-soft);padding:10px 14px;border-radius:16px;font-size:1rem;white-space:pre-wrap">${m.text}</div>`
        : html`<div key=${i} class="ask-coach card" style="margin:12px auto 0 0;max-width:95%;padding:12px 14px;box-shadow:none;border:1px solid var(--line, #00000011)">
            <div style="font-size:1rem;line-height:1.5;white-space:pre-wrap">${m.text}</div>
            <${LinkChips} links=${m.links} onOpen=${openLink} /></div>`)}
      ${busy && html`<div class="small mt12" role="status">Kindstart is thinking…</div>`}
      <div ref=${end}></div>
    </div>
    ${err && html`<div class="mt12"><${Notice} kind=${soon ? 'info' : 'warn'}>${err.text}</${Notice}></div>`}
    <label class="field mt12"><span>Your question</span>
      <textarea id="ask-input" class="input" rows="3" maxlength=${MAX_Q} placeholder="Type your question here" value=${q} onInput=${(e) => setQ(e.target.value)}></textarea></label>
    <button id="ask-send" class="btn block" style="min-height:52px" disabled=${busy || q.trim().length < 3} onClick=${() => send()}>Ask</button>
    <p class="tiny center mt12" id="ask-disclaimer">${DISCLAIMER}</p>
    <p class="tiny center">This chat stays on your phone.${last?.left != null ? ` ${last.left} question${last.left === 1 ? '' : 's'} left today.` : ''}</p>
    ${chat.length > 0 && html`<button class="btn ghost block" style="min-height:48px" onClick=${() => { clearChat(); setChat([]); setErr(null); }}>Clear this chat</button>`}
  </${Sheet}>`;
}
