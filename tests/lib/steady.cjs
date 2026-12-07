// Loaded with NODE_OPTIONS=--require by run-all.sh and run-fast.sh (N3). Makes browser tests steadier when the box is busy:
// the tests' fixed pauses (page.waitForTimeout) are stretched by how busy the machine is right now (1x when idle, up to 3x),
// and the default wait for a thing to appear gets the same stretch. Nothing else changes; a quiet machine behaves exactly as before.
const os = require('os'); const pw = require('playwright');
require('./py.cjs').patchSpawn();   // LB13: tests that start `python3` themselves get `python` where python3 is missing (Windows)
const factor = () => Math.max(1, Math.min(3, os.loadavg()[0] / Math.max(1, os.cpus().length)));
const fixPage = (p) => {
  if (p.__steady) return p; p.__steady = true;
  const wt = p.waitForTimeout.bind(p); p.waitForTimeout = (ms) => wt(Math.round(ms * factor()));
  return p;
};
const fixCtx = (c) => {
  if (c.__steady) return c; c.__steady = true;
  // In a part's private network the browser has no real connection, so navigator.onLine is false from the start and the app
  // (rightly) says "You're offline" before any test can reach its fake worker. Report online until the browser fires a real
  // "offline" event (tests that switch the network off on purpose still work). 22 files failed this way on 2026-12-06.
  if (process.env.FORMA_NETNS) c.addInitScript(() => {
    let off = false; addEventListener('offline', () => { off = true; }); addEventListener('online', () => { off = false; });
    try { Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get: () => !off }); } catch {}
  });
  c.setDefaultTimeout(Math.round(30000 * factor()));
  const np = c.newPage.bind(c); c.newPage = async (...a) => fixPage(await np(...a));
  c.on('page', fixPage);
  return c;
};
for (const type of [pw.chromium, pw.webkit]) {
  const launch = type.launch.bind(type);
  type.launch = async (...a) => {
    const b = await launch(...a);
    const nc = b.newContext.bind(b); b.newContext = async (...x) => fixCtx(await nc(...x));
    const np = b.newPage.bind(b); b.newPage = async (...x) => { const p = await np(...x); fixCtx(p.context()); return fixPage(p); };
    return b;
  };
}
