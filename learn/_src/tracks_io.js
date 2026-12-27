/* Reads and writes learn/daily/tracks.js (CRLF line ends, one card per line). Used by merge_cards.js and replace_cards.js. */
const fs = require('fs'), path = require('path');
exports.load = file => {
  file = path.resolve(file); global.window = {}; delete require.cache[file]; require(file);
  return { T: global.window.KV_TRACKS, header: fs.readFileSync(file, 'utf8').split('window.KV_TRACKS')[0] };
};
exports.save = (file, T, header) => {
  const J = JSON.stringify;
  const unit = u => '      { id: ' + J(u.id) + ', level: ' + J(u.level) + ', n: ' + u.n + (u.since ? ', since: ' + J(u.since) : '') + ', title: ' + J(u.title) + ', cards: [' +
    (u.cards.length ? '\n' + u.cards.map(c => '        ' + J(c)).join(',\n') + '\n      ' : '') + '] }';
  const s = header + 'window.KV_TRACKS = {\n  goal: ' + T.goal + ',\n  levels: ' + J(T.levels) + ',\n  tracks: [\n' +
    T.tracks.map(t => '    { id: ' + J(t.id) + ', name: ' + J(t.name) + ', topic: ' + J(t.topic) + ', blurb: ' + J(t.blurb) + ', units: [\n' + t.units.map(unit).join(',\n') + '\n    ] }').join(',\n') + '\n  ]\n};\n';
  fs.writeFileSync(file, s.replace(/\r?\n/g, '\r\n'));
};
