import { VOICE, say, greetingFor, greetingParts } from '../js/voice.js';
import { planHeading } from '../js/programs.js';
import { readFileSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const T = ['gentle', 'lockin', 'lift', 'prep'];
const banned = /\b(missed|failed|failure|behind|lazy|senior|elderly|older adult|anti-aging|menopause fix|cure|treat|diagnos|guarantee|deficit|tdee|bmr)\b/i;
for (const [k, v] of Object.entries(VOICE)) {
  for (const t of T) {
    ok(v[t] !== undefined, `${k} missing ${t}`);
    const line = typeof v[t] === 'function' ? v[t](7) : v[t];
    ok(typeof line === 'string' && line.length > 0, `${k}/${t} empty`);
    ok(!banned.test(line), `${k}/${t} breaks COPY.md rules: ${line}`);
    ok((line.match(/!/g) || []).length <= 1, `${k}/${t} too many !`);
  }
  ok(new Set(T.map((t) => (typeof v[t] === 'function' ? v[t](7) : v[t]))).size >= 2, `${k} has no distinct versions`);
}
for (const k of ['greetingMorning', 'greetingAfternoon', 'greetingEvening', 'planHeading', 'workoutDone', 'restDay', 'welcomeBack', 'streak']) ok(VOICE[k], 'key ' + k);
// Gentle unchanged
ok(say('workoutDone', undefined) === 'Workout complete!', 'gentle default');
ok(JSON.stringify(greetingParts('lockin', 20)) === JSON.stringify({ head: 'Evening', tail: 'You showed up' }) && greetingParts('gentle', 8).tail === '', 'greeting parts (short Home headline)');
ok(greetingFor('gentle', 8) === 'Good morning' && greetingFor('gentle', 13) === 'Good afternoon' && greetingFor('gentle', 20) === 'Good evening', 'gentle greetings');
ok(say('streak', 'gentle', 5) === '5-day streak going', 'gentle streak');
ok(say('streak', 'bogus', 5) === '5-day streak going', 'unknown track = gentle');
ok(planHeading() === 'Your 4-week plan' && planHeading('lift') === 'Your 4-week plan: build strength' && planHeading('lockin') === 'Your 4-week plan: show up and build the habit', 'plan headings');
ok(/Voice per track \(E7\.2\)/.test(readFileSync(new URL('../COPY.md', import.meta.url), 'utf8')), 'COPY.md section');
console.log(bad ? 'E7.2 FAIL' : 'E7.2 PASS'); process.exit(bad ? 1 : 0);
