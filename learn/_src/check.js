/* Kramavriddhi Learn safety check (audit 7 Dec 2026, item 56). Run it before every Learn commit:
       python learn/_src/stamp.py && node learn/_src/check.js
   Plain Node, no packages. It prints every problem it finds and exits with code 1 if there is any.
   1. every Learn .js file parses, and no function name is used twice in the same place (the second one would silently replace the first)
   2. cards: ids unique and in their unit, known type and code language, the fields each type needs, exactly 3 different
      wrong options without the answer, the bug line inside the code, the answer not styled unlike every wrong option
      units: numbered 1, 2, 3 … in the order of the file, Basic before Intermediate before Advanced
   3. Telugu (te.js): every card has it, same number of options, steps and items, the same `code` as the English;
      only a unit with "since" (added after 30 Nov 2026, when the owner chose English first) may be in English, and then all of it;
      no screen text whose English was changed later (learners would see English there)
   4. text: ` and ** come in pairs, no invisible or look-alike characters (they break a copied command)
   5. links.js: every unit has an official page, on a site of the makers themselves; the month of its last fact check is real, and a reminder comes when it gets old
   6. memes, glossary, Interview Prep: unique ids and the rules learn/_src/iv_build.py uses; no backticks in the big meme text;
      a word has one meaning in a skill, and every meaning opens somewhere;
      the code a learner sees is exactly the code in the card (the colouring must not change it)
   7. pages: every /link points to a real file, the addresses of the skill pages in app.js are the real ones, every ?v= matches its file (stamp.py fixes that), sw.js lists real pages, the data for Google is valid;
      while sw.js says OFFLINE = false (web only), no page and no screen text promises lessons without internet or an app to install;
      the number of skills on the hub is right; the feed page carries the current ready-made picker (prepick.js); every :hover in learn.css is inside @media (hover: hover) (on a phone it looks like a chosen answer) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), cp = require('child_process');
const REPO = path.resolve(__dirname, '..', '..'), at = p => path.join(REPO, p), read = p => fs.readFileSync(at(p), 'utf8');
const errs = [], bad = (where, msg) => { errs.push(where + ': ' + msg); };

/* 1. every .js parses; collect the built pages on the way (folders starting with _ are not published) */
const js = [], pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(at(d), { withFileTypes: true })) {
    const p = d + '/' + e.name;
    if (e.isDirectory()) { if (e.name !== '_review' && e.name !== 'node_modules') walk(p); }
    else if (p.endsWith('.js')) js.push(p);
    else if (e.name === 'index.html' && !/\/_/.test(p)) pages.push(p);
  }
})('learn');
for (const f of js) {
  const r = cp.spawnSync(process.execPath, ['--check', at(f)], { encoding: 'utf8' });
  if (r.status !== 0) bad(f, 'JavaScript does not parse: ' + String(r.stderr).trim().split('\n').slice(0, 5).join(' | '));
  const names = {}; for (const m of read(f).matchAll(/^( *)function (\w+)\(/gm)) if (m[1].length <= 2) (names[m[1] + m[2]] = names[m[1] + m[2]] || []).push(1);
  for (const n in names) if (names[n].length > 1) bad(f, 'the function ' + n.trim() + '() is written twice');
}

/* 2. load the data the way the browser does */
const app = read('learn/daily/app.js');
const IV_SKILLS = ((app.match(/IV_SKILLS = \[([^\]]*)\]/) || [])[1] || '').match(/[a-z0-9]+/g) || [];
const box = { window: {} };
vm.createContext(box);
for (const f of ['tracks', 'te', 'memes', 'glossary', 'arcade', 'links'].concat(IV_SKILLS.map(s => 'interview-' + s))) {
  try { vm.runInContext(read('learn/daily/' + f + '.js'), box, { filename: f + '.js' }); } catch (e) { bad('learn/daily/' + f + '.js', 'cannot load: ' + e.message); }
}
const W = box.window, T = W.KV_TRACKS, TE = W.KV_TE;
if (!T || !TE) { bad('learn/daily', 'tracks.js or te.js did not set window.KV_TRACKS / window.KV_TE'); finish(); }

const NEED = { learn: ['title', 'body'], choice: ['q', 'a', 'w', 'why'], check: ['a', 'w', 'why'], output: ['code', 'a', 'w', 'why'],
  bug: ['q', 'code', 'bad', 'why'], order: ['q', 'items', 'why'], pipe: ['q', 'steps', 'extra', 'why'],
  indent: ['q', 'step', 'lines', 'why'], cmd: ['q', 'parts', 'extra', 'why'] };
const LANGS = new Set((((app.match(/var FILE = \{([^}]*)\}/) || [])[1] || '').match(/\w+(?=:)/g) || []).concat('text'));
const RICH = ['q', 'why', 'title', 'body'];               // shown with K.rich: `code` and **bold** work there
const ODD = /[ ­‐‑​﻿]/;    // look like a space or a hyphen but are not
const spans = s => (String(s).match(/`[^`]*`/g) || []).sort().join('\u0001');
const isCode = s => /^`[^`]+`$/.test(String(s));        // the whole option is one piece of `code`
function text(where, s, rich) {
  if (typeof s !== 'string' || !s.trim()) return bad(where, 'empty or missing text');
  if ((s.split('`').length - 1) % 2) bad(where, 'odd number of ` (backticks)');
  if (rich && (s.replace(/`[^`]*`/g, '').split('**').length - 1) % 2) bad(where, 'odd number of ** (bold)');
  if (ODD.test(s)) bad(where, 'invisible or look-alike character; use a plain space or hyphen');
}
function options(where, o) {
  text(where + '.a', String(o.a));
  if (!Array.isArray(o.w) || o.w.length !== 3) return bad(where, 'needs exactly 3 wrong options');
  o.w.forEach((x, i) => text(where + '.w' + i, String(x)));
  if (new Set(o.w.map(String)).size !== 3) bad(where, 'two wrong options are the same');
  if (o.w.map(String).includes(String(o.a))) bad(where, 'the answer is also a wrong option');
  const ws = new Set(o.w.map(isCode));
  if (ws.size === 1 && !ws.has(isCode(o.a))) bad(where, (isCode(o.a) ? 'only the answer is written as `code`' : 'every wrong option is `code` but the answer is not') + ', so it stands out');
}

/* what the browser shows for a line of code: run the real highlighter from app.js, then read each piece between the tags */
const part = (src, re, name) => { const m = re.exec(src); if (!m) bad('check.js', 'cannot find ' + name + '; update check.js'); return m ? m[0] : ''; };
const hlLine = vm.runInNewContext('(function () { ' + part(read('learn/common/learn.js'), /function esc\(s\) \{[\s\S]*?\n  \}/, 'esc() in learn.js') + ' var K = { esc: esc }; ' +
  part(app, /var KW = \/.*\/[a-z]*;/, 'KW in app.js') + part(app, /function hlPy\([\s\S]*?function hlLine\(.*/, 'hlLine() in app.js') + '\nreturn hlLine; })()');
const CHARS = { lt: '<', gt: '>', quot: '"', '#39': "'", amp: '&' };
const seenText = html => html.split(/<[^>]+>/).map(t => t.replace(/&(lt|gt|quot|#39|amp);/g, (m, e) => CHARS[e])).join('');
function shown(where, code, lang) {
  for (const l of [].concat(code).join('\n').split('\n')) if (seenText(hlLine(l, lang)) !== l) return bad(where, 'the code shows as "' + seenText(hlLine(l, lang)).slice(0, 70) + '"');
}

/* 3. cards and their Telugu */
const ids = new Set(), unitIds = new Set(), trackIds = new Set(); let enOnly = 0;
for (const t of T.tracks) {
  if (trackIds.has(t.id)) bad('track ' + t.id, 'duplicate id');
  trackIds.add(t.id);
  if (!(TE.tracks || {})[t.id]) bad('te.js track ' + t.id, 'missing');
  t.units.forEach((u, i) => {
    if (u.n !== i + 1) bad('unit ' + u.id, 'has the number ' + u.n + ' but is unit ' + (i + 1) + ' of its skill (merge_cards.js counts them)');
    if (i && 'bia'.indexOf(u.level) < 'bia'.indexOf(t.units[i - 1].level)) bad('unit ' + u.id, 'stands after a unit of a higher level');
    if (u.since !== undefined && !(/^2026-1[12]-\d\d$|^20(2[7-9]|3\d)-\d\d-\d\d$/.test(u.since) && Date.parse(u.since) < Date.now() + 2 * 864e5)) bad('unit ' + u.id, 'since must be the day it went live, like 2026-12-27');
  });
  for (const u of t.units) {
    const um = /^([a-z0-9]+)\.([bia])\.(\d\d)$/.exec(u.id);
    if (!um || um[1] !== t.id || um[2] !== u.level) bad('unit ' + u.id, 'id must be <skill>.<level>.<nn> and match its skill and level');
    if (unitIds.has(u.id)) bad('unit ' + u.id, 'duplicate id');
    unitIds.add(u.id);
    const english = u.since && !(TE.units || {})[u.id] && !u.cards.some(c => TE.cards[c.id]);
    if (english) enOnly += u.cards.length;
    else if (!(TE.units || {})[u.id]) bad('te.js unit ' + u.id, 'missing');
    for (const c of u.cards) {
      const w = c.id || '(a card without id in ' + u.id + ')';
      if (!String(c.id).startsWith(u.id + '.') || !/^\d+$/.test(String(c.id).slice(u.id.length + 1))) bad(w, 'id must be ' + u.id + '.<n>');
      if (ids.has(c.id)) bad(w, 'duplicate id (ids must never change or repeat)');
      ids.add(c.id);
      if (!NEED[c.t]) { bad(w, 'unknown card type ' + c.t); continue; }
      for (const f of NEED[c.t].concat('topic')) if (c[f] == null || c[f] === '') bad(w, 'missing ' + f);
      if (c.lang && !LANGS.has(c.lang)) bad(w, 'unknown code language ' + c.lang + ' (add it to FILE in app.js)');
      for (const f of RICH) if (c[f] != null) text(w + '.' + f, c[f], true);
      if (NEED[c.t].includes('w')) options(w, c);
      if (c.t === 'output' && /^What does (this|the)( \w+)? (print|return)\?$/.test(c.q || '')) bad(w, 'the question only repeats the label above it; leave q out');
      if (c.code) shown(w, c.code, c.lang);
      if (c.t === 'bug' && !(Number.isInteger(c.bad) && c.bad >= 0 && c.bad < c.code.length)) bad(w, 'the bad line is not inside the code');
      if (c.t === 'order' && !(Array.isArray(c.items) && c.items.length >= 3)) bad(w, 'needs 3 or more items');
      if (c.t === 'pipe' && !(c.steps.length >= 2 && c.steps.concat(c.extra).every(b => Array.isArray(b) && b[0] && b[1]))) bad(w, 'steps and extra must be [label, name] blocks');
      if (c.t === 'indent' && !(Array.isArray(c.lines) && c.lines.every(l => Number.isInteger(l[0]) && typeof l[1] === 'string'))) bad(w, 'lines must be [spaces, text]');
      if (c.t === 'cmd' && !(Array.isArray(c.parts) && c.parts.length >= 2)) bad(w, 'needs 2 or more parts');
      if (english) continue;
      const te = TE.cards[c.id], tw = 'te.js ' + w;
      if (!te) { bad(tw, 'missing Telugu'); continue; }
      const teNeed = c.t === 'learn' ? ['title', 'body'] : ['why'].concat(c.q != null ? ['q'] : [], c.t === 'order' ? ['items'] : [], c.t === 'pipe' ? ['steps', 'extra'] : []);
      for (const f of teNeed) if (te[f] == null || te[f] === '') bad(tw, 'missing ' + f);
      for (const f of RICH) if (te[f] != null) {
        text(tw + '.' + f, te[f], true);
        if (spans(te[f]) !== spans(c[f])) bad(tw + '.' + f, '`code` is not the same as in the English');
      }
      if (('a' in te) !== ('w' in te)) bad(tw, 'Telugu needs both a and w, or neither');
      else if ('a' in te) {
        options(tw, te);
        [[te.a, c.a, 'a']].concat((te.w || []).map((x, i) => [x, (c.w || [])[i], 'w' + i])).forEach(([x, e, f]) => {
          if (spans(x) !== spans(e)) bad(tw + '.' + f, '`code` is not the same as in the English');
        });
      }
      for (const f of ['items', 'steps', 'extra']) if (te[f] && c[f] && te[f].length !== c[f].length) bad(tw, f + ': ' + te[f].length + ' in Telugu but ' + c[f].length + ' in English');
    }
  }
}
for (const id of Object.keys(TE.cards || {})) if (!ids.has(id)) bad('te.js ' + id, 'Telugu for a card that does not exist');
const ph = s => (String(s).match(/\{\w+\}/g) || []).sort().join(' ');
for (const [k, v] of Object.entries(TE.ui || {})) if (ph(k) !== ph(v)) bad('te.js ui "' + k + '"', 'the {placeholders} differ: ' + (ph(v) || 'none'));
const prog = ['daily/app.js', 'daily/buddy.js', 'daily/arcade.js', 'common/learn.js'].map(f => read('learn/' + f)).join('\n')
  .replace(/\\(u[0-9a-f]{4}|.)/gi, (m, e) => e.length === 5 ? String.fromCharCode(parseInt(e.slice(1), 16)) : e === 'n' ? '\n' : e);
for (const k of Object.keys(TE.ui || {})) if (!prog.includes("'" + k + "'") && !prog.includes('"' + k + '"')) bad('te.js ui "' + k + '"', 'this English text is not in the program any more: give the new English text its Telugu, then delete this line');

/* 4. memes, glossary, Interview Prep */
const memeIds = new Set();
for (const m of W.KV_MEMES || []) {
  if (memeIds.has(m.id)) bad('meme ' + m.id, 'duplicate id');
  memeIds.add(m.id);
  if (!trackIds.has(m.tr)) bad('meme ' + m.id, 'unknown skill ' + m.tr);
  for (const f of ['top', 'bottom', 'lesson']) {
    text('meme ' + m.id + '.' + f, m[f], f === 'lesson');
    text('meme ' + m.id + '.te.' + f, (m.te || {})[f], f === 'lesson');
    if (spans((m.te || {})[f]) !== spans(m[f])) bad('meme ' + m.id + '.te.' + f, '`code` is not the same as in the English');
    if (f !== 'lesson' && /`/.test(m[f] + (m.te || {})[f])) bad('meme ' + m.id + '.' + f, 'the big meme text shows its backticks; leave them out');
  }
}
/* a word in **bold** opens the meaning that counts in the skill of its card (glossFor() in app.js). So in one skill a word may have only one meaning */
const GLOSS = W.KV_GLOSS || [], gWords = g => [g.key].concat(g.aliases || []).map(k => String(k).toLowerCase()), gKeys = new Set(), boldIn = {}, twice = new Set();
for (const t of T.tracks) boldIn[t.id] = new Set(t.units.flatMap(u => u.cards).flatMap(c => [c.body, c.why]).flatMap(s => [...String(s || '').matchAll(/\*\*([^*]+)\*\*/g)].map(m => m[1].trim().toLowerCase())));
for (const g of GLOSS) {
  const w = 'glossary ' + g.key, known = g.only === undefined || Array.isArray(g.only) && g.only.length > 0 && g.only.every(s => trackIds.has(s));
  if (gKeys.has(g.key)) bad(w, 'duplicate key');
  gKeys.add(g.key);
  for (const f of ['term', 'def'].concat(g.te === undefined ? [] : 'te')) text(w + '.' + f, g[f]);      // a new meaning may be in English only
  if (String(g.def).length > 130) bad(w, 'the meaning has ' + g.def.length + ' characters; keep it to 130');
  if (!known) bad(w, '"only" must be a list of skills, like ["aws", "gcp"]');
  else if (![...g.only || trackIds].some(s => gWords(g).some(k => boldIn[s].has(k)))) bad(w, 'opens nowhere: none of its words is in **bold** on a card of its skills');
}
for (const sk of trackIds) {
  const seen = new Map();
  for (const g of GLOSS) if (!Array.isArray(g.only) || g.only.includes(sk)) for (const k of gWords(g)) {
    const pair = k + ' ' + seen.get(k) + ' ' + g.key; if (seen.has(k) && !twice.has(pair)) { twice.add(pair); bad('glossary ' + g.key, '"' + k + '" has also the meaning "' + seen.get(k) + '" in the skill ' + sk + '; use "only"'); }
    seen.set(k, g.key);
  }
}
let nIv = 0;
for (const sk of IV_SKILLS) {
  const qs = (W.KV_IV || {})[sk], seen = new Set();
  if (!Array.isArray(qs)) { bad('interview-' + sk + '.js', 'missing or empty'); continue; }
  for (const q of qs) {
    const w = 'interview ' + q.id, n = String(q.answer || '').split(/\s+/).filter(Boolean).length;
    nIv++;
    if (seen.has(q.id) || !String(q.id).startsWith(sk + '.')) bad(w, 'id must be unique and start with ' + sk + '.');
    seen.add(q.id);
    if (n < 40 || n > 100) bad(w, 'the answer has ' + n + ' words; keep it 40 to 100');
    if (!Array.isArray(q.points) || q.points.length < 3 || q.points.length > 5) bad(w, 'needs 3 to 5 points');
    for (const f of ['q', 'answer']) text(w + '.' + f, q[f]);
    if (q.code) shown(w, q.code, q.lang);
    if (ODD.test(JSON.stringify(q))) bad(w, 'invisible or look-alike character');
  }
}

/* 4b. the official page of every unit (links.js): an https address of the makers themselves, a name, and a real month if there is one */
const OFFICIAL = ('airflow.apache.org developer.hashicorp.com docs.ansible.com docs.aws.amazon.com docs.cloud.google.com docs.docker.com docs.getdbt.com docs.github.com docs.okd.io docs.podman.io ' +
  'docs.pytest.org docs.python.org docs.redhat.com docs.snowflake.com firewalld.org git-scm.com helm.sh kafka.apache.org kubernetes.io learn.microsoft.com manpages.ubuntu.com packaging.python.org ' +
  'pandas.pydata.org spark.apache.org sre.google ubuntu.com www.gnu.org www.postgresql.org www.redhat.com').split(' ');
const LINKS = W.KV_LINKS || {}, months = m => +m.slice(0, 4) * 12 + +m.slice(5), nowM = months(new Date().toISOString().slice(0, 7)), old = [];
try { JSON.parse(/=\s*(\{[\s\S]*\});\s*$/.exec(read('learn/daily/links.js'))[1]); } catch (e) { bad('links.js', 'must be readable as JSON (double quotes, no comma after the last line), because link_check.py reads it: ' + e.message); }
for (const id of unitIds) if (!LINKS[id]) bad('links.js', 'no official page for the unit ' + id);
for (const id of Object.keys(LINKS)) {
  const w = 'links.js ' + id, [who, page, url, month, more] = LINKS[id];
  if (!unitIds.has(id)) bad(w, 'there is no such unit');
  for (const [f, s] of [['who', who], ['page', page]]) { text(w + '.' + f, s); if (s !== String(s).trim() || /[`*↗<>]/.test(s)) bad(w + '.' + f, 'plain text only: ' + s); }
  if (('Official ' + who + ' page: ' + page).length > 70) bad(w, 'the link text is too long for a phone (70 characters at most)');
  let host = ''; try { const u = new URL(url); if (u.protocol === 'https:' && u.href === url) host = u.hostname; } catch (e) { /* host stays empty */ }
  if (!OFFICIAL.includes(host)) bad(w, 'not an official https address (add a new official site to OFFICIAL in check.js): ' + url);
  if (month !== undefined && (!/^20\d\d-(0[1-9]|1[0-2])$/.test(month) || months(month) > nowM) || more !== undefined) bad(w, "the month must look like 2026-12, not in the future, and be the last value: " + month);
  else if (month && nowM - months(month) >= 5) old.push(id + ' (' + month + ')');
}

/* 5. pages, links and ?v= versions (the same rule as learn/_src/stamp.py) */
const TEXT_EXT = /\.(js|css|html|json|webmanifest|svg|txt)$/, SITE = ['tokens.css', 'base.css', 'style.css', 'site.js'];
const md5 = b => crypto.createHash('md5').update(b).digest('hex').slice(0, 8);
const ver = rel => { let b = fs.readFileSync(at(rel)); if (TEXT_EXT.test(rel)) b = Buffer.from(b.toString('latin1').replace(/\r\n/g, '\n'), 'latin1'); return md5(b); };
const siteVer = md5(Buffer.concat(SITE.map(n => fs.readFileSync(at('assets/' + n)))));
const isFile = p => fs.existsSync(at(p)) && fs.statSync(at(p)).isFile();
const want = p => p.startsWith('/assets/') ? (p.split('/').length === 3 && SITE.includes(p.split('/')[2]) ? siteVer : null) : (isFile(p) ? ver(p) : null);
const exists = p => { p = decodeURI(p); return p.endsWith('/') ? isFile(p + 'index.html') : isFile(p) || isFile(p + '/index.html'); };
function stamps(where, src, re) {
  for (const m of src.matchAll(re)) {
    const v = want(m[1]);
    if (v && v !== m[2]) bad(where, m[1] + '?v=' + m[2] + ' is out of date (should be ' + v + '); run python learn/_src/stamp.py');
  }
}
const REF = /(\/(?:learn|assets)\/[A-Za-z0-9_./-]+?)\?v=([0-9A-Za-z]+)/g;
for (const pg of pages) {
  const html = read(pg);
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)[^"]*"/g)) if (!m[1].startsWith('//') && !exists(m[1])) bad(pg, 'links to a missing file ' + m[1]);
  stamps(pg, html, REF);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch (e) { bad(pg, 'the data for Google is not valid JSON: ' + e.message); }
  if (/^learn\/skills\/[^/]+\//.test(pg) && ((html.match(/<li data-ok>/g) || []).length !== 1 || (/<ul class="skopts">(.*?)<\/ul>/.exec(html) || ['', ''])[1].split('<li').length !== 5)) bad(pg, '"Try one question" needs 4 options and one right answer');
}
lessonFiles();
stamps('learn/daily/app.js', app, REF);
const ivv = (app.match(/IV_V = \{([^}]*)\}/) || [])[1] || '';
for (const sk of IV_SKILLS) {
  const m = new RegExp('\\b' + sk + ": '([0-9A-Za-z]+)'").exec(ivv), v = ver('/learn/daily/interview-' + sk + '.js');
  if (!m || m[1] !== v) bad('learn/daily/app.js IV_V.' + sk, 'out of date (should be ' + v + '); run python learn/_src/stamp.py');
}
const slugs = (src, name) => { const m = new RegExp(name + ' = \\{([^}]*)\\}').exec(src); return m ? (m[1].match(/[\w-]+/g) || []).join(' ') : name + ' not found'; };
if (slugs(app, 'SLUG') !== slugs(read('learn/_src/skills_info.py'), 'SLUG')) bad('learn/daily/app.js SLUG', 'is not the same list as in learn/_src/skills_info.py; shared links would lead to a missing page');
const sw = read('learn/sw.js');
if (!/var CACHE = 'kv-learn-\d+'/.test(sw)) bad('learn/sw.js', "the cache name must look like 'kv-learn-<n>'");
for (const list of ['PAGES', 'EXTRA']) {
  const m = new RegExp('var ' + list + ' = \\[([^\\]]*)\\]').exec(sw);
  if (!m) { bad('learn/sw.js', list + ' list not found'); continue; }
  for (const u of m[1].match(/'[^']+'/g) || []) if (!exists(u.slice(1, -1))) bad('learn/sw.js ' + list, 'missing ' + u);
}
/* web only (owner, 29 Dec 2026): the switch in sw.js and the texts must say the same */
const web = (/\bOFFLINE = (true|false);/.exec(sw) || [])[1];
if (!web) bad('learn/sw.js', 'the switch "OFFLINE = false;" is missing');
if (web === 'false') {
  const PROMISE = /works? offline|offline లో (?:కూడా )?పని|\binstall (?:the |this |our )?app\b|\bget the app\b|\bapp install\b|"display":\s*"(?!browser)\w+/i;
  for (const [where, text] of [...[...pages, 'learn/manifest.webmanifest'].map(f => [f, read(f)]), ['learn/daily or learn/common, a screen text', prog], ['te.js ui', Object.values(TE.ui || {}).join('\n')]]) {
    const m = PROMISE.exec(text); if (m) bad(where, 'says "' + m[0] + '", but Learn is on the web only (OFFLINE = false in learn/sw.js)');
  }
}
let prepick = ''; try { prepick = require('./prepick.js')(); } catch (e) { bad('learn/_src/prepick.js', e.message); }
if (!read('learn/daily/index.html').includes(prepick)) bad('learn/daily/index.html', 'the ready-made picker is out of date; run python learn/_src/stamp.py');
const hubN = (read('learn/index.html').match(/\b\d+(?= skills\b)/g) || []);
if (!hubN.length || hubN.some(n => +n !== T.tracks.length)) bad('learn/_src/body_hub.html', 'says ' + (hubN.join(', ') || 'nothing about the number of') + ' skills; there are ' + T.tracks.length);
if (/:hover/.test(read('learn/common/learn.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media \(hover: hover\) \{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, ''))) bad('learn/common/learn.css', 'a :hover rule is outside @media (hover: hover)');
finish();

/* the lesson files made by split.js: each is the current one, nothing of tracks.js and te.js is lost in them, and the page has the address of each */
function lessonFiles() {
  const DIR = 'learn/daily/lessons', here = fs.readdirSync(at(DIR)), box = { window: {} }; let made = {};
  try { made = require('./split.js').files(REPO); } catch (e) { return bad(DIR, e.message); }
  for (const n of here) if (!(n in made)) bad(DIR + '/' + n, 'does not belong here: nothing loads it; delete it');
  for (const n in made) if (!here.includes(n) || read(DIR + '/' + n).replace(/\r\n/g, '\n') !== made[n]) bad(DIR + '/' + n, 'is not the current one; run python learn/_src/stamp.py');

  vm.createContext(box); for (const n in made) vm.runInContext(made[n], box, { filename: n });
  const W = box.window, flat = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
  const same = (what, a, b) => { if (flat(a) !== flat(b)) bad(DIR, what + ' is not the same as in tracks.js or te.js: split.js loses or changes something'); };
  same('the list of skills', W.KV_TRACKS.tracks.map(t => [t.id, t.name, t.topic, t.blurb]), T.tracks.map(t => [t.id, t.name, t.topic, t.blurb])); same('the daily goal', W.KV_TRACKS.goal, T.goal);
  same('the Telugu of the screens', W.KV_TE, { tracks: TE.tracks, units: TE.units, ui: TE.ui });
  T.tracks.forEach((t, i) => {
    same(t.id + ', the list of units', W.KV_TRACKS.tracks[i].units.map(u => [u.id, u.title, u.since, [...u.c].map((x, n) => [u.id + '.' + (u.o ? u.o[n] : n + 1), W.KV_TRACKS.types[x]])]), t.units.map(u => [u.id, u.title, u.since, u.cards.map(c => [c.id, c.t])]));
    const all = t.units.flatMap(u => u.cards), en = W.KV_CARDS[t.id] || {}, te = (W.KV_CARDS_TE || {})[t.id] || {};
    same(t.id + ', the number of cards', [Object.keys(en).length, Object.keys(te).length], [all.length, all.filter(c => TE.cards[c.id]).length]);
    for (const c of all) { same(c.id, { id: c.id, topic: t.topic, ...en[c.id] }, c); same(c.id + ' in Telugu', te[c.id], TE.cards[c.id]); }
  });

  const html = read('learn/daily/index.html'), F = JSON.parse((/window\.kvFiles=(\{[^}]*\})/.exec(html) || ['', '{}'])[1]);
  const need = Object.keys(made).filter(n => n !== 'list.js').map(n => n.slice(0, -3)).sort().join(' ');
  if (Object.keys(F).sort().join(' ') !== need || Object.entries(F).some(([n, u]) => u.split('?')[0] !== '/' + DIR + '/' + n + '.js')) bad('learn/daily/index.html', 'kvFiles must have the address of every lesson file (compose.py); run python learn/_src/stamp.py');
  if (!html.includes('<script defer src="/' + DIR + '/list.js?v=')) bad('learn/daily/index.html', 'the list of units, lessons/list.js, is missing');
  if (/\/daily\/(?:tracks|te)\.js/.test(html)) bad('learn/daily/index.html', 'loads all lessons at once again (tracks.js or te.js); it should load lessons/list.js, and app.js the chosen skills');
}

function finish() {
  if (errs.length) {
    console.log('check.js found ' + errs.length + ' problem(s):\n- ' + errs.join('\n- '));
    process.exit(1);
  }
  console.log('check.js OK: ' + js.length + ' JS files, ' + ids.size + ' cards (' + (enOnly ? ids.size - enOnly + ' with Telugu, ' + enOnly + ' in English only' : 'all with Telugu') + '), ' + memeIds.size + ' memes, ' + GLOSS.length +
    ' word meanings, ' + nIv + ' interview questions, ' + Object.keys(LINKS).length + ' official pages, ' + pages.length + ' pages, links and versions');
  if (old.length) console.log('Reminder: compare the facts of these units with the official pages again (learn/_review/REVIEWER.md, section 6); 6 months after a check the feed stops showing its date: ' + old.join(', '));
  process.exit(0);
}
