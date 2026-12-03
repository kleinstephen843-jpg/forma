// Remember where someone came from (?src=, ?utm_*) once, on this phone only. Never sent anywhere.
const clean = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);

/** Pure: pull the tags out of a query string. Returns null when there are none. */
export function parseSource(search) {
  const q = new URLSearchParams(search || '');
  const src = clean(q.get('src') || q.get('utm_source'));
  if (!src) return null;
  const out = { src };
  for (const k of ['utm_medium', 'utm_campaign']) { const v = clean(q.get(k)); if (v) out[k.slice(4)] = v; }
  return out;
}

/** Save the first source we see; later visits never overwrite it. */
export function captureSource(store, search = location.search) {
  const src = parseSource(search);
  if (!src || store.get().settings.source) return false;
  store.update((s) => { s.settings.source = { ...src, at: Date.now() }; });
  return true;
}
