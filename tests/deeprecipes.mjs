// Phase 23 R2 to R7: all 62 recipes carry the full in-depth shape; 60 have a verified YouTube video and s3, s6 have our own short video file.
import { readFileSync, existsSync } from 'node:fs';
import { RECIPES, recipeVideo } from '../js/data/recipes.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const ids = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'b10', 'b11', 'b12', 'b13', 'b14', 'b15', 'b16', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10', 'l11', 'l12', 'l13', 'l14', 'l15', 'l16', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12', 'd13', 'd14', 'd15', 'd16', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12', 's13', 's14'];
const fileVideo = ['s3', 's6']; // no suitable YouTube video: our own short AI-presenter clips in media/recipes/
const needs = readFileSync(new URL('../media/NEEDS_VIDEO.md', import.meta.url), 'utf8');
let withVideo = 0;
for (const id of ids) {
  const r = RECIPES[id];
  ok(r.serves && r.before?.length >= 2 && r.swaps?.length >= 1 && r.mistakes?.length >= 1 && r.keep, id + ' has the full shape');
  ok(Array.isArray(r.amounts) && r.amounts.length === r.need.length, id + ' amounts line up with need');
  ok(r.mistakes.every((m) => m.wrong && m.fix), id + ' mistakes have a fix');
  ok(r.keep.length > 30, id + ' says how to keep it');
  const v = r.video;
  if (fileVideo.includes(id)) { ok(v && v.file === 'media/recipes/' + id + '.mp4' && existsSync(new URL('../' + v.file, import.meta.url)), id + ' has its own video file'); ok(recipeVideo({ id, name: 'x' }).kind === 'file', id + ' plays as a file'); ok(!needs.includes('## ' + id + ':'), id + ' is no longer waiting in NEEDS_VIDEO'); }
  else if (v && typeof v === 'object') {withVideo++; ok(/^[A-Za-z0-9_-]{11}$/.test(v.id) && v.title && v.channel, id + ' video fields'); ok(recipeVideo({ id, name: 'x' }).kind === 'video', id + ' plays as a video link'); ok(!needs.includes('## ' + id + ':'), id + ' has a video so it is not in NEEDS_VIDEO'); }
  else ok(needs.includes('## ' + id + ':'), id + ' has no video so it is in NEEDS_VIDEO with a script');
  const text = [...r.steps, r.keep, ...r.before, ...r.mistakes.map((m) => m.fix)].join(' ');
  const needText = r.need.join(' ');
  if (/chicken/i.test(needText) && /raw|cook/i.test(text)) ok(/165/.test(text), id + ' states the 165°F chicken rule');
  if (/turkey/i.test(needText) && /raw|cook/i.test(text)) ok(/165/.test(text), id + ' states the 165°F ground turkey rule');
  if (/ground beef/i.test(needText)) ok(/160/.test(text), id + ' states the 160°F ground beef rule');
  if (/pork/i.test(needText)) ok(/145/.test(text), id + ' states the 145°F pork rule');
  if (/salmon|cod/i.test(needText) && /raw/i.test(r.amounts.join(' '))) ok(/145/.test(text), id + ' states the 145°F fish rule');
  ok(!/lose weight|burn fat|cure|detox/i.test(JSON.stringify(r)), id + ' no health claims');
}
ok(withVideo === ids.length - fileVideo.length, 'every other recipe has a verified YouTube video, got ' + withVideo);
const seen = new Set(); for (const id of ids) { const v = RECIPES[id].video; if (v && v.id && id !== 's4') { ok(!seen.has(v.id), id + ' video id is not reused'); seen.add(v.id); } }
// R4 recipes come whole from recipes-more.js: every one has a verified video with a length.
for (const id of ['b9', 'b10', 'b11', 'b12', 'b13', 'b14', 'b15', 'b16']) { const v = RECIPES[id].video; ok(v && v.minutes > 0 && v.minutes <= 14, id + ' video has a length'); ok(RECIPES[id].steps.every((st) => st.length < 260), id + ' steps are short'); }
// R5 lunches (l9-l16): whole recipes in recipes-more.js with a verified video (lengths were not confirmed, so none is stored).
for (const id of ['l9', 'l10', 'l11', 'l12', 'l13', 'l14', 'l15', 'l16']) { const r = RECIPES[id]; ok(r.video && r.video.id && !('minutes' in r.video), id + ' video without a guessed length'); ok(r.steps.length >= 4 && r.steps.every((st) => st.length < 260), id + ' steps are short'); ok(r.tip && r.swaps.length >= 2 && r.mistakes.length >= 2, id + ' tip, swaps and mistakes'); }
// R6 dinners (d9-d16): whole recipes in recipes-more.js with a verified video (no guessed length) and the right safe temperature for each meat or fish.
for (const [id, temp] of [['d9', 165], ['d10', 165], ['d11', 165], ['d12', 165], ['d13', 145], ['d14', 145], ['d15', 165], ['d16', 160]]) { const r = RECIPES[id]; ok(r.video && r.video.id && !('minutes' in r.video), id + ' video without a guessed length'); ok(r.steps.length >= 5 && r.steps.every((st) => st.length < 260), id + ' steps are short'); ok(r.tip && r.swaps.length >= 2 && r.mistakes.length >= 2, id + ' tip, swaps and mistakes'); ok(r.steps.join(' ').includes(temp + '°F'), id + ' a step states ' + temp + '°F'); ok(/wash your hands/i.test(r.before.join(' ')) || id === 'd13', id + ' says to wash hands after raw meat'); }
// R7 snacks and simple desserts (s7-s14): whole recipes in recipes-more.js with a verified video (no guessed length); kitchen safety where it matters.
for (const id of ['s7', 's8', 's9', 's10', 's11', 's12', 's13', 's14']) { const r = RECIPES[id]; ok(r.video && r.video.id && !('minutes' in r.video), id + ' video without a guessed length'); ok(r.steps.length >= 4 && r.steps.every((st) => st.length < 260), id + ' steps are short'); ok(r.tip && r.swaps.length >= 2 && r.mistakes.length >= 2, id + ' tip, swaps and mistakes'); }
ok(/oven mitts/i.test(RECIPES.s10.steps.join(' ')) && /400°F/.test(RECIPES.s10.before.join(' ')), 's10 gives the oven heat and says to use oven mitts');
ok(/oven mitts/i.test(RECIPES.s14.before.join(' ')) && /stand for 2 minutes/.test(RECIPES.s14.steps.join(' ')), 's14 warns about the hot bowl and steam');
ok(/unplug/i.test(RECIPES.s12.before.join(' ')), 's12 says to unplug the blender before a spoon goes in');
ok(/2 hours/.test(RECIPES.s8.keep) && /2 days/.test(RECIPES.s9.keep), 's8 and s9 say how long deli meat and opened tuna keep');
ok(/allerg/i.test(RECIPES.s11.before.join(' ')), 's11 mentions the peanut allergy');
console.log(bad ? bad + ' FAILED' : 'deeprecipes OK'); process.exit(bad ? 1 : 0);
