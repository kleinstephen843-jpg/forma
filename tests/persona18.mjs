// KK5 persona 18: "Erase all data" also removes the Ask Kindstart chat and the pre-sync spare copy, then onboarding shows.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5425); const b = await chromium.launch();
const errs = []; const p = await openApp(b, 5425, richSeed(), { errs });
await p.evaluate(() => { localStorage.setItem('forma:ask', JSON.stringify([{ role: 'user', text: 'is my knee ok' }])); localStorage.setItem('forma:backup-before-sync', JSON.stringify({ at: 1, data: { x: 1 } })); });
await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(600);
await p.getByRole('button', { name: 'Erase all data' }).first().click(); await p.waitForTimeout(400);
await p.getByRole('button', { name: 'Erase all data' }).last().click(); await p.waitForTimeout(1200);
const left = await p.evaluate(() => ({ ask: localStorage.getItem('forma:ask'), spare: localStorage.getItem('forma:backup-before-sync') }));
ok(left.ask === null, 'chat removed'); ok(left.spare === null, 'spare copy removed');
ok(/get started|welcome|name/i.test(await p.innerText('body')), 'onboarding shows after erase');
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.join('|'));
console.log(bad ? bad + ' FAILED' : 'persona18 ok'); process.exit(bad ? 1 : 0);
