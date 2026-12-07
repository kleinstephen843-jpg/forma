// R3: link-arrival pages (welcome.html and guides) stay light: no app code, no service worker, no extra requests, fast on slow 4G.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
const PORT = 8793; const srv = await serve(PORT);
const b = await chromium.launch();
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok', m); };
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, isMobile: true });
  const pages = ['welcome.html', 'guides/index.html', 'guides/protein-after-50.html', 'guides/strength-training-for-women-over-50.html'];
  for (const path of pages) {
    const p = await ctx.newPage();
    const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
    const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    const urls = []; let bytes = 0;
    p.on('request', (r) => urls.push(new URL(r.url()).pathname));
    cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
    const t0 = Date.now();
    await p.goto(`http://localhost:${PORT}/${path}`, { waitUntil: 'load' });
    const ms = Date.now() - t0;
    await p.waitForTimeout(800);
    const kb = Math.round(bytes / 1024);
    const bad = urls.filter((u) => /\/js\/|\/css\/app|sw\.js|\.mjs|demo|foods|exercises|recipes/.test(u));
    ok(bad.length === 0, `${path}: no app code requested (${bad.join(',') || 'none'})`);
    ok(urls.length <= 4, `${path}: ${urls.length} requests (${urls.join(' ')})`);
    ok(kb < 40, `${path}: ${kb} KB, ${ms} ms on slow 4G`);
    ok(ms < 3000, `${path}: loaded in ${ms} ms`);
    const sw = await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
    ok(sw === 0, `${path}: no service worker registered`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), `${path}: no sideways scroll`);
    ok(errs.length === 0, `${path}: zero console errors ${errs.join('|')}`);
    await p.close();
  }
} catch (e) { fail++; console.log('FAIL', e); }
await b.close(); srv.kill();
console.log(fail ? 'LINKSPEED FAIL' : 'LINKSPEED PASS'); process.exit(fail ? 1 : 0);
