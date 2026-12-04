// Interactive anatomy: a stylized front/back body drawn as SVG.
// Each muscle is a tappable region. Shapes are defined for the left half and mirrored,
// then smoothed with Catmull-Rom curves so the figure stays soft and elegant.
import { html } from './lib.js';
import { MUSCLES } from './data/exercises.js';

const CX = 100;
const mirror = (pts) => pts.map(([x, y]) => [2 * CX - x, y]);

function smooth(pts, closed = true, t = 1) {
  const n = pts.length;
  const at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${pts[0][0]},${pts[0][1]}`;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * t, p1[1] + ((p2[1] - p0[1]) / 6) * t];
    const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * t, p2[1] - ((p3[1] - p1[1]) / 6) * t];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d + (closed ? ' Z' : '');
}

// ---- Body silhouette (left half, from neck down the outside, back up the inner leg) ----
const OUTLINE_L = [
  [92, 50], [91, 63], [82, 70], [68, 74], [59, 80], [54, 92], [51, 112], [49, 132], [46, 150],
  [43, 170], [40, 192], [36, 204], [34, 218], [39, 228], [45, 222], [47, 206], [49, 194],
  [54, 172], [58, 152], [61, 130], [64, 110], [67, 118], [69, 146], [67, 172], [64, 196],
  [65, 232], [69, 268], [68, 300], [70, 336], [74, 370], [70, 384], [82, 390], [90, 384],
  [88, 368], [91, 336], [91, 300], [92, 276], [95, 240], [98, 214], [99.5, 206],
];
const OUTLINE = [...OUTLINE_L, ...mirror(OUTLINE_L).reverse()];

// ---- Muscle regions (left half; mirrored for the right) ----
const FRONT = {
  traps:     [[90, 63], [80, 70], [84, 74], [92, 70]],
  shoulders: [[60, 81], [70, 76], [76, 82], [71, 96], [63, 106], [56, 100], [55, 89]],
  chest:     [[77, 81], [99, 84], [99, 110], [90, 116], [77, 112], [70, 103], [72, 91]],
  biceps:    [[57, 106], [64, 109], [63, 127], [60, 143], [53, 143], [51, 124]],
  forearms:  [[48, 151], [57, 151], [54, 172], [49, 192], [42, 192], [43, 171]],
  obliques:  [[73, 116], [86, 121], [86, 168], [83, 181], [71, 168], [70, 140]],
  abs:       [[89, 119], [99, 119], [99, 184], [92, 186], [88, 170], [88, 140]],
  quads:     [[68, 192], [83, 196], [90, 212], [89, 248], [84, 270], [74, 270], [68, 246], [66, 216]],
  adductors: [[92, 208], [99, 214], [97, 238], [92, 252], [91, 228]],
  calves:    [[72, 292], [80, 286], [88, 296], [88, 330], [82, 352], [76, 350], [71, 324]],
};
const BACK = {
  traps:      [[99.5, 56], [91, 58], [77, 72], [86, 80], [99.5, 108]],
  shoulders:  [[59, 82], [70, 77], [76, 85], [70, 100], [61, 105], [55, 95]],
  lats:       [[80, 86], [98, 108], [99, 140], [90, 150], [75, 134], [68, 110], [71, 96]],
  triceps:    [[56, 105], [64, 107], [64, 128], [60, 144], [52, 142], [50, 123]],
  forearms:   [[48, 151], [57, 151], [54, 172], [49, 192], [42, 192], [43, 171]],
  lowerback:  [[89, 150], [99, 144], [99, 176], [88, 178], [84, 164]],
  glutes:     [[71, 176], [99, 180], [99, 212], [88, 219], [74, 213], [66, 197]],
  hamstrings: [[68, 220], [86, 223], [95, 230], [92, 262], [84, 276], [74, 274], [67, 248]],
  calves:     [[70, 290], [84, 284], [92, 300], [90, 334], [82, 346], [74, 340], [68, 316]],
};
export const VIEW_MUSCLES = { front: Object.keys(FRONT), back: Object.keys(BACK) };

// subtle anatomical detail lines (left half)
const DETAIL_FRONT = [
  [[89, 136], [99, 136]], [[89, 152], [99, 152]], [[89, 168], [99, 168]],   // ab segments
  [[77, 278], [84, 282], [80, 288]],                                         // kneecap hint
];
const DETAIL_BACK = [
  [[99.5, 108], [99.5, 176]],                                                // spine
  [[86, 196], [96, 204]],
];

const PATHS = {};
for (const [view, set] of [['front', FRONT], ['back', BACK]]) {
  PATHS[view] = {};
  for (const [m, pts] of Object.entries(set)) PATHS[view][m] = [smooth(pts), smooth(mirror(pts))];
}
const OUTLINE_D = smooth(OUTLINE);
const line = (pts) => smooth(pts, false);

export function BodyMap({ view = 'front', selected, onSelect, hint = [], mini = false, primary = [], secondary = [], ariaLabel }) {
  const details = view === 'front' ? DETAIL_FRONT : DETAIL_BACK;
  const cls = (m) => {
    if (mini) return 'muscle static' + (primary.includes(m) ? ' sel' : secondary.includes(m) ? ' sec' : '');
    return 'muscle' + (selected === m ? ' sel' : hint.includes(m) ? ' hint' : '');
  };
  return html`<svg class=${'body-svg' + (mini ? ' mini-body' : '')} viewBox="22 6 156 390" role=${mini ? 'img' : 'group'}
      aria-label=${ariaLabel || (view === 'front' ? 'Body, front view' : 'Body, back view')}>
    <ellipse class="skin" cx="100" cy="30" rx="17" ry="21" />
    <path class="skin" d=${OUTLINE_D} />
    ${view === 'back' && html`<path class="detail" d="M86 22 Q100 14 114 22" />`}
    ${Object.entries(PATHS[view]).map(([m, [l, r]]) => html`
      <g key=${m} class=${cls(m)} data-muscle=${m}
         onClick=${mini ? null : () => onSelect?.(m)}
         role=${mini ? null : 'button'} tabindex=${mini ? null : 0}
         aria-label=${mini ? null : MUSCLES[m].name} aria-pressed=${mini ? null : selected === m}
         onKeyDown=${mini ? null : (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect?.(m))}>
        ${!mini && html`<path class="hit" d=${l} /><path class="hit" d=${r} />`}
        <path class="shape" d=${l} /><path class="shape" d=${r} />
      </g>`)}
    ${details.map((pts) => html`<path class="detail" d=${line(pts)} /><path class="detail" d=${line(mirror(pts))} />`)}
  </svg>`;
}

/** Raw path data so other modules (the share card) can draw the same figure on a canvas. */
export const bodyShapes = (view) => ({ outline: OUTLINE_D, muscles: PATHS[view] });

/** Small body thumbnail that highlights the muscles an exercise works. */
export function MiniBody({ primary = [], secondary = [] }) {
  const score = (v) => primary.filter((m) => VIEW_MUSCLES[v].includes(m)).length * 2 +
    secondary.filter((m) => VIEW_MUSCLES[v].includes(m)).length;
  const view = score('back') > score('front') ? 'back' : 'front';
  return html`<${BodyMap} mini view=${view} primary=${primary} secondary=${secondary} ariaLabel="Muscles worked" />`;
}
