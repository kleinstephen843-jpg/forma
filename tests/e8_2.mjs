// E8.2: native reminders and Apple Health weight/workout write, wired but off. Mocked plugins. Web shows nothing new.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { nextNudgeAt, planNativeReminder, enableNativeReminders, disableNativeReminders, nativeRemindersAvailable, NATIVE_NOTE_ID } from '../js/native.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// pure + mocked plugin
const now = new Date(2026, 11, 30, 10, 0, 0);
ok(nextNudgeAt(now, 18, false).getDate() === 30 && nextNudgeAt(now, 18, false).getHours() === 18, 'today at 18');
ok(nextNudgeAt(now, 8, false).getDate() === 31, 'hour passed: tomorrow');
ok(nextNudgeAt(now, 18, true).getDate() === 31, 'trained today: tomorrow');
const mk = (perm = 'granted') => { const calls = []; return { calls, native: true, plugin: { requestPermissions: async () => ({ display: perm }), cancel: async (a) => calls.push(['cancel', a.notifications[0].id]), schedule: async (a) => calls.push(['schedule', a.notifications[0]]) } }; };
ok(!nativeRemindersAvailable(false, mk()), 'flag off: unavailable');
ok(!nativeRemindersAvailable(true, { ...mk(), native: false }), 'web: unavailable');
let m = mk(); ok(!(await planNativeReminder({ nativeNudgeOn: true }, { open: false, now, ...m })) && m.calls.length === 0, 'flag off: nothing scheduled');
ok((await enableNativeReminders({}, { open: false, ...mk() })).reason === 'closed', 'closed');
ok((await enableNativeReminders({}, { open: true, ...mk('denied') })).reason === 'denied', 'denied');
ok((await enableNativeReminders({}, { open: true, ...mk() })).ok, 'granted');
m = mk(); ok(await planNativeReminder({ nativeNudgeOn: true, reminderHour: 19 }, { open: true, now, ...m }), 'scheduled');
const sch = m.calls.find((c) => c[0] === 'schedule')[1]; ok(sch.id === NATIVE_NOTE_ID && sch.schedule.at.getHours() === 19 && /ready/.test(sch.body), 'schedule body/hour');
m = mk(); ok(!(await planNativeReminder({ nativeNudgeOn: true, nudgeOff: true }, { open: true, now, ...m })) && !m.calls.some((c) => c[0] === 'schedule'), 'no reminders: cancels only');
m = mk(); ok(!(await planNativeReminder({}, { open: true, now, ...m })) && !m.calls.some((c) => c[0] === 'schedule'), 'not turned on: no schedule');
m = mk(); await disableNativeReminders({ open: true, ...m }); ok(m.calls[0][0] === 'cancel', 'disable cancels');
// browser: Health extras and Profile reminder
const PORT = 5493, ORIGIN = `http://127.0.0.1:${PORT}`; const srv = await serve(PORT); const b = await chromium.launch();
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.profile.track = 'lockin'; seed.health = { on: true, hidden: true };
async function phone(native) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => {
    localStorage.setItem('unfold:devHealth', '1'); localStorage.setItem('unfold:devPush', '1');
    if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    window.__c = [];
    if (o.native) window.Capacitor = { isNativePlatform: () => true, Plugins: { Health: {
      requestAuthorization: async (a) => { window.__c.push(['auth', JSON.stringify(a)]); return { readAuthorized: ['steps'], readDenied: [] }; },
      queryAggregated: async () => ({ samples: [] }), queryWorkouts: async () => ({ workouts: [] }),
      readSamples: async () => ({ samples: [{ startDate: new Date().toISOString(), value: 70.46, unit: 'kg' }] }),
      saveWorkout: async (a) => { window.__c.push(['save', a.startDate]); },
    }, LocalNotifications: {} } };
  }, { native, seed });
  const p = await ctx.newPage(); await p.goto(ORIGIN + '/'); await p.waitForTimeout(800); return { ctx, p };
}
{ const { ctx, p } = await phone(false); await p.click('.tabbar >> text=Profile'); await p.waitForTimeout(300);
  ok(await p.getByText('Apple Health').count() === 0, 'web: no Health row'); await ctx.close(); }
{ const { ctx, p } = await phone(true); await p.click('.tabbar >> text=Profile'); await p.waitForTimeout(300);
  await p.getByText('Apple Health').first().click(); await p.waitForTimeout(300);
  ok(await p.locator('#health-extras').count() === 1, 'extras button shown');
  ok(await p.locator('#health-write').count() === 0, 'no write toggle before the tap');
  await p.click('#health-extras'); await p.waitForTimeout(300);
  const auth = await p.evaluate(() => window.__c.find((c) => c[0] === 'auth')?.[1] || '');
  ok(/"write":\["workouts"\]/.test(auth) && /weight/.test(auth), 'asked weight read + workouts write after the tap');
  await p.click('#health-weight'); await p.waitForTimeout(300);
  const w = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).weights.slice(-1)[0]);
  ok(w && Math.abs(w.kg - 70.5) < 0.06, 'weight imported ' + JSON.stringify(w));
  await p.check('#health-write'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).health.writeOn === true), 'write turned on by her');
  await ctx.close(); }
{ const { ctx, p } = await phone(true);
  for (const f of ['screens/player.js', 'screens/profile.js', 'screens/healthui.js', 'app.js']) ok(await p.evaluate(async (f) => { try { await import('/js/' + f); return true; } catch (e) { return String(e); } }, f) === true, f + ' loads');
  await ctx.close(); }
await b.close(); srv.close?.();
console.log(bad ? 'e8_2 FAILED ' + bad : 'e8_2 ok'); process.exit(bad ? 1 : 0);
