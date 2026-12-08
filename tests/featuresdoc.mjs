// LB11: FEATURES.md (the plain-English feature list the App Store listing is written from) and README.md stay true.
// Pure: the numbers they quote must match the app's data, Kindstart's prices are never written there, and the
// wording keeps to COPY.md (no labels for her, no medical promises). No browser needed, so it runs in every fast check.
import { readFileSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const feat = read('FEATURES.md'); const readme = read('README.md');
const { EXERCISES } = await import('../js/data/exercises.js');
const { IDEAS } = await import('../js/data/recipes-ideas.js');
const { PROGRAMS } = await import('../js/library.js');
const { FOODS } = await import('../js/data/foods.js');
const { RESETS } = await import('../js/data/resets.js');
for (const [name, doc] of [['FEATURES.md', feat], ['README.md', readme]]) {
  ok(doc.includes(`${EXERCISES.length} exercises`), `${name} says ${EXERCISES.length} exercises`);
  ok(doc.includes(`${PROGRAMS.length} programs`), `${name} says ${PROGRAMS.length} programs`);
  ok(new RegExp(`${IDEAS.length} (easy )?meal`).test(doc), `${name} says ${IDEAS.length} meals`);
  ok(FOODS.length >= 1000 && /over 1,000 foods/i.test(doc), `${name} says over 1,000 foods, and there are`);
  for (const m of doc.match(/\b\d+ (exercises|programs|meal ideas)\b/g) || []) { const n = +m.split(' ')[0]; ok([EXERCISES.length, PROGRAMS.length, IDEAS.length].includes(n), `${name}: "${m}" matches the app`); }
  ok(!/\$\s?\d/.test(doc), `${name} does not write a price (prices live only in js/config.js)`);
  ok(!/\b(senior|elderly|older adult|anti-aging|cure[sd]?|treats?|diagnos\w+|guaranteed?|burn fat|lose \d+)\b/i.test(doc), `${name} keeps to COPY.md: no labels, no medical or weight promises`);
  ok(!/—/.test(doc), `${name} has no long dashes`);
}
// Every program and every gentle reset is named in FEATURES.md as the app names it (commas aside).
const flat = feat.replace(/,/g, '');
for (const p of PROGRAMS) ok(flat.includes(p.name.replace(/,/g, '')), 'FEATURES.md names the program: ' + p.name);
for (const r of Object.values(RESETS)) if (r && r.name) ok(feat.includes(r.name), 'FEATURES.md names the reset: ' + r.name);
// The Premium lines are the paywall's own (js/config.js is read, never changed, here).
globalThis.location = { hostname: 'example.test' };
const { PREMIUM_INCLUDED } = await import('../js/config.js');
for (const f of PREMIUM_INCLUDED) for (const part of f.title.split(/, or |, /)) ok(feat.toLowerCase().includes(part.trim().toLowerCase().replace(/^or /, '')), 'FEATURES.md covers the Premium line: ' + part);
ok(/Purchases are not open yet/.test(feat), 'FEATURES.md says purchases are not open yet');
ok(/not medical advice/i.test(feat), 'FEATURES.md says it is not medical advice');
ok(readme.includes('FEATURES.md'), 'README points to FEATURES.md');
console.log(bad ? bad + ' FAILED' : 'featuresdoc OK'); process.exit(bad ? 1 : 0);
