// Preload: with FORMA_BROWSER=webkit every test's chromium.launch() starts Playwright WebKit instead
// (the engine behind iPhone Safari). Used as: node --import ./tests/lib/webkit-preload.mjs tests/x.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
if (process.env.FORMA_BROWSER === 'webkit') {
  const pw = require('playwright');
  pw.chromium.launch = (o) => pw.webkit.launch(o);
}
