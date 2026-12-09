// Private photo storage (progress photos + meal thumbnails) in IndexedDB on this phone.
const DB = 'unfold-photos';
const STORE = 'photos';

function open() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode);
    const out = fn(t.objectStore(STORE));
    t.oncomplete = () => res(out?.result);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error || new Error("aborted")); // a full phone ends the save with an abort, not an error
  });
}
export const putPhoto = (id, dataUrl) => tx('readwrite', (s) => s.put(dataUrl, id));
export const getPhoto = (id) => tx('readonly', (s) => s.get(id));
export const delPhoto = (id) => tx('readwrite', (s) => s.delete(id));
/** Every stored photo as { id: dataUrl }, for backups. */
export async function allPhotos() {
  const db = await open();
  return new Promise((res, rej) => {
    const out = {};
    const t = db.transaction(STORE, 'readonly');
    const r = t.objectStore(STORE).openCursor();
    r.onsuccess = () => { const c = r.result; if (c) { out[c.key] = c.value; c.continue(); } };
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error);
  });
}
