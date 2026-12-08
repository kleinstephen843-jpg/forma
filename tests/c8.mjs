// C8: launch details: every splash image exists at the right size, tags match files, titles, theme colours, icons.
import fs from 'node:fs';
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
const PORT = 5498; const server = await serve(PORT); let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
try {
  const html = fs.readFileSync('index.html', 'utf8');
  const tags = [...html.matchAll(/apple-touch-startup-image"[^>]*media="([^"]+)"[^>]*href="([^"]+)"/g)];
  if (tags.length !== 22) fail('splash tags ' + tags.length);
  for (const [, media, href] of tags) {
    if (!fs.existsSync(href)) { fail('missing ' + href); continue; }
    const buf = fs.readFileSync(href); const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    const m = media.match(/device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)/);
    if (w !== +m[1] * +m[3] || h !== +m[2] * +m[3]) fail(`size ${href} ${w}x${h}`);
  }
  for (const f of ['icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg']) if (!fs.existsSync(f)) fail('icon ' + f);
  for (const need of ['apple-touch-icon', 'apple-mobile-web-app-capable', 'apple-mobile-web-app-title" content="Kindstart', 'viewport-fit=cover', 'prefers-color-scheme: dark)" />']) if (!html.includes(need)) fail('missing ' + need);
  const b = await chromium.launch();
  for (const dark of [false, true]) {
    const errs = []; const p = await openApp(b, PORT, richSeed(), { errs, dark });
    await p.waitForTimeout(600);
    const t = await p.title(); if (t !== 'Kindstart') fail('title ' + t);
    const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (bg !== (dark ? 'rgb(28, 26, 23)' : 'rgb(246, 243, 238)')) fail('launch colour ' + bg + ' dark=' + dark);
    if (process.env.SHOTS) {
      for (const tab of ['Home', 'Workouts', 'Nutrition', 'Progress', 'Profile']) { await p.locator('.tab', { hasText: tab }).click(); await p.waitForTimeout(600); await p.screenshot({ path: `${process.env.SHOTS}/gal-${tab}-${dark ? 'dark' : 'light'}.png` }); }
    }
    if (errs.length) fail('console errors ' + JSON.stringify(errs));
    await p.close();
  }
  await b.close();
} finally { server.kill(); }
console.log(bad ? bad + ' FAILED' : 'c8 ok'); process.exit(bad ? 1 : 0);
