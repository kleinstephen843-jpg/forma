// SVG line and bar charts.
import { html, useState } from './lib.js';

const W = 340, PT = 12;

function niceRange(min, max) {
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.15;
  return [min - pad, max + pad];
}
function ticks(lo, hi, n = 4) {
  const step = (hi - lo) / n;
  return Array.from({ length: n + 1 }, (_, i) => lo + step * i);
}
// "1,000"; "1.0k" for five figures and at large text.
export const bigText = () => { try { return parseFloat(getComputedStyle(document.documentElement).fontSize) > 19; } catch { return false; } };
const fmt = (v) => (Math.abs(v) >= 10000 || (Math.abs(v) >= 1000 && bigText()) ? (v / 1000).toFixed(1) + 'k' : Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : Math.round(v));

/** points: [{ label, value }] in time order */
export function LineChart({ points, color = 'var(--sage)', target = null, unit = '', id = 'lc', avg = null }) {
  const [sel, setSel] = useState(null);
  if (!points.length) return null;
  const cur = sel != null && points[sel] ? sel : points.length - 1, n = points.length - 1;
  const avgOk = avg && avg.length === points.length && avg.every((v) => Number.isFinite(v));
  const vals = points.map((p) => p.value).concat(target != null ? [target] : []).concat(avgOk ? avg : []);
  const [lo, hi] = niceRange(Math.min(...vals), Math.max(...vals));
  const yl = (t) => String(hi - lo < 8 ? t.toFixed(1) : fmt(t));
  // Room for large text.
  let em = 12; try { em = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.75 || 12; } catch {}
  const cw = em * 0.58, xw = Math.max(...points.map((p) => p.label.length)) * cw;
  const PL = Math.max(34, Math.max(...ticks(lo, hi).map((t) => yl(t).length)) * cw - 2), PR = Math.max(10, xw / 2 - 8), PB = Math.max(26, 10 + em * 1.3), H = 144 + PB;
  const x = (i) => PL + (points.length === 1 ? (W - PL - PR) / 2 : (i * (W - PL - PR)) / (points.length - 1));
  const y = (v) => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${d} L${x(points.length - 1)},${H - PB} L${x(0)},${H - PB} Z`;
  const labelEvery = Math.ceil(points.length / Math.max(2, Math.min(6, Math.floor((W - PL - PR) / (xw + 2)))));
  return html`<div class="chart-wrap"><div class="chart-readout" aria-live="polite"><b>${points[cur].value}${unit}</b> <span>${cur === points.length - 1 && sel == null ? 'latest, ' : ''}${points[cur].label}</span></div>
  <svg class="chart" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${'Line chart. Latest: ' + points[points.length - 1].value + unit}>
    <defs><linearGradient id=${id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color=${color} stop-opacity=".22" /><stop offset="1" stop-color=${color} stop-opacity="0" />
    </linearGradient></defs>
    ${ticks(lo, hi).map((t) => html`<line x1=${PL} x2=${W - PR} y1=${y(t)} y2=${y(t)} style="stroke:var(--track)" />
      <text x=${PL - 6} y=${y(t) + 4} text-anchor="end">${yl(t)}</text>`)}
    ${target != null && html`<line x1=${PL} x2=${W - PR} y1=${y(target)} y2=${y(target)} stroke="var(--peach)" stroke-dasharray="4 4" stroke-width="1.5" />`}
    <path d=${area} fill=${`url(#${id})`} />
    <path d=${d} fill="none" stroke=${color} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
    ${avgOk && html`<path id="avg-line" d=${avg.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} fill="none" stroke="var(--peach)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />`}
    ${points.map((p, i) => html`<circle cx=${x(i)} cy=${y(p.value)} r=${i === cur ? 6 : 3} style=${i === cur ? 'fill:' + color : 'fill:var(--surface)'} stroke=${color} stroke-width="2"><title>${p.label}: ${p.value}${unit}</title></circle>`)}
    ${points.map((p, i) => html`<circle class="hit" cx=${x(i)} cy=${y(p.value)} r=${Math.max(14, Math.min(24, (W - PL - PR) / points.length / 2))} fill="transparent" onClick=${() => setSel(i)} />`)}
    ${points.map((p, i) => ((i % labelEvery === 0 && (n - i) * 4 >= labelEvery * 3) || i === n) && html`<text x=${x(i)} y=${H - 6} text-anchor="middle">${p.label}</text>`)}
  </svg><ul class="sr">${points.map((p) => html`<li>${p.label}: ${p.value}${unit}</li>`)}</ul></div>`;
}

/** bars: [{ label, value, color? }] */
function niceStep(raw) {
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

export function BarChart({ bars, color = 'var(--sage)', target = null, overColor = 'var(--peach)', unit = '' }) {
  const H = 170, PL = 34, PR = 10, PB = 26;
  const [sel, setSel] = useState(null);
  const cur = sel != null && bars[sel] ? sel : bars.length - 1;
  const peak = Math.max(1, target || 0, ...bars.map((b) => b.value)) * 1.08;
  const step = Math.max(1, niceStep(peak / 3));
  const max = Math.ceil(peak / step) * step;
  const bw = (W - PL - PR) / bars.length;
  const y = (v) => PT + (1 - v / max) * (H - PT - PB);
  return html`<div class="chart-wrap"><div class="chart-readout" aria-live="polite"><b>${Math.round(bars[cur].value).toLocaleString()}${unit}</b> <span>${bars[cur].full || bars[cur].label}${cur === bars.length - 1 && sel == null ? ' (latest)' : ''}</span></div>
  <svg class="chart" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${'Bar chart. Latest: ' + Math.round(bars[bars.length - 1].value) + unit}>
    ${ticks(0, max, Math.round(max / step)).map((t) => html`<line x1=${PL} x2=${W - PR} y1=${y(t)} y2=${y(t)} style="stroke:var(--track)" />
      <text x=${PL - 6} y=${y(t) + 4} text-anchor="end">${fmt(t)}</text>`)}
    ${bars.map((b, i) => {
      const h = Math.max(b.value > 0 ? 3 : 0, H - PB - y(b.value));
      const c = b.color || (target && b.value > target * 1.05 ? overColor : color);
      return html`<g>
        <rect x=${PL + i * bw + bw * 0.18} y=${H - PB - h} width=${bw * 0.64} height=${h} rx=${Math.min(6, bw * 0.3)} fill=${c} opacity=${b.dim ? 0.35 : 1} stroke=${i === cur ? 'var(--ink)' : 'none'} stroke-width="1.5">
          <title>${b.label}: ${Math.round(b.value)}</title></rect>
        <text x=${PL + i * bw + bw / 2} y=${H - 8} text-anchor="middle" style=${i === cur ? 'font-weight:700;fill:var(--ink)' : ''}>${(b.label.length > 3 && bars.length > 6 && (bars.length - 1 - i) % 2 && i !== cur) ? '' : b.label}</text>
        <rect x=${PL + i * bw} y=${PT} width=${bw} height=${H - PT} fill="transparent" class="hit" onClick=${() => setSel(i)} />
      </g>`;
    })}
    ${target != null && html`<line x1=${PL} x2=${W - PR} y1=${y(target)} y2=${y(target)} stroke="var(--peach)" stroke-dasharray="4 4" stroke-width="1.5" />`}
  </svg><ul class="sr">${bars.map((b) => html`<li>${b.full || b.label}: ${Math.round(b.value).toLocaleString()}${unit}</li>`)}</ul></div>`;
}
