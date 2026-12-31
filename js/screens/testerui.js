// E9.2: the tester check-in card (Home) and sheet. Only renders in tester mode, which only a ?tester=1 link turns on.
import { html, useState } from '../lib.js';
import { Sheet, toast } from '../ui.js';
import { store } from '../store.js';
import { read, due, answer, skip, shareText, LOVED } from '../tester.js';

function CheckinSheet({ d, today, onClose }) {
  const [rating, setRating] = useState(null), [loved, setLoved] = useState(''), [annoyed, setAnnoyed] = useState(''), [missed, setMissed] = useState(''), [withUsage, setUsage] = useState(false), [saved, setSaved] = useState(false);
  const rec = () => read();
  const save = () => { answer(rec(), d, { rating, loved, annoyed, missed }, today); setSaved(true); };
  const send = async () => {
    const text = shareText(rec(), d, withUsage, store.get(), today);
    try { if (navigator.share) await navigator.share({ title: 'Kindstart tester check-in', text }); else { await navigator.clipboard.writeText(text); toast('Copied. Paste it into a message.'); } } catch {}
  };
  return html`<${Sheet} title=${'Day ' + d + ' check-in'} onClose=${onClose}>
    <div class="small u-ink2">Four quick questions. Your answers stay on this phone until you choose to send them.</div>
    <div class="mt12"><b>How would you rate Kindstart, 1 to 10?</b></div>
    <div class="row mt8" style="gap:6px;flex-wrap:wrap">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => html`<button class=${'btn ' + (rating === n ? '' : 'ghost')} id=${'tester-r' + n} aria-pressed=${rating === n} style="min-width:48px;min-height:48px;padding:4px" onClick=${() => setRating(n)}>${n}</button>`)}</div>
    <label class="mt12" style="display:block"><b>What did you love?</b><textarea id="tester-loved" class="input mt8" rows="2" maxlength="600" value=${loved} onInput=${(e) => setLoved(e.target.value)}></textarea></label>
    <label class="mt12" style="display:block"><b>What annoyed you?</b><textarea id="tester-annoyed" class="input mt8" rows="2" maxlength="600" value=${annoyed} onInput=${(e) => setAnnoyed(e.target.value)}></textarea></label>
    <div class="mt12"><b>How would you feel if Kindstart disappeared?</b></div>
    <div class="col mt8" style="gap:6px">${LOVED.map((o, i) => html`<button class=${'btn ' + (missed === o ? '' : 'ghost')} id=${'tester-m' + i} aria-pressed=${missed === o} onClick=${() => setMissed(o)}>${o}</button>`)}</div>
    <button class="btn mt16" id="tester-save" disabled=${rating == null} onClick=${save}>Save my answers</button>
    ${saved && html`<div class="card tint mt12" id="tester-saved"><div class="small">Saved on this phone. Nothing has been sent.</div>
      <label class="row mt8" style="gap:8px;align-items:center"><input type="checkbox" id="tester-usage" checked=${withUsage} onChange=${(e) => setUsage(e.target.checked)} /><span class="small">Also include a usage summary (days active, workouts, meals logged, track; counts only)</span></label>
      <button class="btn mt12" id="tester-send" onClick=${send}>Send to the Kindstart team</button></div>`}
  </${Sheet}>`;
}
export function TesterCard({ today }) {
  const [open, setOpen] = useState(false), [, bump] = useState(0);
  const rec = read(); const d = due(rec, today);
  if (!d) return null;
  return html`<div class="card tint mt16" id="tester-card"><div class="eyebrow">Tester check-in</div>
    <div class="mt8"><b>Day ${d}: how is Kindstart going?</b></div><div class="small u-ink2 mt4">Four quick questions. Nothing is sent unless you tap send.</div>
    <div class="row u-wrap mt12" style="gap:12px"><button class="btn u-nw" id="tester-open" onClick=${() => setOpen(true)}>Answer now</button><button class="link u-nw" id="tester-skip" onClick=${() => { skip(rec, d); bump((n) => n + 1); }}>Not now</button></div>
    ${open && html`<${CheckinSheet} d=${d} today=${today} onClose=${() => { setOpen(false); bump((n) => n + 1); }} />`}</div>`;
}
