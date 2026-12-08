// Draws the iPhone launch (splash) images into icons/splash/. Run: node tools/make-splash.mjs
import { chromium } from '../tests/lib/seed.mjs';
import fs from 'fs';
const sizes = [[440,956,3],[402,874,3],[430,932,3],[428,926,3],[393,852,3],[390,844,3],[414,896,3],[414,896,2],[375,812,3],[414,736,3],[375,667,2]];
const icon = fs.readFileSync('icons/icon.svg', 'utf8');
const b = await chromium.launch();
for (const dark of [false, true]) for (const [w, h, r] of sizes) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: r });
  const bg = dark ? '#1C1A17' : '#F6F3EE', ink = dark ? '#8DB8A5' : '#5E8C7B';
  await p.setContent(`<body style="margin:0;background:${bg};height:100vh;display:grid;place-items:center">
    <div style="text-align:center;margin-top:-6vh"><div style="width:96px;height:96px;margin:0 auto 22px;border-radius:22px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.14)">${icon.replace('<svg ', '<svg width="96" height="96" ')}</div>
    <div style="font:600 34px Georgia,'Times New Roman',serif;letter-spacing:.06em;color:${ink}">Kindstart</div></div></body>`);
  await p.screenshot({ path: `icons/splash/${dark ? 'dark' : 'light'}-${w * r}x${h * r}.png` });
  await p.close();
}
await b.close();
const tags = [];
for (const dark of [false, true]) for (const [w, h, r] of sizes)
  tags.push(`  <link rel="apple-touch-startup-image" media="(prefers-color-scheme: ${dark ? 'dark' : 'light'}) and (device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)" href="icons/splash/${dark ? 'dark' : 'light'}-${w * r}x${h * r}.png" />`);
fs.writeFileSync('tools/splash-tags.html', tags.join('\n') + '\n');
