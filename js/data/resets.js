// Three gentle 10-minute "reset" routines. Each move already has an easier version on its sheet.
// Pure data: ids must exist in exercises.js (guarded by tests/gentle.mjs).
const m = (exId, sets, reps, rest = 20) => ({ exId, sets, reps, rest });
export const RESETS = [
  { id: 'reset-desk', emoji: '🪑', name: 'Desk reset', blurb: 'Loosen neck, shoulders and hips after sitting.',
    exercises: [m('chin-tuck', 2, 8), m('chest-opener', 2, 8), m('wall-angels', 2, 8), m('hamstring-stretch', 2, 20), m('ankle-circles', 2, 10), m('sit-to-stand', 2, 8)] },
  { id: 'reset-bedtime', emoji: '🌙', name: 'Bedtime wind-down', blurb: 'Slow, calming moves to ease into the evening.',
    exercises: [m('childs-pose', 2, 30), m('pelvic-tilt', 2, 8), m('thread-the-needle', 2, 6), m('hip-flexor-stretch', 2, 20), m('cat-cow', 2, 8)] },
  { id: 'reset-morning', emoji: '🌅', name: 'Morning stiffness', blurb: 'A gentle wake-up for stiff joints.',
    exercises: [m('cat-cow', 2, 8), m('standing-march', 2, 12), m('pelvic-tilt', 2, 8), m('chest-opener', 2, 8), m('ankle-circles', 2, 10)] },
];
export const resetRoutine = (r, uid) => ({ id: r.id, name: r.name, exercises: r.exercises.map((x) => ({ uid: uid(), ...x })) });
