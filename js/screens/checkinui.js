// E4.7: weekly coach check-in card on Home (Prep only). Saved as a clean printable page (PDF) and a CSV; nothing is uploaded.
import { html, useState } from '../lib.js';
import { Sheet, toast } from '../ui.js';
import { prepOn } from '../prep.js';
import { buildCheckin, toCsv, toHtml } from '../checkin.js';
import { getPhoto } from '../photos.js';

export function CheckinCard({ s, today }) {
  const [open, setOpen] = useState(false);
  if (!prepOn(s)) return null;
  return html`<div class="card tint mt16" id="checkin-card"><div class="eyebrow">Weekly check-in</div>
    <div class="small mt8">One page for your coach: weight, macros, training, cardio and your checklist. It stays on this phone until you send it.</div>
    <button class="btn ghost block mt12" id="checkin-open" style="min-height:48px" onClick=${() => setOpen(true)}>Make this week's check-in</button>
    ${open && html`<${CheckinSheet} s=${s} today=${today} onClose=${() => setOpen(false)} />`}
  </div>`;
}
function CheckinSheet({ s, today, onClose }) {
  const [note, setNote] = useState(''), [withPhotos, setWithPhotos] = useState(false);
  const havePhotos = (s.photos || []).length > 0;
  async function make() {
    const photos = [];
    if (withPhotos) for (const p of (s.photos || []).slice(-2)) { try { const dataUrl = await getPhoto(p.id); if (dataUrl) photos.push({ date: p.date, dataUrl }); } catch (e) { /* skip a photo that cannot be read */ } }
    return buildCheckin(s, today, { note, photos });
  }
  async function pdf() {
    const c = await make(), f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; f.srcdoc = toHtml(c);
    f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('Could not open print'); } setTimeout(() => f.remove(), 60000); };
    document.body.appendChild(f);
  }
  async function csv() {
    const c = await make(), file = new File([toCsv(c)], 'kindstart-check-in-' + c.to + '.csv', { type: 'text/csv' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Weekly check-in' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  return html`<${Sheet} title="Weekly check-in" onClose=${onClose}>
    <label class="small" for="ci-note" style="display:block">A note for your coach (optional)</label>
    <input id="ci-note" class="input" value=${note} onInput=${(e) => setNote(e.target.value)} maxlength="120" style="min-height:48px" />
    ${havePhotos && html`<label class="row mt12" style="min-height:48px;gap:12px;align-items:center"><input type="checkbox" id="ci-photos" checked=${withPhotos} onChange=${(e) => setWithPhotos(e.target.checked)} style="width:24px;height:24px" /><span>Include my latest progress photos</span></label>`}
    <button class="btn block mt16" id="ci-pdf" onClick=${pdf}>Save as PDF</button>
    <button class="btn block mt12" id="ci-csv" onClick=${csv}>Send as CSV</button>
    <button class="btn ghost block mt12" id="ci-done" onClick=${onClose}>Done</button></${Sheet}>`;
}
