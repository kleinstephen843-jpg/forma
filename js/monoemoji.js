// Owner rule (2026-12-27): Kindstart uses ONLY black, grey, white, gold and orange.
// Emoji are colour pictures drawn by the phone, so js/lib.js puts every emoji the screens render inside
// <span class="emo">, which css/app.css shows in grey. This happens while the screen is built (in the
// virtual DOM), so Preact keeps control of the page and nothing is duplicated on re-render.
const EMOJI = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)(?:\uFE0F|\u20E3|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const SKIP = new Set(['textarea', 'option', 'title', 'style', 'script', 'text', 'tspan', 'svg']);
const DONE = Symbol('emo');

export function hasEmoji(s) { EMOJI.lastIndex = 0; return typeof s === 'string' && EMOJI.test(s); }

/** "Lose 🍃 weight" → ["Lose ", <span class="emo">🍃</span>, " weight"] (built with the given h). */
export function splitEmoji(s, h) {
  const out = []; let last = 0, m;
  EMOJI.lastIndex = 0;
  while ((m = EMOJI.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(h('span', { class: 'emo' }, m[0]));
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

function fixChildren(children, h) {
  if (typeof children === 'string') return hasEmoji(children) ? splitEmoji(children, h) : children;
  if (Array.isArray(children)) {
    let changed = false;
    const out = [];
    for (const c of children) {
      if (typeof c === 'string' && hasEmoji(c)) { out.push(...splitEmoji(c, h)); changed = true; }
      else { const f = fixTree(c, h); if (f !== c) changed = true; out.push(f); }
    }
    return changed ? out : children;
  }
  return fixTree(children, h);
}

/** Walk a vnode tree once and wrap emoji in string children. Vnodes already walked are skipped. */
export function fixTree(node, h) {
  if (!node || typeof node !== 'object') return node;
  if (Array.isArray(node)) return fixChildren(node, h);
  if (node[DONE] || !node.props) return node;
  try { node[DONE] = true; } catch (e) { return node; }
  if (typeof node.type === 'string' && SKIP.has(node.type)) return node;
  if ('children' in node.props) {
    const c = fixChildren(node.props.children, h);
    if (c !== node.props.children) node.props.children = c;
  }
  return node;
}
