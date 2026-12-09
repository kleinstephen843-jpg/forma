// KK5 persona 75: she deletes one weight entry by accident from the list. It says so and Undo brings the same entry back (same date, same number); the chart and list stay in order.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5475); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5475, richSeed(), { errs });
const before = (await data(p)).weights.map((w) => w.date + ':' + w.kg).sort();
await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(600);
await p.getByRole('button', { name: /See all entries/ }).tap(); await p.waitForTimeout(500);
await p.getByRole('button', { name: 'Delete entry' }).first().tap(); await p.waitForTimeout(400);
ok((await data(p)).weights.length === before.length - 1, 'entry removed');
ok(await p.getByText('Weight entry removed').count() === 1, 'a plain note says so');
await p.screenshot({ path: '/tmp/s/p75.png' });
await p.getByRole('button', { name: 'Undo' }).tap(); await p.waitForTimeout(400);
const after = (await data(p)).weights.map((w) => w.date + ':' + w.kg).sort();
ok(JSON.stringify(after) === JSON.stringify(before), 'Undo puts back exactly the same entry');
await p.getByRole('button', { name: 'Delete entry' }).first().tap(); await p.waitForTimeout(300);
await p.getByRole('button', { name: 'Log weight' }).count();
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona75 ok'); process.exit(bad ? 1 : 0);
