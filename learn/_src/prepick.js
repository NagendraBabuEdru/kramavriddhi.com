/* The ready-made skill picker for the feed page (audit Batch 4): what app.js draws for a new visitor, as plain HTML, in English and Telugu.
   compose.py puts it into learn/daily/index.html; check.js fails when the page does not carry the current one.
   It runs pickerHtml() and langSwitch() taken from app.js, so the two can never look different.   node learn/_src/prepick.js prints the HTML */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.resolve(__dirname, '..', '..'), read = p => fs.readFileSync(path.join(REPO, p), 'utf8');

module.exports = function () {
  const app = read('learn/daily/app.js'), box = { window: {} };
  vm.createContext(box);
  for (const f of ['tracks', 'te']) vm.runInContext(read('learn/daily/' + f + '.js'), box, { filename: f + '.js' });
  const take = name => { const m = new RegExp('function ' + name + '\\([\\s\\S]*?\\n  \\} /\\* ' + name + ' \\*/').exec(app); if (!m) throw new Error('prepick.js: ' + name + '() not found in app.js'); return vm.runInContext('(' + m[0] + ')', box); };
  const pickerHtml = take('pickerHtml'), langSwitch = take('langSwitch');
  const ab = {}, first = (/var FIRST = '(\w+)'/.exec(app) || [])[1];
  for (const m of app.matchAll(/^\s{4}(\w+): \{ ab: '([^']+)'/gm)) ab[m[1]] = m[2];
  const tracks = box.window.KV_TRACKS.tracks, TE = box.window.KV_TE, tkey = t => String(t).toLowerCase();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);      // the same as esc() in learn.js
  const one = (lang, ui, list) => pickerHtml([], { tracks: list, first, esc, tkey, langSwitch: langSwitch(lang), ab: t => ab[tkey(t.topic)] || ab.devops,
    tr: (en, v) => { const o = ui[en] || en; return v ? o.replace(/\{(\w+)\}/g, (m, k) => v[k] === undefined ? m : v[k]) : o; } })
    .replace(/ id="/g, ' data-id="');                                                                                                   // two copies on one page: no double ids
  const te = tracks.map(t => Object.assign({}, t, { blurb: (TE.tracks[t.id] || t).blurb }));
  return '<div class="prepick">' + one('en', {}, tracks) + '</div>\n        <div class="prepick" lang="te">' + one('te', TE.ui, te) + '</div>';
};
if (require.main === module) process.stdout.write(module.exports());
