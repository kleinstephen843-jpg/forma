// Backup file building and reading. Pure (no DOM), so it can be tested in Node.
// Never includes Premium access, the pending claim or the AI key.

/** Make the backup object. `photos` is { id: dataUrl } or null to leave photos out. */
export function buildBackup(state, photos, now = new Date()) {
  const { premium, pendingClaim, apiKey, ...settings } = state.settings || {};
  const data = { ...state, settings, exportedAt: now.toISOString() };
  if (photos && Object.keys(photos).length) data.photoData = photos;
  return data;
}

/** Rough size in MB of the photos, as text people understand. */
export function photoSizeMB(photos) {
  let n = 0;
  for (const k in photos || {}) n += (photos[k] || '').length;
  return Math.round((n / 1048576) * 10) / 10;
}

/** Read a backup file's text. Returns { state, photos } or throws. */
export function parseBackup(text) {
  const data = JSON.parse(text);
  if (!data || data.version !== 1 || !data.profile) throw new Error('not a Kindstart backup');
  const { photoData, exportedAt, ...state } = data;
  return { state, photos: photoData && typeof photoData === 'object' ? photoData : {}, exportedAt };
}
