// Back up progress photos to the account (only when the server says photo backup is on).
// Which photos exist is part of the normal synced data; this only moves the picture files.
// Everything is quiet: a failure just means "try again at the next sync".
import { store } from './store.js';
import { putPhoto, getPhoto } from './photos.js';

const DEL_KEY = 'forma:photodel';       // ids deleted on this phone, to delete from the account too
const PER_PASS = 8;                     // uploads/downloads per sync, so a big album never hogs the connection
const MAX_LEN = 600_000;                // base64 text length (about 450 KB of picture)

const readDel = () => { try { return JSON.parse(localStorage.getItem(DEL_KEY) || '[]'); } catch { return []; } };
const writeDel = (a) => { try { a.length ? localStorage.setItem(DEL_KEY, JSON.stringify(a.slice(-500))) : localStorage.removeItem(DEL_KEY); } catch {} };
/** Remember that a photo was deleted here, so the account's copy goes too at the next sync. */
export function queuePhotoDelete(id) { const a = readDel(); if (!a.includes(id)) writeDel([...a, id]); }
export function clearPhotoQueue() { writeDel([]); }

/**
 * One pass. `call(path, body)` talks to the worker. Returns { up, down, left } counts.
 * Never deletes an account photo just because this phone hasn't heard of it yet: only queued deletions are sent.
 */
export async function syncPhotos(call, session) {
  const out = { up: 0, down: 0, left: 0 };
  const list = await call('/photos/list', { session });
  const remote = new Set((list.photos || []).map((p) => p.id));

  const del = readDel(); const keep = [];
  for (const id of del) {
    try { await call('/photos/delete', { session, id }); } catch { keep.push(id); }
  }
  writeDel(keep);
  for (const id of del) remote.delete(id);

  const mine = (store.get().photos || []).map((p) => p.id).filter((id) => typeof id === 'string');
  let budget = PER_PASS;
  // Up: photos this phone has that the account doesn't
  for (const id of mine) {
    if (remote.has(id)) continue;
    if (budget <= 0) { out.left++; continue; }
    let data; try { data = await getPhoto(id); } catch { data = null; }
    if (!data || typeof data !== 'string' || data.length > MAX_LEN) continue;
    try { await call('/photos/put', { session, id, data }); remote.add(id); out.up++; budget--; } catch (e) { if (e?.kind === 'photo_limit' || e?.kind === 'too_big') continue; throw e; }
  }
  // Down: photos in her data that this phone has no picture for (a new phone)
  for (const id of mine) {
    if (!remote.has(id)) continue;
    let have; try { have = await getPhoto(id); } catch { have = null; }
    if (have) continue;
    if (budget <= 0) { out.left++; continue; }
    try { const r = await call('/photos/get', { session, id }); if (r.data) { await putPhoto(id, r.data); out.down++; budget--; } } catch (e) { if (e?.kind === 'not_found') continue; throw e; }
  }
  return out;
}
