// KK5 persona 67: she double-taps "Save" on the workout summary. The workout is saved once.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5467); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); const before = seed.history.length;
const p = await openApp(b, 5467, seed, { errs });
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('unfold:v1')); const now = Date.now(); s.active = { id: 'act67', routineId: 'r1', name: 'Easy strength', startedAt: now - 900000, endedAt: now, finished: true, exercises: [{ exId: 'glute-bridge', name: 'Glute bridge', unit: 'reps', sets: [{ weight: '', reps: 10, done: true }] }] }; localStorage.setItem('unfold:v1', JSON.stringify(s)); });
await p.reload(); await p.waitForTimeout(800);
const btn = p.getByRole('button', { name: /Save|Done/ }).last();
console.log('button text:', await btn.innerText().catch(() => 'none'));
await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Save & close/.test(x.innerText)); b.click(); b.click(); }); await p.waitForTimeout(600);
const d = await data(p);
ok(d.history.length === before + 1, 'saved once: ' + before + ' -> ' + d.history.length);
ok(d.history.filter((h) => h.id === 'act67').length === 1, 'one entry with that id');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona67 ok'); process.exit(bad ? 1 : 0);
