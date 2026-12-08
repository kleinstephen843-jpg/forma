// The small "Ask Kindstart" card on Home and in Profile. It lives apart from the chat itself (askui.js) so the chat, with the food and recipe lists it needs, is only fetched when she taps the card (and quietly when the phone is idle).
import { html, useState, useEffect } from '../lib.js';
import { useStore } from '../store.js';
import { Icon } from '../ui.js';
import { isPremium } from '../premium.js';
import { whenIdle } from '../ondemand.js';

let sheetLoad = null;
const loadSheet = () => (sheetLoad ||= import('./askui.js').then((m) => m.AskSheet, (e) => { sheetLoad = null; throw e; }));

/** Only members (including free-code holders) see it, and never with an upgrade prompt. */
export function AskCard() {
  const s = useStore();
  const [Sheet, setSheet] = useState(null);
  const [open, setOpen] = useState(false);
  const member = isPremium(s);
  useEffect(() => { if (member) whenIdle(() => loadSheet().catch(() => {})); }, [member]);
  if (!member) return null;
  const tap = () => { loadSheet().then((C) => { setSheet(() => C); setOpen(true); }).catch(() => {}); };
  return html`<button id="ask-card" class="card tint row u-mh48 mt16" style="width:100%;text-align:left;gap:12px;padding:14px 16px;align-items:center" onClick=${tap}>
      <span class="u-fs175" aria-hidden="true">✨</span><span class="grow"><b>Ask Kindstart</b><div class="small">A kind answer about workouts, food, or restarting</div></span><${Icon} name="right" size=${18} /></button>
    ${open && Sheet && html`<${Sheet} onClose=${() => setOpen(false)} />`}`;
}
