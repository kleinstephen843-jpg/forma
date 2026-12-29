// Pelvic floor and posture basics: a few short, friendly cards plus the gentle moves (wellness language only).
import { html, useState } from '../lib.js';
import { Icon, Sheet } from '../ui.js';
import { pe } from '../calc.js';
import { store } from '../store.js';
import { byId } from '../data/exercises.js';
import { ExerciseSheet } from './workouts.js';

const CARDS = [
  { emoji: '🌸', title: 'What is the pelvic floor?',
    body: 'It is a sling of muscles at the base of your pelvis. Like any muscles, they can get stronger with gentle practice. Many women find that a little attention here helps them feel steady and confident day to day.',
    moves: [] },
  { emoji: '🌬️', title: 'Breathe first',
    body: 'Start every move with a slow breath in, letting your belly soften. Breathe out as you gently lift. Never hold your breath or bear down, and never practice while passing urine.',
    moves: [] },
  { emoji: '💪', title: 'Gentle lifts, a little each day',
    body: 'Short and soft beats hard and long. Try a few slow squeeze-and-lift breaths once or twice a day, resting fully between each one. A gentle tilt can ease a tired lower back too.',
    moves: ['pelvic-floor-lift', 'pelvic-tilt'] },
  { emoji: '🧍‍♀️', title: 'Standing tall',
    body: 'Posture is a habit, not a pose. Feel your feet, soften your knees, lift your chest a little and let your shoulders drop. A minute at a wall shows you what tall feels like.',
    moves: ['wall-stand', 'chest-opener'] },
  { emoji: '📱', title: 'A kinder neck',
    body: 'Hours looking down at a phone or screen can leave your neck and shoulders tired. Every so often, lift your gaze, roll your shoulders and try a few chin tucks.',
    moves: ['chin-tuck', 'wall-angels'] },
];

export function BasicsSheet({ onClose }) {
  const [ex, setEx] = useState(null);
  if (ex) return html`<${ExerciseSheet} ex=${ex} readOnly onBack=${() => setEx(null)} onClose=${onClose} />`;
  return html`<${Sheet} title="Posture and pelvic floor" onClose=${onClose}>
    <p class="small" style="margin:0 0 4px">A few short ideas and gentle moves. Go slowly, stop if anything feels sharp, and talk to your doctor if you have any worries or pain. This is general wellness information, not medical advice.</p>
    ${CARDS.map((c) => html`<div class="u-p16 card mt12">
      <div class="u-fs175" aria-hidden="true">${pe(c.emoji, store.get().profile?.sex)}</div>
      <b style="font-size:1.125rem;display:block;margin-top:4px">${c.title}</b>
      <p style="margin:6px 0 0;font-size:1.0625rem;line-height:1.5">${c.body}</p>
      ${c.moves.map((id) => byId[id] && html`<button class="btn ghost mt8" style="width:100%;min-height:48px;justify-content:space-between" onClick=${() => setEx(byId[id])}>
        <span>See the move: <b>${byId[id].name}</b></span><${Icon} name="right" size=${18} /></button>`)}
    </div>`)}
  </${Sheet}>`;
}
