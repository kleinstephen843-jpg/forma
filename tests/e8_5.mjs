// E8.5: Android is a documented, ready path: config, dependency, Health Connect stays behind HEALTH_OPEN, owner steps written.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const cfg = JSON.parse(rd('ios/capacitor.config.json')), pkg = JSON.parse(rd('ios/package.json'));
ok(cfg.android && cfg.android.backgroundColor === '#FAF6F0' && cfg.android.allowMixedContent === false, 'android block in capacitor config');
ok(cfg.ios && cfg.webDir === 'www', 'ios block and webDir untouched');
ok(pkg.dependencies['@capacitor/android'], 'android platform dependency');
ok(pkg.dependencies['@capgo/capacitor-health'] && pkg.dependencies['@capacitor/ios'], 'health + ios deps kept');
ok(/cap sync android/.test(pkg.scripts['sync:android']) && /cap sync ios/.test(pkg.scripts.sync), 'sync scripts');
ok(/export const HEALTH_OPEN = false;/.test(rd('js/config.js')), 'HEALTH_OPEN still false');
ok(/PURCHASES_OPEN\s*=\s*false/.test(rd('js/config.js')), 'purchases still paused');
ok(/isNativePlatform/.test(rd('js/iap.js')) && !/android|iphone|ios/i.test(rd('js/health.js').split('\n').filter((l) => /export const healthAvailable/.test(l)).join('')), 'health gate is platform-neutral');
const doc = rd('launch/ANDROID.md');
for (const w of ['Health Connect', 'HEALTH_OPEN', 'Google Play', 'Android Studio', 'npx cap add android', 'signed', 'Data safety', 'privacy', '[OWNER]', 'not confirmed', 'PURCHASES_OPEN']) ok(doc.includes(w), 'ANDROID.md mentions ' + w);
ok((doc.match(/^\d+\. /gm) || []).length >= 10, 'numbered owner steps');
ok(!/(sk_live|sk_test|BEGIN (RSA |EC )?PRIVATE KEY|storePassword\s*=)/.test(doc), 'no secrets in the doc');
console.log(bad ? 'FAILED' : 'e8_5 ok'); process.exit(bad ? 1 : 0);
