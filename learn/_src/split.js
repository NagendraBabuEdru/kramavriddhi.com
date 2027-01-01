/* Makes the lesson files that the feed loads, so that a learner downloads only the skills they chose (audit item 26, January 2027). Not published.
     learn/daily/tracks.js, learn/daily/te.js     the source: every lesson, and its Telugu. Edit these (merge_cards.js, replace_cards.js). No page loads them any more;
                                                  only a page that a browser kept from before January 2027 still does, and the app can use them
     learn/daily/lessons/list.js                  the names of all units and the kind of every card: the skill list, progress, paths and badges need nothing more
     learn/daily/lessons/<skill>.js               the cards of one skill
     learn/daily/lessons/<skill>.te.js, te.js     their Telugu, and the Telugu of the screens
   stamp.py runs it before every commit, and check.js fails when a file in lessons/ is not the current one. By hand, also for a copy of the site with drafts:
       node learn/_src/split.js [folder]  */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), J = JSON.stringify;
/* one letter for each kind of card; list.js carries this table, app.js reads it there */
const KINDS = { l: 'learn', o: 'output', c: 'choice', k: 'check', b: 'bug', r: 'order', p: 'pipe', i: 'indent', m: 'cmd' };
const LETTER = Object.fromEntries(Object.entries(KINDS).map(([a, b]) => [b, a]));
const NOTE = from => '/* Made by learn/_src/split.js from learn/daily/' + from + '. Do not edit */\n';

/* { file name: text } */
exports.files = dir => {
  const box = { window: {} }; vm.createContext(box);
  for (const f of ['tracks', 'te']) vm.runInContext(fs.readFileSync(path.join(dir, 'learn/daily', f + '.js'), 'utf8'), box, { filename: f + '.js' });
  const T = box.window.KV_TRACKS, TE = box.window.KV_TE, out = {};
  /* nothing may get lost: a new field of a skill or a unit needs a place in list.js first */
  const only = (o, keys, what) => { const k = Object.keys(o).find(x => !keys.includes(x)); if (k) throw new Error('split.js: ' + what + ' has the new field "' + k + '"; decide where it goes'); };
  only(T, ['goal', 'levels', 'tracks'], 'tracks.js'); only(TE, ['tracks', 'units', 'cards', 'ui'], 'te.js');

  const unit = u => {
    only(u, ['id', 'level', 'n', 'since', 'title', 'cards'], u.id);
    const x = { id: u.id, title: u.title }, nums = u.cards.map(c => +c.id.slice(u.id.length + 1));
    if (u.since) x.since = u.since;
    x.c = u.cards.map(c => { if (!LETTER[c.t]) throw new Error('split.js: give the new kind of card "' + c.t + '" a letter in KINDS'); return LETTER[c.t]; }).join('');
    if (nums.some((n, i) => n !== i + 1)) x.o = nums;                                    // the numbers of the cards, when they are not simply 1, 2, 3 …
    return x;
  };
  out['list.js'] = NOTE('tracks.js') + 'window.KV_TRACKS = {"goal":' + T.goal + ',"types":' + J(KINDS) + ',"tracks":[\n' + T.tracks.map(t => {
    only(t, ['id', 'name', 'topic', 'blurb', 'units'], t.id);
    return '{"id":' + J(t.id) + ',"name":' + J(t.name) + ',"topic":' + J(t.topic) + ',"blurb":' + J(t.blurb) + ',"units":[\n' + t.units.map(u => J(unit(u))).join(',\n') + ']}';
  }).join(',\n') + ']};\n';

  const lines = o => '{\n' + Object.entries(o).map(([id, c]) => J(id) + ':' + J(c)).join(',\n') + '};\n';      // one card on each line, so a change is easy to see
  for (const t of T.tracks) {
    const en = {}, te = {};
    for (const u of t.units) for (const c of u.cards) {
      const x = Object.assign({}, c); delete x.id; if (x.topic === t.topic) delete x.topic;
      en[c.id] = x; if (TE.cards[c.id]) te[c.id] = TE.cards[c.id];
    }
    out[t.id + '.js'] = NOTE('tracks.js') + '(window.KV_CARDS = window.KV_CARDS || {}).' + t.id + ' = ' + lines(en);
    if (Object.keys(te).length) out[t.id + '.te.js'] = NOTE('te.js') + '(window.KV_CARDS_TE = window.KV_CARDS_TE || {}).' + t.id + ' = ' + lines(te);
  }
  out['te.js'] = NOTE('te.js') + 'window.KV_TE = ' + J({ tracks: TE.tracks, units: TE.units, ui: TE.ui }) + ';\n';
  return out;
};

/* writes what has changed; returns [changed files, files that do not belong here (not deleted: check.js names them too)] */
exports.write = dir => {
  const to = path.join(dir, 'learn/daily/lessons'), all = exports.files(dir), changed = [];
  fs.mkdirSync(to, { recursive: true });
  for (const [name, text] of Object.entries(all)) {
    const f = path.join(to, name);
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== text) { fs.writeFileSync(f, text); changed.push(name); }
  }
  return [changed, fs.readdirSync(to).filter(n => !(n in all))];
};

if (require.main === module) {
  const [changed, strange] = exports.write(process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..', '..'));
  console.log('lesson files ' + (changed.length ? 'updated: ' + changed.join(', ') : 'already current') + (strange.length ? '; these do not belong in lessons/: ' + strange.join(', ') : ''));
}
