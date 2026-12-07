// EE2c: a woman with only her body (a wall, a chair, a towel) has real beginner moves for every muscle group,
// her first plan starts gentle, and every new move has its words, a gentle version, a "why" line and a cartoon demo.
import { EXERCISES, GROUPS, MUSCLES, hasEquipment, byId } from '../js/data/exercises.js';
import { DEMOS } from '../js/demo_poses.js';
import { WHY } from '../js/data/why.js';
import { buildProgram, easyStart } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const home = ['none'];
for (const g of GROUPS) {
  const n = EXERCISES.filter((e) => e.level === 'beginner' && hasEquipment(e, home) && e.primary.some((m) => g.muscles.includes(m))).length;
  ok(n >= 2, g.name + ' has at least 2 beginner moves for "Just my body" (' + n + ')');
}
const NEW = ['wall-pushup', 'counter-pushup', 'knee-pushup', 'chair-dip', 'arm-circles', 'standing-y-raise', 'towel-curl', 'prone-y-lift'];
for (const id of NEW) {
  const e = byId[id];
  ok(e && e.level === 'beginner' && hasEquipment(e, home), id + ' exists, is beginner, needs nothing but a wall, chair, mat or towel');
  ok(e && e.gentle && e.gentle.how, id + ' has a gentle version'); ok(WHY[id], id + ' has a why line');
  ok(DEMOS[id] && DEMOS[id].frames.length >= 3 && DEMOS[id].cue, id + ' has a cartoon demo');
  ok(e && e.steps.length >= 3 && e.tips.length >= 2 && e.easier && e.harder && e.dose.beginner, id + ' has steps, tips, easier, harder and a dose');
}
ok(byId.pushup.level === 'intermediate', 'floor Push-ups stay available as the harder step');
const ids = (p) => p.weeks.flatMap((w) => w.workouts.flatMap((x) => x.exercises.map((q) => q.exId)));
for (const days of [[1, 4], [1, 3, 5], [1, 2, 4, 5]]) {
  for (const prof of [{ experience: 'beginner' }, { experience: 'intermediate', feeling: 'nervous' }]) {
    const p = buildProgram({ equipment: home, workoutDays: days, minutes: 30, ...prof });
    const upper = (id) => byId[id].primary.some((m) => ['chest', 'shoulders', 'biceps', 'triceps', 'lats', 'traps'].includes(m));
    const bump = ids(p).filter((id) => byId[id].level !== 'beginner' && (days.length < 4 || upper(id)));
    ok(bump.length === 0, 'a ' + JSON.stringify(prof) + ' plan, ' + days.length + ' days, has no step-up moves: ' + bump.join(','));
    ok(ids(p).some((id) => id === 'wall-pushup'), 'her first plan starts with Wall Push-ups');
    ok(!ids(p).includes('pushup'), 'floor Push-ups are not in a gentle start');
  }
}
const exp = buildProgram({ equipment: home, workoutDays: [1, 3, 5], minutes: 30, experience: 'intermediate' });
ok(ids(exp).includes('pushup'), 'an experienced user still gets floor Push-ups');
ok(easyStart({}) && easyStart({ experience: 'beginner' }) && !easyStart({ experience: 'advanced' }) && easyStart({ experience: 'advanced', feeling: 'nervous' }), 'easyStart rule');
const wr = buildProgram({ equipment: home, workoutDays: [1, 3], minutes: 30, trouble: ['wrists', 'shoulders'] });
ok(!ids(wr).some((id) => ['pushup', 'chair-dip', 'knee-pushup', 'counter-pushup'].includes(id)), 'wrist/shoulder trouble avoids the new push moves');
console.log(bad ? bad + ' FAILED' : 'beginnerhome ok'); process.exit(bad ? 1 : 0);
