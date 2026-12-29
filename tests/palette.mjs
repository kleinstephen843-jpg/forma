// Owner rule (2026-12-27): the app uses ONLY black, grey, white, gold, orange, yellow, green and pink (yellow, green and pink added 2026-12-29). No other colour, ever.
// Pure (no browser), so it runs in every fast check. Scans every colour written in the app's CSS, HTML,
// manifest, icon and JavaScript (not js/vendor) and fails on anything outside the palette.
// To add a colour, pick one from tools/palette.mjs (or run `node tools/palette.mjs` to map it).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const { FILES, LIT_RE, GOLD_H, ORANGE_H, YELLOW_H, GREEN_H, PINK_H } = await import('../tools/palette.mjs');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };

function rgbOf(lit) {
  let m;
  if ((m = lit.match(/^#([0-9a-f]{3,8})$/i))) {
    let h = m[1]; if (h.length <= 4) h = h.split('').map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  m = lit.match(/([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  return [+m[1], +m[2], +m[3]];
}
function hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
/** black / grey / white: no real hue. gold or orange: hue near the palette's, clearly saturated. */
export function allowed(lit) {
  const [h, s, l] = hsl(rgbOf(lit));
  if (s <= 0.12 || l <= 0.06 || l >= 0.985) return true;
  return s >= 0.55 && (Math.abs(h - ORANGE_H) <= 8 || Math.abs(h - GOLD_H) <= 8 || Math.abs(h - YELLOW_H) <= 8 || Math.abs(h - GREEN_H) <= 10 || Math.abs(h - PINK_H) <= 12);
}

const NAMED = /(?:color|fill|stroke|background(?:-color)?|stop-color|border(?:-[a-z]+)?-color)\s*[:=]\s*['"]?(red|green|blue|purple|pink|teal|navy|olive|maroon|lime|aqua|fuchsia|yellow|brown|tomato|coral|salmon|crimson|violet|indigo|cyan|magenta|turquoise|beige|tan|khaki|lavender|plum|orchid|skyblue|steelblue|seagreen|forestgreen|darkgreen|darkred|darkblue)\b/gi;
let count = 0;
for (const f of FILES()) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(LIT_RE)) { count++; ok(allowed(m[0]), `${f}: ${m[0]} is not black, grey, white, gold, orange, yellow, green or pink`); }
  for (const m of src.matchAll(NAMED)) ok(false, `${f}: named colour "${m[1]}" is not allowed`);
  ok(!/hsla?\(/i.test(src) || f === 'tools/palette.mjs', `${f}: no hsl() colours (use hex from the palette)`);
}
ok(count > 300, `found the app's colours (${count})`);
// The rule really bites: these must be refused.
// Owner, 2026-12-29: NO red or purple ever. These must always be refused.
for (const x of ['#4F7F6E', '#8C86C9', '#C8574A', '#2E7DFF', '#00FF00', 'rgb(200, 30, 30)', '#FF0000', '#E11D48', '#DC2626', '#B91C1C', '#9333EA', '#7C3AED', '#C026D3', '#A21CAF', '#6D28D9', '#F43F5E', 'rgb(128, 0, 128)']) ok(!allowed(x), `refuses ${x} (red, purple or another colour)`);
for (const x of ['#000000', '#FFFFFF', '#5E5E5E', '#D4A63A', '#F28C28', '#B85000', '#7A5C0E', '#FFD21F', '#FFE14D', '#22C55E', '#4ADE80', '#EC4899', '#F472B6']) ok(allowed(x), `accepts ${x}`);
console.log(bad ? `${bad} FAILED` : `palette ok (${count} colours checked)`);
process.exit(bad ? 1 : 0);
