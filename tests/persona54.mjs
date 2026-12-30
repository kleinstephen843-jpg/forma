// KK5 persona 54: said no to notifications, later wants reminders. The way back is plain, and the app never nags or asks for notification permission.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
import { readFileSync, readdirSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'data' ? [] : walk(d + '/' + e.name)) : e.name.endsWith('.js') ? [d + '/' + e.name] : []);
ok(!walk('js').filter((f) => f !== 'js/push.js').some((f) => /requestPermission\s*\(/.test(readFileSync(f, 'utf8'))), 'app never pops the notification permission prompt (only js/push.js asks, from a button tap)');
const srv = await serve(5454); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5454, richSeed(), { errs });
await p.getByRole('button', { name: /^Profile/ }).last().tap(); await p.waitForTimeout(500);
const row = p.getByText('Calendar reminders').first(); await row.scrollIntoViewIfNeeded();
ok((await row.boundingBox()).height > 0, 'Profile has a plain "Calendar reminders" row');
await row.tap(); await p.waitForTimeout(500);
const btn = p.getByRole('button', { name: /Add to my calendar/ });
ok((await btn.boundingBox()).height >= 48, 'Add to my calendar button is 48px+');
ok(/Allow Notifications/.test(await p.locator('.sheet').first().innerText()), 'sheet says how to allow alerts');
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona54 ok'); process.exit(bad ? 1 : 0);
