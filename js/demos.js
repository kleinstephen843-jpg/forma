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
  if (p.hx) head[0] += p.hx; // head glides forward or back (chin tuck)
  if (p.sl) sh[1] -= p.sl; // shoulders rise toward the ears while the head stays (shrug)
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
// gentle ease: half smoothstep, half linear, so moves slow at the ends but never stall
const ease = (u) => 0.5 * u + 0.5 * u * u * (3 - 2 * u);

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

/** Soft tapered limb: one path made of quads between joints plus round joint caps. */
function taperD(P, W) {
  let d = '';
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], wa = W[i] / 2, wb = W[i + 1] / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const nx = -dy / n, ny = dx / n;
    const q = (p, w, s) => (p[0] + nx * w * s).toFixed(1) + ' ' + (p[1] + ny * w * s).toFixed(1);
    d += 'M' + q(a, wa, 1) + 'L' + q(b, wb, 1) + 'L' + q(b, wb, -1) + 'L' + q(a, wa, -1) + 'Z';
  }
  P.forEach((p, i) => { const r = W[i] / 2; d += 'M' + (p[0] - r).toFixed(1) + ' ' + p[1].toFixed(1) + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z'; });
  return d;
}

/** Builds the SVG layers once; draw(pose) moves them. */
export function buildRig(svg, demo) {
  svg.innerHTML = '';
  const g = el('g', {}, svg);
  const shadow = el('ellipse', { cx: 100, cy: 113, rx: 22, ry: 3.2, fill: '#3B3128', opacity: 0.12 }, g);
  el('line', { x1: 8, x2: 192, y1: 112, y2: 112, stroke: '#D9D0C4', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
  const scene = el('g', {}, g);
  scene.innerHTML = demo.scene || '';
  const link = demo.link ? el('line', { stroke: COL.gear, 'stroke-width': 4, 'stroke-linecap': 'round' }, g) : null;
  const shape = (fill) => el('path', { fill, 'fill-rule': 'nonzero' }, g);
  const farLegP = shape(COL.far), farShoe = shape('#8C9A94');
  const farArmP = shape(COL.far), farHand = el('circle', { r: 3, fill: '#D9B9A4' }, g);
  const farDb = el('g', {}, g);
  const torso = shape(COL.shirt);
  const nearLegP = shape(COL.limb), nearShoe = shape(COL.ink);
  const neck = el('line', { stroke: '#E8BFA6', 'stroke-width': 4.4, 'stroke-linecap': 'round' }, g);
  const hair = el('circle', { r: L.head + 0.9, fill: '#6B4F3F' }, g);
  const head = el('circle', { r: L.head, fill: COL.head }, g);
  const nearArmP = shape(COL.limb), nearHand = el('circle', { r: 3.2, fill: COL.head, stroke: '#E8BFA6', 'stroke-width': 0.8 }, g);
  const nearDb = el('g', {}, g);
  const dbEls = (grp) => {
    grp.innerHTML = '';
    return { bar: el('line', { stroke: COL.gearD, 'stroke-width': 3, 'stroke-linecap': 'round' }, grp), end: el('circle', { r: 5.5, fill: COL.gear, stroke: COL.gearD, 'stroke-width': 1.6 }, grp) };
  };
  const dbN = demo.db ? dbEls(nearDb) : null, dbF = demo.db && !demo.dbNear ? dbEls(farDb) : null;
  const band = demo.band ? el('polyline', { fill: 'none', stroke: COL.shirt, 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g) : null;
  const eye = el('circle', { r: 1.3, fill: COL.ink }, g);
  const mouth = el('path', { fill: 'none', stroke: COL.ink, 'stroke-width': 1, 'stroke-linecap': 'round' }, g);

  function drawDb(d, hand, fa, mode) {
    if (!d) return;
    if (mode === 'end') { d.bar.setAttribute('visibility', 'hidden'); d.end.setAttribute('visibility', 'visible'); d.end.setAttribute('cx', hand[0]); d.end.setAttribute('cy', hand[1]); return; }
    d.end.setAttribute('visibility', 'hidden'); d.bar.setAttribute('visibility', 'visible');
    const a = add(hand, dir(fa + 90), 7), b = add(hand, dir(fa + 90), -7);
    d.bar.setAttribute('x1', a[0]); d.bar.setAttribute('y1', a[1]); d.bar.setAttribute('x2', b[0]); d.bar.setAttribute('y2', b[1]);
  }
  const setC = (c, p) => { c.setAttribute('cx', p[0].toFixed(1)); c.setAttribute('cy', p[1].toFixed(1)); };
  const legParts = (leg) => [leg.slice(0, 3), [leg[2], leg[3]]];
  return function draw(p) {
    const j = solve(p);
    const flip = demo.flip ? -1 : 1;
    g.setAttribute('transform', flip < 0 ? 'translate(200 0) scale(-1 1)' : '');
    const leg = (path, shoe, l) => { const [up, ft] = legParts(l); path.setAttribute('d', taperD(up, [8.6, 6.8, 5])); shoe.setAttribute('d', taperD(ft, [5.6, 4.6])); };
    const arm = (path, hand, a) => { path.setAttribute('d', taperD(a, [6.4, 5.2, 4])); setC(hand, a[2]); };
    leg(farLegP, farShoe, j.far.leg); arm(farArmP, farHand, j.far.arm);
    leg(nearLegP, nearShoe, j.near.leg); arm(nearArmP, nearHand, j.near.arm);
    torso.setAttribute('d', taperD([j.hip, j.mid, j.sh], [11, 11.5, 12.5]));
    neck.setAttribute('x1', j.sh[0].toFixed(1)); neck.setAttribute('y1', j.sh[1].toFixed(1));
    neck.setAttribute('x2', j.head[0].toFixed(1)); neck.setAttribute('y2', j.head[1].toFixed(1));
    setC(head, j.head);
    hair.setAttribute('cx', (j.head[0] - 1.9).toFixed(1)); hair.setAttribute('cy', (j.head[1] - 1.6).toFixed(1));
    setC(eye, [j.head[0] + 3.2, j.head[1] - 0.6]);
    const mx = j.head[0] + 2.6, my = j.head[1] + 3;
    mouth.setAttribute('d', 'M' + (mx - 1.6).toFixed(1) + ' ' + my.toFixed(1) + 'q1.6 1.6 3.2 0');
    const f = (arm) => [arm[1], arm[2]];
    drawDb(dbN, j.near.arm[2], ang(...f(j.near.arm)), demo.db);
    drawDb(dbF, j.far.arm[2], ang(...f(j.far.arm)), demo.db);
    if (link) { const h = j.near.arm[2]; link.setAttribute('x1', demo.link[0]); link.setAttribute('y1', demo.link[1]); link.setAttribute('x2', h[0]); link.setAttribute('y2', h[1]); }
    if (band) band.setAttribute('points', pts(demo.band(j)));
    const cx = (j.hip[0] + j.head[0]) / 2, half = Math.abs(j.head[0] - j.hip[0]) / 2;
    shadow.setAttribute('cx', cx.toFixed(1)); shadow.setAttribute('rx', Math.min(60, 18 + half).toFixed(1));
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
