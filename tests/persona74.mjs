// KK5 persona 74: a friend's link (?ref=, ?code=, ?src=, #recipe/x) opened on a phone that already has her own data. Her data is untouched, she lands on Home, no sign-in wall.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5474); const b = await chromium.launch();
const urls = ['/?ref=FRIEND1', '/?recipe=lemon-chicken', '/#recipe/lemon-chicken', '/?code=LAUNCH&src=friend', '/?src=group&utm_medium=chat'];
for (const u of urls) {
  const errs = []; const seed = richSeed();
  const p = await openApp(b, 5474, seed, { errs, path: u }).catch(async () => null);
  if (!p) { ok(false, u + ' could not open'); continue; }
  const d = await data(p); const txt = await p.innerText('body');
  ok(d.profile.name === seed.profile.name && Object.keys(d.diary || {}).length === Object.keys(seed.diary || {}).length, u + ' her profile and diary are untouched');
  ok(/Today|Next|Good|Hello|Hi,/i.test(txt) && !/Skip setup|Get started/i.test(txt.slice(0, 400)), u + ' lands on Home, not the welcome');
  ok(!/NaN|undefined|\bnull\b/.test(txt), u + ' no odd text');
  ok(!errs.length, u + ' no errors ' + errs.slice(0, 2).join('|'));
  await p.context().close();
}
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona74 ok'); process.exit(bad ? 1 : 0);
