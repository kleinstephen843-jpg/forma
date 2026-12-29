// Kindstart palette (owner decision 2026-12-27, yellow added 2026-12-29): ONLY black, grey, white, gold, orange, yellow, green and pink.
// Run once: node tools/palette.mjs  → maps every colour literal in the app to that palette.
// tests/palette.mjs keeps it that way.
import fs from 'node:fs';
import path from 'node:path';

const hex2 = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
function hsl2rgb(h, s, l) { const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; }
export const ORANGE_H = 28, GOLD_H = 42, YELLOW_H = 52, GREEN_H = 142, PINK_H = 330; // yellow, green and pink added by the owner 2026-12-29
/** Map any rgb to the palette: neutral greys keep their lightness; warm yellows become gold; every other hue becomes orange (or grey if very dark/blue-ish). */
export function mapRGB(r, g, b) {
  const [h, s, l] = rgb2hsl(r, g, b);
  if (s < 0.12 || l < 0.16 || l > 0.975 || (l > 0.86 && s < 0.6) || l < 0.42) { const v = (r * .299 + g * .587 + b * .114); return [v, v, v]; }
  if (h >= 200 && h < 330) { const v = (r * .299 + g * .587 + b * .114); return [v, v, v]; } // blue/purple → grey
  const hue = (h >= 38 && h < 70) ? GOLD_H : ORANGE_H;
  const sat = l > 0.9 ? 0.75 : Math.max(s, 0.72);
  return hsl2rgb(hue, Math.min(sat, 0.92), l);
}
const toHex = ([r, g, b]) => ('#' + hex2(r) + hex2(g) + hex2(b)).toUpperCase();
export function mapLiteral(lit) {
  let m;
  if ((m = lit.match(/^#([0-9a-f]{3,8})$/i))) {
    let h = m[1]; if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    const a = h.length === 8 ? h.slice(6) : '';
    return toHex(mapRGB(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16))) + a.toUpperCase();
  }
  if ((m = lit.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+%?)\s*)?\)$/i))) {
    const [r, g, b] = mapRGB(+m[1], +m[2], +m[3]).map(Math.round);
    return m[4] !== undefined ? `rgba(${r}, ${g}, ${b}, ${m[4]})` : `rgb(${r}, ${g}, ${b})`;
  }
  return lit;
}
export const LIT_RE = /#[0-9a-fA-F]{3,8}\b(?![0-9a-zA-Z_-])|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+%?\s*)?\)/g;
export const FILES = () => {
  const out = ['css/app.css', 'index.html', 'welcome.html', 'privacy.html', 'terms.html', 'stats.html', 'manifest.webmanifest', 'icons/icon.svg'];
  const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== 'vendor') walk(p); } else if (p.endsWith('.js')) out.push(p.replace(/\\/g, '/')); } };
  walk('js');
  return out.filter((f) => fs.existsSync(f));
};
if (process.argv[1] && /tools[\\/]palette\.mjs$/.test(process.argv[1])) {
  let n = 0;
  for (const f of FILES()) {
    const src = fs.readFileSync(f, 'utf8');
    // skip hex-looking things that are not colours: ids like #app, url fragments (#/home) never match 3-8 hex + boundary rules above
    const out = src.replace(LIT_RE, (lit) => { const v = mapLiteral(lit); if (v !== lit) n++; return v; });
    if (out !== src) fs.writeFileSync(f, out);
  }
  console.log('mapped', n, 'colour literals');
}
