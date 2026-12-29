// E5.1: one chosen, checked demo video per exercise (optional).
// Shape: VIDEOS[exerciseId] = { id: '<11-char YouTube id>', channel: '<channel name>', checked: 'YYYY-MM-DD' }
// A missing entry means the exercise keeps the "Watch a real-person video" search link.
// Add an entry only after the video was opened and confirmed public and embeddable; write "not confirmed"
// rather than guess. Run `node tools/check-exercise-videos.mjs` to re-check every id.
// Confirmed so far (oEmbed 200 and title/channel read back 2026-12-29); every other exercise keeps the search fallback.
export const VIDEOS = {
  'plank': { id: 'vX6xSyxdsRo', channel: 'Margaret Martin, Physical Therapist', checked: '2026-12-29' },
  'goblet-squat': { id: 'nfX7IFK9UNI', channel: 'National Academy of Sports Medicine (NASM)', checked: '2026-12-29' },
};

export function videoFor(ex) {
  const v = ex && VIDEOS[ex.id];
  return v && /^[A-Za-z0-9_-]{11}$/.test(v.id) ? v : null;
}

export function embedUrl(v) {
  return 'https://www.youtube-nocookie.com/embed/' + v.id + '?rel=0&playsinline=1';
}
