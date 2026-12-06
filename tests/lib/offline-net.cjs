// Loaded with NODE_OPTIONS=--require by tests/run-all.sh when parts run in private networks (no internet there).
// Answers every request that is not to 127.0.0.1 so the app sees the same quiet "server not reachable" it sees anywhere:
// Google Fonts get an empty 200; anything else (the live worker) gets a clean 503 with an allow-origin header.
const pw = require('playwright');
const handler = (route) => {
  const u = new URL(route.request().url());
  if (u.hostname === '127.0.0.1' || u.hostname === 'localhost') return route.fallback();
  if (/fonts\.googleapis\.com/.test(u.hostname)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
  if (/fonts\.gstatic\.com/.test(u.hostname)) return route.fulfill({ status: 200, contentType: 'font/woff2', body: '' });
  return route.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' });
};
for (const type of [pw.chromium, pw.webkit]) {
  const launch = type.launch.bind(type);
  type.launch = async (...a) => {
    const b = await launch(...a);
    const nc = b.newContext.bind(b);
    b.newContext = async (...x) => { const c = await nc(...x); await c.route('**/*', handler); return c; };
    b.newPage = async (...x) => { const c = await b.newContext(...x); return c.newPage(); };
    return b;
  };
}
