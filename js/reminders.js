// REMINDERS: pure helpers. A calendar file she can add to her phone, and a gentle "today" nudge.
// iOS web apps can't push without a server, so the calendar does the reminding.
const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const pad = (n) => String(n).padStart(2, '0');
const esc = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
// Folds lines at 75 characters as the calendar format requires.
function fold(line) {
  const out = [];
  while (line.length > 74) { out.push(line.slice(0, 74)); line = ' ' + line.slice(74); }
  out.push(line);
  return out;
}

/** Workout days she has scheduled: [{dow, name}] sorted Sun..Sat. */
export function workoutDays(state) {
  const w = state.schedule?.weekly || {};
  return Object.keys(w).map(Number).sort((a, b) => a - b)
    .map((dow) => ({ dow, name: state.routines.find((r) => r.id === w[dow])?.name || 'Workout' }))
    .filter((d) => d.dow >= 0 && d.dow <= 6);
}

/** Build a repeating weekly calendar (.ics) for her workout days. Times are "floating" (her local time). */
export function buildIcs(state, { hour = 9, minute = 0, minutes = 30, url = '', now = new Date() } = {}) {
  const days = workoutDays(state);
  if (!days.length) return null;
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kindstart//Workout days//EN', 'CALSCALE:GREGORIAN'];
  for (const d of days) {
    // first occurrence: the next date (today included) that falls on this weekday
    const first = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    first.setDate(first.getDate() + ((d.dow - first.getDay() + 7) % 7));
    const day = `${first.getFullYear()}${pad(first.getMonth() + 1)}${pad(first.getDate())}`;
    const endMin = hour * 60 + minute + minutes;
    lines.push('BEGIN:VEVENT',
      `UID:forma-workout-${d.dow}@forma`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${day}T${pad(hour)}${pad(minute)}00`,
      `DTEND:${day}T${pad(Math.min(23, Math.floor(endMin / 60)))}${pad(endMin >= 1440 ? 59 : endMin % 60)}00`,
      `RRULE:FREQ=WEEKLY;BYDAY=${ICS_DAYS[d.dow]}`,
      `SUMMARY:${esc('Kindstart: ' + d.name)}`,
      `DESCRIPTION:${esc('Your gentle workout time. Even 10 minutes counts.' + (url ? ' Open Kindstart: ' + url : ''))}`,
      ...(url ? [`URL:${url}`] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc('Workout time, whenever you are ready')}`, 'TRIGGER:-PT10M', 'END:VALARM',
      'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.flatMap(fold).join('\r\n') + '\r\n';
}

/**
 * A gentle nudge for today, or null. Only from midday, only when something is planned and not done.
 * Never guilt: always "whenever you are ready".
 */
export function todayNudge(state, { today, hour, routineToday, doneToday }) {
  if (state.settings?.nudgeSeen === today) return null;
  if (doneToday) return null;
  if (hour < 12 || hour >= 21) return null;
  if (!routineToday) return null;
  return {
    title: 'Your workout is waiting for you',
    text: hour >= 17 ? 'Evening is a lovely time to move. Even 10 minutes counts.' : 'Whenever you are ready today. Even 10 minutes counts.',
  };
}

/**
 * Evening check-in: after 6pm, one gentle line about something still open today.
 * Needs some history so brand-new users are left alone. Never guilt, always optional.
 */
export function eveningCheckin(state, { today, hour, doneToday, waterGoal = 8, tomorrow = null }) {
  if (state.settings?.eveningSeen === today) return null;
  if (hour < 18 || hour >= 22) return null;
  const used = (state.history?.length || 0) + Object.keys(state.diary || {}).length + Object.keys(state.water || {}).length;
  if (!used) return null;
  const open = [];
  if ((state.water?.[today] || 0) < waterGoal) open.push('a glass of water');
  if (!(state.diary?.[today] && Object.values(state.diary[today]).some((v) => (Array.isArray(v) ? v.length : v)))) open.push('logging a meal');
  if (!doneToday) open.push('a short walk');
  if (!open.length) return null;
  const line = open.length === 1 ? open[0] : open.slice(0, -1).join(', ') + ' or ' + open[open.length - 1];
  const peek = tomorrow ? ` Tomorrow: ${tomorrow}.` : ' Tomorrow is an easy day.';
  return { title: 'Evening check-in', text: `If you have a moment tonight: ${line}. Only if it feels good.${peek}`, open };
}
