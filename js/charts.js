// Lightweight SVG charts (no library): line chart and bar chart.
import { html } from './lib.js';

const W = 340, H = 170, PL = 34, PR = 10, PT = 12, PB = 26;

function niceRange(min, max) {
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.15;
  return [min - pad, max + pad];
}
function ticks(lo, hi, n = 4) {
  const step = (hi - lo) / n;
  return Array.from({ length: n + 1 }, (_, i) => lo + step * i);
}
const fmt = (v) => (Math.abs(v) >= 1000 ? (v / 1000).toFixed(1) + 'k' : Math.round(v));

/** points: [{ label, value }] in time order */
export function LineChart({ points, color = 'var(--sage)', target = null, unit = '', id = 'lc' }) {
  if (!points.length) return null;
  const vals = points.map((p) => p.value).concat(target != null ? [target] : []);
  const [lo, hi] = niceRange(Math.min(...vals), Math.max(...vals));
  const x = (i) => PL + (points.length === 1 ? (W - PL - PR) / 2 : (i * (W - PL - PR)) / (points.length - 1));
  const y = (v) => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${d} L${x(points.length - 1)},${H - PB} L${x(0)},${H - PB} Z`;
  const labelEvery = Math.ceil(points.length / 6);
  return html`<svg class="chart" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label="Line chart">
    <defs><linearGradient id=${id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color=${color} stop-opacity=".22" /><stop offset="1" stop-color=${color} stop-opacity="0" />
    </linearGradient></defs>
    ${ticks(lo, hi).map((t) => html`<line x1=${PL} x2=${W - PR} y1=${y(t)} y2=${y(t)} style="stroke:var(--track)" />
      <text x=${PL - 6} y=${y(t) + 4} text-anchor="end">${hi - lo < 8 ? t.toFixed(1) : fmt(t)}</text>`)}
    ${target != null && html`<line x1=${PL} x2=${W - PR} y1=${y(target)} y2=${y(target)} stroke="var(--peach)" stroke-dasharray="4 4" stroke-width="1.5" />`}
    <path d=${area} fill=${`url(#${id})`} />
    <path d=${d} fill="none" stroke=${color} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
    ${points.map((p, i) => html`<circle cx=${x(i)} cy=${y(p.value)} r=${i === points.length - 1 ? 4.5 : 3} style="fill:var(--surface)" stroke=${color} stroke-width="2"><title>${p.label}: ${p.value}${unit}</title></circle>`)}
    ${points.map((p, i) => (i % labelEvery === 0 || i === points.length - 1) && html`<text x=${x(i)} y=${H - 6} text-anchor="middle">${p.label}</text>`)}
  </svg>`;
}

/** bars: [{ label, value, color? }] */
function niceStep(raw) {
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

export function BarChart({ bars, color = 'var(--sage)', target = null, overColor = 'var(--peach)' }) {
  const peak = Math.max(1, target || 0, ...bars.map((b) => b.value)) * 1.08;
  const step = Math.max(1, niceStep(peak / 3));
  const max = Math.ceil(peak / step) * step;
  const bw = (W - PL - PR) / bars.length;
  const y = (v) => PT + (1 - v / max) * (H - PT - PB);
  return html`<svg class="chart" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label="Bar chart">
    ${ticks(0, max, Math.round(max / step)).map((t) => html`<line x1=${PL} x2=${W - PR} y1=${y(t)} y2=${y(t)} style="stroke:var(--track)" />
      <text x=${PL - 6} y=${y(t) + 4} text-anchor="end">${fmt(t)}</text>`)}
    ${bars.map((b, i) => {
      const h = Math.max(b.value > 0 ? 3 : 0, H - PB - y(b.value));
      const c = b.color || (target && b.value > target * 1.05 ? overColor : color);
      return html`<g>
        <rect x=${PL + i * bw + bw * 0.18} y=${H - PB - h} width=${bw * 0.64} height=${h} rx=${Math.min(6, bw * 0.3)} fill=${c} opacity=${b.dim ? 0.35 : 1}>
          <title>${b.label}: ${Math.round(b.value)}</title></rect>
        <text x=${PL + i * bw + bw / 2} y=${H - 8} text-anchor="middle">${b.label}</text>
      </g>`;
    })}
    ${target != null && html`<line x1=${PL} x2=${W - PR} y1=${y(target)} y2=${y(target)} stroke="var(--peach)" stroke-dasharray="4 4" stroke-width="1.5" />`}
  </svg>`;
}
