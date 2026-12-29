// E5.2: "First 30 days". One small, kind thing a day on Home. Missing a day never resets it: the day simply waits.
// Stored (optional) as `first30` = { start: 'YYYY-MM-DD', done: [1-based day numbers], hidden?: true }. Existing people have none.
export const DAYS = [
  ['Do the 10-minute starter', 'A short first workout shows your body what to expect, and it is easier than you think.'],
  ['Log one meal', 'Seeing what you eat, with no judgement, is the first step to feeling in charge of it.'],
  ['Take a 10-minute walk', 'Walking is real exercise, and it clears your head.'],
  ['Drink a glass of water', 'It is a tiny habit that is easy to stack onto others.'],
  ['Stretch for 5 minutes', 'Gentle stretching helps you feel loose and ready for tomorrow.'],
  ['Pick your three workout days', 'A plan you chose yourself is the one you keep.'],
  ['Look back at your first week', 'Everything you did this week counts, even the small things.'],
  ['Try a second workout', 'Your body gets stronger on the days after, not during.'],
  ['Log a breakfast', 'A steady first meal makes the rest of the day simpler.'],
  ['Take a walk after a meal', 'A short walk after eating is a gentle way to feel good.'],
  ['Check your protein', 'Enough protein keeps you full and helps muscle recover.'],
  ['Go to bed 15 minutes earlier', 'Sleep is where the progress happens.'],
  ['Do the starter again', 'Doing it a second time shows you how far you have come already.'],
  ['Look back at your second week', 'Notice what felt easier than before.'],
  ['Try a new healthy recipe', 'Food you enjoy is food you will keep eating.'],
  ['Take a 15-minute walk', 'A little longer than last time, only if it feels good.'],
  ['Write down one thing you like about your routine', 'Noticing what works makes it easier to repeat.'],
  ['Do a workout at a different time of day', 'Finding your best time is worth a try.'],
  ['Log every meal today', 'One full day of logging teaches you more than a week of guessing.'],
  ['Stretch after your workout', 'It signals your body that it is time to recover.'],
  ['Invite someone to walk with you', 'Company makes movement more fun.'],
  ['Look back at your third week', 'You have built a rhythm. Be proud of it.'],
  ['Try a harder version of one move', 'Only if the easy one feels comfortable.'],
  ['Eat a vegetable you like', 'Small additions beat big restrictions.'],
  ['Take a rest day on purpose', 'Rest is part of the plan, not a gap in it.'],
  ['Do the starter a third time', 'Notice how much smoother it feels now.'],
  ['Take a 20-minute walk', 'Another small step, only if it feels good.'],
  ['Plan next week\'s meals', 'A little planning takes the stress out of busy days.'],
  ['Take a progress photo or a measurement', 'Only if you want to. It is just for you.'],
  ['Look back at your first 30 days', 'You showed up. That is the whole game.'],
];
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const num = (d) => { const [y, m, dd] = d.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, dd) / 86400000); };
const F = (s) => (s && s.first30 && typeof s.first30 === 'object' && DAY_RE.test(s.first30.start || '') ? s.first30 : null);
export const startFirst30 = (today) => ({ start: today, done: [] });
export const doneDays = (s) => { const f = F(s); return f && Array.isArray(f.done) ? [...new Set(f.done.filter((n) => Number.isInteger(n) && n >= 1 && n <= 30))].sort((a, b) => a - b) : []; };
/** The day that is waiting now: the first not-yet-done day that has opened (one new day opens each calendar day). null = nothing today. */
export function currentDay(s, today) {
  const f = F(s); if (!f || f.hidden || !DAY_RE.test(today || '')) return null;
  const open = Math.min(30, Math.max(1, num(today) - num(f.start) + 1)), done = doneDays(s);
  for (let n = 1; n <= open; n++) if (!done.includes(n)) return { n, title: DAYS[n - 1][0], why: DAYS[n - 1][1], doneCount: done.length };
  return null;
}
export const finished = (s) => doneDays(s).length >= 30;
/** Returns the new first30 value. */
export function markDone(s, n) { const f = F(s); if (!f || !(n >= 1 && n <= 30)) return f; return { ...f, done: doneDays(s).includes(n) ? doneDays(s) : [...doneDays(s), n].sort((a, b) => a - b) }; }
export const hide = (s) => { const f = F(s); return f ? { ...f, hidden: true } : f; };
