// Lane A checker (E5.1): confirms every id in js/data/videos.js is still public and embeddable.
// Uses YouTube's public oEmbed endpoint (no key, no cost). Usage: node tools/check-exercise-videos.mjs
import { VIDEOS } from '../js/data/videos.js';
import { EXERCISES } from '../js/data/exercises.js';
const ids = new Set(EXERCISES.map((e) => e.id));
let bad = 0;
for (const [exId, v] of Object.entries(VIDEOS)) {
  if (!ids.has(exId)) { console.log('UNKNOWN EXERCISE', exId); bad++; continue; }
  try {
    const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v.id));
    if (r.status !== 200) { console.log('NOT OK', exId, v.id, r.status); bad++; } else console.log('ok', exId, v.id);
  } catch (e) { console.log('ERROR', exId, v.id, e.message); bad++; }
}
console.log(Object.keys(VIDEOS).length + ' videos checked, ' + EXERCISES.length + ' exercises, ' + bad + ' problems');
process.exit(bad ? 1 : 0);
