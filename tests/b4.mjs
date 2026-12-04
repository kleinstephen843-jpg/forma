// QA B4: nasty input in every number and text field. Table-driven: each case opens the real sheet, types a bad value, saves,
// then checks the stored data is sane (finite, not negative, not absurd, text trimmed and capped), the page has no NaN and no sideways scroll.
// Run: node tests/b4.mjs   (REPORT=1 prints what each field saved)
import { chromium, serve, richSeed, emptySeed, openApp, data } from './lib/seed.mjs';
const srv = await serve(5418); const b = await chromium.launch(); const errs = []; let bad = 0, n = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const tab = async (p, t) => { await p.getByRole('button', { name: new RegExp('^' + t) }).last().tap({ timeout: 4000 }); await p.waitForTimeout(350); };
const NUMS = ['', '0', '-5', '99999', '1e400', '12.5', '007'];
const TEXTS = ['', '   ', '😀🍕', 'x'.repeat(300), '  lead and trail  ', 'two\nlines'];
const walk = (o, path, out) => { if (o === null) out.push(path + '=null'); else if (typeof o === 'number') { if (!Number.isFinite(o)) out.push(path + '=' + o); } else if (Array.isArray(o)) o.forEach((x, i) => walk(x, path + '[' + i + ']', out)); else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], path + '.' + k, out); };
const page = (p) => p.evaluate(() => ({ wide: document.documentElement.scrollWidth > innerWidth + 1, text: /\bNaN\b|undefined|Infinity/.test(document.body.innerText), over: [...document.querySelectorAll('.card, .list-item, .sheet')].filter((e) => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== 'auto' && getComputedStyle(e).overflowX !== 'scroll').length }));
const setv = async (p, loc, v) => { // number inputs refuse text in fill(); use the native value setter + input event so the app sees exactly what a paste would
  await loc.evaluate((el, val) => { const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, val); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v); };
// case: { name, kind:'num'|'text', seed, open(p), field(p) -> locator, save(p), check(d, v, raw) -> string|null problem }
const finite = (x) => typeof x === 'number' && Number.isFinite(x);
const cases = [];
const C = (c) => cases.push(c);
const addFood = async (p) => { await tab(p, 'Nutrition'); await p.getByRole('button', { name: /Add food to/ }).first().tap(); await p.waitForTimeout(400); await p.getByRole('tab', { name: 'Manual' }).tap(); await p.waitForTimeout(200); };
const lastFood = (d) => { const day = Object.values(d.diary || {}).flatMap((x) => Object.values(x).flat()).filter((i) => i && i.source === 'manual'); return day[day.length - 1] || (d.myFoods || [])[0]; };
for (const [lab, key, max] of [['Calories', 'calories', 6000], ['Protein', 'protein', 600], ['Carbs', 'carbs', 1000], ['Fat', 'fat', 600]]) {
  C({ name: 'Manual food: ' + lab, kind: 'num', seed: emptySeed, open: addFood, pre: async (p) => { await p.getByLabel('Food name').fill('Test'); if (lab !== 'Calories') await p.getByLabel('Calories').fill('100'); },
    field: (p) => p.getByLabel(lab, { exact: true }).first(), save: (p) => p.getByRole('button', { name: 'Save food' }).tap(),
    check: (d, v) => { const f = lastFood(d); if (!f) return (v === '' || v === '1e400') && key === 'calories' ? null : 'nothing saved'; const x = f[key]; return finite(x) && x >= 0 && x <= max ? null : `${key}=${x}`; } });
}
C({ name: 'Manual food: name', kind: 'text', seed: emptySeed, open: addFood, pre: async (p) => { await p.getByLabel('Calories').fill('100'); }, field: (p) => p.getByLabel('Food name'), save: (p) => p.getByRole('button', { name: 'Save food' }).tap(),
  check: (d, v) => { const f = lastFood(d); if (!f) return v.trim() === '' ? null : 'nothing saved'; return f.name === f.name.trim() && f.name.length <= 80 && !/\n/.test(f.name) ? null : 'name=' + JSON.stringify(f.name.slice(0, 20)) + ' len ' + f.name.length; } });
C({ name: 'Manual food: serving', kind: 'text', seed: emptySeed, open: addFood, pre: async (p) => { await p.getByLabel('Food name').fill('T'); await p.getByLabel('Calories').fill('100'); }, field: (p) => p.getByLabel('Serving'), save: (p) => p.getByRole('button', { name: 'Save food' }).tap(),
  check: (d) => { const f = lastFood(d); return !f || (f.serving.length <= 60 && !/\n/.test(f.serving)) ? null : 'serving len ' + f.serving.length; } });
// Weight
const weightOpen = async (p) => { await tab(p, 'Progress'); await p.getByRole('button', { name: /Log weight|Log my weight|Add weight/ }).first().tap(); await p.waitForTimeout(350); };
C({ name: 'Log weight', kind: 'num', seed: emptySeed, open: weightOpen, field: (p) => p.getByLabel('Weight', { exact: true }), save: (p) => p.getByRole('button', { name: 'Save', exact: true }).tap(),
  check: (d, v) => { const w = (d.weights || []).slice(-1)[0]; if (!w) return null; return finite(w.kg) && w.kg >= 20 && w.kg <= 400 ? null : 'kg=' + w.kg; } });
// Measurements
const measOpen = async (p) => { await tab(p, 'Progress'); await p.getByRole('button', { name: /measurement/i }).first().tap(); await p.waitForTimeout(350); };
C({ name: 'Measurements: waist', kind: 'num', seed: emptySeed, open: measOpen, field: (p) => p.getByLabel('Waist'), save: (p) => p.getByRole('button', { name: 'Save', exact: true }).tap(),
  check: (d) => { const m = (d.measurements || []).slice(-1)[0]; if (!m) return null; return m.waist === undefined || (finite(m.waist) && m.waist > 0 && m.waist <= 400) ? null : 'waist=' + m.waist; } });
// Profile
const profOpen = () => async (p) => { await tab(p, 'Profile'); await p.locator('main').getByRole('button', { name: 'Edit', exact: true }).first().tap(); await p.waitForTimeout(350); };
C({ name: 'Edit profile: age', kind: 'num', seed: richSeed, open: profOpen(), field: (p) => p.getByLabel('Age'), save: (p) => p.getByRole('button', { name: 'Save changes' }).tap(),
  check: (d, v) => finite(d.profile.age) && d.profile.age >= 13 && d.profile.age <= 110 ? null : 'age=' + d.profile.age });
C({ name: 'Edit profile: feet', kind: 'num', seed: richSeed, open: profOpen(), field: (p) => p.getByLabel('Feet'), save: (p) => p.getByRole('button', { name: 'Save changes' }).tap(),
  check: (d) => finite(d.profile.heightCm) && d.profile.heightCm >= 120 && d.profile.heightCm <= 250 ? null : 'heightCm=' + d.profile.heightCm });
C({ name: 'Edit profile: inches', kind: 'num', seed: richSeed, open: profOpen(), field: (p) => p.getByLabel('Inches'), save: (p) => p.getByRole('button', { name: 'Save changes' }).tap(),
  check: (d) => finite(d.profile.heightCm) && d.profile.heightCm >= 120 && d.profile.heightCm <= 250 ? null : 'heightCm=' + d.profile.heightCm });
C({ name: 'Edit profile: name', kind: 'text', seed: richSeed, open: profOpen(), field: (p) => p.locator('.sheet input.input').first(), save: (p) => p.getByRole('button', { name: 'Save changes' }).tap(),
  check: (d) => d.profile.name === d.profile.name.trim() && d.profile.name.length >= 1 && d.profile.name.length <= 40 && !/\n/.test(d.profile.name) ? null : 'name len ' + d.profile.name.length });
// Targets
const tgtOpen = async (p) => { await tab(p, 'Profile'); await p.locator('main').getByRole('button', { name: 'Adjust' }).first().tap(); await p.waitForTimeout(300); await p.getByRole('tab', { name: 'Custom' }).tap(); await p.waitForTimeout(200); };
for (const [lab, key, max] of [['Calories', 'calories', 6000], ['Protein', 'protein', 600], ['Carbs', 'carbs', 1000], ['Fat', 'fat', 600]]) {
  C({ name: 'Targets: ' + lab, kind: 'num', seed: richSeed, open: tgtOpen, pre: async (p) => { if (lab !== 'Calories') await p.getByLabel('Calories').fill('1800'); }, field: (p) => p.getByLabel(lab, { exact: true }), save: (p) => p.getByRole('button', { name: 'Save', exact: true }).tap(),
    check: (d) => { if (!d.targets || d.targets.auto !== false) return null; const x = d.targets[key]; return finite(x) && x >= 0 && x <= max ? null : `${key}=${x}`; } });
}
// Routine name
C({ name: 'Activity minutes', kind: 'num', seed: richSeed, open: async (p) => { await tab(p, 'Workouts'); await p.getByRole('button', { name: /Log a walk/ }).first().tap(); await p.waitForTimeout(350); }, field: (p) => p.locator('#act-min'), save: (p) => p.locator('#act-save').tap(),
  check: (d) => { const a = d.activities[d.activities.length - 1]; return finite(a.minutes) && a.minutes >= 1 && a.minutes <= 600 ? null : 'min=' + a.minutes; } });

let count = 0;
for (const c of cases) {
  for (const v of c.kind === 'num' ? NUMS : TEXTS) {
    const p = await openApp(b, 5418, c.seed(), { errs }); p.setDefaultTimeout(3000); const e0 = errs.length; const L = `${c.name} <${JSON.stringify(v.slice(0, 14))}>`; count++;
    try {
      await c.open(p); if (c.pre) await c.pre(p); const f = c.field(p); await f.waitFor(); await setv(p, f, v); await p.waitForTimeout(150);
      const pg0 = await page(p); ok(!pg0.wide && !pg0.text, `${L}: page broke while typing ${JSON.stringify(pg0)}`);
      const btn = c.save; try { await btn(p); } catch { /* a disabled Save is a fine answer to a bad value */ }
      await p.waitForTimeout(450);
      const d = await data(p); const probs = []; walk(d, '', probs); ok(!probs.length, `${L}: bad stored values ${probs.slice(0, 3)}`);
      const m = c.check(d, v); if (process.env.REPORT) console.log(L, '→', m || 'ok'); ok(!m, `${L}: ${m}`);
      const pg = await page(p); ok(!pg.wide && !pg.text, `${L}: page after save ${JSON.stringify(pg)}`);
    } catch (e) { ok(false, `${L}: threw ${String(e.message).split('\n')[0]}`); }
    ok(errs.length === e0, `${L}: console errors ${errs.slice(e0)}`);
    await p.context().close();
  }
}
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : `b4 OK (${count} nasty-input runs)`); process.exit(bad ? 1 : 0);
