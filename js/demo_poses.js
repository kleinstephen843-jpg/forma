// Keyframe poses for the cartoon exercise demos (see js/demos.js for the rig).
// Angles: 0 = down, 90 = right, 180 = up, 270 = left. Floor is y = 112; hands/feet rest at y = 109.
// "foot"/"hand" targets use inverse kinematics; "S" is the shoulder target. Every demo loops seamlessly.

const mat = (a, b) => `<rect x="${a}" y="110" width="${b - a}" height="4" rx="2" fill="#CFE0D8"/>`;
const bench = (a, b, y = 96) => `<rect x="${a}" y="${y}" width="${b - a}" height="8" rx="4" fill="#B9AFA4"/><line x1="${a + 8}" x2="${a + 8}" y1="${y + 8}" y2="112" stroke="#7A6F66" stroke-width="3"/><line x1="${b - 8}" x2="${b - 8}" y1="${y + 8}" y2="112" stroke="#7A6F66" stroke-width="3"/>`;
const bodyLine = (S, F) => { const d = Math.hypot(F[0] - S[0], F[1] - S[1]); return [S[0] + (F[0] - S[0]) / d * 36, S[1] + (F[1] - S[1]) / d * 36]; };

/** Go base -> to (hold a moment) -> base. */
const pingpong = (base, to) => [
  { at: 0, ...base }, { at: 0.1, ...base }, { at: 0.5, ...base, ...to }, { at: 0.6, ...base, ...to }, { at: 1, ...base },
];
/** Free sequence of [at, delta] over base. */
const seq = (base, steps) => steps.map(([at, d]) => ({ at, ...base, ...d }));

const lyingLegs = { foot: [138, 109], foot2: [143, 109] };
const lying = { h: [115, 107], t: 270, ...lyingLegs, ft: 90 };

export const DEMOS = {
  crunch: {
    name: 'Crunch', cue: 'Curl up, pause, lower slowly.', dur: 3200, scene: mat(40, 175),
    frames: pingpong({ ...lying, ua: 190, fa: 300 }, { tu: 238, ua: 195, fa: 305 }),
  },
  'reverse-crunch': {
    name: 'Reverse crunch', cue: 'Curl your hips up toward your ribs.', dur: 3400, scene: mat(40, 175),
    frames: pingpong(
      { h: [115, 107], t: 270, ua: 90, fa: 90, th: 180, sn: 90, th2: 180, sn2: 90, ft: 90 },
      { h: [113, 99], t: 262, tu: 285, th: 205, sn: 100, th2: 205, sn2: 100, ua: 100, fa: 90 }),
  },
  plank: {
    name: 'Plank', cue: 'Hold a straight line from head to heels. Breathe.', dur: 3600, scene: mat(35, 175),
    frames: pingpong(
      { S: [140, 87], h: bodyLine([140, 87], [54, 104]), ua: 0, fa: 90, foot: [54, 104], ft: 15, kb: 1, tb: -1 },
      { h: [bodyLine([140, 87], [54, 104])[0], bodyLine([140, 87], [54, 104])[1] - 1.2] }),
  },
  'dead-bug': {
    name: 'Dead bug', cue: 'Opposite arm and leg lower slowly. Back stays flat.', dur: 5200, endAt: 0.3, scene: mat(40, 175),
    frames: seq({ h: [115, 107], t: 270, ua: 180, fa: 180, th: 180, sn: 90, th2: 180, sn2: 90, ft: 90, ft2: 90 }, [
      [0, {}], [0.08, {}],
      [0.28, { ua: 255, fa: 265, th2: 100, sn2: 98 }], [0.36, { ua: 255, fa: 265, th2: 100, sn2: 98 }],
      [0.52, {}], [0.58, {}],
      [0.78, { ua2: 255, fa2: 265, th: 100, sn: 98 }], [0.86, { ua2: 255, fa2: 265, th: 100, sn: 98 }],
      [1, {}]]),
  },
  'bicycle-crunch': {
    name: 'Bicycle crunch', cue: 'Pedal slowly. Turn your chest toward the bent knee.', dur: 3600, scene: mat(40, 175),
    frames: seq({ h: [115, 107], t: 270, tu: 240, ua: 192, fa: 300, th: 105, sn: 100, th2: 205, sn2: 120, ft: 90, ft2: 90 }, [
      [0, {}], [0.5, { th: 205, sn: 120, th2: 105, sn2: 100, tu: 236 }], [1, {}]]),
  },
  'leg-raise': {
    name: 'Leg raise', cue: 'Legs together. Lift up, lower slowly.', dur: 3600, scene: mat(40, 175),
    frames: pingpong({ h: [115, 107], t: 270, ua: 90, fa: 90, th: 94, sn: 94, ft: 160 }, { th: 180, sn: 180, ft: 90 }),
  },
  'side-plank': {
    name: 'Side plank', cue: 'Lift your hips and hold a straight line.', dur: 4200, scene: mat(35, 175),
    frames: pingpong(
      { S: [132, 87], h: [102, 103], ua: 0, fa: 90, ua2: 180, fa2: 180, foot: [46, 105], ft: 15, tb: -1 },
      { h: bodyLine([132, 87], [46, 105]) }),
  },
  'russian-twist': {
    name: 'Russian twist', cue: 'Turn your chest side to side.', dur: 3000, scene: mat(50, 175),
    frames: seq({ h: [102, 102], t: 215, foot: [138, 109], foot2: [143, 109], ft: 90, ua: 110, fa: 85, ua2: 100, fa2: 80 }, [
      [0, {}], [0.5, { ua: 40, fa: 20, ua2: 45, fa2: 25, tu: 205 }], [1, {}]]),
  },
  'bird-dog': {
    name: 'Bird dog', cue: 'Reach opposite arm and leg. Keep hips level.', dur: 6000, endAt: 0.35, scene: mat(40, 175),
    frames: seq({ h: [100, 83], S: [134, 74], tb: 1, hand: [138, 109], hand2: [138, 109], th: 0, sn: 270, th2: 0, sn2: 270, ft: 180 }, [
      [0, {}], [0.08, {}],
      [0.3, { hand: undefined, ua: 100, fa: 98, th2: 265, sn2: 262 }], [0.4, { hand: undefined, ua: 100, fa: 98, th2: 265, sn2: 262 }],
      [0.55, {}], [0.6, {}],
      [0.8, { hand2: undefined, ua2: 100, fa2: 98, th: 265, sn: 262 }], [0.9, { hand2: undefined, ua2: 100, fa2: 98, th: 265, sn: 262 }],
      [1, {}]]),
  },
  'mountain-climber': {
    name: 'Mountain climber', cue: 'Drive one knee in, then switch.', dur: 1800, scene: mat(35, 175),
    frames: seq({ S: [138, 74], h: bodyLine([138, 74], [55, 104]), hand: [140, 109], eb: -1, tb: -1, ft: 15 }, [
      [0, { foot: [124, 98], foot2: [55, 104], ft2: 15 }], [0.5, { foot: [55, 104], foot2: [124, 98], ft: 15 }], [1, { foot: [124, 98], foot2: [55, 104], ft2: 15 }]]),
  },

  // ---------- CHEST ----------
  'db-chest-press': {
    name: 'Chest press', cue: 'Press up, then lower slowly to chest level.', dur: 3800, db: 'end', scene: bench(55, 135),
    frames: pingpong({ h: [112, 91], t: 270, foot: [140, 109], foot2: [144, 109], ft: 90, ua: 48, fa: 180 }, { ua: 180, fa: 180 }),
  },
  pushup: {
    name: 'Push-up', cue: 'Lower your chest, keeping a straight line. Push up.', dur: 3200, scene: mat(35, 175),
    frames: (() => {
      const up = { S: [138, 74], hand: [142, 109], foot: [55, 104], ft: 15, tb: -1, eb: -1 };
      const dn = { S: [138, 95], hand: [142, 109], foot: [55, 104], ft: 15, tb: -1, eb: -1 };
      const m = (b) => ({ ...b, h: bodyLine(b.S, b.foot) });
      return pingpong(m(up), m(dn));
    })(),
  },
  'chest-fly': {
    name: 'Chest fly', cue: 'Open your arms wide, then hug them back up.', dur: 3800, db: 'end', scene: bench(55, 135),
    frames: pingpong({ h: [112, 91], t: 270, foot: [140, 109], foot2: [144, 109], ft: 90, ua: 180, fa: 183 }, { ua: 105, fa: 118 }),
  },
  'incline-press': {
    name: 'Incline press', cue: 'Press up and slightly back, then lower slowly.', dur: 3800, db: 'end',
    scene: `<rect x="108" y="97" width="30" height="8" rx="4" fill="#B9AFA4"/><line x1="112" y1="100" x2="76" y2="62" stroke="#B9AFA4" stroke-width="10" stroke-linecap="round"/><line x1="118" y1="105" x2="118" y2="112" stroke="#7A6F66" stroke-width="3"/><line x1="82" y1="68" x2="102" y2="112" stroke="#7A6F66" stroke-width="3"/>`,
    frames: pingpong({ h: [116, 90], t: 225, foot: [140, 109], foot2: [144, 109], ft: 90, ua: 70, fa: 200 }, { ua: 185, fa: 185 }),
  },
  'machine-chest-press': {
    name: 'Machine chest press', cue: 'Push the handles straight out, then return slowly.', dur: 3800, link: [76, 66],
    scene: `<rect x="82" y="30" width="9" height="58" rx="4" fill="#B9AFA4"/><rect x="82" y="94" width="38" height="8" rx="4" fill="#B9AFA4"/><line x1="100" y1="102" x2="100" y2="112" stroke="#7A6F66" stroke-width="3"/><circle cx="76" cy="66" r="4" fill="#7A6F66"/>`,
    frames: pingpong({ h: [104, 88], t: 180, S: [100, 52], tb: -1, foot: [128, 109], foot2: [132, 109], ft: 90, hand: [118, 66], eb: -1 }, { hand: [134, 66] }),
  },
};
