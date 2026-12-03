// One-line workout notes ("knee felt off", "used 8 lb"). Optional `note` on a history entry.
export const NOTE_MAX = 120;
export function cleanNote(s) { return String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX); }
/** The most recent note she wrote for this same workout (same saved workout id, else same name). */
export function lastNoteFor(history = [], routineId, name) {
  const same = (h) => (routineId && h.routineId === routineId) || (!routineId && name && h.name === name);
  const h = [...history].filter((x) => x.note && same(x)).sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0))[0];
  return h ? { text: h.note, date: h.date } : null;
}
