// Cartoon exercise demos: a small stick/mannequin rig drawn as inline SVG and animated in code.
// Poses live in js/demo_poses.js. Side view, figure faces right unless a pose says otherwise.
import { html, useEffect, useRef } from './lib.js';
import { DEMOS } from './demo_poses.js';

const NS = 'http://www.w3.org/2000/svg';
const L = { torso: 18, arm1: 19, arm2: 17, leg1: 26, leg2: 26, foot: 8, head: 8 };
const COL = { limb: '#4F7F6E', far: '#9DBBB0', shirt: '#E39A78', head: '#F6D3BE', ink: '#3B6556', gear: '#7A6F66', gearD: '#4A433D' };

const dir = (deg) => { const r = deg * Math.PI / 180; return [Math.sin(r), Math.cos(r)]; };
const add = (p, d, len) => [p[0] + d[0] * len, p[1] + d[1] * len];
const ang = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI;

/** Two-bone IK. s = +1 / -1 chooses which way the middle joint bends. */
function ik(H, T, a, b, s) {
  const dx = T[0] - H[0], dy = T[1] - H[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(a - b) + 0.01), a + b - 0.01);
  const base = Math.atan2(dx, dy);
  const c = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  const t = base + s * Math.acos(c);
  return { mid: [H[0] + a * Math.sin(t), H[1] + a * Math.cos(t)], end: [H[0] + d * Math.sin(base), H[1] + d * Math.cos(base)] };
}

/** Pose -> joint positions. */
export function solve(p) {
  const hip = p.h;
  let mid, sh;
  if (p.S) { const r = ik(hip, p.S, L.torso, L.torso, p.tb ?? 1); mid = r.mid; sh = r.end; }
  else { mid = add(hip, dir(p.t ?? 180), L.torso); sh = add(mid, dir(p.tu ?? p.t ?? 180), L.torso); }
  const topDir = ang(mid, sh);
  const head = add(sh, dir(topDir + (p.hn || 0)), 4 + L.head);
  const arm = (i) => {
    const hand = i ? p.hand2 ?? p.hand : p.hand;
    if (hand) { const r = ik(sh, hand, L.arm1, L.arm2, (i ? p.eb2 : null) ?? p.eb ?? -1); return [sh, r.mid, r.end]; }
    const ua = i ? p.ua2 ?? p.ua : p.ua, fa = i ? p.fa2 ?? p.fa : p.fa;
    const e = add(sh, dir(ua ?? 0), L.arm1);
    return [sh, e, add(e, dir(fa ?? ua ?? 0), L.arm2)];
  };
  const leg = (i) => {
    const foot = i ? p.foot2 ?? p.foot : p.foot;
    const ft = (i ? p.ft2 : null) ?? p.ft ?? 90;
    if (foot) { const r = ik(hip, foot, L.leg1, L.leg2, (i ? p.kb2 : null) ?? p.kb ?? 1); return [hip, r.mid, r.end, add(r.end, dir(ft), L.foot)]; }
    const th = i ? p.th2 ?? p.th : p.th, sn = i ? p.sn2 ?? p.sn : p.sn;
    const k = add(hip, dir(th ?? 0), L.leg1), a = add(k, dir(sn ?? th ?? 0), L.leg2);
    return [hip, k, a, add(a, dir(ft), L.foot)];
  };
  return { hip, mid, sh, head, near: { arm: arm(0), leg: leg(0) }, far: { arm: arm(1), leg: leg(1) } };
}

function lerp(a, b, u) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerp(v, b[i], u));
  return u < 0.5 ? a : b;
}
const ease = (u) => u * u * (3 - 2 * u);

/** frames: [{at, ...pose}] sorted, first at 0 and last at 1 (identical for a seamless loop). */
export function poseAt(frames, t) {
  let i = 0;
  while (i < frames.length - 2 && t > frames[i + 1].at) i++;
  const a = frames[i], b = frames[i + 1];
  const u = b.at === a.at ? 1 : ease(Math.min(1, Math.max(0, (t - a.at) / (b.at - a.at))));
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (k !== 'at') out[k] = lerp(a[k], b[k], u);
  return out;
}

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.appendChild(e);
  return e;
}
const pts = (a) => a.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');

/** Builds the SVG layers once; draw(pose) moves them. */
export function buildRig(svg, demo) {
  svg.innerHTML = '';
  const g = el('g', {}, svg);
  el('line', { x1: 8, x2: 192, y1: 112, y2: 112, stroke: '#D9D0C4', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
  const scene = el('g', {}, g);
  scene.innerHTML = demo.scene || '';
  const link = demo.link ? el('line', { stroke: COL.gear, 'stroke-width': 4, 'stroke-linecap': 'round' }, g) : null;
  const limb = (color, w) => el('polyline', { fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  const farArm = limb(COL.far, 6), farLeg = limb(COL.far, 6.5);
  const farDb = el('g', {}, g);
  const torso = limb(COL.shirt, 11);
  const nearLeg = limb(COL.limb, 7);
  const head = el('circle', { r: L.head, fill: COL.head, stroke: COL.ink, 'stroke-width': 1.6 }, g);
  const nearArm = limb(COL.limb, 6);
  const nearDb = el('g', {}, g);
  const dbEls = (grp) => {
    grp.innerHTML = '';
    return { bar: el('line', { stroke: COL.gearD, 'stroke-width': 3, 'stroke-linecap': 'round' }, grp), end: el('circle', { r: 5.5, fill: COL.gear, stroke: COL.gearD, 'stroke-width': 1.6 }, grp) };
  };
  const dbN = demo.db ? dbEls(nearDb) : null, dbF = demo.db && !demo.dbNear ? dbEls(farDb) : null;
  const band = demo.band ? el('polyline', { fill: 'none', stroke: COL.shirt, 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g) : null;
  const eye = el('circle', { r: 1.4, fill: COL.ink }, g);

  function drawDb(d, hand, fa, mode) {
    if (!d) return;
    if (mode === 'end') { d.bar.setAttribute('visibility', 'hidden'); d.end.setAttribute('visibility', 'visible'); d.end.setAttribute('cx', hand[0]); d.end.setAttribute('cy', hand[1]); return; }
    d.end.setAttribute('visibility', 'hidden'); d.bar.setAttribute('visibility', 'visible');
    const a = add(hand, dir(fa + 90), 7), b = add(hand, dir(fa + 90), -7);
    d.bar.setAttribute('x1', a[0]); d.bar.setAttribute('y1', a[1]); d.bar.setAttribute('x2', b[0]); d.bar.setAttribute('y2', b[1]);
  }
  return function draw(p) {
    const j = solve(p);
    const flip = demo.flip ? -1 : 1;
    g.setAttribute('transform', flip < 0 ? 'translate(200 0) scale(-1 1)' : '');
    farArm.setAttribute('points', pts(j.far.arm));
    farLeg.setAttribute('points', pts(j.far.leg));
    nearLeg.setAttribute('points', pts(j.near.leg));
    nearArm.setAttribute('points', pts(j.near.arm));
    torso.setAttribute('points', pts([j.hip, j.mid, j.sh]));
    head.setAttribute('cx', j.head[0]); head.setAttribute('cy', j.head[1]);
    const hd = dir(ang(j.mid, j.sh) + (p.hn || 0));
    const face = [j.head[0] + hd[1] * 3.5 + 0, j.head[1] - hd[0] * 3.5];
    eye.setAttribute('cx', (j.head[0] + 3.2).toFixed(1)); eye.setAttribute('cy', (j.head[1] - 1.2).toFixed(1));
    void face;
    const f = (arm) => [arm[1], arm[2]];
    drawDb(dbN, j.near.arm[2], ang(...f(j.near.arm)), demo.db);
    drawDb(dbF, j.far.arm[2], ang(...f(j.far.arm)), demo.db);
    if (link) { const h = j.near.arm[2]; link.setAttribute('x1', demo.link[0]); link.setAttribute('y1', demo.link[1]); link.setAttribute('x2', h[0]); link.setAttribute('y2', h[1]); }
    if (band) band.setAttribute('points', pts(demo.band(j)));
  };
}

const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** Looping cartoon demo for an exercise. Renders nothing if the exercise has no demo yet. */
export function ExerciseDemo({ exId, small = false }) {
  const demo = DEMOS[exId];
  const ref = useRef(null);
  const ref2 = useRef(null);
  useEffect(() => {
    if (!demo) return;
    const frames = demo.frames;
    let raf = 0;
    if (reduced()) {
      const d1 = buildRig(ref.current, demo), d2 = buildRig(ref2.current, demo);
      d1(poseAt(frames, 0)); d2(poseAt(frames, demo.endAt ?? 0.5));
      return;
    }
    const draw = buildRig(ref.current, demo);
    const t0 = performance.now();
    const tick = (now) => { draw(poseAt(frames, (((now - t0) % demo.dur) / demo.dur))); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [exId]);
  if (!demo) return null;
  const vb = demo.vb || '0 0 200 130';
  const still = reduced();
  const box = 'background:linear-gradient(160deg,#FBF6F1,#F2E8DE);border-radius:16px;display:block;width:100%;height:auto';
  return html`<div class="demo" role="img" aria-label=${'Animated demo of ' + (demo.name || 'the exercise') + '. ' + (demo.cue || '')}>
    ${still
      ? html`<div style="display:flex;gap:6px"><div style="flex:1"><svg ref=${ref} viewBox=${vb} style=${box}></svg><div class="tiny center">Start</div></div><div style="flex:1"><svg ref=${ref2} viewBox=${vb} style=${box}></svg><div class="tiny center">Finish</div></div></div>`
      : html`<svg ref=${ref} viewBox=${vb} style=${box}></svg>`}
    ${!small && demo.cue && html`<div class="small center" style="margin-top:6px;color:var(--ink-2)">${demo.cue}</div>`}
  </div>`;
}

export const hasDemo = (id) => !!DEMOS[id];
