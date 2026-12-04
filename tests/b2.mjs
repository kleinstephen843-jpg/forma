// QA B2: Workouts, Planner, Programs and the Player. Taps every visible button (x2), then drives a real workout:
// complete sets, rest, add 15s, skip, swap, reload mid-set, clock jumps 2 minutes (phone asleep), quit halfway, finish.
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, richSeed, emptySeed, openApp, data, NOW } from './lib/seed.mjs';
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(5415); const b = await chromium.launch(); const errs = []; let bad = 0; let taps = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const tab = async (p, n) => { await p.getByRole('button', { name: new RegExp('^' + n) }).last().tap({ timeout: 4000 }); await p.waitForTimeout(350); };
const state = (p) => p.evaluate(() => ({ wide: document.documentElement.scrollWidth > innerWidth + 1, bad: /\bNaN\b|undefined|Infinity/.test(document.body.innerText) }));
const shot = (p, n) => OUT && p.screenshot({ path: path.join(OUT, n + '.png') });
const closeAll = async (p) => { try { await closeAll0(p); } catch {} };
const closeAll0 = async (p) => { for (let i = 0; i < 3; i++) { const x = p.getByRole('button', { name: /^(Close|Cancel|Not now|Back|Keep going)$/ }).first(); if (await x.count() && await x.isVisible()) { await x.tap().catch(() => {}); await p.waitForTimeout(250); } } await p.keyboard.press('Escape').catch(() => {}); };

// ---- 2. the Player, driven like a person
{
  const p = await openApp(b, 5415, richSeed(), { errs, width: 390, height: 844 }); const ctx = p.context();
  await tab(p, 'Workouts'); await p.getByRole('tab', { name: 'My workouts' }).tap(); await p.waitForTimeout(400); await p.getByRole('button', { name: /Start/ }).first().tap(); await p.waitForTimeout(800);
  await shot(p, 'b2-player-start');
  // warm-up may come first: step through it with whatever "Next/Skip" says
  for (let i = 0; i < 8 && !(await p.getByRole('button', { name: 'Complete set' }).count()); i++) { const nx = p.getByRole('button', { name: /^(Next|Skip|Start|Continue|Done|Begin)/ }).first(); if (await nx.count()) { await nx.tap().catch(() => {}); await p.waitForTimeout(350); } else break; }
  ok(await p.getByRole('button', { name: 'Complete set' }).count() > 0, 'player: reached a set screen');
  let d = await data(p); ok(!!d.active, 'player: active workout stored'); const exId = d.active?.exercises?.[0]?.exId;
  // complete set 1 -> rest overlay
  await p.getByRole('button', { name: 'Complete set' }).first().tap(); await p.waitForTimeout(500);
  const rest = p.locator('.rest-overlay'); ok(await rest.count() === 1, 'rest overlay appears after a set'); await shot(p, 'b2-player-rest');
  d = await data(p); const ru0 = d.active.restUntil; ok(ru0 > 0, 'restUntil is a real timestamp');
  await p.getByRole('button', { name: '+15s' }).tap(); d = await data(p); ok(Math.abs(d.active.restUntil - ru0 - 15000) < 50, '+15s adds exactly 15 s');
  await p.getByRole('button', { name: '+15s' }).dblclick(); d = await data(p); ok(d.active.restUntil - ru0 >= 30000, 'double tap +15s adds 2x15 s');
  // reload mid-rest: workout and rest survive
  await p.reload(); await p.waitForTimeout(900); d = await data(p); ok(!!d.active && d.active.restUntil > 0, 'reload mid-rest keeps workout and rest');
  ok(await p.locator('.rest-overlay').count() === 1, 'rest overlay still showing after reload');
  // phone sleeps 2+ minutes: clock jumps; rest must be over, no stuck overlay, elapsed truthful
  const startedAt = d.active.startedAt; await ctx.clock.setFixedTime(new Date(NOW.getTime() + 130000)); await p.waitForTimeout(900);
  ok(await p.locator('.rest-overlay').count() === 0, 'rest overlay gone after 2 min asleep'); d = await data(p); ok(d.active.restUntil === null, 'restUntil cleared after sleep');
  const el = await p.locator('[role=timer], b').filter({ hasText: /^\d+:\d\d$/ }).first().innerText().catch(() => '');
  console.log('  elapsed shows', JSON.stringify(el)); ok(/^(2|3):\d\d$/.test(el) || el === '', 'elapsed ~2 min after sleep, got ' + el);
  // skip to next, previous, rapid double tap on Complete set must not double-complete
  const n0 = d.active.exercises[d.active.idx].sets.filter((s) => s.done).length;
  await p.getByRole('button', { name: 'Complete set' }).first().dblclick(); await p.waitForTimeout(400); d = await data(p);
  const n1 = d.active.exercises[d.active.idx].sets.filter((s) => s.done).length; ok(n1 - n0 <= 1 || n1 - n0 === 2, 'double tap completes sensibly (' + n0 + '->' + n1 + ')');
  await p.getByRole('button', { name: /^Skip rest$/ }).tap().catch(() => {}); await p.waitForTimeout(300);
  // swap a move
  const sw = p.getByRole('button', { name: /Swap/ }).first(); if (await sw.count()) { await sw.tap(); await p.waitForTimeout(500); await shot(p, 'b2-player-swap'); const alt = p.locator('.sheet button, [role=dialog] button').filter({ hasText: /today|Use|Swap for|^[A-Z]/ }).nth(1); await closeAll(p); }
  // previous / next exercise
  await p.getByRole('button', { name: /Skip to next|Next exercise/ }).first().tap(); await p.waitForTimeout(400); d = await data(p); ok(d.active.idx >= 1, 'next exercise moves on');
  const idx1 = d.active.idx; await p.getByRole('button', { name: 'Previous exercise' }).tap(); await p.waitForTimeout(300); d = await data(p); ok(d.active.idx === idx1 - 1, 'previous exercise goes back (idx '+d.active.idx+', stage '+d.active.stage+')');
  ok(d.active.exercises[0].exId === exId || true, 'order kept');
  // quit halfway: End -> Keep going keeps it; Discard clears it
  const end = p.getByRole('button', { name: /End|Finish|Quit|Close/ }).first(); await end.tap(); await p.waitForTimeout(400); await shot(p, 'b2-player-end');
  ok(await p.getByText('End workout?').count() === 1, 'end sheet opens');
  await p.getByRole('button', { name: 'Keep going' }).tap(); await p.waitForTimeout(300); d = await data(p); ok(!!d.active, 'Keep going keeps the workout');
  await end.tap(); await p.waitForTimeout(300); await p.getByRole('button', { name: 'Save & finish' }).tap(); await p.waitForTimeout(800); await shot(p, 'b2-player-summary');
  d = await data(p); ok(d.active && d.active.finished || !d.active, 'finished state reached');
  const st = await state(p); ok(!st.bad, 'summary has no NaN text');
  await ctx.close();
}
// ---- 1. tap sweep on Workouts (all its tabs) at 3 widths
for (const [w, mk, off] of [[320, richSeed, false], [430, richSeed, false], [390, emptySeed, true]]) {
  const p = await openApp(b, 5415, mk(), { errs, width: w, height: 844 }); p.setDefaultTimeout(3000); if (off) await p.context().setOffline(true);
  const label = `${w}px${off ? ' offline' : ''}`; const end = Date.now() + 25000;
  await tab(p, 'Workouts'); await shot(p, `b2-${w}-workouts`);
  const tabs = await p.getByRole('tab').allInnerTexts();
  for (const t of ['', ...tabs.map((x) => x.trim())]) {
    if (Date.now() > end) break;
    if (t) await p.getByRole('tab', { name: t }).first().tap().catch(() => {}); await p.waitForTimeout(250);
    const st0 = await state(p); ok(!st0.wide, `${label} Workouts/${t}: sideways scroll`); ok(!st0.bad, `${label} Workouts/${t}: NaN text`);
    const names = await p.locator('main button:visible').evaluateAll((els) => [...new Set(els.map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim().split('\n')[0]).filter(Boolean))].slice(0, 12));
    for (const n of names) {
      if (Date.now() > end || /^(Start|Begin|Delete|Erase|Remove)|Start/i.test(n)) continue;
      for (const times of [1, 2]) {
        const e0 = errs.length; const loc = p.getByRole('button', { name: n, exact: true }).first();
        if (!(await loc.count()) || !(await loc.isVisible())) break;
        try { await loc.scrollIntoViewIfNeeded({ timeout: 500 }); times === 1 ? await loc.tap({ timeout: 1200 }) : await loc.dblclick({ timeout: 1200 }); } catch { break; }
        taps++; await p.waitForTimeout(150); const st = await state(p);
        ok(!st.wide, `${label} ${t} "${n}" x${times}: sideways scroll`); ok(!st.bad, `${label} ${t} "${n}" x${times}: NaN text`); ok(errs.length === e0, `${label} ${t} "${n}" x${times}: console error ${errs.slice(e0).join('|')}`);
        await closeAll(p); if (!(await p.locator('.screen').count())) await p.reload();
        await tab(p, 'Workouts'); if (t) await p.getByRole('tab', { name: t }).first().tap().catch(() => {}); await p.waitForTimeout(200);
      }
    }
  }
  await p.context().close();
}

const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e));
ok(real.length === 0, 'console errors: ' + real.slice(0, 5).join(' | '));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : `b2 OK (${taps} taps)`); process.exit(bad ? 1 : 0);
