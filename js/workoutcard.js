// E3.4: "Share this workout" card (Lift and Lock In). Black and gold. Private by default:
// the card never carries body weight, food or photos. A photo goes on only if the person adds one herself
// on the spot, and never for under-18s. Nothing is uploaded: the phone's share sheet does the sharing.
import { trackOf } from './track.js';
import { isMinor } from './calc.js';

export const CARD_COLORS = { bg: '#111111', ink: '#F5F5F5', gold: '#D4A63A', grey: '#9A9A9A' };
export const cardOn = (profile) => ['lockin', 'lift'].includes(trackOf(profile));
/** Photos are never allowed on the card for under-18s. */
export const photoAllowed = (profile) => !isMinor(profile);

/** What the card says. Pure. `volumeOut` is the lifted total already in her units. Only these fields ever reach the card. */
export function cardData({ name, durationSec, totalSets, volumeOut, unit, prs, level, dayStreak }) {
  const mins = Math.max(1, Math.round((durationSec || 0) / 60));
  const stats = [[`${mins}`, 'min'], [`${totalSets || 0}`, totalSets === 1 ? 'set' : 'sets']];
  if (volumeOut > 0) stats.push([Math.round(volumeOut).toLocaleString('en-US'), `${unit} lifted`]);
  const prNames = (prs || []).map((p) => p.name).filter(Boolean).slice(0, 3);
  const chips = [];
  if (level) chips.push(level);
  if (dayStreak > 1) chips.push(`${dayStreak} day streak`);
  return { title: String(name || 'Workout').slice(0, 40), stats, prNames, chips };
}

const W = 1080, H = 1350;
function fitText(ctx, text, max, font, size) {
  let s = size; do { ctx.font = font.replace('{s}', s); s -= 2; } while (ctx.measureText(text).width > max && s > 28);
}

/** Draw the card. `photo` is an optional decoded image the person added herself. */
export function drawWorkoutCard(canvas, d, photo = null) {
  const c = CARD_COLORS;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = c.bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = c.gold; ctx.lineWidth = 6; ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.textAlign = 'center';
  let y = 150;
  if (photo) {
    const bw = 700, bh = 420, x = (W - bw) / 2, r = Math.max(bw / photo.width, bh / photo.height);
    ctx.save(); ctx.beginPath(); ctx.rect(x, 90, bw, bh); ctx.clip();
    ctx.drawImage(photo, x + (bw - photo.width * r) / 2, 90 + (bh - photo.height * r) / 2, photo.width * r, photo.height * r); ctx.restore();
    y = 590;
  }
  ctx.fillStyle = c.gold; ctx.font = '600 34px system-ui, sans-serif'; ctx.fillText('WORKOUT DONE', W / 2, y);
  ctx.fillStyle = c.ink; fitText(ctx, d.title, W - 200, '700 {s}px Inter, system-ui, sans-serif', 84); ctx.fillText(d.title, W / 2, y + 100);
  const sy = photo ? y + 270 : y + 330, gap = W / (d.stats.length + 1);
  d.stats.forEach(([n, l], i) => {
    const x = gap * (i + 1);
    ctx.fillStyle = c.gold; ctx.font = '700 96px Inter, system-ui, sans-serif'; ctx.fillText(n, x, sy);
    ctx.fillStyle = c.grey; ctx.font = '400 32px system-ui, sans-serif'; ctx.fillText(l, x, sy + 50);
  });
  let ly = sy + 150;
  if (d.prNames.length) {
    ctx.fillStyle = c.gold; ctx.font = '600 36px system-ui, sans-serif'; ctx.fillText('NEW PERSONAL BEST', W / 2, ly); ly += 55;
    ctx.fillStyle = c.ink; ctx.font = '400 40px system-ui, sans-serif';
    d.prNames.forEach((n) => { ctx.fillText(n, W / 2, ly); ly += 55; });
    ly += 20;
  }
  if (d.chips.length) { ctx.fillStyle = c.grey; ctx.font = '400 38px system-ui, sans-serif'; ctx.fillText(d.chips.join('  ·  '), W / 2, ly); }
  ctx.fillStyle = c.ink; ctx.font = '700 42px Inter, system-ui, sans-serif'; ctx.fillText('Kindstart', W / 2, H - 110);
  ctx.fillStyle = c.gold; ctx.font = '400 28px system-ui, sans-serif'; ctx.fillText('kleinstephen843-jpg.github.io/forma', W / 2, H - 70);
  return canvas;
}

/** Phone share sheet, or a download when sharing isn't available. */
export async function shareWorkoutCard(canvas) {
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const file = new File([blob], 'my-workout.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'My workout on Kindstart' }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-workout.png';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}
