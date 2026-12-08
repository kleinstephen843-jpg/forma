// KK1: Home never says two different things about today. On a rest day with a plan, the plan card reads "Start it today instead" and the rest card points up to it; with no plan the old rest text stays.
import { chromium, serve, emptySeed, openApp } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
const srv = await serve(5613); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const shots = process.env.SHOTS; const errs = []; const b = await chromium.launch();
const TUE = new Date(2026, 11, 8, 10);
for (const [label, withPlan, dark, big] of [['plan-light', true, false, false], ['plan-dark-big', true, true, true], ['noplan', false, false, false]]) {
  const seed = emptySeed(TUE); seed.profile.equipment = ['none']; seed.profile.experience = 'beginner'; seed.settings.planCardHidden = true;
  seed.schedule = { weekly: {}, dates: {} };
  if (withPlan) seed.plan = { ...buildProgram(seed.profile), startedAt: TUE.getTime() - 86400000 };
  const p = await openApp(b, 5613, seed, { now: TUE, errs, dark });
  if (big) await p.addStyleTag({ content: 'html{font-size:160% !important}' });
  await p.waitForTimeout(600);
  const text = await p.locator('main, #app, body').first().innerText();
  const note = await p.locator('#rest-note').innerText();
  if (withPlan) {
    ok(/Start it today instead/.test(text), label + ': plan button says "Start it today instead"');
    ok(/rest day/i.test(note) && /top of this page/.test(note), label + ': rest card points up to the plan card: ' + note);
    ok(!/Nothing scheduled/.test(text), label + ': no "Nothing scheduled" next to a "Next up" card');
    const bb = await p.getByRole('button', { name: /Start it today instead/ }).boundingBox(); ok(bb && bb.height >= 48, label + ': button tall enough');
  } else {
    ok(/Nothing scheduled/.test(note), label + ': no plan keeps "Nothing scheduled"');
    ok(!/Start it today instead/.test(text), label + ': no plan has no plan card');
  }
  if (shots) { await p.getByRole('button', { name: /Start it today instead/ }).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${shots}/${label}.png` }); }
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED ' + bad : 'restagree OK'); process.exit(bad ? 1 : 0);
