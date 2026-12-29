// "My week" share card: a picture of the body map with this week's trained muscles glowing.
// Private by default: no weight, no food, no photos. Only counts, streak and the Kindstart name.
import { byId } from './data/exercises.js';
import { VIEW_MUSCLES, bodyShapes } from './anatomy.js';
import { view as viewStreak, localDay } from './streak.js';
import { startOfWeek, activeWeeksStreak, addDays, histDay, ymd as ymdOf } from './calc.js';

/** Muscles trained since Monday (primary = strong glow, secondary = soft), plus counts. Pure. */
export function weekSummary(state, now = new Date()) {
  const start = startOfWeek(now), end = addDays(start, 7);
  const w0 = ymdOf(start), w1 = ymdOf(addDays(start, 6));
  const hist = (state.history || []).filter((h) => { const d = histDay(h); return d >= w0 && d <= w1; });
  const primary = new Set(), secondary = new Set();
  let minutes = 0;
  for (const h of hist) {
    minutes += Math.round((h.durationSec || 0) / 60);
    for (const x of h.exercises || []) {
      if (!(x.sets || []).some((st) => st.done)) continue;
      const ex = byId[x.exId]; if (!ex) continue;
      ex.primary.forEach((m) => primary.add(m));
      (ex.secondary || []).forEach((m) => secondary.add(m));
    }
  }
  secondary.forEach((m) => primary.has(m) && secondary.delete(m));
  const a0 = w0, a1 = w1;
  const acts = (state.activities || []).filter((x) => x.date >= a0 && x.date <= a1);
  minutes += acts.reduce((n, x) => n + x.minutes, 0);
  return { workouts: hist.length, activities: acts.length, minutes, primary: [...primary], secondary: [...secondary], streak: activeWeeksStreak(state, now), dayStreak: viewStreak(state.streak, localDay(now)).current };
}

const W = 1080, H = 1350;
function figure(ctx, view, ox, oy, scale, sum) {
  const { outline, muscles } = bodyShapes(view);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(scale, scale); ctx.translate(-22, -6);
  ctx.fillStyle = '#E9E9E9'; ctx.beginPath(); ctx.ellipse(100, 30, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fill(new Path2D(outline));
  for (const m of VIEW_MUSCLES[view]) {
    const lvl = sum.primary.includes(m) ? 2 : sum.secondary.includes(m) ? 1 : 0;
    ctx.fillStyle = lvl === 2 ? '#E59C5C' : lvl === 1 ? '#F1C49C' : '#DFDFDF';
    ctx.strokeStyle = '#F7F7F7'; ctx.lineWidth = 1.4;
    ctx.shadowColor = lvl === 2 ? 'rgba(229, 156, 92, .7)' : 'transparent'; ctx.shadowBlur = lvl === 2 ? 14 : 0;
    for (const d of muscles[m]) { const p = new Path2D(d); ctx.fill(p); ctx.stroke(p); }
  }
  ctx.restore();
}

export function drawWeekCard(canvas, sum) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F0F0F0'); g.addColorStop(1, '#E3E3E3');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.fillStyle = '#414141';
  ctx.font = '700 64px Inter, system-ui, sans-serif'; ctx.fillText('My week', W / 2, 110);
  ctx.font = '400 34px system-ui, sans-serif'; ctx.fillStyle = '#BB671E';
  ctx.fillText(sum.workouts || sum.activities ? 'Getting stronger, my way' : 'A fresh week, at my own pace', W / 2, 160);
  const sc = 2.05;
  figure(ctx, 'front', 150, 215, sc, sum); figure(ctx, 'back', 560, 215, sc, sum);
  const stats = [[sum.workouts, sum.workouts === 1 ? 'workout' : 'workouts']];
  if (sum.activities) stats.push([sum.activities, sum.activities === 1 ? 'walk or activity' : 'walks and activities']);
  if (sum.minutes) stats.push([sum.minutes, 'minutes']);
  if (sum.dayStreak > 1) stats.push([sum.dayStreak, 'day streak']);
  if (sum.streak > 1) stats.push([sum.streak, 'week streak']);
  const gap = W / (stats.length + 1);
  stats.forEach(([n, l], i) => {
    const x = gap * (i + 1);
    ctx.fillStyle = '#414141'; ctx.font = '700 84px Inter, system-ui, sans-serif'; ctx.fillText(String(n), x, 1130);
    ctx.fillStyle = '#BB671E'; ctx.font = '400 32px system-ui, sans-serif'; ctx.fillText(l, x, 1175);
  });
  ctx.fillStyle = '#414141'; ctx.font = '700 42px Inter, system-ui, sans-serif'; ctx.fillText('Kindstart', W / 2, 1275);
  ctx.fillStyle = '#BB671E'; ctx.font = '400 28px system-ui, sans-serif'; ctx.fillText('kleinstephen843-jpg.github.io/forma', W / 2, 1315);
  return canvas;
}

/** Share through the phone's share sheet; download the picture if sharing isn't available. */
export async function shareWeekCard(canvas) {
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const file = new File([blob], 'my-week.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'My week on Kindstart' }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-week.png';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}
