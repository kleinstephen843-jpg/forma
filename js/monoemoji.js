// Owner rule (2026-12-27): Kindstart uses ONLY black, grey, white, gold and orange.
// Emoji are colour pictures drawn by the phone, so every emoji on screen is wrapped in <span class="emo">,
// which css/app.css shows in grey. Text, form fields and drawings are left alone.
const EMOJI = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)(?:\uFE0F|\u20E3|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const SKIP = 'script,style,textarea,input,select,option,svg,canvas,[contenteditable],.emo';

/** Split one text node so each emoji sits in its own grey span. Returns true when it changed something. */
export function wrapText(node) {
  const text = node.nodeValue;
  if (!text) return false;
  EMOJI.lastIndex = 0;
  if (!EMOJI.test(text)) return false;
  const parent = node.parentElement;
  if (!parent || parent.closest(SKIP)) return false;
  EMOJI.lastIndex = 0;
  const frag = document.createDocumentFragment();
  let last = 0, m;
  while ((m = EMOJI.exec(text))) {
    if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
    const s = document.createElement('span');
    s.className = 'emo';
    s.textContent = m[0];
    frag.appendChild(s);
    last = m.index + m[0].length;
  }
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  parent.replaceChild(frag, node);
  return true;
}

export function wrapAll(root) {
  if (!root) return;
  if (root.nodeType === 3) { wrapText(root); return; }
  if (root.nodeType !== 1 || (root.closest && root.closest(SKIP))) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
  nodes.forEach(wrapText);
}

export function installMonoEmoji(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || !doc.body || typeof MutationObserver === 'undefined') return;
  wrapAll(doc.body);
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData') wrapText(r.target);
      else r.addedNodes.forEach(wrapAll);
    }
  }).observe(doc.body, { childList: true, subtree: true, characterData: true });
}

if (typeof document !== 'undefined') {
  if (document.body) installMonoEmoji();
  else document.addEventListener('DOMContentLoaded', () => installMonoEmoji(), { once: true });
}
