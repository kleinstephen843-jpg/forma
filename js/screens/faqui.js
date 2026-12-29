// E5.3: "Common questions" sheet, offline and free. Reachable from the player and every exercise sheet.
import { html, useState } from '../lib.js';
import { Sheet } from '../ui.js';
import { FAQ } from '../data/faq.js';

export function FaqSheet({ onClose }) {
  const [open, setOpen] = useState(null);
  return html`<${Sheet} title="Common questions" onClose=${onClose}>
    <p class="sub" style="margin:-6px 0 12px">Quick, plain answers. They work offline and are free.</p>
    ${FAQ.map((f) => html`<div class="card flat" style="padding:4px 14px;margin-bottom:10px">
      <button class="link faq-q" aria-expanded=${open === f.id ? 'true' : 'false'} data-faq=${f.id} style="width:100%;text-align:left;min-height:48px;font-weight:700" onClick=${() => setOpen(open === f.id ? null : f.id)}>${f.q}</button>
      ${open === f.id && html`<div class="faq-a" style="padding-bottom:12px">${f.a.map((t) => html`<p class="small" style="margin:0 0 8px">${t}</p>`)}<p class="small" style="margin:0"><b>${f.see}</b></p></div>`}
    </div>`)}
    <p class="tiny">This is general information, not medical advice.</p>
  </${Sheet}>`;
}
