// A fake "Apple" for tests: makes its own root, intermediate and leaf certificates (real X.509 DER, real ECDSA)
// and signs JWS the way StoreKit 2 and App Store Server Notifications V2 do. Nothing here is Apple's real key.
import { generateKeyPairSync, sign as nsign, createHash } from 'node:crypto';
const len = (n) => (n < 128 ? [n] : n < 256 ? [0x81, n] : [0x82, n >> 8, n & 255]);
const tlv = (tag, ...parts) => { const body = Buffer.concat(parts.map((p) => Buffer.from(p))); return Buffer.concat([Buffer.from([tag, ...len(body.length)]), body]); };
const seq = (...p) => tlv(0x30, ...p), oid = (hex) => tlv(0x06, Buffer.from(hex, 'hex')), int = (n) => tlv(0x02, Buffer.from(n)), utc = (d) => tlv(0x17, Buffer.from(d.toISOString().replace(/[-:T]/g, '').slice(2, 14) + 'Z'));
const name = (cn) => seq(tlv(0x31, seq(oid('550403'), tlv(0x0c, Buffer.from(cn)))));
const ALG = { 'P-256': ['prime256v1', 'sha256', '2a8648ce3d040302'], 'P-384': ['secp384r1', 'sha384', '2a8648ce3d040303'] };
export function makeCert({ cn, curve = 'P-256', issuer, ext, from = Date.now() - 864e5, to = Date.now() + 365 * 864e5 }) {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: ALG[curve][0] });
  const spki = publicKey.export({ type: 'spki', format: 'der' });
  const signer = issuer || { key: privateKey, curve, cn };
  const [, hash, algOid] = ALG[signer.curve];
  const tbs = seq(tlv(0xa0, int(Buffer.from([2]))), int(Buffer.from([1, Math.floor(Math.random() * 200) + 1])), seq(oid(algOid)), name(signer.cn), seq(utc(new Date(from)), utc(new Date(to))), name(cn), spki, ...(ext ? [tlv(0xa3, seq(seq(oid(ext), tlv(0x04, Buffer.from([0x05, 0x00])))))] : []));
  const sig = nsign(hash, tbs, { key: signer.key, dsaEncoding: 'der' });
  const der = seq(tbs, seq(oid(algOid)), tlv(0x03, Buffer.from([0]), sig));
  return { der, key: privateKey, curve, cn };
}
export function makeApple(opts = {}) {
  const root = makeCert({ cn: 'Fake Apple Root', curve: 'P-384', ...(opts.root || {}) });
  const mid = makeCert({ cn: 'Fake WWDR', curve: 'P-384', issuer: root, ext: '2a864886f76364060201', ...(opts.mid || {}) });
  const leaf = makeCert({ cn: 'Fake Signer', curve: 'P-256', issuer: mid, ext: '2a864886f76364060b01', ...(opts.leaf || {}) });
  const rootSha = createHash('sha256').update(root.der).digest('hex');
  const b64u = (b) => Buffer.from(b).toString('base64url');
  const jws = (payload, { alg = 'ES256', x5c } = {}) => {
    const head = b64u(JSON.stringify({ alg, x5c: x5c || [leaf.der, mid.der, root.der].map((d) => d.toString('base64')) }));
    const body = b64u(JSON.stringify(payload));
    return head + '.' + body + '.' + b64u(nsign('sha256', Buffer.from(head + '.' + body), { key: leaf.key, dsaEncoding: 'ieee-p1363' }));
  };
  return { root, mid, leaf, rootSha, jws };
}
