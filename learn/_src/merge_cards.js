/* Add new cards or whole new units to tracks.js without touching existing cards or ids.
   Usage: node merge_cards.js <tracks.js> <additions.js>
   additions.js = { "<unit id>": [cards] }                                             more cards at the end of a unit
             or   { "<new unit id>": { title, level, after, since, cards: [cards] } }   a new unit, placed after the unit "after";
                    since = the day it goes live ("2026-12-27"): the app keeps levels that a learner finished before that day open
   The unit numbers (n) of the skill are counted again. src, verify and link of the drafts are left out. */
const path = require('path'), io = require('./tracks_io.js');
const file = process.argv[2], { T, header } = io.load(file), ADD = require(path.resolve(process.argv[3]));
const before = new Map(), units = () => T.tracks.flatMap(t => t.units.map(u => [t, u]));
units().forEach(([, u]) => u.cards.forEach(c => before.set(c.id, JSON.stringify(c))));
let added = 0, fresh = 0;
for (const [uid, add] of Object.entries(ADD)) {
  let hit = units().find(([, u]) => u.id === uid);
  if (Array.isArray(add) && !hit) throw new Error('no unit ' + uid);
  if (!Array.isArray(add)) {
    if (hit) throw new Error(uid + ' exists already');
    const place = units().find(([, u]) => u.id === add.after); if (!place) throw new Error(uid + ': no unit ' + add.after);
    if (!/^\d{4}-\d\d-\d\d$/.test(add.since || '')) throw new Error(uid + ': since must be a day like 2026-12-27');
    const u = { id: uid, level: add.level, n: 0, since: add.since, title: add.title, cards: [] };
    place[0].units.splice(place[0].units.indexOf(place[1]) + 1, 0, u); hit = [place[0], u]; fresh++;
  }
  const [track, unit] = hit; let last = unit.cards.reduce((m, c) => Math.max(m, +c.id.split('.').pop()), 0);
  for (const c of Array.isArray(add) ? add : add.cards) {
    const card = Object.assign({ t: c.t, topic: track.topic }, c, { id: uid + '.' + (++last) });
    delete card.src; delete card.verify;
    unit.cards.push(card); added++;
  }
  track.units.forEach((u, i) => { u.n = i + 1; });
}
/* safety: every old card is still there and unchanged */
const now = new Map(units().flatMap(([, u]) => u.cards.map(c => [c.id, JSON.stringify(c)])));
before.forEach((v, id) => { if (now.get(id) !== v) throw new Error((now.has(id) ? 'changed ' : 'lost ') + id); });
io.save(file, T, header);
console.log('added', added, 'cards and', fresh, 'units | total cards', now.size, '| live units', units().filter(([, u]) => u.cards.length).length, '| old cards unchanged:', before.size);
