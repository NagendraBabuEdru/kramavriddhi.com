/* Replace existing cards in tracks.js by id (audit fixes), keeping every id; optionally strip unused fields.
   Usage: node replace_cards.js <tracks.js> <fixes.json> [--strip-src]
   fixes.json = { "<card id>": { ...full corrected card... }, ... }  (id, topic kept from the old card) */
const fs = require('fs');
const path = process.argv[2], header = fs.readFileSync(path, 'utf8').split('window.KV_TRACKS')[0];
global.window = {};
require(path);
const T = window.KV_TRACKS, FIX = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), strip = process.argv.includes('--strip-src');
let replaced = 0, stripped = 0, total = 0;
const seen = new Set();
T.tracks.forEach(t => t.units.forEach(u => {
  u.cards = u.cards.map(c => {
    total++;
    let out = c;
    if (FIX[c.id]) {
      const f = Object.assign({}, FIX[c.id]);
      delete f.src; delete f.verify;
      out = Object.assign({ t: f.t || c.t, topic: c.topic }, f, { id: c.id, topic: c.topic });
      replaced++; seen.add(c.id);
    }
    if (strip && (out.src || out.verify)) { out = Object.assign({}, out); delete out.src; delete out.verify; stripped++; }
    return out;
  });
}));
const missing = Object.keys(FIX).filter(id => !seen.has(id));
if (missing.length) throw new Error('fixes for unknown ids: ' + missing.join(', '));
let s = header + 'window.KV_TRACKS = {\n  goal: ' + T.goal + ',\n  levels: ' + JSON.stringify(T.levels) + ',\n  tracks: [\n';
s += T.tracks.map(tr => '    { id: ' + JSON.stringify(tr.id) + ', name: ' + JSON.stringify(tr.name) + ', topic: ' + JSON.stringify(tr.topic) + ', blurb: ' + JSON.stringify(tr.blurb) + ', units: [\n' +
  tr.units.map(u => '      { id: ' + JSON.stringify(u.id) + ', level: ' + JSON.stringify(u.level) + ', n: ' + u.n + ', title: ' + JSON.stringify(u.title) + ', cards: [' +
    (u.cards.length ? '\n' + u.cards.map(c => '        ' + JSON.stringify(c)).join(',\n') + '\n      ' : '') + '] }').join(',\n') + '\n    ] }').join(',\n') + '\n  ]\n};\n';
fs.writeFileSync(path, s.replace(/\r?\n/g, '\r\n'));
console.log('replaced', replaced, '| src/verify stripped from', stripped, 'cards | total cards', total);
