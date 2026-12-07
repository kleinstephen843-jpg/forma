// Shared by tests/a11y.mjs and tests/a11yaccount.mjs: the screen-reader audit of the top sheet or the whole screen.
export // Runs in the page, on the top sheet when one is open, otherwise on the whole screen.
const audit = (p) => p.evaluate(() => {
  const sheets = [...document.querySelectorAll('.sheet')]; const root = sheets.length ? sheets[sheets.length - 1] : document.body;
  const seen = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('[aria-hidden="true"]'); };
  const short = (e) => e.outerHTML.replace(/\s+/g, ' ').slice(0, 110);
  const byIds = (e, attr) => (e.getAttribute(attr) || '').split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ').trim();
  const out = { unnamed: [], boxes: [], heads: [], taps: [], dialog: [] };
  // 1. Buttons and links: text, aria-label, aria-labelledby, title, or a picture with alt text.
  for (const e of root.querySelectorAll('button,a,[role=button],[role=tab],[role=checkbox],[role=switch],summary')) {
    if (!seen(e)) continue;
    const name = (e.getAttribute('aria-label') || byIds(e, 'aria-labelledby') || (e.innerText || '').trim() || e.getAttribute('title') || [...e.querySelectorAll('img[alt]')].map((i) => i.alt).join('')).trim();
    if (!name) out.unnamed.push(short(e));
  }
  // 2. Boxes she types or picks in: a real label. Grey hint text alone does not count (it disappears as she types).
  for (const e of root.querySelectorAll('input,select,textarea')) {
    if (e.type === 'hidden' || (!seen(e) && e.type !== 'file' && e.type !== 'checkbox' && e.type !== 'radio')) continue;
    if (e.type === 'file' && (e.closest('label') || e.getAttribute('aria-label') || e.hidden || getComputedStyle(e).display === 'none')) continue;
    const lab = e.id && document.querySelector('label[for="' + e.id + '"]');
    const name = (e.getAttribute('aria-label') || byIds(e, 'aria-labelledby') || (lab && lab.textContent) || (e.closest('label') && e.closest('label').textContent) || e.getAttribute('title') || '').trim();
    if (!name) out.boxes.push(short(e));
  }
  // 3. Headings go down one level at a time.
  let last = 0; const hs = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')].filter(seen);
  for (const h of hs) { const lv = +(h.getAttribute('aria-level') || h.tagName[1]); if (last && lv > last + 1) out.heads.push(`h${last} then h${lv} "${h.textContent.trim().slice(0, 40)}"`); last = lv; }
  if (!hs.length) out.heads.push('no heading at all');
  // 4. Something that looks tappable (hand cursor) but is not a button, link or box.
  for (const e of root.querySelectorAll('*')) {
    if (!seen(e) || getComputedStyle(e).cursor !== 'pointer') continue;
    if (e.closest('svg[role=img][aria-label]')) continue; // a chart: it reads its latest number out as one picture (QA A4: the single points cannot be reached)
    if (e.closest('button,a,input,select,textarea,label,summary,[role=button],[role=tab],[role=checkbox],[role=switch],[tabindex]')) continue;
    if (e.parentElement && getComputedStyle(e.parentElement).cursor === 'pointer') continue;
    out.taps.push(short(e));
  }
  // 5. A sheet says what it is.
  if (sheets.length && !(root.getAttribute('aria-label') || byIds(root, 'aria-labelledby'))) out.dialog.push('sheet with no name: ' + short(root));
  out.focusIn = !sheets.length || root.contains(document.activeElement);
  return out;
});
export const makeReport = (ok) => (name, r) => {
  const cut = (a) => (process.env.LIST ? a : a.slice(0, 3)).join('\n      ');
  ok(!r.unnamed.length, `${name}: button or link with no name (${r.unnamed.length}):\n      ${cut(r.unnamed)}`);
  ok(!r.boxes.length, `${name}: box with no label (${r.boxes.length}):\n      ${cut(r.boxes)}`);
  ok(!r.heads.length, `${name}: headings: ${cut(r.heads)}`);
  ok(!r.taps.length, `${name}: tappable but not a button (${r.taps.length}):\n      ${cut(r.taps)}`);
  ok(!r.dialog.length, `${name}: ${cut(r.dialog)}`);
};
