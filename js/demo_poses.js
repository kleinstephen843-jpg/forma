// Keyframe poses for the cartoon exercise demos (see js/demos.js for the rig).
// Angles: 0 = down, 90 = right, 180 = up, 270 = left. Floor is y = 112; hands/feet rest at y = 109.
// "foot"/"hand" targets use inverse kinematics; "S" is the shoulder target. Every demo loops seamlessly.

const mat = (a, b) => `<rect x="${a}" y="110" width="${b - a}" height="4" rx="2" fill="#F4D6BB"/>`;
const bench = (a, b, y = 96) => `<rect x="${a}" y="${y}" width="${b - a}" height="8" rx="4" fill="#E8AB75"/><line x1="${a + 8}" x2="${a + 8}" y1="${y + 8}" y2="112" stroke="#717171" stroke-width="3"/><line x1="${b - 8}" x2="${b - 8}" y1="${y + 8}" y2="112" stroke="#717171" stroke-width="3"/>`;
const bodyLine = (S, F) => { const d = Math.hypot(F[0] - S[0], F[1] - S[1]); return [S[0] + (F[0] - S[0]) / d * 36, S[1] + (F[1] - S[1]) / d * 36]; };

/** Go base -> to (hold a moment) -> base. */
const pingpong = (base, to) => [
  { at: 0, ...base }, { at: 0.1, ...base }, { at: 0.5, ...base, ...to }, { at: 0.6, ...base, ...to }, { at: 1, ...base },
];
/** Free sequence of [at, delta] over base. */
const seq = (base, steps) => steps.map(([at, d]) => ({ at, ...base, ...d }));

const stand = { h: [100, 60], t: 180, foot: [100, 109], foot2: [106, 109], ft: 90 };
const sit = { h: [100, 86], t: 180, foot: [122, 109], foot2: [128, 109], ft: 90 };
const hinge = { h: [90, 60], t: 112, foot: [100, 109], foot2: [106, 109], ft: 90 };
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
    scene: `<rect x="108" y="97" width="30" height="8" rx="4" fill="#E8AB75"/><line x1="112" y1="100" x2="76" y2="62" stroke="#E8AB75" stroke-width="10" stroke-linecap="round"/><line x1="118" y1="105" x2="118" y2="112" stroke="#717171" stroke-width="3"/><line x1="82" y1="68" x2="102" y2="112" stroke="#717171" stroke-width="3"/>`,
    frames: pingpong({ h: [116, 90], t: 225, foot: [140, 109], foot2: [144, 109], ft: 90, ua: 70, fa: 200 }, { ua: 185, fa: 185 }),
  },
  'machine-chest-press': {
    name: 'Machine chest press', cue: 'Push the handles straight out, then return slowly.', dur: 3800, link: [76, 66],
    scene: `<rect x="82" y="30" width="9" height="58" rx="4" fill="#E8AB75"/><rect x="82" y="94" width="38" height="8" rx="4" fill="#E8AB75"/><line x1="100" y1="102" x2="100" y2="112" stroke="#717171" stroke-width="3"/><circle cx="76" cy="66" r="4" fill="#717171"/>`,
    frames: pingpong({ h: [104, 88], t: 180, S: [100, 52], tb: -1, foot: [128, 109], foot2: [132, 109], ft: 90, hand: [118, 66], eb: -1 }, { hand: [134, 66] }),
  },
  // ---------- SHOULDERS ----------
  'shoulder-press': {
    name: 'Shoulder press', cue: 'Press the weights straight up, then lower to shoulder height.', dur: 3800, db: 'end', scene: bench(80, 120, 92),
    frames: pingpong({ ...sit, ua: 35, fa: 178 }, { ua: 166, fa: 172 }),
  },
  'lateral-raise': {
    name: 'Lateral raise', cue: 'Lift your arms out to the sides to shoulder height, elbows leading.', dur: 3600, db: 'end', scene: '',
    // front view: far arm mirrors near
    frames: pingpong({ ...stand, foot: undefined, foot2: undefined, th: -4, sn: -4, th2: 4, sn2: 4, ua: 0, fa: 0, ua2: 0, fa2: 0 }, { ua: 88, fa: 86, ua2: -88, fa2: -86 }),
  },
  'front-raise': {
    name: 'Front raise', cue: 'Lift straight ahead to shoulder height. Lower slowly.', dur: 3600, db: 'end', scene: '',
    frames: pingpong({ ...stand, ua: 0, fa: 0 }, { ua: 90, fa: 90 }),
  },
  'reverse-fly': {
    name: 'Reverse fly', cue: 'Hinge forward, arms hanging. Open your arms wide, squeezing your shoulder blades.', dur: 3800, db: 'end', scene: '',
    // front view of a forward hinge: the body looks shorter, the arms hang then open wide
    frames: pingpong({ ...stand, foot: undefined, foot2: undefined, th: -4, sn: -4, th2: 4, sn2: 4, S: [100, 42], tb: 1, ua: 12, fa: 4, ua2: -12, fa2: -4 }, { ua: 84, fa: 90, ua2: -84, fa2: -90 }),
  },
  'arnold-press': {
    name: 'Arnold press', cue: 'Start with palms facing you, turn them out as you press up.', dur: 4200, db: 'end', scene: bench(80, 120, 92),
    frames: pingpong({ ...sit, ua: 75, fa: 172 }, { ua: 166, fa: 172 }),
  },
  'band-pull-apart': {
    name: 'Band pull-apart', cue: 'Arms straight, pull the band wide until your arms are out to the sides. Squeeze your back.', dur: 3400, scene: '',
    // front view: arms at shoulder height, the band stretches wider
    band: (j) => { const a = j.near.arm[2], b = j.far.arm[2]; return [a, [(a[0] + b[0]) / 2, a[1] + 2], b]; },
    frames: pingpong({ ...stand, foot: undefined, foot2: undefined, th: -4, sn: -4, th2: 4, sn2: 4, ua: 22, fa: 26, ua2: -22, fa2: -26 }, { ua: 88, fa: 90, ua2: -88, fa2: -90 }),
  },
    'face-pull': {
    name: 'Face pull', cue: 'Pull the rope toward your face, elbows high and wide.', dur: 3800, link: [178, 30],
    scene: '<circle cx="178" cy="30" r="5" fill="#E8AB75"/><line x1="178" y1="35" x2="178" y2="112" stroke="#EFC29B" stroke-width="4"/>',
    frames: pingpong({ ...stand, hand: [128, 32], hand2: [130, 33], eb: -1 }, { hand: [110, 24], hand2: [112, 25], eb: -1 }),
  },
  shrug: {
    name: 'Shrug', cue: 'Lift your shoulders toward your ears, pause, lower.', dur: 3000, db: 'end', scene: '',
    frames: pingpong({ ...stand, S: [100, 24.2], ua: 0, fa: 0, sl: 0 }, { sl: 5 }),
  },

  // ---------- ARMS ----------
  'bicep-curl': {
    name: 'Biceps curl', cue: 'Elbows stay at your sides. Curl up, lower slowly.', dur: 3600, db: 'end', scene: '',
    frames: pingpong({ ...stand, ua: 0, fa: 0 }, { ua: 4, fa: 158 }),
  },
  'hammer-curl': {
    name: 'Hammer curl', cue: 'Palms face in. Curl one arm, then the other.', dur: 5200, endAt: 0.3, db: 'end', scene: '',
    frames: seq({ ...stand, ua: 0, fa: 0, ua2: 0, fa2: 0 }, [
      [0, {}], [0.08, {}], [0.28, { ua: 4, fa: 158 }], [0.36, { ua: 4, fa: 158 }], [0.5, {}], [0.55, {}],
      [0.75, { ua2: 4, fa2: 158 }], [0.83, { ua2: 4, fa2: 158 }], [1, {}]]),
  },
  'concentration-curl': {
    name: 'Concentration curl', cue: 'Elbow rests on your thigh. Only the forearm moves.', dur: 3800, db: 'end', scene: bench(80, 120, 92),
    frames: pingpong({ h: [100, 86], t: 125, foot: [136, 109], foot2: [142, 109], ft: 90, ua: 12, fa: 8 }, { fa: 150 }),
  },
  'tricep-extension': {
    name: 'Overhead triceps extension', cue: 'Elbows point forward. Lower behind your head, then straighten.', dur: 4000, db: 'end', scene: bench(80, 120, 92),
    frames: pingpong({ ...sit, ua: 166, fa: 170 }, { ua: 170, fa: 322 }),
  },
  'tricep-pushdown': {
    name: 'Triceps pushdown', cue: 'Elbows pinned to your sides. Push down until straight.', dur: 3400, link: [118, 6],
    scene: '<circle cx="118" cy="6" r="5" fill="#E8AB75"/><rect x="170" y="2" width="8" height="110" rx="4" fill="#E1E1E1"/><line x1="118" y1="6" x2="174" y2="6" stroke="#EFC29B" stroke-width="4"/>',
    frames: pingpong({ ...stand, ua: 4, fa: 105 }, { ua: 4, fa: 2 }),
  },
  'bench-dip': {
    name: 'Bench dip', cue: 'Bend your elbows to lower, then push back up.', dur: 3600, scene: bench(26, 70, 94),
    frames: (() => {
      const up = { S: [72, 58], h: [78, 92], hand: [64, 92], hand2: [66, 92], foot: [133, 109], foot2: [136, 109], ft: 90, eb: 1, tb: 1 };
      const dn = { ...up, S: [74, 74], h: [84, 106] };
      return pingpong(up, dn);
    })(),
  },
  kickback: {
    name: 'Triceps kickback', cue: 'Upper arm stays still. Straighten your arm back.', dur: 3600, db: 'end', scene: '',
    frames: pingpong({ ...hinge, ua: 268, fa: 2 }, { ua: 268, fa: 268 }),
  },
  'wrist-curl': {
    name: 'Wrist curl', cue: 'Forearms rest on your thighs. Curl the weights up with your wrists.', dur: 3000, db: 'end', scene: bench(80, 120, 92),
    frames: pingpong({ h: [100, 86], t: 125, foot: [138, 109], foot2: [144, 109], ft: 90, ua: 15, fa: 62 }, { fa: 125 }),
  },
  'farmer-carry': {
    name: 'Farmer carry', cue: 'Stand tall and walk with short, steady steps.', dur: 2600, db: 'end', scene: '',
    frames: seq({ h: [100, 60], t: 180, ft: 90, ft2: 90, ua: 0, fa: 0 }, [
      [0, { foot: [86, 109], foot2: [114, 109] }], [0.25, { foot: [100, 109], foot2: [102, 103] }],
      [0.5, { foot: [114, 109], foot2: [86, 109] }], [0.75, { foot: [102, 103], foot2: [100, 109] }], [1, { foot: [86, 109], foot2: [114, 109] }]]),
  },

  // ---------- BACK ----------
  'lat-pulldown': {
    name: 'Lat pulldown', cue: 'Pull the bar down to your upper chest. Squeeze your back.', dur: 3800, link: [114, 4],
    scene: bench(70, 110, 92) + '<rect x="108" y="78" width="22" height="7" rx="3" fill="#717171"/><circle cx="114" cy="4" r="4" fill="#E8AB75"/><rect x="154" y="2" width="8" height="110" rx="4" fill="#E1E1E1"/><line x1="114" y1="4" x2="158" y2="4" stroke="#EFC29B" stroke-width="4"/>',
    frames: pingpong({ ...sit, hand: [112, 18], hand2: [114, 19], eb: -1 }, { hand: [116, 52], hand2: [118, 53], eb: -1 }),
  },
  'seated-row': {
    name: 'Seated row', cue: 'Pull the handle to your belly, elbows back. Sit tall.', dur: 3800, link: [182, 66],
    scene: bench(55, 100, 96) + '<rect x="146" y="84" width="6" height="26" rx="3" fill="#E8AB75"/><circle cx="182" cy="66" r="4" fill="#E8AB75"/><line x1="182" y1="70" x2="182" y2="112" stroke="#EFC29B" stroke-width="4"/>',
    frames: pingpong({ h: [80, 88], t: 188, foot: [140, 102], foot2: [143, 102], ft: 90, hand: [114, 62], hand2: [116, 63], eb: -1 }, { h: [80, 88], t: 176, hand: [100, 72], hand2: [102, 73], eb: -1 }),
  },
  'db-row': {
    name: 'Dumbbell row', cue: 'One hand and one knee on the bench. Flat back. Pull the weight to your hip, elbow high.', dur: 3600, db: 'end', dbNear: true,
    scene: bench(78, 118, 70),
    // near knee rests on the bench (thigh forward, shin along the bench); far foot on the floor; far hand on the bench
    frames: pingpong({ h: [90, 60], t: 112, foot: undefined, th: 65, sn: 255, ft: 270, foot2: [88, 109], ft2: 90, hand2: [116, 67], eb2: -1, ua: 0, fa: 0 }, { ua: 250, fa: 8 }),
  },
  'assisted-pullup': {
    name: 'Assisted pull-up', cue: 'Pull your chin up to the bar. Lower slowly.', dur: 4200, vb: '0 -22 200 152',
    scene: '<rect x="150" y="-14" width="8" height="126" rx="4" fill="#E1E1E1"/><line x1="104" y1="-2" x2="154" y2="-2" stroke="#EFC29B" stroke-width="4"/><circle cx="104" cy="-2" r="3.5" fill="#717171"/><rect x="80" y="98" width="40" height="8" rx="4" fill="#E8AB75"/><line x1="100" y1="106" x2="100" y2="112" stroke="#717171" stroke-width="3"/>',
    frames: pingpong({ h: [100, 72], t: 180, th: 20, sn: 280, th2: 20, sn2: 280, ft: 90, hand: [104, -2], hand2: [106, -2], eb: 1 }, { h: [100, 46] }),
  },
  superman: {
    name: 'Superman', cue: 'Lift your arms, chest and legs a little. Hold, then lower.', dur: 4200, scene: mat(30, 175),
    frames: pingpong({ h: [92, 104], t: 90, ua: 90, fa: 90, th: 270, sn: 270, ft: 270 }, { tu: 112, ua: 132, fa: 132, th: 252, sn: 248 }),
  },
  'back-extension': {
    name: 'Back extension', cue: 'Reach forward and lift until your body is in a line. Do not arch past that.', dur: 4000,
    scene: '<rect x="90" y="78" width="26" height="9" rx="4" fill="#E8AB75"/><line x1="96" y1="87" x2="86" y2="112" stroke="#717171" stroke-width="3"/><line x1="112" y1="87" x2="122" y2="112" stroke="#717171" stroke-width="3"/><rect x="38" y="100" width="22" height="7" rx="3" fill="#E8AB75"/>',
    frames: pingpong({ h: [100, 74], t: 82, tu: 62, foot: [48, 99], ft: 160, kb: -1, ua: 62, fa: 62 }, { t: 95, tu: 100, ua: 100, fa: 100 }),
  },

  // ---------- GLUTES ----------
  'glute-bridge': {
    name: 'Glute bridge', cue: 'Press through your heels and lift your hips. Squeeze, then lower.', dur: 3600, scene: mat(35, 175),
    frames: pingpong({ S: [76, 106], h: [112, 106], tb: 1, ua: 95, fa: 95, foot: [140, 109], foot2: [144, 109], ft: 90 }, { h: [112, 88] }),
  },
  'hip-thrust': {
    name: 'Hip thrust', cue: 'Shoulders on the bench. Drive your hips up, squeeze, lower.', dur: 3800, scene: bench(28, 66, 96),
    frames: pingpong({ S: [58, 88], h: [92, 101], tb: 1, ua: 82, fa: 85, foot: [118, 109], foot2: [122, 109], ft: 90 }, { h: [94, 86] }),
  },
  'donkey-kick': {
    name: 'Donkey kick', cue: 'Keep your knee bent and press your heel up to the ceiling.', dur: 3600, scene: mat(40, 175),
    frames: pingpong({ h: [100, 83], S: [134, 74], tb: 1, hand: [138, 109], hand2: [138, 109], th: 0, sn: 270, th2: 0, sn2: 270, ft: 180 }, { th: 252, sn: 170, ft: 120 }),
  },
  clamshell: {
    name: 'Clamshell', cue: 'Feet stay together. Open your top knee, then close.', dur: 3600, scene: mat(30, 175), vb: '40 58 126 82',
    frames: pingpong({ h: [104, 103], t: 270, ua: 95, fa: 100, th: 90, sn: 282, th2: 90, sn2: 282, ft: 270, ft2: 270 }, { th2: 128, sn2: 316 }),
  },

  // ---------- LEGS ----------
  squat: {
    name: 'Squat', cue: 'Sit your hips back and down, chest up. Stand tall.', dur: 3800, scene: '',
    frames: pingpong({ ...stand, ua: 90, fa: 90 }, { h: [78, 84], t: 142, tu: 150 }),
  },
  'goblet-squat': {
    name: 'Goblet squat', cue: 'Hold the weight at your chest. Squat down, elbows inside knees.', dur: 3800, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ ...stand, ua: 20, fa: 150 }, { h: [78, 84], t: 148, tu: 156 }),
  },
  lunge: {
    name: 'Lunge', cue: 'Step forward, lower until both knees bend. Push back to stand.', dur: 4200, scene: '',
    frames: pingpong({ h: [100, 60], t: 180, foot: [96, 109], foot2: [104, 109], ft: 90, ua: 0, fa: 0 }, { h: [102, 86], foot: [134, 109], foot2: [70, 109], kb: 1, kb2: -1, ft: 90, ft2: 90 }),
  },
  'leg-press': {
    name: 'Leg press', cue: 'Push the plate away with your whole foot. Do not lock your knees.', dur: 3800,
    scene: '<line x1="40" y1="108" x2="150" y2="46" stroke="#E8AB75" stroke-width="8" stroke-linecap="round"/><rect x="150" y="30" width="8" height="34" rx="4" transform="rotate(-30 154 47)" fill="#717171"/>',
    frames: pingpong({ h: [70, 90], S: [48, 76], tb: 1, foot: [128, 55], foot2: [131, 56], ft: 60, kb: 1, hand: [66, 82], hand2: [66, 82] }, { foot: [146, 46], foot2: [149, 47], hand: [66, 82] }),
  },
  rdl: {
    name: 'Romanian deadlift', cue: 'Push hips back, slide the weights down your legs, back flat.', dur: 4200, db: 'end', scene: '',
    frames: pingpong({ ...stand, ua: 0, fa: 0 }, { h: [76, 62], t: 98, tu: 98, ua: 0, fa: 0 }),
  },
  'step-up': {
    name: 'Step-up', cue: 'Press through your heel to stand on the step. Step down slowly.', dur: 4200, vb: '0 -22 200 152',
    scene: '<rect x="108" y="88" width="46" height="24" rx="5" fill="#E8AB75"/>',
    frames: seq({ ...stand, h: [92, 60], foot: [112, 87], foot2: [78, 109], ft: 90, ft2: 90, ua: 0, fa: 0 }, [
      [0, {}], [0.1, {}], [0.5, { h: [120, 42], foot: [128, 87], foot2: [124, 80], kb: 1, kb2: 1 }], [0.6, { h: [120, 42], foot: [128, 87], foot2: [124, 80] }], [1, {}]]),
  },
  'leg-extension': {
    name: 'Leg extension', cue: 'Straighten your knees to lift the pad. Lower slowly.', dur: 3600,
    scene: bench(60, 108, 88) + '<rect x="58" y="50" width="6" height="40" rx="3" fill="#E8AB75"/><rect x="120" y="86" width="10" height="6" rx="3" fill="#E8AA73"/>',
    frames: pingpong({ h: [90, 86], t: 188, th: 90, sn: 180, th2: 90, sn2: 180, ft: 90, ft2: 90, ua: 90, fa: 90 }, { sn: 90, sn2: 90, ft: 140, ft2: 140 }),
  },
  'leg-curl': {
    name: 'Leg curl', cue: 'Curl your heels toward your glutes. Lower slowly.', dur: 3600,
    scene: bench(30, 130, 98) + '<rect x="148" y="94" width="10" height="6" rx="3" fill="#E8AA73"/>',
    frames: pingpong({ h: [100, 88], t: 270, tu: 268, ua: 0, fa: 90, th: 90, sn: 90, th2: 90, sn2: 90, ft: 90, ft2: 90 }, { sn: 200, sn2: 200, ft: 240, ft2: 240 }),
  },
  'wall-sit': {
    name: 'Wall sit', cue: 'Back flat on the wall, knees at 90°. Hold and breathe.', dur: 3600,
    scene: '<rect x="60" y="0" width="8" height="112" rx="3" fill="#E1E1E1"/>',
    frames: pingpong({ h: [74, 88], t: 180, foot: [112, 109], foot2: [116, 109], ft: 90, ua: 60, fa: 100 }, { h: [74, 87.5] }),
  },
  'calf-raise': {
    name: 'Calf raise', cue: 'Rise up onto your toes, pause, lower slowly.', dur: 3200, vb: '0 -12 200 142', scene: '',
    frames: pingpong({ ...stand, ua: 0, fa: 0 }, { h: [100, 54], foot: [100, 104], foot2: [106, 104], ft: 150 }),
  },
  'sumo-squat': {
    name: 'Sumo squat', cue: 'Feet wide, toes out. Lower straight down, chest tall.', dur: 3800, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ h: [100, 62], t: 180, foot: [86, 109], foot2: [114, 109], ft: 90, ua: 4, fa: 4, kb: 1, kb2: -1 }, { h: [100, 86], t: 178 }),
  },
  'side-lunge': {
    name: 'Side lunge', cue: 'Step wide and sit back into one hip. Push back to the middle.', dur: 4200, scene: '',
    // front view: the right leg steps out to the side and bends, the left leg stays straight
    frames: pingpong({ h: [100, 60], t: 180, foot: [95, 109], foot2: [105, 109], ft: 90, ft2: 90, ua: -6, fa: -4, ua2: 6, fa2: 4, kb: -1, kb2: 1 }, { h: [118, 84], t: 178, foot: [142, 109], foot2: [72, 109], kb: -1, kb2: 1 }),
  },
    'kb-swing': {
    name: 'Kettlebell swing', cue: 'Snap your hips forward to float the bell to chest height.', dur: 2800, db: 'end', dbNear: true, scene: '',
    frames: seq({ ...stand, ua: 0, fa: 0 }, [
      [0, { h: [80, 62], t: 112, tu: 112, ua: 40, fa: 40 }], [0.4, { h: [102, 60], t: 180, tu: 180, ua: 90, fa: 90 }],
      [0.55, { h: [102, 60], t: 180, tu: 180, ua: 90, fa: 90 }], [1, { h: [80, 62], t: 112, tu: 112, ua: 40, fa: 40 }]]),
  },
  // ---------- MOBILITY AND BALANCE ----------
  'cat-cow': {
    name: 'Cat-cow', cue: 'Round your back like a cat, then gently lift your chest. Breathe slowly.', dur: 5200, scene: mat(40, 175),
    frames: seq({ h: [100, 83], S: [134, 74], hand: [138, 109], hand2: [138, 109], th: 0, sn: 270, th2: 0, sn2: 270, ft: 180 }, [
      [0, { S: [132, 76], tb: 1, hn: 0 }], [0.5, { S: [127, 79], tb: -1, hn: 25 }], [1, { S: [132, 76], tb: 1, hn: 0 }]]),
  },
  'hip-flexor-stretch': {
    name: 'Hip flexor stretch', cue: 'Tuck your tailbone and glide your hips forward until you feel a stretch.', dur: 4800, scene: mat(40, 175),
    frames: pingpong({ h: [94, 76], t: 180, foot: [128, 109], foot2: [70, 108], ft: 90, ft2: 0, th2: 0, ua: 0, fa: 0 }, { h: [106, 80], ua: 150, fa: 170 }),
  },
  'chest-opener': {
    name: 'Chest opener', cue: 'Reach your arms back, lift your chest, and breathe in.', dur: 4400, scene: '',
    frames: pingpong({ ...stand, h: [100, 58], ua: 365, fa: 365 }, { tu: 190, ua: 270, fa: 300, hn: -8 }),
  },
  'hamstring-stretch': {
    name: 'Seated hamstring stretch', cue: 'One leg straight, heel down. Hinge forward with a long back.', dur: 5200, vb: '0 0 200 130',
    scene: '<rect x="64" y="92" width="38" height="7" rx="3" fill="#E8AB75"/><line x1="68" y1="99" x2="68" y2="112" stroke="#717171" stroke-width="3"/><line x1="98" y1="99" x2="98" y2="112" stroke="#717171" stroke-width="3"/>',
    frames: pingpong({ h: [86, 86], t: 180, foot: [134, 108], foot2: [112, 109], ft: 150, ft2: 90, ua: 60, fa: 80 }, { t: 135, tu: 125, ua: 115, fa: 115, hn: 10 }),
  },
  'single-leg-balance': {
    name: 'Single-leg balance', cue: 'Lift one knee, stand tall, and hold. Fingertips on a counter if you like.', dur: 5000, scene: '',
    frames: pingpong({ ...stand, h: [100, 58], ua: 0, fa: 0 }, { foot2: [112, 88], ua: 55, fa: 55, ua2: 300, fa2: 300 }),
  },
  'heel-to-toe-walk': {
    name: 'Heel-to-toe walk', cue: 'Place each heel right in front of the opposite toes. Arms out for balance.', dur: 4000, scene: '',
    frames: seq({ ...stand, h: [100, 58], ua: 40, fa: 40 }, [
      [0, { foot: [92, 109], foot2: [106, 109], ua: 40, fa: 40 }],
      [0.25, { foot: [104, 99], foot2: [106, 109], ua: 20, fa: 20 }],
      [0.5, { foot: [108, 109], foot2: [92, 109], ua: 40, fa: 40 }],
      [0.75, { foot: [108, 109], foot2: [102, 99], ua: 20, fa: 20 }],
      [1, { foot: [92, 109], foot2: [106, 109], ua: 40, fa: 40 }]]),
  },
  'sit-to-stand': {
    name: 'Sit to stand', cue: 'Lean forward, press through your feet, stand tall. Sit back slowly.', dur: 5000,
    scene: '<rect x="60" y="94" width="40" height="7" rx="3" fill="#E8AB75"/><rect x="60" y="62" width="6" height="39" rx="3" fill="#E8AB75"/><line x1="64" y1="101" x2="64" y2="112" stroke="#717171" stroke-width="3"/><line x1="96" y1="101" x2="96" y2="112" stroke="#717171" stroke-width="3"/>',
    frames: seq({ ua: 90, fa: 90, ft: 90 }, [
      [0, { h: [86, 88], t: 180, tu: 180, foot: [116, 109], foot2: [122, 109] }], [0.1, { h: [86, 88], t: 180, tu: 180, foot: [116, 109], foot2: [122, 109] }],
      [0.28, { h: [94, 84], t: 148, tu: 140, foot: [116, 109], foot2: [122, 109] }],
      [0.5, { h: [106, 61], t: 180, tu: 180, foot: [116, 109], foot2: [122, 109] }], [0.62, { h: [106, 61], t: 180, tu: 180, foot: [116, 109], foot2: [122, 109] }],
      [0.82, { h: [94, 84], t: 148, tu: 140, foot: [116, 109], foot2: [122, 109] }],
      [1, { h: [86, 88], t: 180, tu: 180, foot: [116, 109], foot2: [122, 109] }]]),
  },
  'wall-angels': {
    name: 'Wall angels', cue: 'Back and arms against the wall. Slide your arms up and down like a snow angel.', dur: 4600,
    scene: '<rect x="82" y="-12" width="7" height="124" rx="3" fill="#E1E1E1"/>',
    frames: pingpong({ h: [96, 58], t: 180, foot: [100, 109], foot2: [104, 109], ft: 90, hand: [91, 78], eb: 1 }, { hand: [91, 8] }),
  },
  'ankle-circles': {
    name: 'Ankle circles', cue: 'Lift one foot and draw slow circles with your toes. Switch directions.', dur: 4800,
    scene: '<rect x="64" y="92" width="38" height="7" rx="3" fill="#E8AB75"/><line x1="68" y1="99" x2="68" y2="112" stroke="#717171" stroke-width="3"/><line x1="98" y1="99" x2="98" y2="112" stroke="#717171" stroke-width="3"/>',
    frames: seq({ h: [86, 86], t: 180, foot2: [112, 109], ft2: 90, ua: 55, fa: 100, th: 92, ft: 90 }, [
      [0, { sn: 90, ft: 140 }], [0.25, { sn: 98, ft: 90 }], [0.5, { sn: 90, ft: 40 }], [0.75, { sn: 82, ft: 90 }], [1, { sn: 90, ft: 140 }]]),
  },
  'childs-pose': {
    name: 'Child’s pose', cue: 'Sit your hips back toward your heels and rest. Breathe into your back.', dur: 5600, scene: mat(35, 175),
    frames: pingpong(
      { h: [96, 84], t: 180, th: 0, sn: 270, th2: 0, sn2: 270, ft: 180, ua: 0, fa: 0 },
      { h: [66, 99], t: 78, tu: 100, th: 70, sn: 270, th2: 70, sn2: 270, ft: 270, ua: 100, fa: 92, hn: 15 }),
  },
  'thread-the-needle': {
    name: 'Thread the needle', cue: 'Slide one arm under your chest, then open it up to the ceiling.', dur: 7000, scene: mat(40, 175),
    frames: seq({ h: [100, 83], S: [134, 74], hand: [138, 109], hand2: [138, 109], th: 0, sn: 270, th2: 0, sn2: 270, ft: 180, tb: 1 }, [
      [0, {}], [0.08, {}],
      [0.32, { S: [128, 88], hand2: [108, 108], hn: 15 }], [0.42, { S: [128, 88], hand2: [108, 108], hn: 15 }],
      [0.58, {}], [0.64, {}],
      [0.84, { hand2: undefined, ua2: 180, fa2: 180, hn: -15 }], [0.92, { hand2: undefined, ua2: 180, fa2: 180, hn: -15 }],
      [1, {}]]),
  },
  'standing-march': {
    name: 'Standing march', cue: 'March in place, lifting each knee. Swing your arms and stand tall.', dur: 3200, scene: '',
    frames: seq({ ...stand, h: [100, 58], ua: 0, fa: 0 }, [
      [0, { foot: [100, 109], foot2: [106, 109], ua: 330, fa: 330, ua2: 40, fa2: 40 }],
      [0.25, { foot: [100, 109], foot2: [110, 90], ua: 40, fa: 40, ua2: 330, fa2: 330 }],
      [0.5, { foot: [100, 109], foot2: [106, 109], ua: 330, fa: 330, ua2: 40, fa2: 40 }],
      [0.75, { foot: [110, 90], foot2: [106, 109], ua: 40, fa: 40, ua2: 330, fa2: 330 }],
      [1, { foot: [100, 109], foot2: [106, 109], ua: 330, fa: 330, ua2: 40, fa2: 40 }]]),
  },
  // ---------- PELVIC FLOOR AND POSTURE ----------
  'pelvic-floor-lift': {
    name: 'Pelvic floor lift', cue: 'Breathe out, gently squeeze and lift inside. Let go and rest.', dur: 6000, scene: mat(35, 175),
    frames: pingpong({ S: [76, 106], h: [112, 106], tb: 1, ua: 95, fa: 95, foot: [140, 109], foot2: [144, 109], ft: 90 }, { h: [112, 103] }),
  },
  'pelvic-tilt': {
    name: 'Pelvic tilt', cue: 'Flatten your lower back to the floor, then let it soften. Rock slowly.', dur: 4600, scene: mat(35, 175),
    frames: pingpong({ S: [76, 106], h: [112, 106], tb: 1, ua: 95, fa: 95, foot: [140, 109], foot2: [144, 109], ft: 90 }, { h: [112, 102], tb: -1 }),
  },
  'chin-tuck': {
    name: 'Chin tuck', cue: 'Glide your head straight back, nose level. Hold a breath, relax.', dur: 4000, scene: '',
    frames: pingpong({ ...stand, h: [100, 58], ua: 5, fa: 5, hn: 8, hx: 3 }, { hn: -4, hx: -5 }),
  },
  'wall-stand': {
    name: 'Wall posture stand', cue: 'Bottom, shoulders and head lightly on the wall. Stand tall and breathe.', dur: 4600,
    scene: '<rect x="82" y="-12" width="7" height="124" rx="3" fill="#E1E1E1"/>',
    frames: pingpong({ h: [100, 58], t: 180, foot: [104, 109], foot2: [108, 109], ft: 90, ua: 5, fa: 0 }, { tu: 183, hn: -6 }),
  },
  // ---------- BEGINNER MOVES FOR HOME ----------
  'wall-pushup': {
    name: 'Wall push-up', cue: 'Lean your chest toward the wall, then push away.', dur: 3400,
    scene: '<rect x="143" y="-12" width="7" height="124" rx="3" fill="#E1E1E1"/>',
    frames: (() => {
      const base = { hand: [141, 42], foot: [66, 109], ft: 90, tb: -1, eb: -1 };
      const m = (S) => ({ ...base, S, h: bodyLine(S, base.foot) });
      return pingpong(m([106, 33]), m([124, 41]));
    })(),
  },
  'counter-pushup': {
    name: 'Counter push-up', cue: 'Lower your chest toward the counter, then push up.', dur: 3400,
    scene: '<rect x="112" y="80" width="46" height="7" rx="3" fill="#E8AB75"/><line x1="118" y1="87" x2="118" y2="112" stroke="#717171" stroke-width="3"/><line x1="152" y1="87" x2="152" y2="112" stroke="#717171" stroke-width="3"/>',
    frames: (() => {
      const base = { hand: [122, 79], foot: [48, 108], ft: 30, tb: -1, eb: -1 };
      const m = (S) => ({ ...base, S, h: bodyLine(S, base.foot) });
      return pingpong(m([118, 45]), m([126, 62]));
    })(),
  },
  'knee-pushup': {
    name: 'Knee push-up', cue: 'Knees down, body in a line. Lower your chest, then push up.', dur: 3400, scene: mat(35, 175),
    frames: (() => {
      const hand = [142, 109];
      const m = (S) => {
        const d = [-(S[0] - 72), (107 - S[1])]; const L2 = Math.hypot(d[0], d[1]); const u = [d[0] / L2, d[1] / L2];
        const h = [S[0] + u[0] * 36, S[1] + u[1] * 36];
        return { S, hand, h, tb: -1, eb: -1, th: Math.atan2(u[0], u[1]) * 180 / Math.PI, sn: 250, ft: 200 };
      };
      return pingpong(m([134, 72]), m([136, 92]));
    })(),
  },
  'chair-dip': {
    name: 'Chair dip', cue: 'Bend your elbows straight back, lower a few inches, then press up.', dur: 3400,
    scene: '<rect x="56" y="86" width="34" height="7" rx="3" fill="#E8AB75"/><rect x="56" y="48" width="7" height="40" rx="3" fill="#E8AB75"/><line x1="60" y1="93" x2="60" y2="112" stroke="#717171" stroke-width="3"/><line x1="86" y1="93" x2="86" y2="112" stroke="#717171" stroke-width="3"/>',
    frames: pingpong(
      { h: [98, 84], t: 180, hand: [84, 85], eb: 1, foot: [128, 109], foot2: [133, 109], ft: 90, kb: 1 },
      { h: [98, 97] }),
  },
  'arm-circles': {
    name: 'Arm circles', cue: 'Arms out to the sides. Draw slow, small circles.', dur: 5200, scene: '',
    frames: (() => {
      const f = (p) => ({ ...stand, foot: undefined, foot2: undefined, th: -4, sn: -4, th2: 4, sn2: 4, ua: 88 + 8 * Math.sin(p), fa: 88 + 8 * Math.sin(p) + 14 * Math.cos(p) - 14, ua2: -(88 + 8 * Math.sin(p)), fa2: -(88 + 8 * Math.sin(p) + 14 * Math.cos(p) - 14) });
      const out = []; for (let i = 0; i <= 8; i++) out.push({ at: i / 8, ...f(i / 8 * Math.PI * 2) });
      return out;
    })(),
  },
  'standing-y-raise': {
    name: 'Standing Y raise', cue: 'Lift your arms up and out in a big Y. Lower slowly.', dur: 4000, scene: '',
    frames: pingpong({ ...stand, foot: undefined, foot2: undefined, th: -4, sn: -4, th2: 4, sn2: 4, ua: 12, fa: 12, ua2: -12, fa2: -12 }, { ua: 128, fa: 130, ua2: -128, fa2: -130 }),
  },
  'towel-curl': {
    name: 'Towel curl', cue: 'Press your foot into the towel and curl your hands up.', dur: 4000,
    scene: '<rect x="56" y="86" width="40" height="7" rx="3" fill="#E8AB75"/><line x1="60" y1="93" x2="60" y2="112" stroke="#717171" stroke-width="3"/><line x1="92" y1="93" x2="92" y2="112" stroke="#717171" stroke-width="3"/><rect x="56" y="52" width="6" height="36" rx="3" fill="#E8AB75"/>',
    band: (j) => { const h = j.near.arm[2], f = [124, 108]; const sag = Math.max(0, 34 - Math.hypot(h[0] - f[0], h[1] - f[1])); return [h, [(h[0] * 2 + f[0]) / 3 + sag * 0.3, (h[1] * 2 + f[1]) / 3 + sag * 0.5], [(h[0] + f[0] * 2) / 3 + sag * 0.3, (h[1] + f[1] * 2) / 3 + sag * 0.5], f]; },
    frames: pingpong({ ...sit, h: [92, 86], foot: [124, 109], foot2: [130, 109], ua: 15, fa: 40 }, { ua: 8, fa: 150 }),
  },
  'prone-y-lift': {
    name: 'Prone Y lift', cue: 'Face down, arms in a Y. Lift them a few inches, then lower.', dur: 4400, scene: mat(35, 175),
    frames: pingpong(
      { h: [78, 105], t: 90, th: 270, sn: 270, th2: 270, sn2: 270, ft: 180, ua: 93, fa: 95, ua2: 93, fa2: 95, hn: 0 },
      { tu: 101, ua: 118, fa: 122, ua2: 118, fa2: 122, hn: -8 }),
  },
  // ---------- E1.1: barbell basics (Lift track). A plate at the hand stands for the bar. ----------
  'barbell-back-squat': {
    name: 'Barbell back squat', cue: 'Bar on your upper back. Sit hips back and down, chest up. Drive up.', dur: 4200, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ ...stand, ua: 300, fa: 120 }, { h: [78, 84], t: 142, tu: 150 }),
  },
  'front-squat': {
    name: 'Front squat', cue: 'Bar on the front of your shoulders, elbows high. Squat tall.', dur: 4200, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ ...stand, ua: 60, fa: 235 }, { h: [78, 84], t: 160, tu: 164 }),
  },
  'bench-press': {
    name: 'Bench press', cue: 'Lower the bar to mid chest, then press it straight up.', dur: 3800, db: 'end', dbNear: true, scene: bench(55, 135),
    frames: pingpong({ h: [112, 91], t: 270, foot: [140, 109], foot2: [144, 109], ft: 90, ua: 48, fa: 180 }, { ua: 180, fa: 180 }),
  },
  'incline-bench-press': {
    name: 'Incline bench press', cue: 'Lower to your upper chest, press up and slightly back.', dur: 3800, db: 'end', dbNear: true,
    scene: `<rect x="108" y="97" width="30" height="8" rx="4" fill="#E8AB75"/><line x1="112" y1="100" x2="76" y2="62" stroke="#E8AB75" stroke-width="10" stroke-linecap="round"/><line x1="118" y1="105" x2="118" y2="112" stroke="#717171" stroke-width="3"/><line x1="82" y1="68" x2="102" y2="112" stroke="#717171" stroke-width="3"/>`,
    frames: pingpong({ h: [116, 90], t: 225, foot: [140, 109], foot2: [144, 109], ft: 90, ua: 70, fa: 200 }, { ua: 185, fa: 185 }),
  },
  deadlift: {
    name: 'Deadlift', cue: 'Back flat, bar close. Push the floor away and stand tall.', dur: 4400, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ ...stand, ua: 0, fa: 0 }, { h: [70, 78], t: 100, tu: 100, ua: 0, fa: 0 }),
  },
  'sumo-deadlift': {
    name: 'Sumo deadlift', cue: 'Wide feet, hands inside your knees. Push the floor apart and stand.', dur: 4400, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ ...stand, foot: [92, 109], foot2: [112, 109], ua: 0, fa: 0 }, { h: [100, 82], t: 108, tu: 108, ua: 0, fa: 0 }),
  },
  'overhead-press': {
    name: 'Overhead press', cue: 'Bar at your collarbone. Press straight up, lower with control.', dur: 3800, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ ...stand, ua: 35, fa: 178 }, { ua: 168, fa: 172 }),
  },
  'barbell-row': {
    name: 'Barbell row', cue: 'Flat back. Pull the bar to your belly, elbows back. Lower slowly.', dur: 3800, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ ...hinge, ua: 0, fa: 0 }, { ua: 250, fa: 8 }),
  },
  'pull-up': {
    name: 'Pull-up', cue: 'Start from a full hang. Pull your chin over the bar. Lower slowly.', dur: 4200, vb: '0 -22 200 152',
    scene: '<rect x="150" y="-14" width="8" height="126" rx="4" fill="#E1E1E1"/><line x1="104" y1="-2" x2="154" y2="-2" stroke="#EFC29B" stroke-width="4"/><circle cx="104" cy="-2" r="3.5" fill="#717171"/>',
    frames: pingpong({ h: [100, 74], t: 180, th: 20, sn: 280, th2: 20, sn2: 280, ft: 90, hand: [104, -2], hand2: [106, -2], eb: 1 }, { h: [100, 44] }),
  },
  'chin-up': {
    name: 'Chin-up', cue: 'Palms toward you. Pull your chest to the bar, lower slowly.', dur: 4200, vb: '0 -22 200 152',
    scene: '<rect x="150" y="-14" width="8" height="126" rx="4" fill="#E1E1E1"/><line x1="104" y1="-2" x2="154" y2="-2" stroke="#EFC29B" stroke-width="4"/><circle cx="104" cy="-2" r="3.5" fill="#717171"/>',
    frames: pingpong({ h: [100, 74], t: 180, th: 20, sn: 280, th2: 20, sn2: 280, ft: 90, hand: [104, -2], hand2: [104, -2], eb: 1 }, { h: [100, 44] }),
  },
  'parallel-bar-dips': {
    name: 'Parallel-bar dips', cue: 'Arms straight, lower until upper arms are level, press back up.', dur: 3800,
    scene: '<line x1="96" y1="30" x2="130" y2="30" stroke="#717171" stroke-width="4" stroke-linecap="round"/><line x1="130" y1="30" x2="130" y2="112" stroke="#717171" stroke-width="3"/><line x1="96" y1="30" x2="96" y2="112" stroke="#717171" stroke-width="3"/>',
    frames: pingpong({ h: [112, 66], t: 180, hand: [112, 30], eb: 1, th: 20, sn: 280, th2: 20, sn2: 280, ft: 270 }, { h: [112, 82], hand: [112, 30] }),
  },
  'barbell-hip-thrust': {
    name: 'Barbell hip thrust', cue: 'Shoulders on the bench. Drive your hips up, squeeze, lower.', dur: 3800, db: 'end', dbNear: true, scene: bench(28, 66, 96),
    frames: pingpong({ S: [58, 88], h: [92, 101], tb: 1, ua: 82, fa: 85, foot: [118, 109], foot2: [122, 109], ft: 90 }, { h: [94, 86] }),
  },
  'ez-bar-curl': {
    name: 'EZ-bar curl', cue: 'Elbows at your sides. Curl up, lower slowly.', dur: 3600, db: 'end', dbNear: true, scene: '',
    frames: pingpong({ ...stand, ua: 0, fa: 0 }, { ua: 4, fa: 158 }),
  },
  'skull-crushers': {
    name: 'Skull crushers', cue: 'Upper arms still. Bend your elbows to lower the bar, then straighten.', dur: 3800, db: 'end', dbNear: true, scene: bench(55, 135),
    frames: pingpong({ h: [112, 91], t: 270, foot: [140, 109], foot2: [144, 109], ft: 90, ua: 180, fa: 180 }, { ua: 180, fa: 245 }),
  },
  'close-grip-bench-press': {
    name: 'Close-grip bench press', cue: 'Hands shoulder-width, elbows tucked. Lower to lower chest, press up.', dur: 3800, db: 'end', dbNear: true, scene: bench(55, 135),
    frames: pingpong({ h: [112, 91], t: 270, foot: [140, 109], foot2: [144, 109], ft: 90, ua: 48, fa: 180 }, { ua: 180, fa: 180 }),
  },
};

// E1.2: moves that share the motion of an existing cartoon get their own name and cue (rows in data/exercises-lift2.js).
import { LIFT2_ROWS } from './data/exercises-lift2.js';
for (const r of LIFT2_ROWS) { const d = DEMOS[r[12]]; if (d && !DEMOS[r[0]]) DEMOS[r[0]] = { ...d, name: r[1], cue: r[13] }; }
