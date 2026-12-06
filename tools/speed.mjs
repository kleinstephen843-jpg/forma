// Speed pass (Y6): first visit and repeat visit on throttled slow 4G at 390x844. Run: node tools/speed.mjs [label]
import { chromium, serve, emptySeed, IOS_UA } from '../tests/lib/seed.mjs';
const PORT = 8791; const srv = await serve(PORT); // reached as forma.test (mapped to 127.0.0.1) so the service worker registers like the live site
const label = process.argv[2] || 'run';
const b = await chromium.launch({ args: ['--host-resolver-rules=MAP forma.test 127.0.0.1', `--unsafely-treat-insecure-origin-as-secure=http://forma.test:${PORT}`] });
const out = {};
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await ctx.addInitScript((o) => { if (!localStorage.getItem('unfold:v1')) localStorage.setItem('unfold:v1', JSON.stringify(o)); }, emptySeed());
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable');
  // Slow 4G (Lighthouse "Slow 4G"): 1.6 Mbit/s down, 750 kbit/s up, 150 ms round trip.
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  const visit = async (name) => {
    let bytes = 0, reqs = 0;
    const onFin = (e) => { bytes += e.encodedDataLength; reqs++; };
    cdp.on('Network.loadingFinished', onFin);
    const t0 = Date.now();
    await p.goto(`http://forma.test:${PORT}/`, { waitUntil: 'commit' });
    await p.waitForFunction(() => document.body && document.body.innerText.length > 80, null, { timeout: 120000 });
    const ms = Date.now() - t0;
    await p.waitForTimeout(1500);
    cdp.off('Network.loadingFinished', onFin);
    out[name] = { ms_to_content: ms, kb_transferred: Math.round(bytes / 1024), requests: reqs };
  };
  await visit('first');
  await p.waitForTimeout(8000);
  await visit('repeat');
  await ctx.setOffline(true);
  await p.reload({ waitUntil: 'commit' }).catch(() => {});
  await p.waitForFunction(() => document.body && document.body.innerText.length > 80, null, { timeout: 30000 });
  await p.click('.tab:has-text("Nutrition")'); await p.waitForFunction(() => /Calories|Add food|Breakfast/i.test(document.body.innerText), null, { timeout: 15000 });
  out.offline_nutrition_tab = 'ok';
  out.offline = { ok: true, text: (await p.innerText('body')).slice(0, 60).replace(/\n/g, ' ') };
} catch (e) { out.error = String(e).slice(0, 300); }
await b.close(); srv.kill();
console.log(label, JSON.stringify(out, null, 1));
