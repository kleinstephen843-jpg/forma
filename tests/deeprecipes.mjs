// Phase 23 R2: the first 15 recipes carry the full in-depth shape and verified videos; recipes without a video are in NEEDS_VIDEO.md.
import { readFileSync } from 'node:fs';
import { RECIPES, recipeVideo } from '../js/data/recipes.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const ids = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7'];
const needs = readFileSync(new URL('../media/NEEDS_VIDEO.md', import.meta.url), 'utf8');
let withVideo = 0;
for (const id of ids) {
  const r = RECIPES[id];
  ok(r.serves && r.before?.length >= 2 && r.swaps?.length >= 1 && r.mistakes?.length >= 1 && r.keep, id + ' has the full shape');
  ok(Array.isArray(r.amounts) && r.amounts.length === r.need.length, id + ' amounts line up with need');
  ok(r.mistakes.every((m) => m.wrong && m.fix), id + ' mistakes have a fix');
  ok(r.keep.length > 30, id + ' says how to keep it');
  const v = r.video;
  if (v && typeof v === 'object') { withVideo++; ok(/^[A-Za-z0-9_-]{11}$/.test(v.id) && v.title && v.channel, id + ' video fields'); ok(recipeVideo({ id, name: 'x' }).kind === 'video', id + ' plays as a video link'); ok(!needs.includes('## ' + id + ':'), id + ' has a video so it is not in NEEDS_VIDEO'); }
  else ok(needs.includes('## ' + id + ':'), id + ' has no video so it is in NEEDS_VIDEO with a script');
  const text = [...r.steps, r.keep, ...r.before].join(' ');
  if (/chicken/i.test(r.need.join(' ')) && /raw|cook/i.test(text)) ok(/165/.test(text), id + ' states the 165°F chicken rule');
  ok(!/lose weight|burn fat|cure|detox/i.test(JSON.stringify(r)), id + ' no health claims');
}
ok(withVideo === 15, 'all fifteen recipes have a verified video, got ' + withVideo);
console.log(bad ? bad + ' FAILED' : 'deeprecipes OK'); process.exit(bad ? 1 : 0);
