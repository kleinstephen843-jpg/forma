import { scanRange } from '../js/scantrust.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const a = scanRange(400, 'high'); ok(a.low === 340 && a.high === 460, 'high range ' + JSON.stringify(a));
const b = scanRange(400, 'low'); ok(b.low === 240 && b.high === 560 && /rough/.test(b.label), 'low range');
const c = scanRange(400, 'medium', 1.5); ok(c.low === 450 && c.high === 750, 'scaled ' + JSON.stringify(c));
ok(scanRange(0, 'weird').high === 0, 'zero safe');
ok(scanRange(300, undefined).label === 'A reasonable guess', 'default');
if (bad) process.exit(1); console.log('scantrust ok');
