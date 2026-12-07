// Optional second set of App Store screenshots: each plain screenshot from launch/screenshots/ with its caption (from launch/APP_STORE.md)
// drawn above the phone screen, in the app's own type and colours. No claims. Run after tools/store-shots.mjs: node tools/store-captions.mjs
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from '../tests/lib/seed.mjs';
const IN = 'launch/screenshots', OUT = 'launch/screenshots-captioned'; fs.mkdirSync(OUT, { recursive: true });
const md = fs.readFileSync('launch/APP_STORE.md', 'utf8');
const caps = Object.fromEntries([...md.matchAll(/^\| `(\d-[a-z-]+\.png)` \| (.+?) \|$/gm)].map((m) => [m[1], m[2]]));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3 });
for (const f of fs.readdirSync(IN).filter((x) => x.endsWith('.png')).sort()) {
  const img = 'data:image/png;base64,' + fs.readFileSync(path.join(IN, f)).toString('base64');
  const text = caps[f]; if (!text) throw new Error('no caption for ' + f);
  await p.setContent(`<body style="margin:0;background:#F6F3EE;width:393px;height:852px;overflow:hidden;font-family:Georgia,'Times New Roman',serif">
    <div style="height:202px;display:flex;align-items:center;justify-content:center;padding:0 28px;text-align:center;font-size:25px;line-height:1.25;font-weight:700;color:#1F2B26">${text.replace(/</g, '&lt;')}</div>
    <div style="width:300px;margin:0 auto;border-radius:34px 34px 0 0;overflow:hidden;box-shadow:0 8px 30px rgba(31,43,38,.18);height:650px"><img src="${img}" style="width:300px;display:block"></div></body>`);
  await p.screenshot({ path: path.join(OUT, f) }); console.log('wrote', f);
}
await b.close();
