// Q4: a creator's link (welcome.html?code=X or guides/*.html?code=X) carries the code to the app; no code = links unchanged; a bad code is ignored.
import { chromium, serve } from './lib/seed.mjs';
import fs from 'node:fs';
const PORT = 5491, O = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); let bad = 0; const errs = [];
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
const hrefs = () => p.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
// welcome
await p.goto(O + '/welcome.html?code=launch&src=tt');
let h = await hrefs(); ok(h.filter((x) => x.startsWith('./')).every((x) => /code=launch|code=LAUNCH/i.test(x)), 'welcome start links carry code: ' + h.filter((x) => x.startsWith('./')));
ok(/LAUNCH/.test(await p.textContent('#codenote')) && await p.isVisible('#codenote'), 'welcome shows the code note');
await p.goto(O + '/welcome.html'); ok(!(await p.isVisible('#codenote')), 'no code = no note');
await p.goto(O + '/welcome.html?code=%3Cb%3E'); ok(!(await p.isVisible('#codenote')), 'bad code ignored');
// every guide
for (const f of fs.readdirSync('guides').filter((x) => x.endsWith('.html'))) {
  await p.goto(`${O}/guides/${f}?code=LAUNCH`); h = await hrefs();
  const inner = h.filter((x) => !/^(https?:|#)/.test(x) && !/\.(svg|png)/.test(x));
  ok(inner.length > 0 && inner.every((x) => /[?&]code=LAUNCH/.test(x)), `${f}: all links carry code: ${inner.filter((x) => !/code=LAUNCH/.test(x))}`);
  if (f !== 'index.html') ok(h.some((x) => /^\.\.\/\?src=guide-.*&code=LAUNCH/.test(x)), `${f}: make-my-plan link keeps src and code`);
  await p.goto(`${O}/guides/${f}`); h = await hrefs(); ok(!h.some((x) => /code=/.test(x)), `${f}: no code = unchanged`);
}
for (const f of fs.readdirSync('guides').filter((x) => x.endsWith('.html'))) { // R1: share previews
  const t = fs.readFileSync('guides/' + f, 'utf8');
  for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) ok(t.includes(k), `${f}: has ${k}`);
  ok(/og:url" content="https:\/\/[^"]*guides\//.test(t), `${f}: og:url is a full guides address`);
}
ok(!errs.length, 'console errors: ' + errs.join('|'));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'guidecode ok'); process.exit(bad ? 1 : 0);
