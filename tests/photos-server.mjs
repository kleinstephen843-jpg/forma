// Phase 22 B4: progress photos in the account, against the REAL worker with a fake R2 bucket.
import { makeWorker, makeR2, signIn, rcode } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const jpeg = (n, fill = 65) => 'data:image/jpeg;base64,' + Buffer.alloc(n, fill).toString('base64');

// OFF by default: no bucket, no flag
{
  const h = makeWorker(); const s = await signIn(h, 'a@example.com');
  ok((await h.call('/auth/config', {})).body.photos === false, 'config says photos off by default');
  const r = await h.call('/photos/list', { session: s.session });
  ok(r.status === 404 && r.body.error === 'photos_off', 'photo routes are off until switched on');
  const h2 = makeWorker({ PHOTOS: makeR2() });   // bucket but no flag
  ok((await h2.call('/auth/config', {})).body.photos === false, 'bucket without the flag is still off');
}
const R2 = makeR2();
const h = makeWorker({ PHOTOS: R2, PHOTOS_ENABLED: 'true' });
ok((await h.call('/auth/config', {})).body.photos === true, 'config says photos on');
const A = await signIn(h, 'a@example.com'), B = await signIn(h, 'b@example.com', '2.2.2.2');
const put = (s, id, data) => h.call('/photos/put', { session: s.session, id, data });

ok((await put(A, 'abc123xyz', jpeg(2000))).status === 200, 'upload works');
const g = await h.call('/photos/get', { session: A.session, id: 'abc123xyz' });
ok(g.status === 200 && g.body.data === jpeg(2000), 'download returns exactly what was uploaded');
const l = await h.call('/photos/list', { session: A.session });
ok(l.body.photos.length === 1 && l.body.photos[0].id === 'abc123xyz' && l.body.photos[0].size === 2000, 'list shows id and size');
ok((await h.call('/photos/get', { session: B.session, id: 'abc123xyz' })).status === 404, 'another account cannot read it');
ok((await h.call('/photos/list', { session: B.session })).body.photos.length === 0, 'another account sees none');
ok([...R2._m.keys()][0].startsWith('p/') && ![...R2._m.keys()][0].includes('a@example.com'), 'path is per-account and never holds the email');
// path tricks and junk
for (const id of ['../x', 'a/b', '', 'a b c d e f', 'x'.repeat(41), 'ab']) ok((await put(A, id, jpeg(10))).status === 400, 'bad id refused: ' + JSON.stringify(id));
ok((await put(A, 'okid1234', 'data:text/html;base64,PGI+')).status === 400, 'non-image refused');
ok((await put(A, 'okid1234', 'data:image/jpeg;base64,@@@')).status === 400, 'bad base64 refused');
ok((await put(A, 'bigone123', jpeg(460000))).status === 413, 'a photo over 450 KB is refused');
// forged / signed-out
ok((await h.call('/photos/list', { session: A.session.slice(0, -2) + 'xx' })).status === 401, 'tampered session refused');
ok((await h.call('/photos/put', { id: 'abc123xyz', data: jpeg(5) })).status === 401, 'no session refused');
// overwrite same id is fine; delete
ok((await put(A, 'abc123xyz', jpeg(3000))).status === 200, 'overwrite same photo ok');
ok((await h.call('/photos/delete', { session: A.session, id: 'abc123xyz' })).status === 200 && (await h.call('/photos/list', { session: A.session })).body.photos.length === 0, 'delete removes it');
// per-account count limit and per-account total
for (let i = 0; i < 120; i++) { const r = await put(B, 'ph' + String(i).padStart(5, '0'), jpeg(100)); if (r.status !== 200) { ok(false, 'photo ' + i + ' should fit: ' + r.status); break; } }
const over = await put(B, 'onetoomany', jpeg(100));
ok(over.status === 413 && over.body.error === 'photo_limit', 'the 121st photo is refused kindly');
ok((await put(B, 'ph00000', jpeg(200))).status === 200, 'replacing an existing photo still works at the limit');
// total bytes: 100 x 400 KB would be 40 MB
{
  const C = await signIn(h, 'c@example.com', '3.3.3.3'); let n = 0, last;
  for (let i = 0; i < 110; i++) { last = await put(C, 'big' + String(i).padStart(4, '0'), jpeg(400000)); if (last.status !== 200) break; n++; }
  ok(n === 100 && last.body.error === 'photo_limit', 'total size limit stops at 40 MB (' + n + ' photos)');
}
// delete account wipes the photos
const before = R2._m.size;
await put(A, 'gone12345', jpeg(50));
ok((await h.call('/account/delete', { session: A.session, code: await rcode(h, A.session, 'a@example.com') })).status === 200, 'account deleted');
ok(![...R2._m.keys()].some((k) => k.includes('/gone12345')) && R2._m.size === before, 'deleting the account removed its photos and nobody else\'s');
console.log(bad ? bad + ' FAILED' : 'photos-server OK'); process.exit(bad ? 1 : 0);
