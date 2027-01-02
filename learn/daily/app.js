/* Kramavriddhi Learn feed (Phase 1): pick skills, then learn them unit by unit
   (Basic -> Intermediate -> Advanced) in an Instagram-style feed with a daily goal and streak.
   Content: learn/daily/tracks.js and te.js; learn/_src/split.js makes the files in lessons/ from them. Plan and status: learn/_TRACKER.md */

/* ---------- lesson files (audit item 26, January 2027). lessons/list.js comes with the page: the names of all units and the kind of every card. The cards
   themselves come in one file for each skill, lessons/py.js, and their Telugu in lessons/py.te.js: a learner downloads only the skills they chose.
   The addresses with their versions stand in the page head (kvFiles). A page that a browser kept from before January 2027 has no such list and loads the whole
   tracks.js instead. That works too: its units already have their cards */
var kvGot = {};      /* name of a file: 1 = it is here; 0 = it did not arrive; functions = it is on its way, and they wait for it */
function kvFile(name) { return (window.kvFiles || {})[name] || '/learn/daily/' + name + '.js'; }
function kvWhole(t) { return t.units[0].c === undefined; }
function kvNames(t, te) { return kvWhole(t) ? [] : te && (window.kvFiles || {})[t.id + '.te'] ? [t.id, t.id + '.te'] : [t.id]; }      /* the files of one skill */
/* asks for files, each only once and up to three times when the network fails. Then comes then(names that did not arrive), at once when all are here already */
function kvLoad(names, then) {
  var left = 1, bad = [];
  function one() { if (!--left && then) then(bad); }
  names.forEach(function (name) {
    function here(ok) { if (!ok) bad.push(name); one(); }
    if (kvGot[name] === 1) return;
    left++;
    if (kvGot[name]) return kvGot[name].push(here);
    var waiting = kvGot[name] = [here];
    (function ask(n) {
      var s = document.createElement('script');
      function end(ok) { kvGot[name] = ok; waiting.forEach(function (f) { f(ok); }); }
      s.onload = function () { end(1); };
      s.onerror = function () { s.remove(); if (n < 3) setTimeout(function () { ask(n + 1); }, n * 1000); else end(0); };
      s.src = kvFile(name); document.head.appendChild(s);
    })(1);
  });
  one();
}
/* on a first visit the files come before sw.js is there: ask for them once more as soon as it is, so that it keeps them for the next visit.
   The browser has them already, so nothing is downloaded twice */
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('controllerchange', function () {
  Object.keys(kvGot).forEach(function (name) { if (kvGot[name] === 1) fetch(kvFile(name)).catch(function () {}); });
});
function kvSay(s) { return window.KV_TE && window.KV_TE.ui[s] || s; }      /* KV_TE is here only for a Telugu learner */
function kvTell(text) { var e = document.getElementById('srsay'); if (e) e.textContent = text; }      /* for a screen reader */
/* five seconds and no lessons yet: a grey page without a word looks frozen (UX expert, 2 Jan 2027) */
function kvSlow() {
  var e = document.querySelector('#feed .skel'), text = kvSay('Slow network. Still loading…');
  if (e) e.insertAdjacentHTML('beforeend', '<p>' + text + '</p>');
  kvTell(text);
}
/* a short text stands in the feed now: bring it to the screen when the learner was further down */
function kvTop(f) { if (f.getBoundingClientRect().top < 0) f.scrollIntoView(); }
/* the lessons did not arrive (bad network): say so plainly instead of a blank page (audit 7 Dec 2026, item 7). The skill list opens without lessons, so there is
   a way on, also when only one skill does not load */
function kvFail() {
  var f = document.getElementById('feed'), K = window.KVLearn, H = document.documentElement;
  if (window.KV_TE) { H.lang = 'te'; H.classList.add('lang-te'); }
  kvTell('');
  if (f) {
    f.innerHTML = '<section class="dcard loadfail" role="alert"><div class="dinner post"><h2 class="uh-title">' + kvSay('Lessons could not load') + '</h2><p>' + kvSay('Check your internet, then tap Reload. Your saved progress is safe.') + '</p>' +
      '<div class="introbtns"><button type="button" class="btn go" data-reload>' + kvSay('Reload') + '</button>' + (window.KV_TRACKS ? '<a class="btn ghost" href="/learn/daily/?pick=1">' + kvSay('Change skills') + '</a>' : '') + '</div></div></section>';
    f.querySelector('[data-reload]').addEventListener('click', function () { location.reload(); });
    kvTop(f);
  }
  if (K) K.track('load_fail', {});
}

function kvLearnMain() {
  'use strict';
  var K = window.KVLearn, T = window.KV_TRACKS;
  var STORE = 'kv-learn-feed', OLD_STORE = 'kv-learn-daily';
  /* ---------- language (Phase 8): English or Telugu; Telugu text comes from te.js */
  var LANG = (K.load(STORE, {}) || {}).lang === 'te' && window.KV_TE ? 'te' : 'en', UI = LANG === 'te' ? (window.KV_TE.ui || {}) : {};
  function tr(en, v) { var o = UI[en] || en; return v ? o.replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }) : o; }
  var TE = LANG === 'te' ? window.KV_TE : null;
  if (TE) { document.documentElement.lang = 'te'; document.documentElement.classList.add('lang-te'); }
  function inTelugu(c, x) {
    ['title', 'body', 'q', 'a', 'why'].forEach(function (k) { if (x[k]) c[k] = x[k]; });
    if (x.w) c.w = x.w;
    if (x.items) c.items = x.items;
    if (x.steps) c.steps = c.steps.map(function (b, i) { return [b[0], x.steps[i] || b[1]].concat(b.slice(2)); });
    if (x.extra && c.extra) c.extra = c.extra.map(function (b, i) { return [b[0], x.extra[i] || b[1]].concat(b.slice(2)); });
    c.te = 1;
  }
  function langSwitch(lang) {
    return '<div class="langsw" role="group" aria-label="Language / భాష"><button type="button" data-lang="en" aria-pressed="' + (lang === 'en') + '">English</button><button type="button" data-lang="te" lang="te" aria-pressed="' + (lang === 'te') + '">తెలుగు</button></div>';
  } /* langSwitch */
  var URL = 'https://kramavriddhi.com/learn/daily/';
  /* the public page of each skill: the same list as in learn/_src/skills_info.py (check.js compares them) */
  var SLUG = { py: 'python', az: 'azure-data-engineering', de: 'data-engineering', snow: 'snowflake', aws: 'aws', gcp: 'google-cloud', git: 'git', lx: 'linux', rh: 'red-hat',
    sql: 'sql', pbi: 'power-bi', dk: 'docker', k8s: 'kubernetes', ans: 'ansible', ops: 'devops-ci-cd' };
  /* where a shared text leads: about one skill, to the page of that skill (its preview names it; those pages are in English), else to the feed */
  function shareUrl(ids) { return LANG === 'te' ? URL + '?lang=te' : ids.length === 1 ? 'https://kramavriddhi.com/learn/skills/' + SLUG[ids[0]] + '/' : URL; }
  var DAY_MS = 86400000, FULL_DAY = T.goal || 6, GOAL = FULL_DAY;      /* GOAL: cards a day, 1, 3 or 6, the learner's own choice */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVEL = { b: tr('Basic'), i: tr('Intermediate'), a: tr('Advanced') };

  function dayNo(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS); }
  var today = dayNo(new Date());

  /* ---------- index the content: all skills, units and cards. Of a card only the id and the kind are known here; fill() adds the rest */
  var TR = Object.create(null), UNIT = Object.create(null), CARD = Object.create(null);   /* no inherited names: a link value like "constructor" finds nothing */
  T.tracks.forEach(function (t) {
    TR[t.id] = t; if (TE && TE.tracks[t.id]) t.blurb = TE.tracks[t.id].blurb;
    t.units.forEach(function (u, n) {
      u.track = t; UNIT[u.id] = u; u.n = n + 1; u.level = u.id.split('.')[1]; if (TE && TE.units[u.id]) u.title = TE.units[u.id];
      if (!u.cards) u.cards = u.c.split('').map(function (x, i) { return { id: u.id + '.' + (u.o ? u.o[i] : i + 1), t: T.types[x], topic: t.topic }; });
      /* show order inside a unit: explainer, practice, mini games, checkpoints (IDs stay as written) */
      var RANK = { learn: 0, pipe: 2, indent: 2, check: 3 };
      u.cards = u.cards.map(function (c, i) { return { c: c, i: i }; })
        .sort(function (a, b) { return ((RANK[a.c.t] === undefined ? 1 : RANK[a.c.t]) - (RANK[b.c.t] === undefined ? 1 : RANK[b.c.t])) || a.i - b.i; })
        .map(function (x) { return x.c; });
      u.cards.forEach(function (c, i) { c.unit = u; c.pos = i; CARD[c.id] = c; });
    });
  });
  /* the files of a skill are here: give its cards their text, once. false = not all are here. Without its Telugu only when that did not arrive */
  function fill(t) {
    var L = (window.KV_CARDS || {})[t.id], X = !TE ? {} : TE.cards || (window.KV_CARDS_TE || {})[t.id], whole = kvWhole(t);
    if (!X) { if (typeof kvGot[t.id + '.te'] !== 'number' && kvNames(t, TE).length > 1) return false; X = {}; }
    if (t.here || !L && !whole) return !!t.here;
    t.here = true;
    t.units.forEach(function (u) {
      if (!whole) u.cards = u.cards.filter(function (c) {
        var x = L[c.id], k;
        if (!x) { delete CARD[c.id]; if (st) delete st.review[c.id]; return false; }      /* the list and the file are from different days: a card without text stays away */
        for (k in x) c[k] = x[k];
        return true;
      });
      u.cards.forEach(function (c, i) { c.pos = i; if (X[c.id]) inTelugu(c, X[c.id]); });
      u.te = u.cards.length && u.cards.every(function (c) { return c.te; });
    });
    return true;
  }
  T.tracks.forEach(fill);
  /* the lessons of these skills are needed now. false: they are all here. true: they are on their way, then() comes after them. Meanwhile the grey placeholder of
     the page start shows, or, with slowly(), the screen stays as it is until that runs (five seconds). What the learner opens in the meantime stays (waitNo) */
  var waitNo = 0;
  function wait(ids, then, slowly) {
    var me = ++waitNo, miss = ids.map(function (id) { return TR[id]; }).filter(function (t) { return t && !fill(t); }), names = [], timers;
    if (!miss.length) return false;
    function after(ms, f) { return setTimeout(function () { if (me === waitNo) f(); }, ms); }
    miss.forEach(function (t) { names = names.concat(kvNames(t, TE)); });
    timers = [after(5000, slowly || kvSlow), after(20000, kvFail)];
    if (!slowly) timers.push(after(250, function () { feed.innerHTML = '<div class="skel" aria-hidden="true"><i></i><i></i></div>'; kvTop(feed); }));
    kvLoad(names, function () {
      timers.forEach(function (x) { clearTimeout(x); }); kvTell('');
      var all = miss.map(fill).every(Boolean);
      if (me === waitNo) { if (all) then(); else kvFail(); }
    });
    return true;
  }
  function early(id) { if (TR[id]) kvLoad(kvNames(TR[id], TE)); }      /* this skill is probably needed soon */

  /* ---------- saved progress is checked before use, and so is a backup file before restore (audit 7 Dec 2026, items 1-2):
     plain data only, numbers that are numbers, short strings, known skills. Free text (notes, names) is escaped where it is shown */
  function cleanState(s) {
    var N = K.num, BIG = 9e15, SKIP = /^(__proto__|constructor|prototype)$/;
    function walk(v, d, k) {
      if (typeof v === 'number') return isFinite(v) ? v : 0;
      if (typeof v === 'string') { v = v.slice(0, 2000); return k === 't' || k === 'name' ? v : v.replace(/[<>"'`&\\]/g, ''); }
      if (typeof v === 'boolean' || v === null) return v;
      if (typeof v !== 'object' || d > 6) return null;
      if (Array.isArray(v)) return v.slice(0, 2000).map(function (x) { return walk(x, d + 1, ''); });
      var o = {};
      Object.keys(v).slice(0, 20000).forEach(function (key) { if (key.length <= 80 && !SKIP.test(key)) o[key] = walk(v[key], d + 1, key); });
      return o;
    }
    function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
    function each(o, f) { o = obj(o); Object.keys(o).forEach(function (k) { var v = f(o[k], k); if (v === undefined) delete o[k]; else o[k] = v; }); return o; }
    function nums(o, keys, max) { keys.forEach(function (k) { if (o[k] !== undefined) o[k] = N(o[k], 0, max || BIG); }); return o; }
    function ids(a) { return (Array.isArray(a) ? a : []).filter(function (x) { return typeof x === 'string'; }).slice(0, 200); }
    s = obj(walk(s, 0, ''));
    s.tracks = ids(s.tracks).filter(function (id, i, a) { return TR[id] && a.indexOf(id) === i; });
    s.streak = nums(obj(s.streak), ['n', 'last']); s.streak.n = s.streak.n || 0; s.streak.last = s.streak.last || 0;
    nums(s, ['best', 'mastered', 'firstSeen', 'firstAns', 'drillDay', 'goalDays', 'remAsk']);
    if (s.goal !== 1 && s.goal !== 3) delete s.goal;                                        /* 6 cards a day unless the learner chose less */
    if (s.shield !== undefined) s.shield = N(s.shield, 0, 2);
    if (s.shUsed !== undefined) s.shUsed = nums(obj(s.shUsed), ['d', 'n', 'k']);
    ['rem', 'appAsk', 'shSeen'].forEach(function (k) { if (s[k]) s[k] = 1; else delete s[k]; });
    if (s.back !== undefined) s.back = nums(obj(s.back), ['d', 'a']);
    s.mix = each(s.mix, function (v) { v = obj(v); return { d: N(v.d, 0, BIG), n: N(v.n, 0, 99) }; });
    if (typeof s.cr !== 'number') delete s.cr; else s.cr = N(s.cr, 0, BIG);                 /* missing credits are worked out again below */
    s.done = each(s.done, function (v) { if (!v) return undefined; v = obj(v); v.ok = v.ok === undefined ? true : !!v.ok; return nums(v, ['d', 'tries']); });
    s.days = each(s.days, function (v, k) { return /^\d{1,7}$/.test(k) ? N(v, 0, 100000) : undefined; });
    s.review = each(s.review, function (v) { v = obj(v); return { due: N(v.due, 0, BIG), step: N(v.step, 0, 2) }; });
    s.notes = each(s.notes, function (v) { v = obj(v); var t = typeof v.t === 'string' ? v.t.slice(0, 600) : ''; return t ? { t: t, d: N(v.d, 0, BIG) } : undefined; });
    s.revealed = each(s.revealed, function (v) { return { d: N(obj(v).d, 0, BIG) }; });
    ['likes', 'saved', 'laughs'].forEach(function (k) { if (s[k] !== undefined) s[k] = each(s[k], function (v) { return v ? 1 : undefined; }); });
    ['drill', 'cleaned', 'cleanSkip'].forEach(function (k) { if (s[k] !== undefined) s[k] = each(s[k], function (v) { return N(v, 0, BIG); }); });
    if (s.gb !== undefined) s.gb = each(s.gb, function (v) { return nums(obj(v), ['p', 'l', 's']); });
    if (s.plumb !== undefined) s.plumb = each(s.plumb, function (v) { v = obj(v); v.s = (Array.isArray(v.s) ? v.s : []).slice(0, 50).map(function (x) { return N(x, 0, 3); }); return v; });
    if (s.chal !== undefined) s.chal = each(s.chal, function (v) {
      v = nums(obj(v), ['tries'], 99);
      ['best', 'last'].forEach(function (f) {
        if (!v[f] || typeof v[f] !== 'object' || Array.isArray(v[f])) { delete v[f]; return; }
        var b = nums(v[f], ['s'], 10); nums(b, ['ms', 'd', 't']); b.s = b.s || 0; b.ms = b.ms || 0; b.d = b.d || 0; b.t = b.t || 0;
        if (b.name !== undefined) b.name = String(b.name).slice(0, 40);
        if (b.wrong !== undefined) b.wrong = ids(b.wrong);
      });
      if (v.run) { var r = obj(v.run); v.run = Array.isArray(r.ids) && Array.isArray(r.wrong) ? { ids: ids(r.ids), i: N(r.i, 0, 99), right: N(r.right, 0, 10), ms: N(r.ms, 0, BIG), t: N(r.t, 0, 99), wrong: ids(r.wrong) } : null; }
      if (v.cr !== undefined) v.cr = obj(v.cr);
      return v;
    });
    if (s.iv !== undefined) {
      s.iv = nums(obj(s.iv), ['sessions', 'mocks', 'day']);
      s.iv.q = each(s.iv.q, function (v) { v = nums(obj(v), ['n', 'd', 'due']); v.r = N(v.r, 0, 2); v.box = N(v.box, 0, 3); return v; });
    }
    if (s.buddy !== undefined) {
      var b = s.buddy = obj(s.buddy);
      b.mode = /^(on|quiet|off)$/.test(b.mode) ? b.mode : 'on';
      if (b.name !== undefined) b.name = String(b.name).slice(0, 24);
      if (b.seen !== undefined) b.seen = obj(b.seen);
      if (b.badges !== undefined && b.badges !== null) b.badges = ids(b.badges);
      if (b.day !== undefined) b.day = nums(obj(b.day), ['d', 'n', 'tips', 'quiet']);
      if (b.chRem !== undefined) b.chRem = nums(obj(b.chRem), ['d', 'n']);
      nums(b, ['memeDay']); delete b.lastVisit;
    }
    if (typeof s.name === 'string') s.name = s.name.slice(0, 40); else delete s.name;
    if (!/^\d\d:\d\d$/.test(s.remTime)) delete s.remTime;
    if (s.lang !== 'te' && s.lang !== 'en') delete s.lang;
    if (s.memeSeen !== undefined) s.memeSeen = ids(s.memeSeen).slice(-40);
    return s;
  }

  /* ---------- saved progress (on this phone only) */
  var st = K.load(STORE, null);
  if (!st || typeof st !== 'object' || !st.done) {
    st = { tracks: [], done: {}, likes: {}, saved: {}, streak: { n: 0, last: 0 }, best: 0, days: {}, lang: st && st.lang };
    var old = K.load(OLD_STORE, null);          /* keep the streak from the day-based feed (Day 1 = 12 Nov 2026) */
    if (old && old.streak && old.streak.last) {
      st.streak = { n: old.streak.n || 0, last: Date.UTC(2026, 10, 12) / DAY_MS + old.streak.last - 1 };
      st.best = old.best || 0;
    }
  }
  st = cleanState(st);
  ['done', 'likes', 'saved', 'days', 'review', 'notes', 'mix'].forEach(function (k) { st[k] = st[k] || {}; });
  st.tracks = (st.tracks || []).filter(function (id) { return TR[id]; });
  st.mastered = st.mastered || 0;
  /* credits (🪙): earned by answering, spent to see a hint or the solution. Start with 10, plus 1 for every card already answered right */
  var COST = { hint: 1, reveal: 3 };
  if (typeof st.cr !== 'number') st.cr = 10 + Object.keys(st.done).filter(function (id) { var d = st.done[id]; return d && d.ok && !d.skip && CARD[id] && CARD[id].t !== 'learn'; }).length;
  st.revealed = st.revealed || {};
  var earned = {};
  st.streak = st.streak && typeof st.streak === 'object' ? st.streak : { n: 0, last: 0 }; st.best = st.best || 0;
  if (st.goal === 1 || st.goal === 3) GOAL = st.goal;

  /* ---------- spaced review: a missed card comes back after 1 day, then 3, then 7; right 3 times = mastered */
  var GAPS = [1, 3, 7], MAX_REVIEWS = 10;
  if (!st.reviewSeeded) {          /* cards missed before reviews existed are due today */
    Object.keys(st.done).forEach(function (id) { var d = st.done[id]; if (d && d.ok === false && !d.skip && CARD[id] && !st.review[id]) st.review[id] = { due: today, step: 0 }; });
    st.reviewSeeded = 1;
    K.save(STORE, st);
  }
  Object.keys(st.review).forEach(function (id) { if (!CARD[id]) delete st.review[id]; });
  function dueReviews() {
    return Object.keys(st.review).filter(function (id) { return st.review[id].due <= today && st.tracks.indexOf(CARD[id].unit.track.id) >= 0; })
      .sort(function (a, b) { return st.review[a].due - st.review[b].due || (a < b ? -1 : 1); }).slice(0, MAX_REVIEWS).map(function (id) { return CARD[id]; });
  }
  function scheduleMiss(id) { st.review[id] = { due: today + GAPS[0], step: 0 }; }
  function reviewAnswer(id, ok) {
    var r = st.review[id] || { step: 0 };
    K.track('review_answer', { ok: ok ? 1 : 0, step: r.step + 1 });
    if (!ok) { st.review[id] = { due: today + GAPS[0], step: 0 }; return '<p class="revnote">' + tr('🔁 It will come back tomorrow. Read the explanation once more.') + '</p>'; }
    if (r.step + 1 >= GAPS.length) { delete st.review[id]; st.mastered++; budSay('mastered:' + id, tr('Mastered! That card will not come back.'), { prio: 3, anim: 'happy' }); return '<p class="revnote">' + tr('🏅 Mastered! You got it right 3 reviews in a row, so it will not come back.') + '</p>'; }
    st.review[id] = { due: today + GAPS[r.step + 1], step: r.step + 1 };
    return '<p class="revnote">' + tr('🔁 Well remembered. Next review in {n} days.', { n: GAPS[r.step + 1] }) + '</p>';
  }
  /* ---------- mixed practice (audit Batch 5, 23 Dec 2026): a question answered right comes back after 7, 21 and 45 days, between the new cards.
     st.mix[card id] = { d: the day it came back last, n: how often it was right }. After a wrong answer (n: 0) it belongs to the reviews, until it is mastered there */
  var MIX_GAPS = [7, 21, 45], MIX_A_DAY = 2, MIX_TYPES = { choice: 1, check: 1, output: 1, bug: 1 };
  function mixAnswer(id, ok) {
    var n = (st.mix[id] || { n: 0 }).n;
    K.track('mix_answer', { ok: ok ? 1 : 0, step: n + 1 });
    st.mix[id] = { d: today, n: ok ? n + 1 : 0 };
    if (!ok) scheduleMiss(id);
    return '<p class="revnote">' + tr(ok ? '🔀 Still in your memory.' : '🔀 We will show it again tomorrow.') + '</p>';
  }
  /* the questions for now. Two a day at most, the longest forgotten first and from different units, and none on a day with 4 or more reviews.
     Someone who finished every unit gets as many as today's goal needs, so the streak can go on */
  function mixCards(dueN) {
    var over = !st.tracks.some(function (id) { return nextUnit(TR[id]); }), had = Object.keys(st.mix).filter(function (id) { return st.mix[id].d === today; }).length;
    var want = over ? GOAL - todayCount() - dueN : dueN < 4 ? MIX_A_DAY - had : 0, out = [], units = {};
    if (want <= 0) return out;
    function last(c) { return st.mix[c.id] ? st.mix[c.id].d : st.done[c.id].d || 0; }
    function wait(c) { return last(c) + MIX_GAPS[Math.min((st.mix[c.id] || { n: 0 }).n, 2)] - today; }
    var pool = chosenCards(function (c) {
      var d = st.done[c.id], m = st.mix[c.id];
      return MIX_TYPES[c.t] && d && d.ok && !d.skip && !st.review[c.id] && (!m || m.n) && last(c) < today && (over || wait(c) <= 0) && unitDone(c.unit);
    }).map(function (c) { return { c: c, w: wait(c), r: (c.id.charCodeAt(c.id.length - 1) * 7 + c.unit.n * 13 + today * 31) % 97 }; })
      .sort(function (a, b) { return a.w - b.w || a.r - b.r || (a.c.id < b.c.id ? -1 : 1); }).map(function (x) { return x.c; });
    [1, 0].forEach(function (fresh) {                                /* first one question from each unit, then the rest */
      pool.forEach(function (c) { if (out.length < want && out.indexOf(c) < 0 && !(fresh && units[c.unit.id])) { out.push(c); units[c.unit.id] = 1; } });
    });
    return out;
  }
  function reviewsOn(day) { return Object.keys(st.review).filter(function (id) { return st.review[id].due === day && st.tracks.indexOf(CARD[id].unit.track.id) >= 0; }).length; }
  function save() { K.save(STORE, st); }
  /* who is driving: a finger or a mouse, or a keyboard or screen reader? Focus moves by itself only for the second group. On a phone it
     drew a ring round answer A after every Next, which looked like a tap that did nothing (audit item 18).
     A screen reader's tap arrives as a pointer without a size or without pressure */
  var byTouch = false, handAt = 0;                                      /* handAt: when a finger, the wheel or a key was used last */
  ['pointerdown', 'wheel', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { handAt = Date.now(); }, { passive: true, capture: true }); });
  document.addEventListener('pointerdown', function (e) { byTouch = !(e.width === 0 && e.height === 0) && !(e.pointerType === 'mouse' && !e.pressure); }, { passive: true, capture: true });
  document.addEventListener('keydown', function () { byTouch = false; }, { passive: true, capture: true });
  function focusSoon(el, ms) {
    if (!el || byTouch) return;
    setTimeout(function () {
      if (!el.isConnected || byTouch) return;
      if (!el.matches('button, a[href], input, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }, ms);
  }
  function streakNow() { return st.streak.last >= today - 1 ? st.streak.n : 0; }
  function todayCount() { return st.days[today] || 0; }

  /* ---------- daily goal and streak shields (audit Batch 5, 23 Dec 2026)
     A shield keeps the streak when a day is missed, by itself. Everybody starts with one and gets one more for every 7 days in a row, two at most.
     st.streak.last is the last day that counts; st.shUsed = { d: the day shields were used, n: the streak they kept, k: how many } */
  var BONUS = { 1: 1, 3: 3 };
  function shields() { return st.shield === undefined ? 1 : st.shield; }
  function goalDays() {      /* how many days the goal was reached so far */
    return st.goalDays === undefined ? Object.keys(st.days).filter(function (d) { return +d < today && st.days[d] >= FULL_DAY; }).length : st.goalDays;
  }
  /* when the app starts and when a new day begins. More missed days than shields: the streak ends, but the shields stay */
  function keepStreak() {
    var s = st.streak, missed = today - 1 - s.last;
    if (!s.n || !s.last) return;
    if (missed < -2) { s.last = today - 1; return save(); }                /* the phone's clock was far ahead then: the streak simply goes on */
    if (missed <= 0 || missed > shields()) return;                        /* also when the date went back by a day: nothing happens */
    st.shield = shields() - missed; s.last = today - 1; st.shUsed = { d: today, n: s.n, k: missed };
    save(); K.track('shield_used', { streak: s.n });
  }
  /* today's goal is reached: the streak grows. Returns the bonus credits, once a day, otherwise 0 */
  var newShield = false;
  function countGoal() {
    var s = st.streak;
    if (todayCount() < GOAL || s.last >= today) return 0;
    st.goalDays = goalDays() + 1;
    s.n = s.last === today - 1 ? s.n + 1 : 1; s.last = today;
    st.best = Math.max(st.best || 0, s.n);
    newShield = s.n % 7 === 0 && shields() < 2;
    if (newShield) st.shield = shields() + 1;
    K.track('daily_goal', { streak: s.n, goal: GOAL });
    return BONUS[GOAL] || 5;
  }
  /* one more card (or game break) done today */
  function bumpDay() { st.days[today] = todayCount() + 1; return countGoal(); }
  function isDone(c) { return !!st.done[c.id]; }
  function live(u) { return u.cards.length > 0; }
  function unitDone(u) { return live(u) && u.cards.every(isDone); }
  function liveUnits(t) { return t.units.filter(live); }
  /* the units still to do, in teaching order. A unit that we added later (u.since, the day it went live) waits until the learner has finished the unit they are in the middle of */
  function openUnits(t) {
    var a = t.units.filter(function (u) { return live(u) && !unitDone(u); }), on = a.filter(function (u) { return !u.since; })[0];
    return on && isDone(on.cards[0]) ? [on].concat(a.filter(function (u) { return u !== on; })) : a;
  }
  function nextUnit(t) { return openUnits(t)[0] || null; }

  var feed = document.getElementById('feed'), pill = document.getElementById('pill');
  var TYPE = { learn: tr('Learn'), output: tr('What does it print?'), choice: tr('Pick the right answer'), order: tr('Tap in the right order'), bug: tr('Find the line with the bug'),
    pipe: tr('Mini game · Build the pipeline'), indent: tr('Mini game · Fix the indentation'), cmd: tr('Mini game · Build the command'), check: tr('Checkpoint') };
  var testing = {};   /* unit id -> true while someone is trying to test out of it */
  var KW = /^(def|return|if|elif|else|for|in|and|or|not|while|break|try|except|with|as|True|False|None)$/;

  /* where to learn more, per topic */
  var ACADEMY = { href: 'https://nagendrababuedru.github.io/DevOps/', label: 'DevOps Academy: free labs and interview questions', ext: 1 };
  var COURSE = { href: '/courses/azure-data-engineering/', label: 'Free Azure Data Engineering course (Kramavriddhi)' };
  var TOPIC = {
    python: { ab: 'Py', own: { href: '/learn/python/', label: 'Python games on Kramavriddhi' }, docs: { href: 'https://docs.python.org/3/tutorial/', label: 'Official Python tutorial (python.org)', ext: 1 } },
    azure: { ab: 'Az', own: COURSE, docs: { href: 'https://learn.microsoft.com/en-us/training/azure/', label: 'Microsoft Learn: free Azure training', ext: 1 } },
    data: { ab: 'Da', own: COURSE, docs: { href: 'https://learn.microsoft.com/en-us/azure/databricks/lakehouse/medallion', label: 'Microsoft Learn: medallion architecture', ext: 1 } },
    sql: { ab: 'SQL', own: COURSE, docs: { href: 'https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql', label: 'Microsoft Learn: the SELECT statement', ext: 1 } },
    git: { ab: 'Git', own: ACADEMY, docs: { href: 'https://git-scm.com/book/en/v2', label: 'Pro Git book, free (git-scm.com)', ext: 1 } },
    linux: { ab: '$_', own: ACADEMY, docs: { href: 'https://ubuntu.com/tutorials/command-line-for-beginners', label: 'Ubuntu: command line for beginners', ext: 1 } },
    ansible: { ab: 'A', own: ACADEMY, docs: { href: 'https://docs.ansible.com/ansible/latest/getting_started/index.html', label: 'Ansible docs: getting started', ext: 1 } },
    docker: { ab: 'Dk', own: ACADEMY, docs: { href: 'https://docs.docker.com/get-started/', label: 'Docker docs: get started', ext: 1 } },
    kubernetes: { ab: 'K8s', own: ACADEMY, docs: { href: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', label: 'Kubernetes basics (kubernetes.io)', ext: 1 } },
    powerbi: { ab: 'BI', own: { href: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi', label: 'Microsoft Learn: free Power BI training', ext: 1 }, docs: { href: 'https://learn.microsoft.com/en-us/power-bi/fundamentals/power-bi-overview', label: 'Microsoft Learn: what is Power BI?', ext: 1 } },
    dataeng: { ab: 'DE', own: COURSE, docs: { href: 'https://airflow.apache.org/docs/apache-airflow/stable/index.html', label: 'Apache Airflow docs (pipelines and scheduling)', ext: 1 } },
    snowflake: { ab: 'Sn', own: { href: 'https://docs.snowflake.com/en/user-guide-getting-started', label: 'Snowflake docs: getting started', ext: 1 }, docs: { href: 'https://docs.snowflake.com/en/sql-reference', label: 'Snowflake SQL reference', ext: 1 } },
    aws: { ab: 'AWS', own: { href: 'https://skillbuilder.aws/', label: 'AWS Skill Builder: free AWS courses', ext: 1 }, docs: { href: 'https://docs.aws.amazon.com/', label: 'AWS documentation', ext: 1 } },
    gcp: { ab: 'GC', own: { href: 'https://cloud.google.com/learn/training', label: 'Google Cloud training', ext: 1 }, docs: { href: 'https://cloud.google.com/docs', label: 'Google Cloud documentation', ext: 1 } },
    redhat: { ab: 'RH', own: ACADEMY, docs: { href: 'https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/', label: 'Red Hat Enterprise Linux docs', ext: 1 } },
    devops: { ab: 'Ops', own: ACADEMY, docs: { href: 'https://learn.microsoft.com/en-us/devops/what-is-devops', label: 'Microsoft Learn: what is DevOps?', ext: 1 } }
  };
  function tkey(topic) { return String(topic).toLowerCase(); }
  function topicOf(c) { return TOPIC[tkey(c.topic)] || TOPIC.devops; }
  /* first the official page of the card's unit (links.js, audit item 14), on a game card after the full game; then our course; without that file, the general pages of the topic */
  function learnLinks(c) {
    var t = topicOf(c), p = (window.KV_LINKS || {})[c.unit.id], out = [];
    if (c.t === 'pipe' && (c.topic === 'Azure' || c.topic === 'Data')) out.push({ href: '/learn/devops/azure-data-pipeline/', label: 'Play the full game: Build the Data Pipeline' });
    if (c.t === 'indent' && (c.step !== 2 || c.topic === 'Ansible')) out.push(c.step === 2 ?{ href: '/learn/devops/ansible-fix-the-playbook/', label: 'Play the full game: Fix the Playbook' } : { href: '/learn/python/fix-the-code/', label: 'Play the full game: Fix the Code' });
    if (p) out.push({ href: p[2], label: tr('Official {who} page: {page}', { who: p[0], page: p[1] }), ext: 1, note: factsChecked(p[3]) });
    out.push(t.own);
    if (c.topic === 'Ansible' && c.t !== 'indent') out.push({ href: '/learn/devops/ansible-fix-the-playbook/', label: 'Play Fix the Playbook (Ansible game)' });
    if (!p) out.push(t.docs);
    return out;
  }
  /* '2026-12' -> "We checked this card: Dec 2026"; nothing after more than 6 months, because facts may have changed since */
  function factsChecked(m) {
    var p = String(m || '').split('-'), now = new Date(today * DAY_MS);
    if (p.length < 2 || (now.getUTCFullYear() - p[0]) * 12 + now.getUTCMonth() + 1 - p[1] > 6) return '';
    try { return tr('We checked this card: {month}', { month: monthName(new Date(Date.UTC(p[0], p[1] - 1, 1))) + '\u00A0' + p[0] }); } catch (e) { return ''; }
  }
  /* made when the box opens: links.js arrives after the first card */
  function learnBox(c) {
    return '<p>' + tr('Read and practise more:') + '</p><ul>' + learnLinks(c).map(function (l) {
      return '<li><a href="' + K.esc(l.href) + '"' + (l.ext ? ' target="_blank" rel="noopener"' : '') + '>' + K.esc(tr(l.label)) + (l.ext ? '&nbsp;↗' : '') + '</a>' + (l.note ? '<span class="lnote">' + K.esc(l.note) + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  var ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.5 3 10 14.5M21.5 3l-7 18-4.5-6.5L3 10z"/></svg>',
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.5-6 4.5z"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.6c0 4.4-3.8 7.9-8.5 7.9-1.3 0-2.6-.3-3.7-.8L3.5 20l1.4-3.7c-.9-1.3-1.4-2.9-1.4-4.6C3.5 7.2 7.3 3.7 12 3.7s8.5 3.5 8.5 7.9z"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.2-4 4.2-6 8-6s6.8 2 8 6"/></svg>',
    reels: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M3.5 8.5h17M8 3.5l3 5M13.5 3.5l3 5M10.5 12v5l4.3-2.5z"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5c3-1.3 6-1.3 9 .8 3-2.1 6-2.1 9-.8v14c-3-1.3-6-1.3-9 .8-3-2.1-6-2.1-9-.8zM12 6.3v14"/></svg>',
    say: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5l5 4.5V5l-5 4.5zM16 9.2a4.2 4.2 0 0 1 0 5.6M18.6 6.6a7.8 7.8 0 0 1 0 10.8"/></svg>',
    hush: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg>',
    logo: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 24h6v-5h6v-5h6V8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- code display */
  function hlPy(text) {
    var re = /(#.*$)|("[^"]*"|'[^']*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g, m, s = '';
    while ((m = re.exec(text))) {
      if (m[1]) s += '<span class="d">' + K.esc(m[1]) + '</span>';
      else if (m[2]) s += '<span class="v">' + K.esc(m[2]) + '</span>';
      else if (m[3]) s += '<span class="b">' + m[3] + '</span>';
      else if (m[4]) s += KW.test(m[4]) ? '<span class="k">' + m[4] + '</span>' : text.charAt(re.lastIndex) === '(' ? '<span class="fn">' + m[4] + '</span>' : K.esc(m[4]);
      else s += K.esc(m[0]);
    }
    return s;
  }
  function hlYaml(text) {
    var m0 = /^(\s*)(- )?([^:]+):(.*)$/.exec(text);
    if (!m0) return K.esc(text);
    return m0[1] + (m0[2] ? '<span class="d">- </span>' : '') + '<span class="k">' + K.esc(m0[3]) + '</span>:' + (m0[4] ? '<span class="v">' + K.esc(m0[4]) + '</span>' : '');
  }
  function hlPlain(text) {   /* dim a # comment; split first and escape after, or a quote would show as its code */
    var m = /^(.*?(?:^|\s))(#.*)$/.exec(text);
    return m ? K.esc(m[1]) + '<span class="d">' + K.esc(m[2]) + '</span>' : K.esc(text);
  }
  function hlLine(l, lang) { return lang === 'yaml' || lang === 'k8s' || lang === 'ci' || lang === 'compose' ? hlYaml(l) : lang === 'python' || !lang ? hlPy(l) : hlPlain(l); }
  function stdQ(c) { return (c.t === 'output' || c.t === 'check') && !!c.code && !c.q; }
  function stdText(c) { return tr(c.lang === 'sql' ? 'What does it return?' : 'What does it print?'); }
  function plain(s) { return String(s).replace(/`|\*\*/g, ''); }   /* for questions only: code may need its ** and ` */
  /* answer options show no backticks. `code` inside a sentence gets a light box, but not when only one option has some or only the answer
     has none: the look would point at one option (audit Batch 3). raw: 1 on a card keeps the ` because they are part of the code (az.a.14.7) */
  function optBare(c, o) { return c.raw ? String(o) : String(o).replace(/`/g, ''); }
  function optBoxed(c) {
    var part = function (o) { return /`/.test(o) && !/^`[^`]+`$/.test(o); }, a = part(c.a), n = c.w.filter(part).length;
    return !c.raw && (a ? n > 0 : n > 1 && n < c.w.length);
  }
  function optHtml(c, o, boxed) { return boxed ? K.keep(K.esc(o)).replace(/`([^`]+)`/g, '<code>$1</code>') : K.keep(K.esc(optBare(c, o))); }
  var FILE = { python: 'main.py', yaml: 'site.yml', ini: 'inventory.ini', sql: 'query.sql', shell: 'terminal', docker: 'Dockerfile', k8s: 'deployment.yaml', ci: '.github/workflows/ci.yml', compose: 'compose.yaml', hcl: 'main.tf' };
  function codeBlock(lines, asButtons, lang) {
    var file = lang && lang !== 'python' && FILE[lang];
    var copy = asButtons ? '' : '<button type="button" class="cpbtn" data-copy="' + K.esc(lines.join('\n')) + '" aria-label="' + K.esc(tr('Copy this code')) + '">' + tr('⧉ Copy') + '</button>';
    if (copy && !file) copy = copy.replace('class="cpbtn"', 'class="cpbtn float"');
    return '<div class="editor dcode' + (copy && !file ? ' hascp' : '') + '">' + (file || asButtons ? '<div class="ed-bar">' + (file ? '<span class="file">' + FILE[lang] + '</span>' : '<span></span>') + (asButtons ? '<span class="taphint">👆 ' + tr('Tap the line with the bug') + '</span>' : '') + (file ? copy : '') + '</div>' : (copy || '')) + (asButtons
      ? '<ol class="bug-lines">' + lines.map(function (l, n) {
          return '<li><button type="button" class="bugline" data-line="' + n + '"><span class="num" aria-hidden="true">' + (n + 1) + '</span><span class="src">' + hlLine(l, lang) + '</span></button></li>';
        }).join('') + '</ol>'
      : '<pre class="snippet"' + (copy && !file ? ' style="--len:' + lines[0].length + '"' : '') + '>' + lines.map(function (l, n) { return '<span class="num" aria-hidden="true">' + (n + 1) + '</span>' + hlLine(l, lang); }).join('\n') + '</pre>') + '</div>';
  }
  function shuffleDiff(items) {
    var a = items, tries = 0;
    do { a = K.shuffle(items); tries++; } while (tries < 20 && a.join('\u0001') === items.join('\u0001'));
    return a;
  }

  /* =====================================================================
     1. Skill picker
     ===================================================================== */
  var FIRST = 'py';      /* the one-tap start */
  /* the picker's HTML. learn/_src/prepick.js runs this same function when the pages are built and puts the result into the page, so a new visitor
     sees the skills before the lesson file has arrived. It may use only its arguments: x = { tracks, first, tr, esc, tkey, ab, langSwitch } */
  function pickerHtml(chosen, x) {
    var tr = x.tr, esc = x.esc, popular = ['py', 'sql', 'az', 'aws', 'git'];      /* shown first; the feed keeps the order of tracks.js */
    function find(id) { return x.tracks.filter(function (t) { return t.id === id; })[0]; }
    function skillBtn(t) {
      var lv = t.units.filter(function (u) { return u.cards.length > 0; }), nc = lv.reduce(function (a, u) { return a + u.cards.length; }, 0);
      return '<button type="button" class="skill t-' + x.tkey(t.topic) + '" data-track="' + t.id + '" aria-pressed="' + (chosen.indexOf(t.id) >= 0) + '">' +
        '<span class="pav" aria-hidden="true">' + esc(x.ab(t)) + '</span>' +
        '<span class="sk-txt"><strong>' + esc(t.name) + ' <em class="skpill">' + tr('{m} units · {c} cards', { m: lv.length, c: nc }) + '</em></strong><span>' + esc(t.blurb) + '</span></span>' +
        '<span class="sk-tick" aria-hidden="true"></span></button>';
    }
    function group(title, list) { return '<h2 class="skh">' + tr(title) + '</h2><div class="skills" role="group" aria-label="' + esc(tr(title)) + '">' + list.map(skillBtn).join('') + '</div>'; }
    var pop = popular.map(find).filter(Boolean), rest = x.tracks.filter(function (t) { return pop.indexOf(t) < 0; }), first = find(x.first);
    return '<section class="dcard picker" aria-label="' + esc(tr('What do you want to learn?')) + '"><div class="dinner post profile">' +
      '<h1>' + tr('What do you want to learn?') + '</h1>' +
      '<p class="pbio">' + tr('Pick one or more skills. Your feed teaches them step by step: <strong>Basic → Intermediate → Advanced</strong>. You can change this any time.') + '</p>' + x.langSwitch +
      (chosen.length || !first ? '' : '<button type="button" class="qstart t-' + x.tkey(first.topic) + '" id="pick-first"><span class="pav" aria-hidden="true">' + esc(x.ab(first)) + '</span>' +
        '<span class="qs-txt"><strong>' + tr('Not sure? Start with {s}', { s: esc(first.name) }) + '</strong><span>' + tr('One tap. No experience needed.') + '</span></span><span class="qs-go" aria-hidden="true">→</span></button>') +
      group('Popular skills', pop) + group('More skills', rest) +
      '<button type="button" class="btn go" id="pick-go"' + (chosen.length ? '' : ' hidden') + '>' + (chosen.length ? tr('Start learning ({n}) ↓', { n: chosen.length }) : tr('Pick at least one skill')) + '</button>' +
      '</div></section>';
  } /* pickerHtml */
  function renderPicker() {
    waitNo++; if (window.KVBuddy) window.KVBuddy.setInert(true);
    var chosen = st.tracks.slice();
    pill.hidden = true;
    feed.innerHTML = pickerHtml(chosen, { tracks: T.tracks, first: FIRST, tr: tr, esc: K.esc, tkey: tkey, langSwitch: langSwitch(LANG), ab: function (t) { return (TOPIC[tkey(t.topic)] || TOPIC.devops).ab; } });
    var go = document.getElementById('pick-go'), quick = document.getElementById('pick-first'), line = quick && quick.querySelector('.qs-txt span'), oneTap = line && line.textContent;
    var picker = feed.querySelector('.picker');
    (chosen.length ? chosen : [FIRST]).forEach(early);      /* before the memes and games: "Start learning" should open the lessons at once */
    if (quick) quick.addEventListener('click', function () {      /* keeps a skill that was ticked before */
      if (chosen.indexOf(FIRST) < 0) { chosen.push(FIRST); picker.querySelector('[data-track="' + FIRST + '"]').setAttribute('aria-pressed', true); }
      start(1);
    });
    picker.addEventListener('click', function (e) {
      var b = e.target.closest('.skill'); if (!b || b.closest('.waiting')) return;
      var id = b.getAttribute('data-track'), i = chosen.indexOf(id);
      if (picker.querySelector('.wait')) {      /* a start that still waits for its lessons is taken back */
        waitNo++; kvTell(''); picker.querySelector('.wait').classList.remove('wait'); if (line) line.textContent = oneTap;
      }
      if (i >= 0) chosen.splice(i, 1); else { chosen.push(id); early(id); }
      b.setAttribute('aria-pressed', i < 0);
      go.hidden = !chosen.length;
      go.textContent = chosen.length ? tr('Start learning ({n}) ↓', { n: chosen.length }) : tr('Pick at least one skill');
    });
    go.addEventListener('click', function () { start(0); });
    function start(quickStart) {
      if (picker.classList.contains('waiting')) return;
      st.tracks = T.tracks.map(function (t) { return t.id; }).filter(function (id) { return chosen.indexOf(id) >= 0; });
      save();
      K.track('track_select', { tracks: st.tracks.join(','), quick: quickStart });
      if (location.search) history.replaceState(null, '', location.pathname + (/card=/.test(location.hash) ? location.hash : ''));
      var b = quickStart ? quick : go;
      function say(text) { (quickStart ? line : go).textContent = text; kvTell(text); }
      /* no more taps for five seconds; on a slow network the list opens again, so nobody is stuck with a wrong choice */
      if (!wait(st.tracks, function () { renderFeed(true); }, function () { picker.classList.remove('waiting'); say(tr('Slow network. Still loading…')); })) return renderFeed(true);
      b.style.minHeight = b.offsetHeight + 'px'; b.classList.add('wait'); picker.classList.add('waiting'); say(tr('Starting…'));
    }
  }

  /* =====================================================================
     2. The feed: units from the chosen skills, in order, taking turns
     ===================================================================== */
  var feedCards = [], feedModes = [], reviewNote = {}, queue = [], qi = 0, tries = {}, started = false;
  var gbs = [], sinceBreak = 0, sinceMeme = 0, sinceMix = 0, mixQ = [];
  var laterIn = false, gaps = [];      /* memes, games and the glossary arrive after the first card; gaps: [card number, 'game' | 'meme'] still to fill */

  function buildQueue() {
    var lists = st.tracks.map(function (id) { return openUnits(TR[id]); });
    var q = [], more = true, k = 0;
    while (more) { more = false; lists.forEach(function (l) { if (l[k]) { q.push(l[k]); more = true; } }); k++; }
    return q;
  }

  function renderFeed(scroll) {
    var hm = /card=([\w.]+)/.exec(location.hash), shared = hm && CARD[hm[1]];
    if (wait(st.tracks.concat(shared ? shared.unit.track.id : []), function () { renderFeed(scroll); })) return;
    pill.hidden = false;
    if (/[?&](profile=1|challenge=|interview=)/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
    feedCards = []; feedModes = []; reviewNote = {}; tries = {};
    gbs.forEach(function (g) { if (g.timer) clearInterval(g.timer); }); gbs = []; sinceBreak = 0; sinceMeme = 0; sinceMix = 0; gaps = [];
    queue = buildQueue(); qi = 0;
    var html = intro();
    var mine = shared && (st.revealed[shared.id] || st.notes[shared.id] || st.saved[shared.id]);      /* opened from the learner's own lists: no friend */
    if (shared) html += '<section class="dcard sharedhead" aria-label="' + (mine ? 'Your card' : 'Shared card') + '"><p class="kicker">' + tr(mine ? 'Your card' : 'Shared with you') + '</p>' +      /* the card right below already names its skill and unit */
      (mine ? '' : '<p class="small"><span class="notreels">' + tr('A friend shared this card. You can keep learning below, or pick other skills.') + '</span><span class="inreels">' + tr('A friend shared this card. Swipe up to keep learning, or pick other skills.') + '</span></p>') + '<a class="btn ghost shpick" href="?pick=1" data-pick>' + tr('Change skills') + '</a></section>' + cardHtml(shared);
    var due = dueReviews();
    if (due.length) {
      html += '<section class="dcard reviewhead" aria-label="Review time"><div class="dinner post">' +
        '<p class="kicker">' + tr('🔁 Review time') + '</p><h2 class="uh-title">' + tr(due.length > 1 ? '{n} cards to review' : '1 card to review', { n: due.length }) + '</h2>' +
        '<p class="uh-sub">' + tr('You missed these before. Get a card right 3 reviews in a row (after 1, 3 and 7 days) and it is mastered for good.') + '</p>' +
        '</div></section>' + due.map(function (c) { return cardHtml(c, 'review'); }).join('');
    }
    html += cleanupReminder();
    mixQ = mixCards(due.length);
    html += (queue.length ? nextBlocks() : mixQ.splice(0).map(function (c) { return cardHtml(c, 'mix'); }).join('')) + '<section class="dcard end" id="c-end" aria-label="Today"><div class="dinner" id="endin"></div></section>';
    feed.innerHTML = html;
    restoreAll();
    document.documentElement.classList.add('snap-feed'); applyReels();
    updatePill(); renderEnd(); refreshStats();
    if (!st.firstSeen && feed.querySelector('.dcard[data-j]')) { st.firstSeen = today; save(); K.track('first_card_seen', {}); }
    if (BUD) BUD.setInert(false);
    /* open where the learning goes on: reviews first, then the first card that is not done; a unit that has not begun opens at its header.
       At once, so nobody sees the page jump; a moment later again (some browsers put back the old place after a reload), unless a finger or key came first */
    var first = feed.querySelector(OPEN_AT), strip = !shared && first ? backStrip(first) : '', t0 = Date.now();
    if (strip) first.insertAdjacentHTML('beforebegin', strip);
    var top = shared ? '.sharedhead' : strip ? '.backstrip' : scroll || Object.keys(st.done).length ? OPEN_AT : '';
    function open() { var f = feed.querySelector(top); if (f) f.scrollIntoView({ block: 'start' }); else if (scroll) feed.scrollIntoView({ block: 'start' }); }
    if (top) { open(); setTimeout(function () { if (handAt < t0) open(); }, 60); }
    if (!strip) buddyOnFeed();                      /* the welcome-back strip speaks alone: a message from Chiku would cover it */
  }
  var OPEN_AT = '.dcard.reviewhead, .dcard.cleanhead, .dcard.unithead:not(.cont), .dcard[data-j]';
  /* after 2 or more days away, or when a shield was used: one quiet strip above the place where the feed opens, until something is done today */
  function backStrip(first) {
    var last = Object.keys(st.days).reduce(function (m, d) { return st.days[d] > 0 && +d < today && +d > m ? +d : m; }, 0), away = last ? today - last : 0, used = st.shUsed && st.shUsed.d === today && st.shUsed.n;
    if (todayCount() || away < 2 && !used) return '';
    var b = st.back && st.back.a === last ? st.back : null, less = away >= 3 && GOAL > 3 && (!b || b.d === today);      /* the smaller goal is offered on the first day back only */
    if (less && !b) { st.back = { d: today, a: last }; save(); }
    return '<section class="dcard sharedhead backstrip" aria-label="' + K.esc(tr('Welcome back!')) + '">' +
      (away < 2 ? '' : '<p class="kicker">' + tr('Welcome back!') + (first.classList.contains('reviewhead') ? ' ' + tr('Reviews first, then your lesson.') : first.hasAttribute('data-j') && !feedModes[+first.getAttribute('data-j')] ? ' ' + tr('You stopped here.') : '') + '</p>') +
      (used ? '<p class="small">' + tr(used < 2 ? '🛡️ A shield kept your streak.' : st.shUsed.k > 1 ? '🛡️ {k} shields kept your {n}-day streak.' : '🛡️ A shield kept your {n}-day streak.', { n: used, k: st.shUsed.k }) + '</p>' : '') +
      (less ? '<button type="button" class="txtlink" data-less>' + tr('Short on time? Do 3 cards today.') + '</button>' : '') + '</section>';
  }

  /* add unit blocks until there are about two days' worth of cards */
  function nextBlocks() {
    var html = '', count = 0;
    while (qi < queue.length && (count < FULL_DAY * 2 || html === '')) {
      var u = queue[qi++], rest = u.cards.filter(function (c) { return !isDone(c); });
      html += unitHead(u) + rest.map(function (c) {
        var h = cardHtml(c), at = feedCards.length - 1;
        var gbNow = false;
        if (++sinceBreak >= (todayCount() >= FULL_DAY ? 4 : 6)) { var b = laterIn ? gameBreakHtml() : gap(at, 'game'); if (b) { h += b; sinceBreak = 0; gbNow = true; } }
        if (++sinceMix === 2 || sinceMix === 4) { var mc = mixQ.shift(); if (mc) h += cardHtml(mc, 'mix'); }
        if (!gbNow && ++sinceMeme >= 10) { var mm = laterIn ? memeHtml() : gap(at, 'meme'); if (mm) { h += mm; sinceMeme = 0; } }
        return h;
      }).join('');
      count += rest.length;
    }
    return html;
  }

  function gap(at, kind) { gaps.push([at, kind]); return '<!-- ' + kind + ' -->'; }
  /* after the first card (audit Batch 4): run the scripts listed in <template id="later">. A file that does not arrive only means no memes,
     games or word meanings on this visit */
  function loadLater() {
    var list = document.getElementById('later'), left = 0;
    function one() { if (--left <= 0 && !laterIn) { laterIn = true; glossInit(); glossMark(feed); fillGaps(); } }
    if (!list || !list.content) return;
    var files = [].slice.call(list.content.querySelectorAll('script[src]')); left = files.length;
    files.forEach(function (f) { var s = document.createElement('script'); s.async = false; s.onload = s.onerror = one; s.src = f.getAttribute('src'); document.head.appendChild(s); });
    if (!left) one();
  }
  /* put the games and memes where they belong, but only below what the learner sees now: nothing may move under a finger */
  function fillGaps() {
    gaps.forEach(function (g) {
      var sec = document.getElementById('c-' + g[0]); if (!sec || !feed.contains(sec)) return;
      if (sec.getBoundingClientRect().bottom < window.innerHeight) return;
      sec.insertAdjacentHTML('afterend', g[1] === 'game' ? gameBreakHtml() : memeHtml());
    });
    gaps = [];
  }

  /* =====================================================================
     3. Game breaks: a short game every few cards, picked by interest
     ===================================================================== */
  var FULL = {
    py: [{ name: 'Fix the Code', href: '/learn/python/fix-the-code/', key: 'kv-learn-py-fix', blurb: 'Put scrambled Python in order, fix the indentation and run it.' },
         { name: 'Guess the Output', href: '/learn/python/guess-the-output/', key: 'kv-learn-py-output', blurb: 'Read a short program and pick exactly what it prints.' }],
    az: [{ name: 'Build the Data Pipeline', href: '/learn/devops/azure-data-pipeline/', key: 'kv-learn-pipeline', blurb: 'Put Azure services in the order data travels and watch it flow.' }],
    ans: [{ name: 'Fix the Playbook', href: '/learn/devops/ansible-fix-the-playbook/', key: 'kv-learn-playbook', blurb: 'Fix a broken Ansible playbook and run it on two servers.' }]
  };
  var GB_KIND = { speed: tr('⚡ Speed round'), puzzle: tr('🧩 Puzzle'), full: tr('🕹️ Full game'), arcade: tr('🎯 Arcade') };
  st.gb = st.gb || {};
  function gstat(type) { return st.gb[type] || (st.gb[type] = { p: 0, l: 0, s: 0 }); }
  function chosenCards(test) {
    var out = [];
    st.tracks.forEach(function (id) { TR[id].units.forEach(function (u) { u.cards.forEach(function (c) { if (test(c)) out.push(c); }); }); });
    return out;
  }
  function mcPool() {
    var all = chosenCards(function (c) { return c.t === 'output' || c.t === 'choice' || c.t === 'check'; });
    return all.filter(isDone);
  }
  function puzzlePool() { return chosenCards(function (c) { return (c.t === 'pipe' || c.t === 'indent' || c.t === 'cmd') && (isDone(c) || unitDone(c.unit)); }); }
  function fullPool() { var out = []; st.tracks.forEach(function (id) { (FULL[id] || []).forEach(function (g) { out.push(g); }); }); return out; }

  /* interest: kinds you play or like come more often, kinds you skip less; never the same kind twice in a row */
  function pickKind() {
    var avail = [];
    if (mcPool().length >= 3) avail.push('speed');
    if (puzzlePool().length) avail.push('puzzle');
    if (fullPool().length) avail.push('full');
    if (arcadePool().length) avail.push('arcade');
    if (!avail.length) return null;
    var choices = avail.length > 1 ? avail.filter(function (t) { return t !== st.gbLast; }) : avail;
    var w = choices.map(function (t) { var g = gstat(t); return (1 + g.p + 2 * g.l) / (1 + 1.5 * g.s); });
    var sum = w.reduce(function (a, b) { return a + b; }, 0), r = Math.random() * sum;
    for (var i = 0; i < choices.length; i++) { r -= w[i]; if (r <= 0) return choices[i]; }
    return choices[choices.length - 1];
  }

  function gameBreakHtml() {
    var kind = pickKind(); if (!kind) return '';
    st.gbLast = kind;
    var k = gbs.push({ kind: kind, counted: false }) - 1, g = gbs[k], body = '', after = '';
    var names = st.tracks.map(function (id) { return TR[id].name; }).join(', ');
    if (kind === 'speed') {
      body = '<h2 class="dq">' + tr('3 quick questions, 30 seconds') + '</h2><p class="gbsub">' + tr('From your skills: {s}. Keep a combo going for bonus fire.', { s: K.esc(names) }) + '</p>' +
        '<button type="button" class="btn go" data-gbstart>' + tr('Start ⚡') + '</button><div class="gbplay" hidden></div>';
    } else if (kind === 'arcade') {
      var ap = arcadePool(), used = gbs.map(function (x) { return x.game && x.game.id; }), fresh = ap.filter(function (a) { return used.indexOf(a.id) < 0; });
      if (fresh.length) ap = fresh;                 /* the same arcade game only once per loaded feed, when there are others */
      g.game = ap[Math.floor(Math.random() * ap.length)];
      var gx = LANG === 'te' && g.game.te ? g.game.te : g.game;
      body = '<h2 class="dq">' + g.game.icon + ' ' + K.esc(gx.name) + '</h2><p class="gbsub">' + K.esc(gx.intro) + '</p>' +
        '<p class="gbsub">' + (g.game.type === 'plumb' ? tr('1 level · no timer · up to +3 🪙') : g.game.type === 'chain' ? tr('Solve the case · +3 🪙, minus 1 for each wrong guess') : g.game.type === 'tapset' ? tr('{s} seconds · +1 🪙 for every 2 right tiles', { s: g.game.secs }) : tr('{n} rounds · {s} seconds each · +1 🪙 for every right answer', { n: g.game.rounds, s: g.game.secs })) + '</p>' +
        '<button type="button" class="btn go" data-arcstart>' + (g.game.type === 'plumb' ? tr('Start level {n} 🔧', { n: ppNextLevel(g.game) + 1 }) : tr('Start') + ' ' + g.game.icon) + '</button>' +
        (g.game.type === 'plumb' && ppStore(g.game).s.length ? ppChips(g.game, -1) : '') + '<div class="arcplay" hidden></div>';
    } else if (kind === 'puzzle') {
      var ps = puzzlePool(); g.card = ps[Math.floor(Math.random() * ps.length)];
      body = '<p class="gbsub">' + tr('A quick puzzle from {s}. Solve it below, or skip.', { s: K.esc(g.card.unit.track.name) }) + '</p>';
      after = cardHtml(g.card, 'play');
    } else {
      var fs = fullPool(); g.game = fs[Math.floor(Math.random() * fs.length)];
      var pr = K.load(g.game.key, null), stars = pr && Array.isArray(pr.stars) ? pr.stars.slice(0, 5).reduce(function (a, b) { return a + K.num(b, 0, 3); }, 0) : 0;
      body = '<h2 class="dq">' + K.esc(g.game.name) + '</h2><p class="gbsub">' + K.esc(tr(g.game.blurb)) + '</p>' +
        '<p class="gbsub">' + (stars ? K.stars(1, 1) + ' ' + tr('Your stars: {n} of 15. Go for more!', { n: stars }) : tr('5 levels, up to 15 stars.')) + '</p>' +
        '<a class="btn go" href="' + g.game.href + '?from=feed" data-gbopen>' + tr('Play now') + '</a>';
    }
    return '<section class="dcard gamebreak" id="gb-' + k + '" data-gb="' + k + '" aria-label="Game break: ' + GB_KIND[kind] + '"><div class="dinner post">' +
      '<div class="gbhead"><span class="gbbadge">' + tr('🎮 Game break') + '</span><span class="gbkind">' + GB_KIND[kind] + '</span>' +
      '<button type="button" class="gbskip" data-gbskip>' + tr('Skip ↓') + '</button></div>' + body + '</div></section>' + after;
  }

  function gbScrollPast(sec, k) {
    var next = sec.nextElementSibling;
    if (gbs[k].kind === 'puzzle' && next) next = next.nextElementSibling;
    if (next) scrollToCard(next);
  }

  function gbClick(e, sec) {
    var k = +sec.getAttribute('data-gb'), g = gbs[k];
    if (e.target.closest('[data-gbskip]')) {
      gstat(g.kind).s++; save(); K.track('game_break', { kind: g.kind, action: 'skip' });
      if (g.timer) { clearInterval(g.timer); g.timer = null; }
      if (g.kind === 'speed' && g.qs && !g.over) {          /* leave no half-played round behind */
        g.over = true;
        var pl = sec.querySelector('.gbplay'); pl.innerHTML = ''; pl.hidden = true;
        var sb = sec.querySelector('[data-gbstart]'); if (sb) sb.hidden = false;
      }
      if (g.kind === 'arcade' && g.qs && !g.over) {
        g.over = true;
        var ap2 = sec.querySelector('.arcplay'); ap2.innerHTML = ''; ap2.hidden = true;
        var as2 = sec.querySelector('[data-arcstart]'); if (as2) as2.hidden = false;
      }
      if (g.pp && !g.pp.solved) { ppStop(g); g.pp = null; sec.classList.remove('ppplaying'); var ap3 = sec.querySelector('.arcplay'); ap3.innerHTML = ''; ap3.hidden = true; var as3 = sec.querySelector('[data-arcstart]'); if (as3) as3.hidden = false; }
      gbScrollPast(sec, k); return;
    }
    if (g.kind === 'arcade' && ppClick(e, sec, k)) return;
    if (e.target.closest('[data-arcstart]') || e.target.closest('[data-arcagain]')) { arcStart(sec, k); return; }
    if (e.target.closest('[data-arcnext]')) { if (g.next) g.next(); return; }
    var tp = e.target.closest('[data-tap]'); if (tp && !tp.disabled) { tp.setAttribute('aria-pressed', tp.getAttribute('aria-pressed') !== 'true'); return; }
    if (e.target.closest('[data-tapcheck]')) { tapEnd(sec, k, false); return; }
    var ch2 = e.target.closest('[data-chain]'); if (ch2 && !ch2.disabled) { chainPick(sec, k, ch2); return; }
    var ab = e.target.closest('[data-arcpick]'); if (ab && !ab.disabled) { arcAnswer(sec, k, ab.getAttribute('data-arcpick')); return; }
    if (e.target.closest('[data-gbopen]')) { gstat(g.kind).p++; save(); K.track('game_break', { kind: 'full', action: 'open', game: g.game.name }); return; }
    if (e.target.closest('[data-gbnext]')) { gbScrollPast(sec, k); return; }
    if (e.target.closest('[data-gbstart]') || e.target.closest('[data-gbagain]')) { speedStart(sec, k); return; }
    var ch = e.target.closest('.choice');
    if (ch && !ch.disabled && g.kind === 'speed') speedAnswer(sec, k, ch.getAttribute('data-opt'));
  }

  function speedStart(sec, k) {
    if (BUD) BUD.setInert(true);
    var g = gbs[k], play = sec.querySelector('.gbplay');
    g.qs = K.shuffle(mcPool()).slice(0, 3); g.i = 0; g.right = 0; g.combo = 0; g.best = 0; g.wrong = []; g.t0 = Date.now(); g.limit = 30000; g.over = false;
    var st0 = sec.querySelector('[data-gbstart]'); if (st0) st0.hidden = true;
    play.hidden = false;
    speedQuestion(sec, k);
    if (g.timer) clearInterval(g.timer);
    g.timer = setInterval(function () {
      var left = Math.max(0, g.limit - (Date.now() - g.t0)), bar = sec.querySelector('.gbbar i');
      if (bar) bar.style.width = (left / g.limit * 100) + '%';
      var tl = sec.querySelector('.gbtime'); if (tl) tl.textContent = Math.ceil(left / 1000) + ' s';
      if (!left) speedEnd(sec, k, true);
    }, 200);
    K.track('game_break', { kind: 'speed', action: 'play' });
  }

  function speedQuestion(sec, k) {
    var g = gbs[k], c = g.qs[g.i], play = sec.querySelector('.gbplay');
    play.innerHTML = '<div class="gbbar" aria-hidden="true"><i style="width:' + Math.max(0, (g.limit - (Date.now() - g.t0)) / g.limit * 100) + '%"></i></div>' +
      '<p class="gbmeta"><span>' + tr('Question {n} of {m}', { n: g.i + 1, m: g.qs.length }) + '</span><span class="gbtime"></span><span>' + (g.combo > 1 ? '🔥 combo ×' + g.combo : '') + '</span></p>' +
      '<p class="gbq">' + (stdQ(c) ? stdText(c) : K.rich(c.q)) + '</p>' + (c.code ? codeBlock(c.code.split('\n'), false, c.lang) : '') +
      choiceList(c) + '<p class="gbflash" role="status" aria-live="polite"></p>';
  }

  function speedAnswer(sec, k, opt) {
    var g = gbs[k]; if (g.over) return;
    var c = g.qs[g.i], ok = opt === c.a, play = sec.querySelector('.gbplay');
    markChoices(play, c, opt);
    if (ok) { g.right++; g.combo++; g.best = Math.max(g.best, g.combo); } else { g.combo = 0; g.wrong.push(c); }
    play.querySelector('.gbflash').textContent = ok ? (g.combo > 1 ? tr('✓ Right!') + ' 🔥 combo ×' + g.combo : tr('✓ Right!')) : tr('✗ It was:') + ' ' + optBare(c, c.a).replace(/\n/g, ' / ');
    setTimeout(function () {
      if (g.over) return;
      g.i++;
      if (g.i < g.qs.length) speedQuestion(sec, k); else speedEnd(sec, k, false);
    }, reduce ? 300 : ok ? 650 : 1400);
  }

  function speedEnd(sec, k, timeout) {
    var g = gbs[k]; if (g.over) return;
    if (BUD) { BUD.setInert(false); if (g.right >= Math.ceil(g.qs.length * 0.7)) setTimeout(function () { BUD.mood('happy'); }, 600); }
    g.over = true; clearInterval(g.timer); g.timer = null;
    for (var i = g.i; i < g.qs.length; i++) if (g.wrong.indexOf(g.qs[i]) < 0 && timeout) g.wrong.push(g.qs[i]);
    var secs = Math.round(Math.min(g.limit, Date.now() - g.t0) / 1000), n = g.qs.length;
    var stars = g.right === n && !timeout ? 3 : g.right >= n - 1 ? 2 : g.right ? 1 : 0;
    if (!g.counted) { g.counted = true; gstat('speed').p++; g.gain = g.right; gameCounts(sec, g.right); }
    K.track('game_break', { kind: 'speed', action: 'done', right: g.right, seconds: secs });
    sec.querySelector('.gbplay').innerHTML =
      '<p class="verdict">' + (timeout ? tr('⏰ Time up!') + ' ' : '⚡ ') + tr(timeout ? '{n} of {m} right' : '{n} of {m} right in {s} s', { n: g.right, m: n, s: secs }) + '</p>' +
      (stars ? '<p>' + K.stars(stars).replace('class="stars"', 'class="stars big"') + '</p>' : '') +
      (g.gain ? '<p class="revnote"><span class="earn">+' + g.gain + ' 🪙</span></p>' : '') +
      (g.best > 1 ? '<p class="revnote">🔥 ' + tr('Best combo') + ' ×' + g.best + '</p>' : '') +
      (g.wrong.length ? '<p class="small">' + tr('Remember:') + '</p><ul class="gbwrong">' + g.wrong.map(function (c) {
        return '<li>' + K.esc(c.q ? c.q.replace(/`|\*\*/g, '') : c.code.split('\n')[0]) + ' → <strong>' + K.esc(optBare(c, c.a).replace(/\n/g, ' / ')) + '</strong></li>';
      }).join('') + '</ul>' : '') +
      '<p class="revnote">' + tr('🎮 Game break done · it counts for today') + '</p>' +
      '<div class="mbar"><button type="button" class="btn ghost" data-gbagain>' + tr('Play again') + '</button><button type="button" class="btn primary" data-gbnext>' + tr('Back to learning ↓') + '</button></div>';
  }

  function levelProgress(t) {
    var lu = liveUnits(t), du = lu.filter(unitDone).length, nu = nextUnit(t);
    return { live: lu.length, done: du, next: nu, label: nu ? LEVEL[nu.level] + ' · ' + tr('Unit {n}', { n: nu.n }) + ': ' + nu.title : tr(lu.length ? 'All units done' : 'Coming soon') };
  }

  function intro() {
    var s = streakNow(), unitsDone = 0;
    st.tracks.forEach(function (id) { unitsDone += liveUnits(TR[id]).filter(unitDone).length; });
    return '<section class="dcard intro" id="c-intro" aria-label="Your learning"><div class="dinner post profile">' +
      '<div class="prow"><span class="pav big">' + ICON.logo + '</span>' + (!Object.keys(st.done).length ? '<p class="uh-sub">' + tr('Welcome! Your lessons start just below.') + '</p></div>' : '') +
      (!Object.keys(st.done).length ? '' : '<div class="dstats"><div><strong id="s-streak">' + (s ? '🔥' + s : '0') + '</strong><span>' + tr('streak') + '</span></div><div><strong id="s-today">' + Math.min(todayCount(), GOAL) + '/' + GOAL + '</strong><span>' + tr('today') + '</span></div><div><strong id="s-units">' + unitsDone + '</strong><span>' + tr('units done') + '</span></div></div></div>') +
      '<h1>kramavriddhi.learn</h1>' +
      langSwitch(LANG) +
      '<p class="revline" id="s-review">' + reviewLine() + '</p>' +
      '<h2 class="mysk">' + tr('My skills') + '</h2><ul class="mytracks">' + st.tracks.map(function (id) { return trackRow(TR[id]); }).join('') + '</ul>' +
      '<div class="introbtns"><button type="button" class="btn go" data-start>' + tr(todayCount() ? 'Continue ↓' : 'Start today ↓') + '</button><a class="btn ghost" href="?pick=1" data-pick>' + tr('Change skills') + '</a></div>' +
      '<details class="intromore"><summary>' + tr('More: daily goal, reminder') + '</summary>' + goalSwitch() +
      '<p class="crline">🪙 <strong id="s-cr">' + st.cr + '</strong> ' + tr('credits') + ' · <a href="?profile=1" data-profile>' + tr('how to earn and use them') + '</a></p>' +
      '<div class="introbtns two"><a class="btn ghost" href="?profile=1" data-profile>👤 ' + tr('My profile') + '</a><button type="button" class="btn ghost" data-reels>' + (st.reels ? '✕ ' + tr('Exit reels') : '▶ ' + tr('Reels mode')) + '</button></div>' +
      appBox() + '</details></div></section>';
  }

  /* ---------- app box: Home screen, daily reminder (Phase 7; web only since 29 Dec 2026: nothing to install, the lessons need internet) */
  var HOME_HELP = {
    ios: tr('On iPhone:<br>1. Open this page in <strong>Safari</strong>.<br>2. Tap <strong>Share</strong> (the square with an arrow).<br>3. Tap <strong>Add to Home Screen</strong>.<br>If you see <strong>Open as Web App</strong>, switch it off. Then the icon opens Learn with the progress you already have.'),
    manual: tr('Open your browser menu (<strong>⋮</strong>) and tap <strong>Add to Home screen</strong>.')
  };
  function appBox() {
    var s = K.installState(), t = st.remTime || '19:00', rem = '<button type="button" class="btn ghost" data-rem aria-expanded="false">' + tr('⏰ Daily reminder') + '</button>';
    return '<div class="appbox" id="appbox">' +
      (s === 'installed' ? '<div class="approw one">' + rem + '</div>' :
        '<div class="approw">' + rem + '<button type="button" class="btn ghost" data-installhelp aria-expanded="false">' + tr('📲 Add to Home screen') + '</button></div>' +
        '<p class="apphelp" id="installhelp" hidden>' + HOME_HELP[s] + '</p>') +
      '<div class="rembox" id="rembox" hidden><label class="remtime">' + tr('Remind me every day at') + ' <input type="time" value="' + K.esc(t) + '" data-remtime></label>' +
        '<div class="remlinks"><a class="btn go" data-remg href="' + K.reminderGoogle(t) + '" target="_blank" rel="noopener">Google Calendar</a>' +
        '<a class="btn ghost" data-remics href="#" download="kramavriddhi-learn-reminder.ics">' + tr('Other calendar (.ics)') + '</a></div>' +
        '<p class="apphelp">' + tr('This adds a repeating event to <strong>your own calendar</strong>, so your phone reminds you. You can delete it there any time.') + '</p></div>' +
      '<p class="appnote">' + tr('🌐 Your progress stays on this phone. Learn needs internet to open.') + '</p>' +
      '</div>';
  }
  feed.addEventListener('change', function (e) {
    var cb = e.target.closest('[data-clean]');
    if (cb) {
      var box = cb.closest('.cleanbox'), all = box.querySelectorAll('[data-clean]'), on = box.querySelectorAll('[data-clean]:checked').length;
      if (on === all.length && !st.cleaned[box.getAttribute('data-unit')]) {
        st.cleaned[box.getAttribute('data-unit')] = today; st.cr += 2; if (box.closest('.cleanhead')) skipAllCleanups(); save(); updatePill(); refreshStats();
        box.querySelector('.cleanmsg').innerHTML = tr('🧹 Clean-up done!') + ' <span class="earn">+2 🪙</span>' + (Object.keys(st.cleaned).length === 3 ? ' · ' + tr('New badge: Cloud cleaner') : '');
        K.track('cleanup_done', { unit_id: box.getAttribute('data-unit') });
      }
      return;
    }
    var nm = e.target.closest('[data-name]');
    if (nm) { st.name = nm.value.trim().slice(0, 40); save(); var av = document.getElementById('pf-av'); if (av) av.innerHTML = avatar(); var pg = document.getElementById('pgshare'); if (pg) pg.innerHTML = ''; return; }      /* a picture with the old name goes away */
    var ti = e.target.closest('[data-remtime]'); if (!ti || !ti.value) return;
    st.remTime = ti.value; save();
    var g = feed.querySelector('[data-remg]'); if (g) g.href = K.reminderGoogle(ti.value);
  });
  function appClick(e) {
    var h = e.target.closest('[data-installhelp]');
    if (h) { var box = document.getElementById('installhelp'), open = box.hidden; box.hidden = !open; h.setAttribute('aria-expanded', open); if (open) K.track('app_install_help', { how: K.installState() }); return true; }
    var r = e.target.closest('[data-rem]');
    if (r) { var rb = document.getElementById('rembox'), o = rb.hidden; rb.hidden = !o; r.setAttribute('aria-expanded', o); return true; }
    if (e.target.closest('[data-remg]')) { st.rem = 1; save(); K.track('reminder_add', { cal: 'google' }); return false; }
    var ic = e.target.closest('[data-remics]');
    if (ic) { ic.href = K.reminderIcs(st.remTime || '19:00'); st.rem = 1; save(); K.track('reminder_add', { cal: 'ics' }); return false; }
    return false;
  }

  function reviewLine() {
    var n = dueReviews().filter(function (c) { return !answeredToday(c.id); }).length;
    return [n ? '🔁 ' + tr('<strong>{n}</strong> to review today', { n: n }) : '', st.mastered ? '🏅 ' + tr('<strong>{n}</strong> mastered', { n: st.mastered }) : ''].filter(Boolean).join(' · ');
  }
  function answeredToday(id) { return feedCards.some(function (c, j) { return c.id === id && feedModes[j] === 'review' && reviewNote[j]; }); }

  /* "8 of 17 units done"; while there are units we added later: "8 of 17 done · 5 new" (one line on a phone; the last two words stay together) */
  function countLine(t, p) {
    var k = liveUnits(t).filter(isNew).length;
    return k ? tr('{n} of {m} done · {k} new', { n: p.done, m: p.live, k: k }).replace(/ (\S+)$/, '\u00a0$1') : tr('{n} of {m} units done', { n: p.done, m: p.live });
  }
  function trackRow(t) {
    var p = levelProgress(t), pct = p.live ? Math.round(p.done / p.live * 100) : 0;
    return '<li class="t-' + tkey(t.topic) + '" data-trow="' + t.id + '"><details><summary>' +
      '<span class="pav" aria-hidden="true">' + K.esc((TOPIC[tkey(t.topic)] || TOPIC.devops).ab) + '</span>' +
      '<span class="tr-txt"><strong>' + K.esc(t.name) + '</strong><span class="tr-now">' + K.esc(p.label) + '</span>' +
      '<span class="bar" role="img" aria-label="' + K.esc(tr('{n} of {m} units done', { n: p.done, m: p.live })) + '"><i style="width:' + pct + '%"></i></span>' +
      '<span class="tr-count">' + countLine(t, p) + '</span></span>' +
      '<span class="tr-open" aria-hidden="true">' + tr('Path') + ' ▾</span></summary><div class="pathbox"></div></details></li>';
  }

  /* a unit that we added later says "new" (skill row, Path, first card) until the learner begins it, for 60 days at most,
     and only to people who had begun the skill before that day: for the others every unit is new */
  function isNew(u) {
    var d = u.since ? Date.parse(u.since) / DAY_MS : 0;
    return !!d && today - d < 60 && !u.cards.some(isDone) && u.track.units.some(function (x) { return x.cards.some(function (c) { return isDone(c) && st.done[c.id].d < d; }); });
  }
  function pathHtml(t) {
    var nu = nextUnit(t);
    return ['b', 'i', 'a'].map(function (lv) {
      var us = t.units.filter(function (u) { return u.level === lv; });
      return '<h3>' + LEVEL[lv] + '</h3><ol class="path">' + us.map(function (u) {
        var stt = unitDone(u) ? 'done' : u === nu ? 'now' : !live(u) ? 'soon' : isNew(u) ? 'new' : 'todo';
        var lab = tr({ done: 'done', now: 'up next', 'new': 'new', todo: 'ready', soon: 'coming soon' }[stt]);
        var dn = u.cards.filter(isDone).length;
        return '<li class="p-' + stt + '"><span class="pn">' + u.n + '</span><span class="pt">' + K.esc(u.title) + '</span><span class="ps">' + lab + (live(u) && stt !== 'done' && dn ? ' · ' + dn + '/' + u.cards.length : '') + '</span></li>';
      }).join('') + '</ol>';
    }).join('');
  }

  function unitHead(u) {
    var t = u.track, dn = u.cards.filter(isDone).length;
    return '<section class="dcard unithead' + (dn ? ' cont' : '') + ' t-' + tkey(t.topic) + '" aria-label="' + K.esc(t.name + ', unit ' + u.n + ': ' + u.title) + '"><div class="dinner post">' +
      '<header class="phead"><span class="pav" aria-hidden="true">' + K.esc((TOPIC[tkey(t.topic)] || TOPIC.devops).ab) + '</span>' +
      '<span class="pwho"><strong>' + K.esc(t.name) + '</strong><span>' + LEVEL[u.level] + ' · ' + tr('Unit {n} of {m}', { n: u.n, m: t.units.length }) + '</span></span></header>' +
      '<p class="kicker">' + tr(dn ? 'Continue unit' : 'New unit') + '</p><h2 class="uh-title">' + K.esc(u.title) + '</h2>' +
      (isNew(u) ? '<p class="uh-sub uh-new">' + tr('We added this unit to {level} on {date}. Take it now, or use the checkpoint to skip it.', { level: LEVEL[u.level], date: niceDate(Date.parse(u.since) / DAY_MS).replace(/ /g, '\u00a0') }) + '</p>' : '') +
      '<p class="uh-sub">' + tr('{n} cards', { n: u.cards.length }) + (dn ? ' · ' + tr('{n} done already', { n: dn }) : '') + ': ' + countTypes(u) + '</p>' +
      (LANG === 'te' && !u.te ? '<p class="uh-sub enonly">' + tr('This unit is in English.') + '</p>' : '') +
      (checksOf(u).length && !dn ? '<div class="uh-test"><button type="button" class="btn ghost" data-testout="' + u.id + '">' + tr('I know this: take the checkpoint ↓') + '</button>' +
        '<span>' + tr('Get all {n} checkpoint questions right to skip this unit.', { n: checksOf(u).length }) + '</span></div>' : '') +
      '</div></section>';
  }
  function checksOf(u) { return u.cards.filter(function (c) { return c.t === 'check'; }); }
  function countTypes(u) {
    var l = u.cards.filter(function (c) { return c.t === 'learn'; }).length, g = u.cards.filter(function (c) { return c.t === 'pipe' || c.t === 'indent'; }).length,
        k = checksOf(u).length, q = u.cards.length - l - g - k;
    return [l ? tr('{n} explainer', { n: l }) : '', q ? tr('{n} practice', { n: q }) : '', g ? tr(g > 1 ? '{n} mini games' : '{n} mini game', { n: g }) : '', k ? tr(k > 1 ? '{n} checkpoints' : '{n} checkpoint', { n: k }) : ''].filter(Boolean).join(', ');
  }

  /* test out: when all checkpoints of a unit someone is testing are answered */
  function testOutResult(c) {
    var u = c.unit, ks = checksOf(u);
    if (c.t !== 'check' || !testing[u.id] || !ks.every(isDone)) return '';
    delete testing[u.id];
    if (ks.every(function (k) { return st.done[k.id].ok; })) {
      u.cards.forEach(function (x) {
        if (isDone(x)) return;
        st.done[x.id] = { ok: true, d: today, skip: 1 };
        feedCards.forEach(function (fc, j) { if (fc === x) { var s = document.getElementById('c-' + j); if (s) s.classList.add('skipped'); } });
      });
      save(); refreshStats();
      K.track('unit_test_out', { unit_id: u.id });
      return '<p class="unitdone">' + tr('🎉 You tested out of “{t}”. Moving on!', { t: K.esc(u.title) }) + '</p>';
    }
    return '<p class="unitdone">' + tr('Not yet. Go through the unit from its first card above, then try the rest.') + '</p>';
  }

  /* ---------- one card */
  function qHead(q) { return '<h2 class="dq' + (q.length > 90 ? ' dq-long' : '') + '">' + K.rich(q) + '</h2>'; }      /* a long question gets a smaller heading, so the answers stay on screen */
  function cardHtml(c, mode) {
    var j = feedCards.push(c) - 1, isGame = c.t === 'pipe' || c.t === 'indent' || c.t === 'cmd', u = c.unit, rev = mode === 'review', mix = mode === 'mix';
    feedModes[j] = mode || '';
    var head = '<header class="phead"><span class="pav" aria-hidden="true">' + K.esc(topicOf(c).ab) + '</span>' +
      '<span class="pwho"><strong>' + K.esc(u.track.name) + '</strong><span>' + tr('Unit {n}', { n: u.n }) + ' · ' + K.esc(u.title) + '</span></span>' +
      '<span class="dcount">' + (rev ? '🔁' : mix ? '🔀' : (c.pos + 1) + '/' + u.cards.length) + '</span>' +
      (rev || mix ? '' : '<span class="ubar" aria-hidden="true"><i style="width:' + Math.round((c.pos + 1) / u.cards.length * 100) + '%"></i></span>') + '</header>' +
      (rev ? '<p class="dtype review-type">🔁 ' + tr('Review') + (st.review[c.id] && st.review[c.id].step ? ' ' + tr('{n} of 3', { n: st.review[c.id].step + 1 }) : '') + '</p>' : mix ? '<p class="dtype review-type">🔀 ' + tr('Mixed practice') + ' · ' + tr('Unit {n}', { n: u.n }) + '</p>' : '') +
      (c.t === 'learn' ? '<div class="sayrow"><p class="dtype learn-type">💡 ' + TYPE.learn + '</p><button type="button" class="saybtn" data-say aria-label="' + tr('Listen') + '">' + ICON.say + '</button></div>'
        : '<p class="dtype' + (isGame ? ' game-type' : c.t === 'check' ? ' check-type' : '') + '">' + (isGame ? '🎮 ' : c.t === 'check' ? '✅ ' : '') + (c.t === 'output' ? (c.q ? TYPE.choice : stdText(c)) : TYPE[c.t]) + '</p>');
    var body = '';
    if (c.t === 'learn') body = '<h2 class="dq">' + K.esc(c.title) + '</h2><p class="lbody">' + gl(K.rich(c.body), c) + '</p>' + (c.code ? codeBlock(c.code.split('\n'), false, c.lang) : '') +
      '<div class="mbar"><button type="button" class="btn go" data-got>' + tr('Got it ✓') + '</button></div>';
    else if (c.t === 'output') body = (c.q ? qHead(c.q) : '') + codeBlock(c.code.split('\n'), false, c.lang) + choiceList(c);
    else if (c.t === 'choice') body = qHead(c.q) + choiceList(c);
    else if (c.t === 'check') body = qHead(c.q || tr(c.lang === 'sql' ? 'What does this query return?' : 'What does this print?')) + (c.code ? codeBlock(c.code.split('\n'), false, c.lang) : '') + choiceList(c);
    else if (c.t === 'bug') body = qHead(c.q) + codeBlock(c.code, true, c.lang);
    else if (c.t === 'order') body = qHead(c.q) + '<div class="order-list">' + shuffleDiff(c.items).map(function (it) {
        return '<button type="button" class="ord" data-item="' + K.esc(it) + '"><span class="ordn" aria-hidden="true"></span><span>' + K.rich(it) + '</span></button>';
      }).join('') + '</div><button type="button" class="btn ghost ord-reset" hidden>' + tr('Start again') + '</button>';
    else if (c.t === 'pipe') body = pipeBody(c);
    else if (c.t === 'indent') body = indentBody(c);
    else if (c.t === 'cmd') body = cmdBody(c);
    if (c.t !== 'learn' && c.t !== 'check' && mode !== 'play') body += helpBar(c);
    var liked = !!st.likes[c.id], saved = !!st.saved[c.id];
    /* before an answer only share and save show (learn.css); like, notes and learn more come with the answer, on the left, so nothing moves */
    var actions = '<div class="pactions">' +
      '<button type="button" class="pact like" data-like aria-pressed="' + liked + '" aria-label="' + tr('Like') + '">' + ICON.heart + '</button>' +
      '<button type="button" class="pact pnote" data-note aria-expanded="false" aria-pressed="' + !!st.notes[c.id] + '" aria-controls="nb-' + j + '" aria-label="' + tr('My notes') + '">' + ICON.note + '</button>' +
      '<button type="button" class="pact plearn" data-learn aria-expanded="false" aria-controls="lb-' + j + '" aria-label="' + K.esc(tr('Learn more')) + '">' + ICON.book + '<span>' + tr('Learn more') + '</span></button>' +
      '<a class="pact pshare" href="' + K.wa(shareText(c)) + '" target="_blank" rel="noopener" aria-label="' + tr('Share on WhatsApp') + '">' + ICON.share + '</a>' +
      '<button type="button" class="pact save" data-save aria-pressed="' + saved + '" aria-label="' + tr('Save for later') + '">' + ICON.save + '</button>' +
      '</div>' +
      '<div class="plearnbox" id="lb-' + j + '" hidden></div>' + noteBox(c, j);
    return '<section class="dcard t-' + tkey(c.topic) + (isGame ? ' gamecard' : '') + (c.t === 'learn' ? ' learncard' : '') + (rev || mix ? ' reviewcard' : '') + (mode === 'play' ? ' playcard' : '') + '" id="c-' + j + '" data-j="' + j + '" aria-label="' + K.esc((rev ? 'Review: ' : mix ? 'Mixed practice: ' : mode === 'play' ? 'Game break: ' : '') + u.track.name + ', ' + u.title + ', card ' + (c.pos + 1) + ' of ' + u.cards.length) + '">' +
      '<div class="dinner post">' + head + '<div class="pbody">' + body + '</div>' +
      '<div class="dres" hidden></div>' + actions + '<span class="bigheart" aria-hidden="true">' + ICON.heart + '</span></div></section>';
  }

  function shareText(c) {
    var what = c.t === 'learn' ? c.title + ': ' + c.body : stdQ(c) ? tr(c.lang === 'sql' ? 'What does this SQL query return?' : c.lang === 'shell' ? 'What does this command print?' : 'What does this Python code print?') : c.q;
    return tr(c.t === 'learn' ? 'Learn this in 1 minute' : 'Can you solve this?') + ' (' + c.unit.track.name + ')\n' + plain(what) + (c.code && (c.t === 'output' || c.t === 'check') ? '\n\n' + c.code : '') +
      '\n\n' + tr('Try it on Kramavriddhi Learn:') + ' ' + URL + (LANG === 'te' ? '?lang=te' : '') + '#card=' + c.id;
  }

  function choiceList(c) {
    var short = [c.a].concat(c.w).every(function (o) { return optBare(c, o).length <= 10 && String(o).indexOf('\n') < 0; }), boxed = optBoxed(c);
    return '<div class="choices' + (short ? ' short' : '') + '">' + K.shuffle([c.a].concat(c.w)).map(function (o, n) {
      return '<button type="button" class="choice" data-opt="' + K.esc(o) + '"><span class="key" aria-hidden="true">' + 'ABCD'.charAt(n) + '</span><pre>' + optHtml(c, o, boxed) + '</pre></button>';
    }).join('') + '</div>';
  }

  /* mini game 3: build the command from word chips (parts in order + extra words that do not belong) */
  function cmdBody(c) {
    var all = c.parts.concat(c.extra || []);
    return qHead(c.q) +
      '<div class="cmdline" aria-live="polite"><span class="cprompt" aria-hidden="true">$</span><span class="cbuilt"></span><span class="ccur" aria-hidden="true"></span></div>' +
      '<p class="mhint">' + tr('Tap the words in order to build the command. Tap a word in the command to take it back.') + (c.extra && c.extra.length ? ' ' + tr('{n} words do not belong.', { n: c.extra.length }) : '') + '</p>' +
      '<div class="ctray">' + shuffleDiff(all.map(function (w, n) { return n; })).map(function (n) {
        return '<button type="button" class="cchip" data-w="' + n + '">' + K.esc(all[n]) + '</button>'; }).join('') + '</div>' +
      '<div class="mbar cmdbar"><button type="button" class="btn go cmdrun" disabled>▶ ' + tr('Run') + '</button><button type="button" class="btn ghost cmdreset" hidden>' + tr('Start again') + '</button></div>';
  }
  function cmdClick(sec, j, e) {
    var c = feedCards[j], all = c.parts.concat(c.extra || []), built = sec.querySelector('.cbuilt');
    function sync() {
      var n = built.children.length;
      sec.querySelector('.cmdrun').disabled = !n; sec.querySelector('.cmdreset').hidden = !n;
    }
    var t = e.target.closest('.ctray .cchip');
    if (t && !t.disabled) {
      t.disabled = true; t.classList.add('used');
      built.insertAdjacentHTML('beforeend', '<button type="button" class="cchip in" data-w="' + t.getAttribute('data-w') + '">' + K.esc(all[+t.getAttribute('data-w')]) + '</button>');
      return sync();
    }
    var b = e.target.closest('.cbuilt .cchip');
    if (b && !b.disabled) {
      var src = sec.querySelector('.ctray .cchip[data-w="' + b.getAttribute('data-w') + '"]'); if (src) { src.disabled = false; src.classList.remove('used'); }
      b.remove(); return sync();
    }
    if (e.target.closest('.cmdreset')) { built.innerHTML = ''; sec.querySelectorAll('.ctray .cchip').forEach(function (x) { x.disabled = false; x.classList.remove('used'); }); return sync(); }
    if (e.target.closest('.cmdrun')) {
      var got = [].map.call(built.children, function (x) { return all[+x.getAttribute('data-w')]; }), ok = cmdNorm(got) === cmdNorm(c.parts);
      built.querySelectorAll('.cchip').forEach(function (x, n) { x.disabled = true; x.classList.add(ok || got[n] === c.parts[n] ? 'ok' : 'bad'); });
      sec.querySelectorAll('.ctray .cchip').forEach(function (x) { x.disabled = true; });
      sec.querySelector('.cmdbar').hidden = true; sec.querySelector('.mhint').hidden = true;
      record(j, ok); result(j, ok);
    }
  }
  /* same command if the words before the first flag match and the flag groups (--flag value) are the same in any order */
  function cmdNorm(w) {
    var k = 0; while (k < w.length && w[k].charAt(0) !== '-') k++;
    var groups = [], cur = null;
    w.slice(k).forEach(function (t) {
      if (t.charAt(0) === '-') { cur = [t]; groups.push(cur); if (t.indexOf('=') >= 0) cur = null; }
      else if (cur && cur.length === 1) cur.push(t);
      else { groups.push([t]); cur = null; }
    });
    return w.slice(0, k).join(' ') + ' | ' + groups.map(function (g) { return g.join(' '); }).sort().join(' ; ');
  }
  /* after a bug card: the wrong line and the fixed line, with the changed part marked */
  function bugDiff(c) {
    var a = c.code[c.bad], b = c.fix, i = 0, ea = a.length, eb = b.length;
    if (a === b) return '';
    while (i < ea && i < eb && a[i] === b[i]) i++;
    while (ea > i && eb > i && a[ea - 1] === b[eb - 1]) { ea--; eb--; }
    function dig(x, n) { return /\d/.test(x.charAt(n)); }      /* a number is marked as a whole: 644 -> 600, not 6[44] -> 6[00] */
    while (i && dig(a, i - 1) && (dig(a, i) || dig(b, i))) i--;
    while (dig(a, ea) && (dig(a, ea - 1) || dig(b, eb - 1))) { ea++; eb++; }
    function line(x, s0, e0, cls, sign) { return '<code class="dline ' + cls + '"><span class="dsign" aria-hidden="true">' + sign + '</span>' + K.keep(K.esc(x.slice(0, s0))) + (e0 > s0 ? '<mark>' + K.keep(K.esc(x.slice(s0, e0))) + '</mark>' : '') + K.esc(x.slice(e0)) + '</code>'; }
    return '<div class="bugdiff" aria-label="' + K.esc(tr('What changed')) + '"><p class="small">' + tr('What changed:') + '</p>' + line(a, i, ea, 'minus', '−') + line(b, i, eb, 'plus', '+') + '</div>';
  }

  /* mini game 1: build the pipeline (steps: [glyph, name, style]) */
  function block(b, id) {
    return '<button type="button" class="mblock" data-b="' + id + '"><span class="glyph ' + (b[2] || '') + '">' + K.esc(b[0]) + '</span><span class="bname">' + K.rich(b[1]) + '</span></button>';
  }
  function pipeBody(c) {
    var all = c.steps.map(function (b, n) { return { b: b, id: 's' + n }; }).concat((c.extra || []).map(function (b, n) { return { b: b, id: 'x' + n }; }));
    return qHead(c.q) +
      '<ol class="mpipe" aria-label="Pipeline steps">' + c.steps.map(function (_, n) { return '<li><button type="button" class="mslot" data-slot="' + n + '" aria-label="Step ' + (n + 1) + ', empty"><span class="mno">' + (n + 1) + '</span></button></li>'; }).join('') + '</ol>' +
      '<p class="mhint">' + tr('Tap a block to add it to the next empty step. Tap a step to take its block back.') + (c.extra && c.extra.length ? ' ' + tr('One block does not belong.') : '') + '</p>' +
      '<div class="mtray">' + K.shuffle(all).map(function (x) { return block(x.b, x.id); }).join('') + '</div>' +
      '<div class="mbar"><button type="button" class="btn go mrun" disabled>▶ ' + tr('Run') + '</button><span class="mmsg" role="status"></span></div>';
  }

  /* mini game 2: fix the indentation (lines: [spaces, text]) */
  function indentBody(c) {
    var yaml = c.step === 2;
    return qHead(c.q) +
      '<div class="editor dcode"><div class="ed-bar"><span class="file">' + (FILE[c.lang] || (yaml ? 'site.yml' : 'main.py')) + '</span><span>' + tr('Tap a line to add {n} spaces', { n: c.step }) + '</span></div>' +
      '<ol class="bug-lines">' + c.lines.map(function (l, n) {
        return '<li><button type="button" class="bugline iline" data-line="' + n + '" data-ind="0" aria-label="Line ' + (n + 1) + ', 0 spaces: ' + K.esc(l[1]) + '"><span class="num" aria-hidden="true">' + (n + 1) + '</span><span class="ws" aria-hidden="true"></span><span class="src">' + (yaml ? hlYaml(l[1]) : hlPy(l[1])) + '</span></button></li>';
      }).join('') + '</ol></div>' +
      '<p class="mhint">' + tr('Each tap pushes a line {n} spaces to the right. After the deepest level it goes back to 0.', { n: c.step }) + ' ' + tr(yaml ? 'In YAML, the lines under a line ending in <code>:</code> are indented 2 more.' : 'In Python, the lines under a line ending in <code>:</code> are indented 4 more.') + '</p>' +
      '<div class="mbar"><button type="button" class="btn go mrun">▶ ' + tr('Check') + '</button><span class="mmsg" role="status"></span></div>';
  }
  function maxInd(c) { return c.lines.reduce(function (m, l) { return Math.max(m, l[0]); }, 0) + c.step; }
  function setInd(btn, ind, c) {
    btn.setAttribute('data-ind', ind);
    btn.querySelector('.ws').textContent = new Array(ind + 1).join('·');
    btn.setAttribute('aria-label', 'Line ' + (+btn.getAttribute('data-line') + 1) + ', ' + ind + ' spaces: ' + c.lines[+btn.getAttribute('data-line')][1]);
  }

  /* ---------- results */
  function result(j, ok, restoring, verdict, extra) {
    var c = feedCards[j], sec = document.getElementById('c-' + j), res = sec.querySelector('.dres'), u = c.unit;
    sec.classList.remove('is-right', 'is-wrong');
    sec.classList.add('answered', ok ? 'is-right' : 'is-wrong');
    sec.classList.toggle('solved-late', !ok && !!verdict);
    var right = c.t === 'cmd' && !ok ? '<p class="small">' + tr('The right command:') + '</p><pre class="cright">' + K.keep(K.esc(c.parts.join(' '))) + '</pre>' :
      c.t === 'bug' && c.fix ? bugDiff(c) :
      c.t === 'order' && !ok ? '<p class="small">' + tr('The right order:') + '</p><ol class="right-order">' + c.items.map(function (x) { return '<li>' + K.rich(x) + '</li>'; }).join('') + '</ol>' : '';
    var finished = unitDone(u), last = c.pos === u.cards.length - 1;
    if (feedModes[j] === 'review' || feedModes[j] === 'mix') { extra = reviewNote[j] || ''; finished = false; last = false; }
    if (feedModes[j] === 'play') { extra = '<p class="revnote">' + tr('🎮 Game break done · it counts for today') + '</p>'; finished = false; last = false; }
    var gain = earned[j]; delete earned[j];
    res.innerHTML = '<p class="verdict">' + (verdict || tr(ok ? '✓ Correct!' : '✗ Not quite.')) + (!ok && c.w ? '<span class="vh"> ' + tr('Correct answer') + ': ' + K.esc(optBare(c, c.a)) + '.</span>' : '') + (restoring ? ' <span class="muted">' + tr('(done before)') + '</span>' : '') + (gain ? ' <span class="earn">+' + gain + ' 🪙</span>' : '') + '</p>' + right +
      (c.why ? '<p>' + gl(K.rich(c.why), c) + '</p>' : '') +
      (extra || (finished && !restoring ? '<p class="unitdone">' + tr('🎉 Unit complete:') + ' ' + K.esc(u.title) + '</p>' + cleanupBox(u) : '')) +
      '<button type="button" class="btn primary" data-next>' + tr(last || finished ? 'Next unit ↓' : 'Next ↓') + '</button>';
    res.hidden = false;
    if (!restoring) {
      res.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      sayVerdict(res.querySelector('.verdict')); ahead(sec);
    }
  }
  /* a screen reader hears right or wrong exactly once: the focus goes to the verdict, or, when we think a finger tapped, the text goes to a
     live region that is always on the page (text that appears together with its box is often missed) */
  var sayT = null;
  function sayVerdict(v) {
    var say = document.getElementById('srsay');
    if (!byTouch || !say) return focusSoon(v, 350);
    clearTimeout(sayT); say.textContent = '';
    sayT = setTimeout(function () { say.textContent = v.textContent; sayT = setTimeout(function () { say.textContent = ''; }, 5000); }, 60);
  }

  function markChoices(sec, c, picked) {
    sec.querySelectorAll('.choice').forEach(function (b) {
      b.disabled = true;
      var o = b.getAttribute('data-opt');
      if (o === c.a) { b.classList.add('right'); b.setAttribute('aria-label', tr('Correct answer') + ': ' + optBare(c, o)); }
      else if (o === picked) { b.classList.add('wrong'); b.setAttribute('aria-label', tr('Your answer, wrong') + ': ' + optBare(c, o)); }
    });
  }
  function markBug(sec, c, picked) {
    sec.querySelectorAll('.bugline').forEach(function (b) {
      b.disabled = true;
      var n = +b.getAttribute('data-line');
      if (n === c.bad) { b.classList.add('right'); b.setAttribute('aria-label', tr('Correct answer') + ': ' + (n + 1)); }
      else if (n === picked) { b.classList.add('wrong'); b.setAttribute('aria-label', tr('Your answer, wrong') + ': ' + (n + 1)); }
    });
  }
  function markOrder(sec, c) {
    sec.querySelectorAll('.ord').forEach(function (b) {
      b.disabled = true;
      var want = c.items.indexOf(b.getAttribute('data-item')) + 1, got = +(b.getAttribute('data-n') || 0);
      b.classList.add(want === got ? 'right' : 'wrong');
      b.setAttribute('aria-label', (want === got ? tr('Correct answer') : tr('Your answer, wrong')) + ': ' + want + '. ' + b.getAttribute('data-item'));
      if (!got) b.querySelector('.ordn').textContent = want;
    });
    sec.querySelector('.ord-reset').hidden = true;
  }

  function record(j, ok, nTries) {
    var c = feedCards[j], u = c.unit, wasDone = unitDone(u);
    if (!started) { started = true; K.track('game_start', { game_name: 'kramavriddhi_learn', level: u.n, unit_id: u.id }); }
    if (feedModes[j] === 'review') reviewNote[j] = reviewAnswer(c.id, ok);
    else if (feedModes[j] === 'mix') reviewNote[j] = mixAnswer(c.id, ok);
    else if (feedModes[j] === 'play') { gstat('puzzle').p++; K.track('game_break', { kind: 'puzzle', action: 'done', ok: ok ? 1 : 0 }); }
    else {
      st.done[c.id] = { ok: ok, d: today };
      if (nTries) st.done[c.id].tries = nTries;
      if (!ok && c.t !== 'learn') scheduleMiss(c.id);
    }
    if (!st.firstAns) { st.firstAns = today; K.track('first_answer', { topic: c.topic }); if (K.keepFiles) K.keepFiles(); }
    var bonus = bumpDay(), gain = (ok && c.t !== 'learn' ? (c.t === 'check' ? 2 : 1) : 0) + bonus;
    if (!wasDone && unitDone(u)) gain += 3;
    if (gain) { st.cr += gain; earned[j] = gain; }
    if (!wasDone && unitDone(u)) {
      var right = u.cards.filter(function (x) { return st.done[x.id].ok; }).length;
      K.track('level_complete', { game_name: 'kramavriddhi_learn', level: u.n, unit_id: u.id, stars: right === u.cards.length ? 3 : right >= u.cards.length * 0.6 ? 2 : 1 });
    }
    save();
    updatePill(); refreshStats(); renderEnd();
    if (bonus) goalCard(document.getElementById('c-' + j));
    if (!wasDone && unitDone(u) && feedModes[j] !== 'review' && levelJustDone(u)) chalFeedCard(j, u);
    if (BUD && c.t !== 'learn' && feedModes[j] !== 'review' && feedModes[j] !== 'play') { BUD.answered(ok); buddyAfterAnswer(); }
    if (bonus) goalSay();
    buddyBadges();
  }
  /* a game, the command drill or an interview session counts as one card, and can be the one that reaches the goal */
  function gameCounts(sec, coins) {
    var bonus = bumpDay(); st.cr += coins + bonus;
    save(); updatePill(); refreshStats(); renderEnd();
    if (bonus) { goalCard(sec); goalSay(); }
  }
  /* the goal card says it; Chiku only celebrates (a message would cover the card) and speaks later. A screen reader hears it at once */
  function goalSay() {
    readOut(streakNow() > 1 ? tr('Goal done! 🔥 {n} days in a row. You can stop here or keep going.', { n: streakNow() }) : tr('Goal done! 🔥 You can stop here or keep going.'));
    if (!BUD) return;
    BUD.mood('celebrate');
    setTimeout(function () {
      if (!document.getElementById('c-end')) return;
      var left = dueReviews().filter(function (x) { return !answeredToday(x.id); }).length;
      if (!(st.buddy || {}).nameAsked) budSay('name_offer', tr('Want to give me a name?'), { prio: 3, tip: true, once: true, action: { label: tr('Name me'), run: function () { BUD.rename(); } } });
      if (left) budSay('reviews_left', tr('Nice! You still have {n} reviews today, if you like.', { n: left }), { prio: 3, action: { label: tr('Go to reviews'), run: navReviews } });
    }, 20000);
    setTimeout(function () { if (document.querySelector('#feed .dcard[data-j]')) buddyMemeOffer('goal'); }, 45000);
  }
  var liveBox = null;
  function readOut(text) {      /* read out by screen readers, not shown */
    if (!liveBox) { liveBox = document.createElement('p'); liveBox.className = 'chsr'; liveBox.setAttribute('aria-live', 'polite'); document.body.appendChild(liveBox); }
    setTimeout(function () { liveBox.textContent = text; }, 120);
  }
  /* the card right after the one that reached the goal (UX expert, 23 Dec 2026): three buttons at most. The reminder is the main one until it is set;
     after three goal days without a tap it is only a link. The Home screen is offered once, on the second goal day. "Challenge a friend" carries the
     result; with fewer than five answered questions it is a plain share */
  function goalCard(sec) {
    if (!sec || !feed.contains(sec) || document.getElementById('c-goal')) return;
    var s = streakNow() || 1, n = shields(), app = K.installState(), rem = !st.rem && (st.remAsk || 0) < 3, addApp = goalDays() > 1 && app !== 'installed' && !st.appAsk, du = duelPick();
    var line = s > 1 ? tr('{n} days in a row.', { n: s }) + ' ' + tr('Come back tomorrow to keep your streak.') + (st.best > s ? ' ' + tr('Your best: {n}.', { n: st.best }) : '')
      : st.best > 1 ? tr('New start today. Your best is {n} days.', { n: st.best }) : tr('Good place to stop. Come back tomorrow to keep your streak.');
    var sh = !st.shSeen && n ? tr(n > 1 ? '🛡️ You have {n} shields: if you miss a day, your streak is safe.' : '🛡️ You have 1 shield: if you miss a day, your streak is safe.', { n: n }) : newShield ? tr('🛡️ New shield earned') : '';
    var remLink = 'data-goalrem href="' + K.reminderGoogle(st.remTime || '19:00') + '" target="_blank" rel="noopener">' + tr('⏰ Daily reminder') + '</a>';
    sec.insertAdjacentHTML('afterend', '<section class="dcard goalcard" id="c-goal" aria-label="' + K.esc(tr('Daily goal done!')) + '"><div class="dinner post">' +
      '<p class="kicker">' + todayLine() + '</p><p class="goalfire" aria-hidden="true">🔥' + s + '</p><h2 class="uh-title">' + tr('Daily goal done!') + '</h2>' +
      '<p class="uh-sub">' + line + '</p>' + (sh ? '<p class="shline">' + sh + '</p>' : '') +
      '<div class="goalbtns">' + (rem ? '<a class="btn go" ' + remLink : '<button type="button" class="btn go" data-next>' + tr('Keep going ↓') + '</button>') +
      (du ? '<a class="btn ghost" data-duel="goal" href="' + K.wa(duelText(du)) + '" target="_blank" rel="noopener">' + tr('💬 Challenge a friend') + '</a>'
        : '<a class="btn ghost" href="' + K.wa(tr('I finished my daily goal on Kramavriddhi Learn. Streak: {n} days 🔥', { n: s }) + ' ' + shareUrl(st.tracks)) + '" target="_blank" rel="noopener">' + tr('Share on WhatsApp') + '</a>') +
      (rem ? '<button type="button" class="btn ghost" data-next>' + tr('Keep going ↓') + '</button>' : st.rem ? '' : '<a class="txtlink" ' + remLink) +
      (addApp ? '<button type="button" class="txtlink" data-goalapp aria-expanded="false">' + tr('📲 Add Learn to your Home screen') + '</button><p class="apphelp" hidden>' + HOME_HELP[app] + '</p>' : '') +
      '</div></div></section>');
    if (sh) st.shSeen = 1;
    if (rem) st.remAsk = (st.remAsk || 0) + 1;
    if (addApp) st.appAsk = 1;
    save(); K.track('daily_goal_card', {});
  }
  function goalClick(e) {
    if (e.target.closest('[data-goalrem]')) { st.rem = 1; save(); K.track('reminder_add', { cal: 'google', from: 'goal' }); return; }
    var b = e.target.closest('[data-goalapp]'); if (!b) return;
    var p = b.nextElementSibling; p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden);
    if (!p.hidden) K.track('app_install_help', { how: K.installState() });
  }
  function todayLine() { return tr(GOAL === 1 ? 'Today · {n} of 1 card' : 'Today · {n} of {m} cards', { n: Math.min(todayCount(), GOAL), m: GOAL }); }

  /* cards a day: in the profile and under "More" on the first card */
  function goalSwitch() {
    return '<div class="goalset" role="group" aria-label="' + K.esc(tr('Cards a day')) + '"><span aria-hidden="true">' + tr('Cards a day') + '</span>' +
      [1, 3, FULL_DAY].map(function (n) { return '<button type="button" data-goal="' + n + '" aria-pressed="' + (n === GOAL) + '">' + n + '</button>'; }).join('') + '</div><p class="goalnote" role="status"></p>';
  }
  function setGoal(n) {
    GOAL = n; if (n === FULL_DAY) delete st.goal; else st.goal = n;
    var bonus = countGoal(); st.cr += bonus;                              /* today's cards may already be enough for the smaller goal */
    save(); K.track('goal_set', { goal: n });
    if (feed.querySelector('.profilepage')) { renderProfile(); var on = feed.querySelector('[data-goal="' + n + '"]'); if (on) on.focus({ preventScroll: true }); }
    updatePill(); refreshStats(); renderEnd();
    feed.querySelectorAll('[data-goal]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-goal') === n); });
    feed.querySelectorAll('.goalnote').forEach(function (p) { p.textContent = bonus ? goalDone() : ''; });
    buddyBadges();
  }
  function goalDone() { return tr('✓ Goal done for today') + ' · 🔥 ' + streakNow(); }
  function shieldLine() {
    var n = shields();
    return '<p class="shline">' + (n ? tr(n > 1 ? '🛡️ {n} shields ready. A shield keeps your streak if you miss a day.' : '🛡️ 1 shield ready. It keeps your streak if you miss a day.', { n: n }) : tr('🛡️ No shield now. You get one for every 7 days in a row.')) + '</p>';
  }

  function refreshStats() {
    var s = streakNow(), e1 = document.getElementById('s-streak'), e2 = document.getElementById('s-today'), e3 = document.getElementById('s-units');
    if (!e1) return;
    var unitsDone = 0;
    st.tracks.forEach(function (id) { unitsDone += liveUnits(TR[id]).filter(unitDone).length; });
    e1.textContent = s ? '🔥' + s : '0'; e2.textContent = Math.min(todayCount(), GOAL) + '/' + GOAL; e3.textContent = unitsDone;
    var e5 = document.getElementById('s-cr'); if (e5) e5.textContent = st.cr;
    var e4 = document.getElementById('s-review'); if (e4) e4.innerHTML = reviewLine();
    feed.querySelectorAll('[data-trow]').forEach(function (li) {
      var t = TR[li.getAttribute('data-trow')], p = levelProgress(t), pct = p.live ? Math.round(p.done / p.live * 100) : 0;
      li.querySelector('.tr-now').textContent = p.label;
      li.querySelector('.bar i').style.width = pct + '%';
      li.querySelector('.bar').setAttribute('aria-label', tr('{n} of {m} units done', { n: p.done, m: p.live }));
      li.querySelector('.tr-count').textContent = countLine(t, p);
      var box = li.querySelector('.pathbox'); if (li.querySelector('details').open) box.innerHTML = pathHtml(t);
    });
  }

  /* ---------- mini game logic */
  function pipeClick(sec, j, e) {
    var c = feedCards[j], tray = sec.querySelector('.mtray'), run = sec.querySelector('.mrun'), msg = sec.querySelector('.mmsg');
    var b = e.target.closest('.mblock'), slot = e.target.closest('.mslot');
    if (b && b.parentNode === tray) {
      var empty = sec.querySelector('.mslot:not(.filled)');
      if (!empty) return;
      empty.classList.add('filled'); empty.classList.remove('bad');
      empty.setAttribute('data-b', b.getAttribute('data-b'));
      empty.innerHTML = '<span class="mno">' + (+empty.getAttribute('data-slot') + 1) + '</span>' + b.innerHTML;
      empty.setAttribute('aria-label', 'Step ' + (+empty.getAttribute('data-slot') + 1) + ': ' + b.querySelector('.bname').textContent + '. Tap to take it back.');
      b.remove(); msg.textContent = '';
    } else if (slot && slot.classList.contains('filled') && !slot.classList.contains('ok')) {
      unslot(sec, slot);
    } else if (e.target.closest('.mrun') && !run.disabled) {
      tries[j] = (tries[j] || 0) + 1;
      var good = 0;
      sec.querySelectorAll('.mslot').forEach(function (s) {
        if (s.getAttribute('data-b') === 's' + s.getAttribute('data-slot')) { s.classList.add('ok'); good++; }
        else { s.classList.add('bad'); unslot(sec, s, true); }
      });
      if (good === c.steps.length) {
        sec.querySelector('.mpipe').classList.add('flowing');
        tray.hidden = true; sec.querySelector('.mhint').hidden = true; run.hidden = true;
        msg.textContent = '';
        var ok = tries[j] === 1;
        record(j, ok, tries[j]);
        setTimeout(function () { result(j, ok, false, ok ? tr('✓ Data is flowing! Solved first try.') : tr('✓ Solved in {n} runs.', { n: tries[j] })); }, reduce ? 0 : 700);
        return;
      }
      msg.textContent = tr('{n} of {m} right. Wrong blocks went back. Try again.', { n: good, m: c.steps.length });
    }
    run.disabled = !!sec.querySelector('.mslot:not(.filled)');
  }
  function unslot(sec, s, keepBad) {
    var id = s.getAttribute('data-b'); if (!id) return;
    var c = feedCards[+sec.getAttribute('data-j')], bdef = id.charAt(0) === 's' ? c.steps[+id.slice(1)] : c.extra[+id.slice(1)];
    sec.querySelector('.mtray').insertAdjacentHTML('beforeend', block(bdef, id));
    s.classList.remove('filled', 'ok'); if (!keepBad) s.classList.remove('bad');
    s.removeAttribute('data-b');
    s.innerHTML = '<span class="mno">' + (+s.getAttribute('data-slot') + 1) + '</span>';
    s.setAttribute('aria-label', 'Step ' + (+s.getAttribute('data-slot') + 1) + ', empty');
  }

  function indentClick(sec, j, e) {
    var c = feedCards[j], msg = sec.querySelector('.mmsg'), line = e.target.closest('.iline');
    if (line && !line.disabled) {
      var ind = +line.getAttribute('data-ind') + c.step;
      if (ind > maxInd(c)) ind = 0;
      setInd(line, ind, c); line.classList.remove('wrong'); msg.textContent = '';
      return;
    }
    if (e.target.closest('.mrun')) {
      tries[j] = (tries[j] || 0) + 1;
      var bad = 0;
      sec.querySelectorAll('.iline').forEach(function (b) {
        var want = c.lines[+b.getAttribute('data-line')][0];
        if (+b.getAttribute('data-ind') !== want) { bad++; b.classList.add('wrong'); } else b.classList.remove('wrong');
      });
      if (!bad) {
        sec.querySelectorAll('.iline').forEach(function (b) { b.disabled = true; b.classList.add('right'); });
        sec.querySelector('.mrun').hidden = true; sec.querySelector('.mhint').hidden = true; msg.textContent = '';
        var ok = tries[j] === 1;
        record(j, ok, tries[j]);
        result(j, ok, false, ok ? tr('✓ It runs! Solved first try.') : tr('✓ Solved in {n} tries.', { n: tries[j] }));
        return;
      }
      msg.textContent = tr(bad > 1 ? '{n} lines have the wrong indent (red). Fix and check again.' : '1 line has the wrong indent (red). Fix and check again.', { n: bad });
    }
  }

  /* ---------- clicks */
  feed.addEventListener('click', function (e) {
    var io = e.target.closest('[data-ivopen]'); if (io) { e.preventDefault(); ivOpen(io.getAttribute('data-ivopen') || null, io.getAttribute('data-from') || 'profile'); return; }
    if (ivClick(e)) return;
    var cp = e.target.closest('[data-copy]'); if (cp && !e.target.closest('.chalpage')) { copyCode(cp); return; }
    var sy = e.target.closest('[data-say]'); if (sy) { sayCard(sy); return; }
    if (e.target.closest('[data-bopen]')) { if (BUD) BUD.open(); return; }
    if (e.target.closest('[data-drill]')) { drillStart(e.target.closest('.dcard').previousElementSibling); return; }
    var dsec = e.target.closest('.drillcard'); if (dsec) { drillClick(e, dsec); return; }
    if (e.target.closest('[data-brenameopen]')) { if (BUD) BUD.rename(); return; }
    if (e.target.closest('[data-backup]')) { dataBackup(); return; }
    if (e.target.closest('[data-deldata]')) { var dq = document.querySelector('.pfdelask:not(.pfresask)'); dq.hidden = false; e.target.closest('[data-deldata]').setAttribute('aria-expanded', 'true'); dq.querySelector('[data-delno]').focus(); return; }
    if (e.target.closest('[data-delno]')) { document.querySelector('.pfdelask:not(.pfresask)').hidden = true; var db = document.querySelector('[data-deldata]'); db.setAttribute('aria-expanded', 'false'); db.focus(); return; }
    if (e.target.closest('[data-resno]')) { pendingRestore = null; document.querySelector('.pfresask').hidden = true; document.querySelector('.pfdatamsg').textContent = ''; return; }
    if (e.target.closest('[data-resyes]')) { applyRestore(); return; }
    if (e.target.closest('[data-delyes]')) { dataDelete(); return; }
    var bm = e.target.closest('[data-bmode]');
    if (bm) { st.buddy = st.buddy || {}; st.buddy.mode = bm.getAttribute('data-bmode'); save(); K.track('buddy_setting', { mode: st.buddy.mode, calm: st.buddy.calm ? 1 : 0 }); renderProfile(); return; }
    if (e.target.closest('[data-bcalm]')) { st.buddy = st.buddy || {}; st.buddy.calm = !st.buddy.calm; save(); K.track('buddy_setting', { mode: st.buddy.mode || 'on', calm: st.buddy.calm ? 1 : 0 }); renderProfile(); if (BUD) BUD.place(); return; }
    if (duelClick(e) || chalClick(e) || pgClick(e)) return;
    if (e.target.closest('[data-profile]')) { e.preventDefault(); openProfile(); return; }
    if (e.target.closest('[data-back]')) { e.preventDefault(); history.replaceState(null, '', location.pathname); renderFeed(true); return; }
    if (e.target.closest('[data-reels]')) { setReels(!st.reels); return; }
    var lb = e.target.closest('[data-lang]');
    if (lb) { st.lang = lb.getAttribute('data-lang'); save(); K.track('lang_switch', { lang: st.lang }); location.reload(); return; }
    if (e.target.closest('#appbox') && appClick(e)) return;
    if (e.target.closest('[data-pick]')) { e.preventDefault(); history.replaceState(null, '', location.pathname + '?pick=1'); renderPicker(); window.scrollTo(0, feed.getBoundingClientRect().top + window.scrollY - 70); return; }
    if (e.target.closest('[data-start]')) { var first = feed.querySelector('.dcard[data-j].answered') ? feed.querySelector('.dcard[data-j]:not(.answered)') || document.getElementById('c-end') : feed.querySelector(OPEN_AT); if (first) scrollToCard(first); return; }
    var gb = e.target.closest('[data-goal]'); if (gb) { setGoal(+gb.getAttribute('data-goal')); return; }
    if (e.target.closest('[data-less]')) { setGoal(3); var bs = e.target.closest('.backstrip'); e.target.closest('[data-less]').outerHTML = '<p class="small" tabindex="-1">' + tr('✓ 3 cards a day. You can change it in your profile.') + '</p>'; focusSoon(bs.lastElementChild, 0); return; }
    if (e.target.closest('.goalcard')) goalClick(e);
    var gt = e.target.closest('.gterm'); if (gt) { glossOpen(gt); return; }
    if (e.target.closest('[data-gclose]')) { var gp = e.target.closest('.gpop'); glossClose(gp); return; }
    if (e.target.closest('.gpop')) return;
    var gbSec = e.target.closest('.dcard.gamebreak'); if (gbSec) { gbClick(e, gbSec); return; }
    var mSec = e.target.closest('.dcard.memecard'); if (mSec) { memeClick(e, mSec); return; }
    var cs = e.target.closest('[data-cleanskip]');
    if (cs) { skipAllCleanups(); save(); var ch = cs.closest('.cleanhead'); ch.querySelector('.dinner').innerHTML = '<p class="kicker">🧹 ' + tr('OK, nothing to clean.') + '</p>'; return; }
    if (e.target.closest('[data-memetoggle]')) { st.memesOff = !st.memesOff; save(); K.track('meme_toggle', { on: st.memesOff ? 0 : 1 }); renderProfile(); return; }
    if (e.target.closest('[data-more]')) { var endSec = document.getElementById('c-end'), before = feedCards.length; endSec.insertAdjacentHTML('beforebegin', nextBlocks()); renderEnd(); var n = document.getElementById('c-' + before); if (n) scrollToCard(n.previousElementSibling || n); return; }
    var to = e.target.closest('[data-testout]');
    if (to) {
      var tu = UNIT[to.getAttribute('data-testout')], firstCheck = -1;
      testing[tu.id] = true;
      feedCards.forEach(function (fc, k) { if (firstCheck < 0 && fc.unit === tu && fc.t === 'check' && !isDone(fc)) firstCheck = k; });
      to.parentNode.innerHTML = '<span>' + tr('Answer the checkpoint questions below. Get them all right to skip the unit.') + '</span>';
      if (firstCheck >= 0) scrollToCard(document.getElementById('c-' + firstCheck));
      return;
    }
    var nx = e.target.closest('[data-next]');
    if (nx) { var next = nx.closest('.dcard').nextElementSibling; if (next) scrollToCard(next); return; }
    var sec = e.target.closest('.dcard[data-j]'); if (!sec) return;
    var j = +sec.getAttribute('data-j'), c = feedCards[j];
    var lk = e.target.closest('[data-like]'); if (lk) { setLike(sec, c, !st.likes[c.id]); return; }
    var sv = e.target.closest('[data-save]');
    if (sv) {
      var on = !st.saved[c.id];
      if (on) st.saved[c.id] = 1; else delete st.saved[c.id];
      sv.setAttribute('aria-pressed', on); save(); renderEnd();
      return;
    }
    var ln = e.target.closest('[data-learn]');
    if (ln) {
      var box = document.getElementById('lb-' + j), open = box.hidden;
      box.hidden = !open; ln.setAttribute('aria-expanded', open);
      if (open) { box.innerHTML = learnBox(c); K.track('daily_learn_more', { topic: c.topic }); box.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
      return;
    }
    var nb = e.target.closest('[data-note]');
    if (nb) {
      var nbox = document.getElementById('nb-' + j), nopen = nbox.hidden;
      nbox.hidden = !nopen; nb.setAttribute('aria-expanded', nopen);
      if (nopen) { var ta = nbox.querySelector('textarea'); nbox.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); setTimeout(function () { ta.focus({ preventScroll: true }); }, 250); }
      return;
    }
    if (e.target.closest('[data-notesave]')) { saveNote(sec, c); return; }
    var ask = e.target.closest('[data-ask]');
    if (ask) { saveNote(sec, c, true); ask.href = K.wa(askText(c, sec.querySelector('.pnotebox textarea').value)); K.track('ask_doubt', { topic: c.topic }); return; }
    if (e.target.closest('.plearnbox, .pactions, .pnotebox')) return;
    if (isDone(c) && sec.classList.contains('answered')) return;
    var hb = e.target.closest('[data-hint], [data-reveal]');
    if (hb) { if (!sec.classList.contains('answered')) helpClick(sec, j, c, hb); return; }
    if (c.t === 'learn') { if (e.target.closest('[data-got]')) { sayStop(); e.target.closest('.mbar').hidden = true; record(j, true); result(j, true, false, tr('✓ Got it')); } return; }
    if (c.t === 'pipe') return pipeClick(sec, j, e);
    if (c.t === 'indent') return indentClick(sec, j, e);
    if (c.t === 'cmd') return cmdClick(sec, j, e);
    var ch = e.target.closest('.choice');
    if (ch && !ch.disabled) { var ok = ch.getAttribute('data-opt') === c.a; markChoices(sec, c, ch.getAttribute('data-opt')); record(j, ok); result(j, ok, false, null, testOutResult(c)); return; }
    var bl = e.target.closest('.bugline');
    if (bl && !bl.disabled) { var p = +bl.getAttribute('data-line'), ok2 = p === c.bad; markBug(sec, c, p); record(j, ok2); result(j, ok2); return; }
    if (e.target.closest('.ord-reset')) { sec.querySelectorAll('.ord').forEach(function (b) { b.removeAttribute('data-n'); b.classList.remove('picked'); b.querySelector('.ordn').textContent = ''; }); e.target.closest('.ord-reset').hidden = true; return; }
    var od = e.target.closest('.ord');
    if (od && !od.disabled && !od.getAttribute('data-n')) {
      var all = sec.querySelectorAll('.ord'), n2 = sec.querySelectorAll('.ord[data-n]').length + 1;
      od.setAttribute('data-n', n2); od.classList.add('picked'); od.querySelector('.ordn').textContent = n2;
      sec.querySelector('.ord-reset').hidden = false;
      if (n2 === all.length) {
        var ok3 = true;
        all.forEach(function (b) { if (c.items.indexOf(b.getAttribute('data-item')) + 1 !== +b.getAttribute('data-n')) ok3 = false; });
        markOrder(sec, c); record(j, ok3); result(j, ok3);
      }
    }
  });
  /* open a unit's path when its row is expanded */
  feed.addEventListener('toggle', function (e) {
    var d = e.target; if (!d.matches || !d.matches('details') || !d.open) return;
    var li = d.closest('[data-trow]'); if (li) li.querySelector('.pathbox').innerHTML = pathHtml(TR[li.getAttribute('data-trow')]);
  }, true);

  function setLike(sec, c, on, pop) {
    if (on && !st.likes[c.id] && feedModes[+sec.getAttribute('data-j')] === 'play') gstat('puzzle').l++;
    if (on) st.likes[c.id] = 1; else delete st.likes[c.id];
    sec.querySelector('[data-like]').setAttribute('aria-pressed', on);
    save();
    if (on && pop && !reduce) { var h = sec.querySelector('.bigheart'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); }
  }
  feed.addEventListener('dblclick', function (e) {
    var area = e.target.closest('.phead, .dq, .snippet, .lbody'); if (!area || Date.now() - slipped < 700) return;      /* a double tap on Next is not a like */
    var sec = area.closest('.dcard[data-j]'); if (!sec) return;
    setLike(sec, feedCards[+sec.getAttribute('data-j')], true, true);
  });

  /* slide to a card in a quarter of a second. The browser's own smooth scroll took about 0.7 s, and a quick tap on an answer during that time
     hit whatever was passing under the finger (audit item 18). Snapping is off while the page moves; a touch or the wheel stops the slide */
  var SLIDE_MS = 250, slide = null, caught = null, slipped = 0;
  function slideStop(wait) {
    if (!slide) return;
    slide = null;
    setTimeout(function () { if (!slide) document.documentElement.style.scrollSnapType = ''; }, wait);
  }
  document.addEventListener('wheel', function () { slideStop(400); }, { passive: true, capture: true });
  document.addEventListener('pointerdown', function () {
    caught = slide && slide.left > 8 ? { el: slide.el, at: Date.now() } : null;
    slideStop(400);                                                          /* snap again only after the tap has landed */
  }, { passive: true, capture: true });
  /* the finger only tapped: nobody can aim at anything on a moving page (often it is the second tap of a double tap on Next), so this tap answers
     nothing and the slide goes on. A finger that scrolls sends no click: then the slide stays stopped */
  document.addEventListener('click', function (e) {
    var c = caught; caught = null;
    if (!c || Date.now() - c.at > 800 || !feed.contains(c.el) || !feed.contains(e.target)) return;
    e.preventDefault(); e.stopImmediatePropagation(); slipped = Date.now(); slideTo(c.el);
  }, true);
  function slideTo(el) {
    if (document.hidden) { el.scrollIntoView({ block: 'start' }); return; }
    var html = document.documentElement, screen = window.innerHeight, y = window.scrollY, after = 0,
      pad = (parseFloat(getComputedStyle(html).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0), way = goal() - y;
    /* asked again in every frame: a card that was never on screen gets its real height only on the way, and that moves the goal */
    function goal() { return Math.max(0, Math.min(window.scrollY + el.getBoundingClientRect().top - pad, html.scrollHeight - window.innerHeight)); }
    if (Math.abs(way) > 2 * screen) way = way > 0 ? screen : -screen;        /* far away: jump close, then slide the last screen */
    var me = slide = { t0: 0, el: el, left: Math.abs(way) };
    html.style.scrollSnapType = 'none';
    requestAnimationFrame(function step(t) {
      if (slide !== me) return;
      me.t0 = me.t0 || t;
      var k = reduce ? 1 : Math.min(1, (t - me.t0) / SLIDE_MS), rest = way * Math.pow(1 - k, 3), to = goal() - rest, off = Math.abs(to - window.scrollY) > 1;
      me.left = Math.abs(rest);
      if (after && off && window.scrollY !== y) return slideStop(0);         /* arrived, and the learner scrolls on with the keyboard */
      if (off || k < 1) window.scrollTo(0, to);
      y = window.scrollY;
      if (k < 1 || ++after < 10) requestAnimationFrame(step); else slideStop(0);      /* stay on the card for some frames, until all heights are real */
    });
  }
  /* the browser does not lay out cards that are off screen (learn.css, content-visibility). While the learner reads this card, get the next two
     ready in quiet moments, one by one, so the slide to them is smooth on a slow phone too */
  function ahead(sec) {
    var next = [], n = sec, quiet = window.requestIdleCallback || function (f) { setTimeout(f, 200); };
    while (n && next.length < 2) { n = n.nextElementSibling; if (n && n.classList.contains('dcard')) next.push(n); }
    (function one() { var el = next.shift(); if (el) quiet(function () { el.style.contentVisibility = 'visible'; one(); }, { timeout: 1500 }); })();
  }
  function scrollToCard(el) {
    sayStop(); slideTo(el); setTimeout(function () { ahead(el); }, 400);
    focusSoon(el.querySelector('.dtype, .kicker, .dq, .uh-title, h2') || el.querySelector('button:not([disabled]):not([hidden]), a'), 400);   /* the card's first words, not answer A */
  }

  /* show cards that were done before (only a shared card can be) as answered */
  function restoreAll() {
    feedCards.forEach(function (c, j) {
      if (!isDone(c) || feedModes[j]) return;                                /* a review, a mixed question or a game break is a new try */
      var sec = document.getElementById('c-' + j), d = st.done[c.id];
      if (!sec || sec.classList.contains('answered')) return;
      showSolution(sec, c);
      var g = c.t === 'pipe' || c.t === 'indent' || c.t === 'cmd';
      result(j, d.ok, true, st.revealed[c.id] ? '🔓 ' + tr('Solution shown') : c.t === 'learn' ? tr('✓ Got it') : g ? (d.ok ? tr('✓ Solved first try.') : d.tries ? tr('✓ Solved in {n} tries.', { n: d.tries }) : tr('✓ Solved.')) : null);
    });
  }

  /* the right answer shown on the card (used for cards done before, and for Show solution) */
  function showSolution(sec, c) {
    if (c.t === 'output' || c.t === 'choice' || c.t === 'check') markChoices(sec, c, null);
    else if (c.t === 'bug') markBug(sec, c, null);
    else if (c.t === 'cmd') { sec.querySelector('.cbuilt').innerHTML = c.parts.map(function (w) { return '<span class="cchip in ok">' + K.esc(w) + '</span>'; }).join(''); sec.querySelector('.ctray').hidden = true; sec.querySelector('.cmdbar').hidden = true; sec.querySelector('.mhint').hidden = true; }
    else if (c.t === 'order') { sec.querySelectorAll('.ord').forEach(function (b) { b.setAttribute('data-n', c.items.indexOf(b.getAttribute('data-item')) + 1); b.querySelector('.ordn').textContent = b.getAttribute('data-n'); }); markOrder(sec, c); }
    else if (c.t === 'learn') sec.querySelector('.mbar').hidden = true;
    else if (c.t === 'pipe') {
      sec.querySelectorAll('.mslot').forEach(function (s) {
        var n = +s.getAttribute('data-slot'), b = c.steps[n];
        s.className = 'mslot filled ok'; s.setAttribute('data-b', 's' + n);
        s.innerHTML = '<span class="mno">' + (n + 1) + '</span><span class="glyph ' + (b[2] || '') + '">' + K.esc(b[0]) + '</span><span class="bname">' + K.rich(b[1]) + '</span>';
      });
      sec.querySelector('.mtray').hidden = true; sec.querySelector('.mhint').hidden = true; sec.querySelector('.mrun').hidden = true;
    } else if (c.t === 'indent') {
      sec.querySelectorAll('.iline').forEach(function (b) { setInd(b, c.lines[+b.getAttribute('data-line')][0], c); b.disabled = true; b.classList.add('right'); });
      sec.querySelector('.mrun').hidden = true; sec.querySelector('.mhint').hidden = true;
    }
  }

  /* =====================================================================
     Credits: 💡 50/50 hint and 🔓 Show solution (Phase S2)
     ===================================================================== */
  function helpBar(c) {
    var fifty = c.t === 'choice' || c.t === 'output';
    return '<div class="helpbar">' +
      (fifty ? '<button type="button" class="hbtn" data-hint>💡 50/50 <span class="hcost">' + COST.hint + ' 🪙</span></button>' : '') +
      '<button type="button" class="hbtn" data-reveal aria-label="' + K.esc(tr('Show solution')) + '">🔓 ' + tr('Solution') + ' <span class="hcost">' + COST.reveal + ' 🪙</span></button>' +
      '<p class="hmsg" role="status"></p></div>';
  }
  function helpClick(sec, j, c, btn) {
    var kind = btn.hasAttribute('data-hint') ? 'hint' : 'reveal', cost = COST[kind], msg = sec.querySelector('.hmsg');
    if (st.cr < cost) { msg.textContent = tr('You have {n} 🪙. Answer cards right to earn more.', { n: st.cr }); return; }
    if (!btn.hasAttribute('data-armed')) {          /* tap twice, so credits are never spent by mistake */
      sec.querySelectorAll('[data-armed]').forEach(function (b) { b.removeAttribute('data-armed'); });
      btn.setAttribute('data-armed', '1');
      msg.textContent = tr(kind === 'hint' ? 'Tap again to remove 2 wrong answers for {n} 🪙.' : 'Tap again to see the solution for {n} 🪙. The card will come back for review.', { n: cost });
      setTimeout(function () { if (btn.isConnected) { btn.removeAttribute('data-armed'); if (msg.textContent.indexOf('🪙') >= 0 && !btn.disabled) msg.textContent = ''; } }, 5000);
      return;
    }
    st.cr -= cost; K.track('credit_spend', { kind: kind, topic: c.topic });
    if (kind === 'hint') {
      var wrong = [].slice.call(sec.querySelectorAll('.choice:not(:disabled)')).filter(function (b) { return b.getAttribute('data-opt') !== c.a; });
      K.shuffle(wrong).slice(0, 2).forEach(function (b) { b.disabled = true; b.classList.add('out'); });
      btn.remove(); msg.textContent = tr('2 wrong answers removed.');
      save(); updatePill(); refreshStats();
      return;
    }
    st.revealed[c.id] = { d: today };
    showSolution(sec, c);
    record(j, false, tries[j]);
    result(j, false, false, '🔓 ' + tr('Solution shown'), '<p class="revnote">' + tr('Saved in your profile under “Solutions I opened”. This card comes back tomorrow for review.') + '</p>');
  }
  /* the first words of a card, for the lists of saved cards and opened solutions; the name of its unit as long as its lessons are not here */
  function cardTitle(c) { return !c.unit.track.here ? c.unit.title : c.t === 'learn' ? c.title : stdQ(c) ? stdText(c) + ' ' + c.code.split('\n')[0] : plain(c.q); }
  /* they can be from skills the learner has put away: get those lessons too, then write the lists again */
  function fillLists() {
    var ids = [];
    Object.keys(st.saved).concat(Object.keys(st.revealed)).forEach(function (id) { var t = CARD[id] && CARD[id].unit.track; if (t && !t.here && ids.indexOf(t.id) < 0) ids.push(t.id); });
    if (ids.length) kvLoad([].concat.apply([], ids.map(function (id) { return kvNames(TR[id], TE); })), function () {
      if (ids.map(function (id) { return fill(TR[id]); }).some(Boolean)) document.querySelectorAll('[data-lists]').forEach(function (el) { el.innerHTML = lists(el.getAttribute('data-lists')); });
    });
  }
  function lists(at) { return at === 'end' ? savedList() + revealedList() : revealedList() + savedList(); }
  function revealedList() {
    var ids = Object.keys(st.revealed).filter(function (id) { return CARD[id]; }).sort(function (a, b) { return st.revealed[b].d - st.revealed[a].d; });
    if (!ids.length) return '';
    return '<h3 class="pfh">🔓 ' + tr('Solutions I opened') + ' (' + ids.length + ')</h3><p class="nhelp">' + tr('Tap one to open that reel again and read the concept.') + '</p><ul class="savedlist">' + ids.slice(0, 30).map(function (id) {
      var c = CARD[id], title = cardTitle(c);
      return '<li class="t-' + tkey(c.topic) + '"><a href="#card=' + id + '"><span class="pav" aria-hidden="true">' + K.esc(topicOf(c).ab) + '</span><span><strong>' + K.esc(c.unit.track.name) + ' · ' + K.esc(c.unit.title) + '</strong><br>' + K.esc(title.length > 80 ? title.slice(0, 78) + '…' : title) + '</span></a></li>';
    }).join('') + '</ul>';
  }

  /* =====================================================================
     Meme breaks: a light, original meme every 10 cards, with a real lesson (Phase S3)
     ===================================================================== */
  st.laughs = st.laughs || {};
  function memeHtml() {
    var all = window.KV_MEMES || [];
    if (st.memesOff || !all.length) return '';
    var pool = all.filter(function (m) { return st.tracks.indexOf(m.tr) >= 0 && TR[m.tr]; });
    if (!pool.length) return '';
    var seen = st.memeSeen || [], avail = pool.filter(function (m) { return seen.indexOf(m.id) < 0; });
    if (!avail.length) { seen = seen.filter(function (id) { return !pool.some(function (m) { return m.id === id; }); }); avail = pool; }
    var shown = {}; feed.querySelectorAll('.memecard').forEach(function (x) { shown[x.getAttribute('data-meme')] = 1; });
    var fresh = avail.filter(function (m) { return !shown[m.id]; }); if (fresh.length) avail = fresh;
    var m = avail[Math.floor(Math.random() * avail.length)], t = TR[m.tr], x = LANG === 'te' && m.te ? m.te : m;
    seen.push(m.id); st.memeSeen = seen.slice(-40);
    var share = '😂 ' + x.top + '\n' + m.face + '\n' + x.bottom + '\n\n📚 ' + x.lesson.replace(/`|\*\*/g, '') + '\n\n' + tr('Learn {s} with memes and games on Kramavriddhi Learn:', { s: t.name }) + ' ' + URL + (LANG === 'te' ? '?lang=te' : '');
    return '<section class="dcard memecard t-' + tkey(t.topic) + '" data-meme="' + m.id + '" aria-label="' + K.esc(tr('😂 Meme break')) + '"><div class="dinner post">' +
      '<header class="phead"><span class="pav" aria-hidden="true">' + K.esc((TOPIC[tkey(t.topic)] || TOPIC.devops).ab) + '</span><span class="pwho"><strong>' + tr('😂 Meme break') + '</strong><span>' + K.esc(t.name) + '</span></span>' +
      '<button type="button" class="gbskip" data-memeskip>' + tr('Skip ↓') + '</button></header>' +
      '<figure class="meme"><p class="mtop">' + K.esc(x.top) + '</p><div class="mface" aria-hidden="true">' + m.face + '</div><p class="mbot">' + K.esc(x.bottom) + '</p><figcaption class="mbrand">kramavriddhi.learn</figcaption></figure>' +
      '<p class="mlesson">📚 <strong>' + tr('Lesson:') + '</strong> ' + K.rich(x.lesson) + '</p>' +
      '<div class="pactions"><button type="button" class="pact mlaugh" data-laugh aria-pressed="' + !!st.laughs[m.id] + '">😂 <span>' + tr('Haha') + '</span></button>' +
      '<a class="pact" href="' + K.wa(share) + '" target="_blank" rel="noopener" data-memeshare aria-label="' + tr('Share on WhatsApp') + '">' + ICON.share + '</a>' +
      '<button type="button" class="pact moff" data-memeoff>' + tr('Turn off memes') + '</button></div>' +
      '</div></section>';
  }
  function memeClick(e, sec) {
    var id = sec.getAttribute('data-meme');
    if (e.target.closest('[data-memeskip]')) { var nx = sec.nextElementSibling; if (nx) scrollToCard(nx); return; }
    var lb = e.target.closest('[data-laugh]');
    if (lb) {
      var on = !st.laughs[id]; if (on) st.laughs[id] = 1; else delete st.laughs[id];
      lb.setAttribute('aria-pressed', on); save();
      if (on) { K.track('meme_laugh', { meme: id }); if (!reduce) { lb.classList.remove('pop'); void lb.offsetWidth; lb.classList.add('pop'); } }
      return;
    }
    if (e.target.closest('[data-memeshare]')) { K.track('meme_share', { meme: id }); return; }
    if (e.target.closest('[data-memeoff]')) {
      st.memesOff = true; save(); K.track('meme_toggle', { on: 0 });
      feed.querySelectorAll('.memecard').forEach(function (x) { if (x !== sec) x.remove(); });
      sec.querySelector('.dinner').innerHTML = '<p class="mlesson">' + tr('Memes are off. You can turn them on again in your profile.') + '</p>';
    }
  }

  /* =====================================================================
     Glossary chips (S5): tap a bold tech word for a one-line meaning
     ===================================================================== */
  /* GL: a word and its meanings. One word can mean different things ("role" in AWS, Kubernetes and Ansible): a meaning with `only` counts in these skills,
     one without it everywhere. check.js makes sure that a word has one meaning in a skill. GLK: the meaning of a key */
  var GL = Object.create(null), GLK = Object.create(null);
  function glossInit() {
    (window.KV_GLOSS || []).forEach(function (g) { GLK[g.key] = g; [g.key].concat(g.aliases || []).forEach(function (k) { k = k.toLowerCase(); (GL[k] = GL[k] || []).push(g); }); });
  }
  function glossFor(word, sk) { return (GL[word.trim().toLowerCase()] || []).filter(function (g) { return !g.only || g.only.indexOf(sk) >= 0; })[0]; }
  function glossMark(root) {      /* the same words gl() marks while a card is built */
    root.querySelectorAll('.lbody strong:not(.gterm), .dres p strong:not(.gterm)').forEach(function (s) {
      var sec = s.closest('.dcard'), c = sec && feedCards[sec.getAttribute('data-j')], g = c && glossFor(s.textContent, c.unit.track.id); if (!g || s.firstElementChild) return;
      s.className = 'gterm'; s.tabIndex = 0;
      s.setAttribute('role', 'button'); s.setAttribute('aria-expanded', 'false'); s.setAttribute('data-g', g.key);
    });
  }
  var CLOUD_NAME = { aws: 'AWS', azure: 'Azure', gcp: 'Google Cloud' };
  function gl(html, c) {
    return html.replace(/<strong>([^<]{2,60})<\/strong>/g, function (m, t) {
      var g = glossFor(t.replace(/&amp;/g, '&'), c.unit.track.id);
      return g ? '<strong class="gterm" role="button" tabindex="0" aria-expanded="false" data-g="' + K.esc(g.key) + '">' + t + '</strong>' : m;
    });
  }
  function glossClose(pop) {
    if (!pop) return;
    var owner = pop.previousElementSibling; pop.remove();
    if (owner) owner.querySelectorAll('.gterm[aria-expanded="true"]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
  }
  function glossOpen(el) {
    var g = GLK[el.getAttribute('data-g')]; if (!g) return;
    var para = el.closest('p'), open = el.getAttribute('aria-expanded') === 'true';
    feed.querySelectorAll('.gpop').forEach(glossClose);
    if (open) return;
    var cloud = g.cloud ? '<p class="gcloud"><span>' + tr('Same idea in other clouds:') + '</span> ' + ['aws', 'azure', 'gcp'].filter(function (k) { return g.cloud[k]; }).map(function (k) {
      return '<b>' + CLOUD_NAME[k] + '</b>: ' + K.esc(g.cloud[k]); }).join(' · ') + '<small>' + tr('Official names; the features are not always exactly the same.') + '</small></p>' : '';
    para.insertAdjacentHTML('afterend', '<div class="gpop" role="note"><p class="gdef"><strong>' + K.esc(g.term) + '</strong> · ' + K.esc(LANG === 'te' && g.te ? g.te : g.def) + '</p>' +
      (LANG === 'te' && g.te ? '<p class="gen">' + K.esc(g.def) + '</p>' : '') + cloud +
      '<button type="button" class="gclose" data-gclose aria-label="' + tr('Close') + '">✕</button></div>');
    el.setAttribute('aria-expanded', 'true');
    K.track('glossary_open', { term: g.key });
  }
  feed.addEventListener('keydown', function (e) {
    var gt = e.target.closest && e.target.closest('.gterm');
    if (gt && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); glossOpen(gt); }
  });

  /* =====================================================================
     Arcade (S6): swipe games inside game breaks
     ===================================================================== */
  /* ---------- Arcade type 'plumb': Pipe Plumber (reviewer idea; UX expert design pp_ux_design, Nov 2026).
     Put data blocks into the pipe in order, open the valve; the first wrong joint leaks with a lesson. No timer. */
  function ppStore(G) { st.plumb = st.plumb || {}; return st.plumb[G.id] || (st.plumb[G.id] = { s: [] }); }
  function ppNextLevel(G) {
    var s = ppStore(G).s, i;
    for (i = 0; i < G.levels.length; i++) if (!s[i]) return i;
    var low = 0; for (i = 1; i < G.levels.length; i++) if ((s[i] || 0) < (s[low] || 0)) low = i;
    return low;
  }
  function ppL(G, i) {
    var L = G.levels[i], t = LANG === 'te' && L.te ? L.te : {};
    return {
      title: t.title || L.title, goal: t.goal || L.goal, done: t.done || L.done, mode: L.mode,
      steps: L.steps.map(function (s, n) { var x = (t.steps || [])[n] || {}; return { g: s.g, t: x.t || s.t, tip: x.tip || s.tip }; }),
      decoys: (L.decoys || []).map(function (s, n) { var x = (t.decoys || [])[n] || {}; return { g: s.g, t: x.t || s.t, leak: x.leak || s.leak }; })
    };
  }
  function ppChips(G, cur) {
    var s = ppStore(G).s;
    return '<div class="ppchips" role="group" aria-label="' + K.esc(tr('Level')) + '">' + G.levels.map(function (_, i) {
      var open = i === 0 || s[i - 1] || s[i];
      return '<button type="button" class="ppchip' + (i === cur ? ' cur' : '') + '" data-pplevel="' + i + '"' + (open ? '' : ' disabled aria-label="' + K.esc(tr('Level {n}, locked. Finish level {p} first.', { n: i + 1, p: i })) + '"') + '>' +
        (open ? '' : '🔒 ') + tr('Level {n}', { n: i + 1 }) + (s[i] ? ' ' + '★'.repeat(s[i]) : '') + '</button>';
    }).join('') + '</div>';
  }
  function ppStart(sec, k, i) {
    var g = gbs[k], G = g.game;
    ppStop(g);
    g.lv = i; g.over = false;
    g.pp = { L: ppL(G, i), placed: [], locked: 0, tries: 0, leaks: 0, busy: false, timers: [], leak: null, thought: false };
    g.pp.blocks = g.pp.L.steps.map(function (b, n) { return { id: 's' + n, b: b }; }).concat(g.pp.L.decoys.map(function (b, n) { return { id: 'd' + n, b: b }; }));
    g.pp.order = K.shuffle(g.pp.blocks.map(function (x) { return x.id; }));
    var st0 = sec.querySelector('[data-arcstart]'); if (st0) st0.hidden = true;
    var ch = sec.querySelector('.ppchips'); if (ch) ch.remove();
    sec.classList.add('ppplaying');
    var ap = sec.querySelector('.arcplay'); ap.hidden = false;
    ap.innerHTML = '<div class="ppbody"></div><p class="ppmsg" role="status" aria-live="polite"></p>';
    ppRender(sec, k);
    var tt = sec.querySelector('.pptitle'); if (tt) tt.scrollIntoView({ block: 'start' });
    var f = sec.querySelector('[data-ppb]'); if (f) f.focus({ preventScroll: true });
    K.track('game_break', { kind: 'arcade', action: 'play', game: G.id, level: i + 1 });
  }
  function ppStop(g) { if (g.pp) { g.pp.timers.forEach(clearTimeout); g.pp.timers = []; g.pp.busy = false; } }
  function ppBlock(g, id) { return g.pp.blocks.filter(function (x) { return x.id === id; })[0]; }
  function ppRender(sec, k) {
    var g = gbs[k], G = g.game, p = g.pp, L = p.L, n = L.steps.length, i = g.lv, full = true, best = ppStore(G).s[i] || 0;
    for (var j = 0; j < n; j++) if (!p.placed[j]) full = false;
    var tray = p.order.filter(function (id) { return p.placed.indexOf(id) < 0; });
    var nd = L.decoys.length;
    var any = p.placed.some(Boolean) || p.tries;
    sec.querySelector('.ppbody').innerHTML =
      '<p class="gbmeta"><span>' + tr('Level {n} of {m}', { n: i + 1, m: G.levels.length }) + '</span><span>' + (best ? tr('Your best: {s} ★', { s: best }) : '') + '</span></p>' +
      '<h3 class="pptitle">' + K.esc(L.title) + '</h3><p class="ppgoal">🎯 ' + K.esc(L.goal) + '</p>' +
      (any ? '' : '<p class="mhint">' + tr('Tap a block to add it to the pipe. Tap a joint to take it back.') + '</p>') + '<p class="mhint">' + (nd ? ' ' + tr(nd > 1 ? '{n} blocks do not belong.' : '1 block does not belong.', { n: nd }) : '') + '</p>' +
      '<p class="ppcap">' + tr('🚰 Data in') + '</p>' +
      '<ol class="mpipe pppipe' + (L.mode === 'stream' && p.solved ? ' streaming' : '') + '" aria-label="' + K.esc(tr('Pipe, from data in (top) to goal (bottom)')) + '">' + L.steps.map(function (_, j) {
        var id = p.placed[j], x = id && ppBlock(g, id), ok = j < p.locked, note = p.leak && p.leak.n === j, bad = note && !p.leak.gone;
        var lab = !x ? tr('Joint {n} of {m}, empty', { n: j + 1, m: n }) : ok ? tr('Joint {n}: {t}. Correct, locked.', { n: j + 1, t: x.b.t }) : bad ? tr('Joint {n}: {t}. Leak here.', { n: j + 1, t: x.b.t }) : tr('Joint {n}: {t}. Press to take it back.', { n: j + 1, t: x.b.t });
        return '<li><button type="button" class="mslot' + (x ? ' filled' : ' empty') + (ok ? ' ok' : '') + (bad ? ' bad' : '') + '" data-ppj="' + j + '" aria-label="' + K.esc(lab) + '"' + (ok || p.busy ? ' aria-disabled="true"' : '') + '>' +
          '<span class="mno">' + (ok ? '✓' : bad ? '💧' : j + 1) + '</span>' + (x ? '<span class="glyph">' + K.esc(x.b.g) + '</span><span class="bname">' + K.esc(x.b.t) + '</span>' : '') + '</button>' +
          (note ? '<p class="ppleak" role="note">' + K.esc(p.leak.text) + '</p>' : '') + '</li>';
      }).join('') + '</ol>' +
      '<p class="ppcap goal">' + tr('🎯 Goal') + '</p>' +
      (p.solved ? '' : '<div class="mtray pptray" role="group" aria-label="' + K.esc(tr('Data blocks')) + '">' + tray.map(function (id) {
        var x = ppBlock(g, id);
        return '<button type="button" class="mblock" data-ppb="' + id + '" aria-label="' + K.esc(tr('{g}, {t}. Add to the pipe.', { g: x.b.g, t: x.b.t })) + '"' + (p.busy ? ' disabled' : '') + '><span class="glyph">' + K.esc(x.b.g) + '</span><span class="bname">' + K.esc(x.b.t) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="mbar ppbar' + (full ? ' full' : '') + '"><button type="button" class="btn go ppvalve" data-ppvalve' + (full && !p.busy ? '' : ' disabled') + '>' + (full ? tr(p.leaks ? '🔧 Fix and try again' : '🚰 Open the valve') : tr('Fill all {n} joints first', { n: n })) + '</button>' +
      (p.leaks >= 3 ? '<button type="button" class="btn ghost" data-ppshow>' + tr('Show me the right pipe') + '</button>' : '') + '</div>') +
      (p.result || '');
    var msg = sec.querySelector('.ppmsg'); if (msg) { if (msg.textContent !== (p.msg || '')) msg.textContent = p.msg || ''; msg.classList.toggle('chsr', !!p.leak); }
  }
  function ppAt(g, fn, ms) { g.pp.timers.push(setTimeout(fn, ms)); }
  function ppValve(sec, k, shown) {
    var g = gbs[k], p = g.pp, n = p.L.steps.length, w = -1;
    if (p.busy) return;
    if (!shown) p.tries++;
    for (var j = 0; j < n; j++) if (p.placed[j] !== 's' + j) { w = j; break; }
    p.busy = true; p.leak = null; p.msg = tr('Valve open. Data is flowing…'); ppRender(sec, k);
    var pipe = sec.querySelector('.pppipe'); pipe.classList.add('flowing'); pipe.setAttribute('tabindex', '-1'); pipe.focus({ preventScroll: true });
    var last = w < 0 ? n - 1 : w, step = reduce ? 140 : 320;
    for (var m = p.locked; m <= last; m++) (function (m) {
      ppAt(g, function () { var s = sec.querySelectorAll('.pppipe .mslot')[m]; if (s) s.classList.add(m === w ? 'leaking' : 'lit'); }, (m - p.locked) * step);
    })(m);
    ppAt(g, function () {
      p.busy = false;
      if (w < 0) return ppDone(sec, k, shown);
      var id = p.placed[w], x = ppBlock(g, id), si = id.charAt(0) === 's' ? +id.slice(1) : -1;
      var txt = tr('💧 Leak at joint {n}!', { n: w + 1 }) + ' ' + (si < 0 ? tr('{t} does not belong in this pipe.', { t: x.b.t }) + ' ' + x.b.leak
        : tr(si > w ? '{t} came too early.' : '{t} came too late.', { t: x.b.t }) + ' ' + tr('Hint:') + ' ' + x.b.tip);
      p.leaks++;
      p.locked = w;
      p.leak = { n: w, text: txt };
      for (var j = w + 1; j < n; j++) p.placed[j] = null;
      p.leakBlock = id;
      p.msg = txt;
      ppRender(sec, k);
      var lj = sec.querySelectorAll('.pppipe .mslot')[w]; if (lj) lj.focus({ preventScroll: true });
      p.placed[w] = null;                /* the leaking block goes back to the tray after the learner has seen it */
      ppAt(g, function () { p.leak = { n: w, text: txt, gone: true }; ppRender(sec, k); var f = sec.querySelector('[data-ppb]'); if (f) f.focus({ preventScroll: true }); }, reduce ? 600 : 1500);
      if (window.KVBuddy && p.leaks >= 2 && !p.thought) { p.thought = true; window.KVBuddy.mood('think'); }
    }, (last - p.locked + 1) * step + 150);
  }
  function ppDone(sec, k, shown) {
    var g = gbs[k], G = g.game, p = g.pp, i = g.lv, L = p.L, store = ppStore(G);
    var stars = shown ? 1 : p.tries <= 1 ? 3 : p.tries === 2 ? 2 : 1, prev = store.s[i] || 0, coins = shown ? 0 : Math.max(0, stars - prev);
    store.s[i] = Math.max(prev, stars);
    p.solved = true; p.locked = L.steps.length;
    if (!g.counted) { g.counted = true; gstat('arcade').p++; gameCounts(sec, coins); }
    else { st.cr += coins; save(); updatePill(); refreshStats(); renderEnd(); }
    K.track('game_break', { kind: 'arcade', action: 'done', game: G.id, level: i + 1, stars: stars, tries: p.tries, shown: shown ? 1 : 0 });
    var allDone = G.levels.every(function (_, j) { return store.s[j]; }), total = store.s.reduce(function (a, b) { return a + (b || 0); }, 0), lastLv = i === G.levels.length - 1;
    if (window.KVBuddy) window.KVBuddy.mood(stars === 3 || (lastLv && allDone) ? 'celebrate' : 'happy');
    var gx = LANG === 'te' && G.te ? G.te : G;
    p.msg = tr('✓ Data reached the goal!');
    p.result = '<div class="ppresult"><p>' + K.stars(stars).replace('class="stars"', 'class="stars big"') + '<span class="chsr">' + tr('{s} stars', { s: stars }) + '</span></p>' +
      (coins ? '<p class="revnote"><span class="earn">+' + coins + ' 🪙</span></p>' : '') +
      '<div class="pplesson"><strong>' + tr('📘 Lesson') + '</strong><p>' + K.rich(L.done) + '</p></div>' +
      '<details class="ppwhy"><summary>' + tr('Why this order') + '</summary><ol>' + L.steps.map(function (s) { return '<li><strong>' + K.esc(s.t) + '</strong>: ' + K.rich(s.tip) + '</li>'; }).join('') + '</ol>' +
      (L.decoys.length ? '<p class="small">' + tr('Did not belong:') + '</p><ul class="ppdecoys">' + L.decoys.map(function (d) { return '<li><s>' + K.esc(d.t) + '</s>: ' + K.rich(d.leak) + '</li>'; }).join('') + '</ul>' : '') + '</details>' +
      (lastLv && allDone ? '<p class="pptitle">' + tr('🏆 Master Plumber · {x} of {m} ★', { x: total, m: G.levels.length * 3 }) + '</p><p>' + K.rich(gx.outro || '') + '</p>' : '') +
      '<p class="revnote">' + tr('🎮 Game break done · it counts for today') + '</p>' +
      '<div class="mbar">' + (i + 1 < G.levels.length ? '<button type="button" class="btn primary" data-ppnext>' + tr('Next level ▶') + '</button>' : '<button type="button" class="btn ghost" data-ppagain>' + tr('Play again') + '</button>') +
      '<button type="button" class="btn ' + (i + 1 < G.levels.length ? 'ghost' : 'primary') + '" data-gbnext>' + tr('Back to learning ↓') + '</button></div></div>';
    ppRender(sec, k);
    var rs = sec.querySelector('.ppresult'); if (rs) rs.scrollIntoView({ block: 'start' });
    var nb = sec.querySelector('[data-ppnext], [data-ppagain]'); if (nb) nb.focus({ preventScroll: true });
  }
  function ppClick(e, sec, k) {
    var g = gbs[k]; if (!g || !g.game || g.game.type !== 'plumb') return false;
    var lvb = e.target.closest('[data-pplevel]'); if (lvb && !lvb.disabled) { ppStart(sec, k, +lvb.getAttribute('data-pplevel')); return true; }
    if (!g.pp) return false;
    var p = g.pp, n = p.L.steps.length;
    if (e.target.closest('[data-ppnext]')) { ppStart(sec, k, g.lv + 1); return true; }
    if (e.target.closest('[data-ppagain]')) { ppStart(sec, k, g.lv); return true; }
    if (p.busy || p.solved) return !!e.target.closest('.arcplay') && !e.target.closest('[data-gbnext]');
    var b = e.target.closest('[data-ppb]');
    if (b) {
      var id = b.getAttribute('data-ppb'), x = ppBlock(g, id);
      for (var j = p.locked; j < n; j++) if (!p.placed[j]) break;
      if (j >= n) return true;
      p.placed[j] = id;
      var left = 0; for (var m = 0; m < n; m++) if (!p.placed[m]) left++;
      p.msg = left ? tr('{t} added to joint {n}. {left} joints left.', { t: x.b.t, n: j + 1, left: left }) : tr('{t} added to joint {n}. The pipe is full. Open the valve!', { t: x.b.t, n: j + 1 });
      ppRender(sec, k);
      var f = left ? sec.querySelector('[data-ppb]') : sec.querySelector('[data-ppvalve]'); if (f) f.focus({ preventScroll: true });
      return true;
    }
    var jb = e.target.closest('[data-ppj]');
    if (jb) {
      var jn = +jb.getAttribute('data-ppj'), pid = p.placed[jn];
      if (jn < p.locked || !pid) return true;
      p.placed[jn] = null; p.msg = tr('{t} is back in the tray.', { t: ppBlock(g, pid).b.t });
      ppRender(sec, k);
      var rb = sec.querySelector('[data-ppb="' + pid + '"]'); if (rb) rb.focus({ preventScroll: true });
      return true;
    }
    if (e.target.closest('[data-ppvalve]')) { ppValve(sec, k, false); return true; }
    if (e.target.closest('[data-ppshow]')) { for (var q = 0; q < n; q++) p.placed[q] = 's' + q; ppValve(sec, k, true); return true; }
    return false;
  }

  function arcadePool() { return (window.KV_ARCADE || []).filter(function (a) { return a.skills.some(function (s) { return st.tracks.indexOf(s) >= 0; }); }); }
  function arcStart(sec, k) {
    if (gbs[k].game.type === 'plumb') return ppStart(sec, k, ppNextLevel(gbs[k].game));
    if (BUD && gbs[k].game.type !== 'chain') BUD.setInert(true);
    if (gbs[k].game.type === 'tapset') return tapStart(sec, k);
    if (gbs[k].game.type === 'chain') return chainStart(sec, k);
    var g = gbs[k], G = g.game, play = sec.querySelector('.arcplay');
    var half = Math.floor(G.rounds / 2), Ls = K.shuffle(G.items.filter(function (x) { return x.a === 'l'; })), Rs = K.shuffle(G.items.filter(function (x) { return x.a === 'r'; }));
    g.qs = K.shuffle(Ls.slice(0, half).concat(Rs.slice(0, G.rounds - half))); g.i = 0; g.right = 0; g.wrong = []; g.over = false; g.combo = 0;
    var b = sec.querySelector('[data-arcstart]'); if (b) b.hidden = true;
    play.hidden = false; arcItem(sec, k);
    K.track('game_break', { kind: 'arcade', action: 'play', game: G.id });
  }
  function arcText(it) { return LANG === 'te' && it.te ? it.te : it; }
  function arcItem(sec, k) {
    var g = gbs[k], G = g.game, it = g.qs[g.i], gx = LANG === 'te' && G.te ? G.te : G, play = sec.querySelector('.arcplay');
    play.innerHTML = '<p class="gbmeta"><span>' + tr('Question {n} of {m}', { n: g.i + 1, m: g.qs.length }) + '</span><span class="gbtime"></span><span>' + (g.combo > 1 ? '🔥 ×' + g.combo : '') + '</span></p>' +
      '<div class="gbbar" aria-hidden="true"><i style="width:100%"></i></div>' +
      (G.rules ? '<div class="swrules"><strong>📋 ' + tr('Rules') + '</strong><ul>' + (gx.rules || G.rules).map(function (r) { return '<li>' + K.esc(r) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="swstage"><div class="swcard" tabindex="0" aria-live="polite">' + K.rich(arcText(it).t) + '</div></div>' +
      '<div class="swbtns"><button type="button" class="btn swl" data-arcpick="l">◀ ' + K.esc(gx.left) + '</button><button type="button" class="btn swr" data-arcpick="r">' + K.esc(gx.right) + ' ▶</button></div>' +
      '<p class="swhint">' + tr('Swipe the card, or tap a button.') + '</p><p class="gbflash" role="status"></p><button type="button" class="btn primary swnext" data-arcnext hidden>' + tr('Next ↓') + '</button>';
    var card = play.querySelector('.swcard'), x0 = null;
    card.addEventListener('pointerdown', function (e) { x0 = e.clientX; card.setPointerCapture(e.pointerId); card.classList.add('drag'); });
    card.addEventListener('pointermove', function (e) { if (x0 === null) return; var dx = e.clientX - x0; card.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 20 + 'deg)'; });
    function up(e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; card.classList.remove('drag'); card.style.transform = '';
      if (Math.abs(dx) > 60) arcAnswer(sec, k, dx < 0 ? 'l' : 'r'); }
    card.addEventListener('pointerup', up); card.addEventListener('pointercancel', function () { x0 = null; card.style.transform = ''; card.classList.remove('drag'); });
    card.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') arcAnswer(sec, k, 'l'); if (e.key === 'ArrowRight') arcAnswer(sec, k, 'r'); });
    g.t0 = Date.now(); g.lock = false;
    if (g.timer) clearInterval(g.timer);
    g.timer = setInterval(function () {
      var left = Math.max(0, G.secs * 1000 - (Date.now() - g.t0)), bar = sec.querySelector('.arcplay .gbbar i'), tl = sec.querySelector('.arcplay .gbtime');
      if (bar) bar.style.width = (left / (G.secs * 1000) * 100) + '%'; if (tl) tl.textContent = Math.ceil(left / 1000) + ' s';
      if (!left) arcAnswer(sec, k, null);
    }, 150);
  }
  function arcAnswer(sec, k, pick) {
    var g = gbs[k], G = g.game; if (g.lock || g.over) return;
    g.lock = true; clearInterval(g.timer); g.timer = null;
    var it = g.qs[g.i], ok = pick === it.a, gx = LANG === 'te' && G.te ? G.te : G, play = sec.querySelector('.arcplay');
    if (ok) { g.right++; g.combo++; } else { g.combo = 0; g.wrong.push(it); }
    var card = play.querySelector('.swcard'); card.classList.add(ok ? 'ok' : 'bad', it.a === 'l' ? 'goL' : 'goR');
    play.querySelectorAll('[data-arcpick]').forEach(function (b) { b.disabled = true; if (b.getAttribute('data-arcpick') === it.a) b.classList.add('right'); });
    play.querySelector('.gbflash').innerHTML = (ok ? '✓ ' + tr('Right!') : (pick ? '✗ ' : '⏰ ') + tr('It is') + ' <strong>' + K.esc(it.a === 'l' ? gx.left : gx.right) + '</strong>.') + ' ' + K.rich(arcText(it).why);
    var nb = play.querySelector('.swnext'); nb.hidden = false; nb.focus({ preventScroll: true });
    g.next = function () { if (g.over || g.nextDone) return; g.nextDone = true; clearTimeout(g.auto); g.i++; if (g.i < g.qs.length) arcItem(sec, k); else arcEnd(sec, k); };
    g.nextDone = false; g.auto = setTimeout(g.next, ok ? 5000 : 8000);
  }
  function arcEnd(sec, k) {
    var g = gbs[k], G = g.game, n = g.qs.length; g.over = true;
    if (BUD) BUD.setInert(false);
    var stars = g.right === n ? 3 : g.right >= n - 2 ? 2 : g.right ? 1 : 0;
    if (!g.counted) { g.counted = true; gstat('arcade').p++; gameCounts(sec, g.right); }
    K.track('game_break', { kind: 'arcade', action: 'done', game: G.id, right: g.right });
    sec.querySelector('.arcplay').innerHTML = '<p class="verdict">' + G.icon + ' ' + tr('{n} of {m} right', { n: g.right, m: n }) + ' <span class="earn">+' + g.right + ' 🪙</span></p>' +
      (stars ? '<p>' + K.stars(stars).replace('class="stars"', 'class="stars big"') + '</p>' : '') +
      (g.wrong.length ? '<p class="small">' + tr('Remember:') + '</p><ul class="gbwrong">' + g.wrong.map(function (it) {
        var gx = LANG === 'te' && G.te ? G.te : G;
        return '<li>' + K.rich(arcText(it).t) + ' → <strong>' + K.esc(it.a === 'l' ? gx.left : gx.right) + '</strong></li>'; }).join('') + '</ul>' : '') +
      '<p class="revnote">' + tr('🎮 Game break done · it counts for today') + '</p>' +
      '<div class="mbar"><button type="button" class="btn ghost" data-arcagain>' + tr('Play again') + '</button><button type="button" class="btn primary" data-gbnext>' + tr('Back to learning ↓') + '</button></div>';
  }

  /* tap-set: tap every tile that matches, then Check */
  function tapStart(sec, k) {
    var g = gbs[k], G = g.game, play = sec.querySelector('.arcplay');
    var scenes = G.scenes.filter(function (sc) { return !sc.skill || st.tracks.indexOf(sc.skill) >= 0; });
    g.scene = (scenes.length ? scenes : G.scenes)[Math.floor(Math.random() * (scenes.length || G.scenes.length))];
    g.tiles = K.shuffle(g.scene.tiles); g.over = false;
    var b = sec.querySelector('[data-arcstart]'); if (b) b.hidden = true;
    var gx = LANG === 'te' && G.te ? G.te : G;
    play.hidden = false;
    play.innerHTML = '<p class="gbmeta"><span>' + K.esc(LANG === 'te' && g.scene.te_title ? g.scene.te_title : g.scene.title) + '</span><span class="gbtime"></span></p>' +
      '<div class="gbbar" aria-hidden="true"><i style="width:100%"></i></div>' +
      (g.scene.q ? '<p class="gbq">' + K.rich(LANG === 'te' && g.scene.te_q ? g.scene.te_q : g.scene.q) + '</p>' : '') +
      '<p class="tapask">👆 ' + K.esc(gx.ask) + '</p>' +
      '<div class="tapgrid">' + g.tiles.map(function (t, n) { return '<button type="button" class="tapt" data-tap="' + n + '" aria-pressed="false">' + K.rich(arcText(t).t) + '</button>'; }).join('') + '</div>' +
      '<div class="mbar"><button type="button" class="btn go" data-tapcheck>✓ ' + tr('Check') + '</button></div>';
    g.t0 = Date.now();
    if (g.timer) clearInterval(g.timer);
    g.timer = setInterval(function () {
      var left = Math.max(0, G.secs * 1000 - (Date.now() - g.t0)), bar = sec.querySelector('.arcplay .gbbar i'), tl = sec.querySelector('.arcplay .gbtime');
      if (bar) bar.style.width = (left / (G.secs * 1000) * 100) + '%'; if (tl) tl.textContent = Math.ceil(left / 1000) + ' s';
      if (!left) tapEnd(sec, k, true);
    }, 200);
    K.track('game_break', { kind: 'arcade', action: 'play', game: G.id });
  }
  function tapEnd(sec, k, timeout) {
    var g = gbs[k], G = g.game; if (g.over) return;
    if (BUD) BUD.setInert(false);
    g.over = true; clearInterval(g.timer); g.timer = null;
    var play = sec.querySelector('.arcplay'), right = 0, n = g.tiles.length;
    play.querySelectorAll('[data-tap]').forEach(function (b) {
      var t = g.tiles[+b.getAttribute('data-tap')], on = b.getAttribute('aria-pressed') === 'true', ok = on === t.on;
      if (ok) right++;
      b.disabled = true; b.classList.add(ok ? 'right' : 'wrong', t.on ? 'yes' : 'no');
      b.insertAdjacentHTML('beforeend', '<span class="tapwhy">' + (ok ? '✓ ' : '✗ ') + K.rich(arcText(t).why) + '</span>');
    });
    var gain = Math.round(right / 2), stars = right === n ? 3 : right >= n - 2 ? 2 : right ? 1 : 0;
    if (!g.counted) { g.counted = true; gstat('arcade').p++; gameCounts(sec, gain); }
    K.track('game_break', { kind: 'arcade', action: 'done', game: G.id, right: right });
    play.querySelector('.mbar').outerHTML = '<p class="verdict">' + (timeout ? tr('⏰ Time up!') + ' ' : '') + G.icon + ' ' + tr('{n} of {m} right', { n: right, m: n }) + (gain ? ' <span class="earn">+' + gain + ' 🪙</span>' : '') + '</p>' +
      (stars ? '<p>' + K.stars(stars).replace('class="stars"', 'class="stars big"') + '</p>' : '') +
      '<p class="small">' + K.esc((LANG === 'te' && G.te && G.te.legend) || G.legend || '') + '</p>' +
      '<p class="revnote">' + tr('🎮 Game break done · it counts for today') + '</p>' +
      '<div class="mbar"><button type="button" class="btn ghost" data-arcagain>' + tr('Play again') + '</button><button type="button" class="btn primary" data-gbnext>' + tr('Back to learning ↓') + '</button></div>';
  }

  /* chain: a short story; pick the right check at each step */
  function chainStart(sec, k) {
    var g = gbs[k], G = g.game;
    var cs = G.cases.filter(function (c) { return !c.skill || st.tracks.indexOf(c.skill) >= 0; }); if (!cs.length) cs = G.cases;
    g.case = cs[Math.floor(Math.random() * cs.length)]; g.step = 0; g.miss = 0; g.clues = []; g.over = false;
    var b = sec.querySelector('[data-arcstart]'); if (b) b.hidden = true;
    sec.querySelector('.arcplay').hidden = false;
    chainRender(sec, k);
    K.track('game_break', { kind: 'arcade', action: 'play', game: G.id });
  }
  function stepText(stp) { var t = LANG === 'te' && stp.te ? stp.te : {}; return { q: t.q || stp.q, a: t.a || stp.a, w: t.w || stp.w, clue: t.clue || stp.clue }; }
  function chainRender(sec, k) {
    var g = gbs[k], c = g.case, stp = stepText(c.steps[g.step]), play = sec.querySelector('.arcplay');
    var opts = K.shuffle([{ t: stp.a, ok: 1 }].concat(stp.w.map(function (w) { return { t: w, ok: 0 }; })));
    g.opts = opts;
    play.innerHTML = '<p class="gbmeta"><span>🕵️ ' + K.esc(LANG === 'te' && c.te_title ? c.te_title : c.title) + '</span><span>' + tr('Step {n} of {m}', { n: g.step + 1, m: c.steps.length }) + '</span></p>' +
      (g.clues.length ? '<ul class="clues">' + g.clues.map(function (cl) { return '<li>🔎 ' + K.rich(cl) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="gbq">' + K.rich(stp.q) + '</p><div class="choices">' + opts.map(function (o, n) {
        return '<button type="button" class="choice" data-chain="' + n + '"><span class="key" aria-hidden="true">' + 'ABC'.charAt(n) + '</span><span class="ctext">' + K.rich(o.t) + '</span></button>'; }).join('') + '</div>' +
      '<p class="gbflash" role="status"></p>';
  }
  function chainPick(sec, k, btn) {
    var g = gbs[k], G = g.game, c = g.case; if (g.over) return;
    var o = g.opts[+btn.getAttribute('data-chain')], play = sec.querySelector('.arcplay');
    if (!o.ok) { g.miss++; btn.disabled = true; btn.classList.add('wrong'); play.querySelector('.gbflash').textContent = '✗ ' + tr('Not that one. Think: what must be true first?'); return; }
    btn.classList.add('right'); play.querySelectorAll('[data-chain]').forEach(function (b) { b.disabled = true; });
    g.clues.push(stepText(c.steps[g.step]).clue);
    setTimeout(function () {
      if (g.over) return;
      g.step++;
      if (g.step < c.steps.length) return chainRender(sec, k);
      g.over = true;
      var gain = Math.max(1, 3 - g.miss), stars = g.miss === 0 ? 3 : g.miss <= 2 ? 2 : 1;
      if (!g.counted) { g.counted = true; gstat('arcade').p++; gameCounts(sec, gain); }
      K.track('game_break', { kind: 'arcade', action: 'done', game: G.id, miss: g.miss });
      play.innerHTML = '<p class="verdict">🕵️ ' + tr('Case solved!') + ' <span class="earn">+' + gain + ' 🪙</span></p><p>' + K.stars(stars).replace('class="stars"', 'class="stars big"') + '</p>' +
        '<ul class="clues">' + g.clues.map(function (cl) { return '<li>🔎 ' + K.rich(cl) + '</li>'; }).join('') + '</ul>' +
        '<p class="small">' + (G.outro ? K.esc((LANG === 'te' && G.te && G.te.outro) || G.outro) : tr('Real servers fail in this order too: installed? running? firewall? permissions?')) + '</p>' +
        '<p class="revnote">' + tr('🎮 Game break done · it counts for today') + '</p>' +
        '<div class="mbar"><button type="button" class="btn ghost" data-arcagain>' + tr('Play again') + '</button><button type="button" class="btn primary" data-gbnext>' + tr('Back to learning ↓') + '</button></div>';
    }, reduce ? 300 : 900);
  }

  /* =====================================================================
     Clean-up checklist after a cloud unit (S9): stop paying for practice resources
     ===================================================================== */
  st.cleaned = st.cleaned || {};
  var CLEAN = {
    aws: ['Terminate EC2 instances you started for practice', 'Delete unused EBS volumes and snapshots, release Elastic IPs, and delete S3 data you do not need', 'Open Billing and Cost Management and check your budget'],
    gcp: ['Delete the VMs and disks you made for practice', 'Delete buckets and BigQuery data you do not need, and release unused static IP addresses', 'Open Billing reports and check your budget'],
    az: ['Delete the practice VMs, or stop them so they show Stopped (deallocated)', 'Delete the practice resource groups you do not need', 'Open Cost Management and check your budget']
  };
  /* "Did you delete it?": on a later day, remind once about the last finished cloud unit not cleaned up */
  st.cleanSkip = st.cleanSkip || {};
  function cleanupReminder() {
    var best = null, bestDay = -1;
    st.tracks.forEach(function (id) {
      if (!CLEAN[id] || !TR[id]) return;
      TR[id].units.forEach(function (u) {
        if (!unitDone(u) || st.cleaned[u.id] || st.cleanSkip[u.id]) return;
        var d = u.cards.reduce(function (m, c) { return Math.max(m, (st.done[c.id] && st.done[c.id].d) || 0); }, 0);
        if (d < today && d >= today - 7 && d > bestDay) { best = u; bestDay = d; }
      });
    });
    if (!best) return '';
    return '<section class="dcard cleanhead" aria-label="' + K.esc(tr('Did you delete it?')) + '"><div class="dinner post">' +
      '<p class="kicker">🧹 ' + tr('Did you delete it?') + '</p><h2 class="uh-title">' + K.esc(best.track.name) + ' · ' + K.esc(best.title) + '</h2>' +
      '<p class="uh-sub">' + tr('You finished this unit before. If you made anything in your own cloud account, check it is gone so you do not pay for it.') + '</p>' +
      cleanupBox(best) + '<div class="mbar"><button type="button" class="btn ghost" data-cleanskip="' + K.esc(best.id) + '">' + tr('I made nothing, skip') + '</button></div></div></section>';
  }
  function skipAllCleanups() {   /* one answer covers every cloud unit finished so far */
    st.tracks.forEach(function (id) { if (CLEAN[id] && TR[id]) TR[id].units.forEach(function (u) { if (unitDone(u) && !st.cleaned[u.id]) st.cleanSkip[u.id] = today; }); });
  }
  function cleanupBox(u) {
    var list = CLEAN[u.track.id]; if (!list) return '';
    var done = !!st.cleaned[u.id];
    return '<div class="cleanbox" data-unit="' + K.esc(u.id) + '"><p class="cleanh">🧹 ' + tr('Did a hands-on lab? Clean up so you do not pay (only delete things you created for practice):') + '</p>' +
      list.map(function (t, n) { return '<label class="cleanrow"><input type="checkbox" data-clean' + (done ? ' checked disabled' : '') + '> <span>' + K.esc(tr(t)) + '</span></label>'; }).join('') +
      '<p class="cleanmsg" role="status">' + (done ? tr('🧹 Clean-up done!') : '') + '</p></div>';
  }

  /* ---------- end card */
  function renderEnd() {
    var el = document.getElementById('endin'); if (!el) return;
    var n = todayCount(), s = streakNow(), more = qi < queue.length;
    var open = st.tracks.some(function (id) { return !!nextUnit(TR[id]); });   /* the last units can be on screen but not answered yet */
    var left = feedCards.some(function (c, j) { return (feedModes[j] === 'review' || feedModes[j] === 'mix') && !reviewNote[j]; });      /* today's practice that is still open */
    var share = 'I am learning ' + st.tracks.map(function (id) { return TR[id].name; }).join(', ') + ' step by step on Kramavriddhi Learn' + (s > 1 ? ' (' + s + '-day streak 🔥)' : '') + '. Free, in a scrolling feed: ' + shareUrl(st.tracks);
    el.innerHTML =
      '<p class="kicker">' + todayLine() + '</p>' +
      (n >= GOAL
        ? '<h2>' + tr('Daily goal done!') + ' 🔥 ' + s + '</h2><p>' + (s > 1 ? tr('{n} days in a row.', { n: s }) + ' ' : '') + tr('Come back tomorrow to keep your streak.') + (st.best > s ? ' ' + tr('Your best: {n}.', { n: st.best }) : '') + (more || open || left ? ' ' + tr('You can also keep going now.') : '') + '</p>'
        : !more && !open && !left ? '<h2>' + tr('You are all caught up') + '</h2>'
        : '<h2>' + tr('{n} more to reach today’s goal', { n: GOAL - n }) + '</h2><p>' + tr(GOAL === 1 ? 'Finish 1 card a day to grow your streak.' : 'Finish {n} cards a day to grow your streak.', { n: GOAL }) + (s ? ' (🔥 ' + s + ')' : '') + '</p>') +
      (more ? '<button type="button" class="btn go" data-more>' + tr('Load the next units ↓') + '</button>'
        : '<p class="alldone">' + tr(open ? 'These are the last units in your skills. Scroll up to finish any card you skipped.' : left && n < GOAL ? '🎉 You finished every unit in your skills. Scroll up for today’s practice.' : '🎉 You finished every unit in your skills.') + '</p><div class="mbar">' +
          (open ? '' : '<a class="btn go" href="?interview=1" data-ivopen="" data-from="alldone">' + tr('🎤 Interview Prep') + '</a>') + '<a class="btn ghost" href="?pick=1" data-pick>' + tr('Add another skill') + '</a></div>') +
      '<div class="mbar endnav">' + (BUD && (more || open) ? '<button type="button" class="btn ghost" data-bopen>' + tr('Where next? 🦜') + '</button>' : '') + (drillOpen() ? '<button type="button" class="btn ghost" data-drill>' + tr('⚡ Pocket CLI drill') + '</button>' : '') +
        (n >= GOAL && (more || open) ? '<a class="btn ghost" href="?interview=1" data-ivopen="" data-from="end">' + tr('🎤 Interview Prep') + '</a>' : '') + '</div>' +
      '<div class="share"><span class="share-label">' + tr('Share:') + '</span><a class="share-btn wa" href="' + K.wa(share) + '" target="_blank" rel="noopener">WhatsApp</a></div>' +
      (reviewsOn(today + 1) ? '<p class="revline">🔁 ' + tr(reviewsOn(today + 1) > 1 ? '{n} cards to review tomorrow.' : '1 card to review tomorrow.', { n: reviewsOn(today + 1) }) + '</p>' : '') +
      '<div data-lists="end">' + lists('end') + '</div>' +
      '<h3>' + tr('Keep learning') + '</h3><div class="more"><a href="/learn/python/">' + tr('Python games') + '</a><a href="/learn/devops/">' + tr('Cloud &amp; DevOps games') + '</a><a href="/courses/azure-data-engineering/">' + tr('Azure Data Engineering course') + '</a><a href="https://nagendrababuedru.github.io/DevOps/" target="_blank" rel="noopener">DevOps Academy ↗</a></div>';
  }

  function savedList() {
    var ids = Object.keys(st.saved).filter(function (id) { return CARD[id]; });
    if (!ids.length) return '';
    return '<h3>🔖 ' + tr('Saved for later') + ' (' + ids.length + ')</h3><ul class="savedlist">' + ids.slice(0, 20).map(function (id) {
      var c = CARD[id], title = cardTitle(c);
      return '<li class="t-' + tkey(c.topic) + '"><a href="#card=' + id + '"><span class="pav" aria-hidden="true">' + K.esc(topicOf(c).ab) + '</span><span>' + K.esc(c.unit.track.name) + ' · ' + K.esc(title.length > 70 ? title.slice(0, 68) + '…' : title) + '</span></a></li>';
    }).join('') + '</ul>';
  }

  /* ---------- top bar: today's goal as story segments */
  function updatePill() {
    var bnode = document.getElementById('buddy'); if (bnode) bnode.remove();
    var n = todayCount(), segs = '';
    for (var i = 0; i < GOAL; i++) segs += '<i class="' + (i < n ? 'ok' : '') + '"></i>';
    var s = streakNow(), did = Math.min(n, GOAL), cr = st.cr < 1000 ? st.cr : Math.floor(st.cr / 100) / 10 + 'k';
    function item(v, label) { return '<span class="ist"><b>' + v + '</b><small>' + tr(label) + '</small></span>'; }
    pill.classList.toggle('lbl', Object.keys(st.days).filter(function (d) { return st.days[d] > 0; }).length <= 3);      /* a new learner sees what the numbers mean */
    pill.innerHTML = '<span class="ibrand">kramavriddhi<span class="ibl">.learn</span></span><span class="iright"><span class="istats" role="img" aria-label="' +
      K.esc(tr('Today: {n} of {m} cards. Streak: {s} days. Credits: {c}.', { n: did, m: GOAL, s: s, c: st.cr })) + '">' + item(did + '/' + GOAL, 'today') + item('🔥 ' + s, 'streak') + item('🪙 ' + cr, 'credits') + '</span>' +
      '<button type="button" class="ibtn" data-reels aria-pressed="' + !!st.reels + '" aria-label="' + tr(st.reels ? 'Exit reels' : 'Reels mode') + '">' + (st.reels ? '✕' : ICON.reels) + '</button>' +
      (budOn() ? buddySlot() : '<a class="ibtn" href="?profile=1" data-profile aria-label="' + tr('My profile') + '">' + ICON.user + '</a>') + '</span><span class="isegs" aria-hidden="true">' + segs + '</span>';
    if (BUD) BUD.place();
  }
  pill.addEventListener('click', function (e) {
    if (e.target.closest('[data-reels]')) { setReels(!st.reels); return; }
    if (e.target.closest('[data-profile]')) { e.preventDefault(); openProfile(); }
  });

  /* =====================================================================
     Reels mode: one card fills the screen, swipe up for the next (Phase 9a)
     ===================================================================== */
  function applyReels() { document.documentElement.classList.toggle('reels-mode', !!st.reels); }
  function setReels(on) {
    var cur = null, best = 1e9; sayStop();
    feed.querySelectorAll('.dcard').forEach(function (d) { var t = Math.abs(d.getBoundingClientRect().top); if (t < best) { best = t; cur = d; } });
    st.reels = !!on; save(); applyReels(); updatePill();
    K.track('reels_mode', { on: on ? 1 : 0 });
    var b = feed.querySelector('.intro [data-reels]'); if (b) b.textContent = on ? '✕ ' + tr('Exit reels') : '▶ ' + tr('Reels mode');
    if (cur) setTimeout(function () { cur.scrollIntoView({ block: 'start' }); }, 30);
  }

  /* =====================================================================
     My notes on each card (saved on this phone) + Ask a doubt (WhatsApp)
     ===================================================================== */
  function noteBox(c, j) {
    var n = st.notes[c.id];
    return '<div class="pnotebox" id="nb-' + j + '" hidden><label class="nlabel" for="nt-' + j + '">📝 ' + tr('My notes and doubts') + '</label>' +
      '<textarea id="nt-' + j + '" rows="3" maxlength="600" placeholder="' + K.esc(tr('Write what you learned, or your doubt…')) + '">' + K.esc(n ? n.t : '') + '</textarea>' +
      '<div class="nbtns"><button type="button" class="btn go" data-notesave>' + tr('Save note') + '</button>' +
      '<a class="btn ghost" data-ask href="#" target="_blank" rel="noopener">💬 ' + tr('Ask a friend') + '</a><span class="nmsg" role="status"></span></div>' +
      '<p class="nhelp">' + tr('Notes stay on this phone. “Ask a friend” opens WhatsApp. To report a mistake, use the Contact page.') + '</p></div>';
  }
  function saveNote(sec, c, quiet) {
    var ta = sec.querySelector('.pnotebox textarea'), v = ta.value.trim().slice(0, 600);
    if (v) st.notes[c.id] = { t: v, d: today }; else delete st.notes[c.id];
    save();
    sec.querySelector('[data-note]').setAttribute('aria-pressed', !!v);
    if (!quiet) { sec.querySelector('.nmsg').textContent = v ? tr('Saved ✓') : tr('Note removed'); K.track('note_save', { topic: c.topic }); }
  }
  function askText(c, note) {
    var what = c.t === 'learn' ? c.title : stdQ(c) ? stdText(c) : c.q;
    return tr('I have a doubt in this {s} question:', { s: c.unit.track.name }) + '\n' + plain(what) + (c.code && c.t !== 'learn' ? '\n' + [].concat(c.code).join('\n') : '') +
      (note && note.trim() ? '\n\n' + tr('My doubt:') + ' ' + note.trim() : '') + '\n\n' + URL + (LANG === 'te' ? '?lang=te' : '') + '#card=' + c.id;
  }

  /* =====================================================================
     Profile page (on this phone): stats, calendar, skills, badges, notes
     ===================================================================== */
  function avatar() {
    var nm = (st.name || '').trim();
    if (!nm) return ICON.logo;
    var parts = nm.split(/\s+/), ini = (parts[0].charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '')).toUpperCase();
    return '<span class="pfini">' + K.esc(ini) + '</span>';
  }
  function totals() {
    var cards = Object.keys(st.done).filter(function (id) { return CARD[id] && !st.done[id].skip; }).length, units = 0, games = 0, basic = 0;
    T.tracks.forEach(function (t) {
      units += liveUnits(t).filter(unitDone).length;
      if (levelUnits(t, 'b').length && levelHeld(t, 'b')) basic++;
    });
    Object.keys(st.gb || {}).forEach(function (k) { games += st.gb[k].p || 0; });
    return { cards: cards, units: units, games: games, basic: basic, days: Object.keys(st.days).filter(function (d) { return st.days[d] > 0; }).length, notes: Object.keys(st.notes).length };
  }
  /* the words under the numbers of totals(): 1 card done, 2 cards done */
  function doneWords(x) { return [tr(x.cards === 1 ? 'card done' : 'cards done'), tr(x.units === 1 ? 'unit done' : 'units done'), tr(x.days === 1 ? 'day active' : 'days active')]; }
  var BADGES = [
    ['🌱', 'First step', 'Answer your first card', function (x) { return x.cards >= 1; }],
    ['📘', 'First unit', 'Finish a whole unit', function (x) { return x.units >= 1; }],
    ['🔥', '3-day streak', 'Meet the daily goal 3 days in a row', function () { return (st.best || 0) >= 3; }],
    ['⚡', '7-day streak', 'Meet the daily goal 7 days in a row', function () { return (st.best || 0) >= 7; }],
    ['🏆', '30-day streak', 'Meet the daily goal 30 days in a row', function () { return (st.best || 0) >= 30; }],
    ['🎯', '50 cards', 'Answer 50 cards', function (x) { return x.cards >= 50; }],
    ['💯', '200 cards', 'Answer 200 cards', function (x) { return x.cards >= 200; }],
    ['🎓', 'Basic complete', 'Finish every Basic unit of a skill', function (x) { return x.basic >= 1; }],
    ['🏅', 'Memory master', 'Master 10 cards in review', function () { return (st.mastered || 0) >= 10; }],
    ['🎮', 'Game lover', 'Play 10 game breaks', function (x) { return x.games >= 10; }],
    ['📝', 'Note taker', 'Write 5 notes', function (x) { return x.notes >= 5; }],
    ['🧹', 'Cloud cleaner', 'Finish 3 clean-up checklists after cloud units', function () { return Object.keys(st.cleaned || {}).length >= 3; }]
  ];
  /* "7 Dec 2026", in Telugu the full month name, "7 డిసెంబర్ 2026" (short Telugu months are not clear); always day, month, year */
  var MONTH_FMT = null;
  function monthName(dt) {
    MONTH_FMT = MONTH_FMT || new Intl.DateTimeFormat(LANG === 'te' ? 'te-IN' : 'en-IN', { month: LANG === 'te' ? 'long' : 'short', timeZone: 'UTC' });
    return MONTH_FMT.format(dt);
  }
  function niceDate(d, noYear) {
    var dt = new Date(d * DAY_MS);
    try { return dt.getUTCDate() + ' ' + monthName(dt) + (noYear ? '' : ' ' + dt.getUTCFullYear()); } catch (e) { return chDate(d); }
  }
  function calendarHtml() {
    var start = today - 77 - ((today + 4) % 7), cells = '';       /* 12 weeks, columns start on Sunday */
    for (var d = start; d < start + 84; d++) {
      var n = st.days[d] || 0, lv = d > today ? 'f' : n >= FULL_DAY ? 4 : n >= 4 ? 3 : n >= 2 ? 2 : n ? 1 : 0;
      cells += '<i class="c' + lv + '" title="' + niceDate(d, true) + ': ' + n + '"></i>';
    }
    return '<div class="pcal" role="img" aria-label="' + K.esc(tr('Cards done each day, last 12 weeks')) + '">' + cells + '</div>' +
      '<p class="pcal-key"><span>' + tr('Less') + '</span><i class="c0"></i><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><span>' + tr('More') + '</span></p>';
  }
  function skillRing(t) {
    return '<li class="t-' + tkey(t.topic) + '"><span class="pav" aria-hidden="true">' + K.esc((TOPIC[tkey(t.topic)] || TOPIC.devops).ab) + '</span><div class="pfsk"><strong>' + K.esc(t.name) + '</strong>' +
      ['b', 'i', 'a'].map(function (lv) {
        var us = t.units.filter(function (u) { return u.level === lv && live(u); }), dn = us.filter(unitDone).length, pct = us.length ? Math.round(dn / us.length * 100) : 0;
        return '<span class="pflv"><em>' + LEVEL[lv] + '</em><span class="bar" role="img" aria-label="' + dn + ' / ' + us.length + '"><i style="width:' + pct + '%"></i></span><b>' + (us.length ? dn + '/' + us.length : '–') + '</b>' + chChip(t, lv) + '</span>';
      }).join('') + '</div></li>';
  }
  function openProfile() {
    history.replaceState(null, '', location.pathname + '?profile=1');
    renderProfile(); window.scrollTo(0, 0);
    K.track('profile_open', {});
  }
  function renderProfile() {
    waitNo++; if (window.KVBuddy) window.KVBuddy.setInert(true);
    gbs.forEach(function (g) { if (g.timer) clearInterval(g.timer); });
    document.documentElement.classList.remove('snap-feed', 'reels-mode');
    pill.hidden = true;
    var x = totals(), dw = doneWords(x), s = streakNow(), mine = T.tracks.filter(function (t) { return st.tracks.indexOf(t.id) >= 0 || t.units.some(function (u) { return u.cards.some(isDone); }); });
    var first = Object.keys(st.days).map(Number).filter(function (d) { return st.days[d] > 0; }).sort()[0];
    var earned = BADGES.filter(function (b) { return b[3](x); }).length;
    var notes = Object.keys(st.notes).filter(function (id) { return CARD[id]; });
    feed.innerHTML = '<section class="dcard profilepage" aria-label="' + K.esc(tr('My profile')) + '"><div class="dinner post profile">' +
      '<p class="pfback"><a href="' + location.pathname + '" data-back>← ' + tr('Back to my feed') + '</a></p>' +
      '<div class="prow"><span class="pav big" id="pf-av">' + avatar() + '</span><div class="pfname"><label for="pf-name">' + tr('Your name') + '</label>' +
      '<input id="pf-name" data-name type="text" maxlength="40" autocomplete="name" value="' + K.esc(st.name || '') + '" placeholder="' + K.esc(tr('Type your name')) + '">' +
      '<p class="pfsince">' + (first ? tr('Learning since {d}', { d: niceDate(first) }) : tr('Start your first card today!')) + '</p></div></div>' +
      '<div class="pfstats">' + [[s ? '🔥' + s : '0', tr('streak')], [st.best || 0, tr('best streak')], [x.cards, dw[0]], [x.units, dw[1]], ['🪙 ' + st.cr, tr('credits')], [x.days, dw[2]]]
        .map(function (v) { return '<div><strong>' + v[0] + '</strong><span>' + v[1] + '</span></div>'; }).join('') + '</div>' +
      shieldLine() + goalSwitch() +
      '<div class="crbox"><h2 class="pfh">🪙 ' + tr('Credits') + ': ' + st.cr + '</h2><p><strong>' + tr('Earn:') + '</strong> ' + tr('+1 right answer · +2 checkpoint · +3 unit complete · +1 to +5 daily goal · +1 each right answer in a speed round') + '</p>' +
        '<p><strong>' + tr('Use:') + '</strong> ' + tr('💡 50/50 removes 2 wrong answers (1 🪙) · 🔓 Show solution (3 🪙). Opened solutions are saved below and come back for review.') + '</p></div>' +
      '<h2 class="pfh">' + tr('My learning days') + '</h2>' + calendarHtml() +
      '<h2 class="pfh">' + tr('My skills') + '</h2>' + (mine.length ? '<ul class="pfskills">' + mine.map(skillRing).join('') + '</ul>' : '<p>' + tr('No skills yet.') + '</p>') +
      chProfileSection() +
      '<h2 class="pfh">' + tr('Badges') + ' <span class="muted">' + earned + '/' + BADGES.length + '</span></h2><ul class="pfbadges">' + BADGES.map(function (b) {
        var on = b[3](x);
        return '<li class="' + (on ? 'on' : 'off') + '"><span class="bic" aria-hidden="true">' + b[0] + '</span><strong>' + tr(b[1]) + '</strong><span>' + (on ? tr('Earned') : tr(b[2])) + '</span></li>';
      }).join('') + '</ul>' +
      '<h2 class="pfh">📝 ' + tr('My notes') + ' (' + notes.length + ')</h2>' + (notes.length ? '<ul class="savedlist pfnotes">' + notes.slice(0, 30).map(function (id) {
        var c = CARD[id], n = st.notes[id].t;
        return '<li class="t-' + tkey(c.topic) + '"><a href="#card=' + id + '"><span class="pav" aria-hidden="true">' + K.esc(topicOf(c).ab) + '</span><span><strong>' + K.esc(c.unit.track.name) + ' · ' + K.esc(c.unit.title) + '</strong><br>' + K.esc(n.length > 90 ? n.slice(0, 88) + '…' : n) + '</span></a></li>';
      }).join('') + '</ul>' : '<p class="muted">' + tr('Tap 💬 on any card to write a note or a doubt.') + '</p>') +
      '<div data-lists="profile">' + lists('profile') + '</div>' +
      '<div class="introbtns"><a class="btn go" href="' + location.pathname + '" data-back>' + tr('Back to my feed') + ' ↓</a><a class="btn ghost" href="?pick=1" data-pick>' + tr('Change skills') + '</a></div>' +
      '<div class="share"><span class="share-label">' + tr('Share:') + '</span><a class="share-btn wa" href="' + K.wa(pgText()) + '" target="_blank" rel="noopener">WhatsApp</a>' +
        (x.cards ? '<button type="button" class="btn ghost" data-progress>' + tr('🖼️ My progress card') + '</button></div><div class="chshare" id="pgshare"></div>' : '</div>') +
      ivProfileSection() + buddySettings() +
      '<p class="memerow">😂 ' + tr('Memes in my feed') + ' <button type="button" class="btn ghost" data-memetoggle aria-pressed="' + !st.memesOff + '">' + tr(st.memesOff ? 'Off' : 'On') + '</button></p>' +
      langSwitch(LANG) + '<p class="nhelp">' + tr('Your profile is saved only on this phone. A public profile with login is planned for later.') + '</p>' +
      '<p class="nhelp">💬 ' + tr('Found a mistake or have an idea?') + ' <a href="/contact/">' + tr('Tell us') + '</a></p>' +
      '<div class="pfdata" id="pf-data"><h2 class="pfh">🔒 ' + tr('My data') + '</h2><p class="nhelp">' + tr('Your progress, name and notes are saved only on this phone. Nobody else can see them.') + '</p>' +
        '<div class="introbtns"><button type="button" class="btn ghost" data-backup>' + tr('Download a backup') + '</button>' +
        '<label class="btn ghost pfrestore">' + tr('Restore a backup') + '<input type="file" class="vhide" accept="application/json,.json" data-restore></label></div>' +
        '<p class="nhelp">' + tr('Use a backup to move your progress to a new phone.') + '</p>' +
        '<div class="pfdelask pfresask" hidden><p><strong class="pfresq"></strong></p><div class="introbtns"><button type="button" class="btn ghost" data-resno>' + tr('Keep what I have') + '</button><button type="button" class="btn go" data-resyes>' + tr('Yes, restore') + '</button></div></div>' +
        '<button type="button" class="btn ghost pfdel" data-deldata aria-expanded="false">' + tr('Delete my data') + '</button>' +
        '<div class="pfdelask" hidden><p><strong>' + tr('Delete all your Learn progress, notes, badges and settings from this phone? This cannot be undone.') + '</strong></p><p class="small">' + tr('Tip: download a backup first.') + '</p>' +
        '<div class="introbtns"><button type="button" class="btn ghost" data-delno>' + tr('Keep my data') + '</button><button type="button" class="btn go pfdelyes" data-delyes>' + tr('Yes, delete') + '</button></div></div>' +
        '<p class="pfdatamsg" role="status"></p></div>' +
      '</div></section>';
  }

  /* ---------- "My progress card" (audit item 30; UX expert design, 23 Dec 2026): a picture of the learner's own numbers, drawn on this phone
     with canvas (1080 x 1350) and sent nowhere. The name is on it only if the learner typed one. Always in light colours, no emoji (they differ by phone) */
  var PG = {};
  function pgSkills() {      /* up to four skills, most cards first; each level is filled by its finished cards */
    return T.tracks.map(function (t) {
      var n = 0, lv = ['b', 'i', 'a'].map(function (l) {
        var all = 0, dn = 0; t.units.forEach(function (u) { if (u.level === l && live(u)) u.cards.forEach(function (c) { all++; if (isDone(c)) { dn++; if (!st.done[c.id].skip) n++; } }); });
        return all ? dn / all : 0;
      });
      return { t: t, n: n, lv: lv };
    }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 4);
  }
  /* our own font for the picture. A first visit shows the phone's fonts (see compose.py), so the font comes under a name of its own: the page keeps its look */
  var PGF = '"KV Card", system-ui, "Segoe UI", Roboto, Arial, sans-serif';
  function pgFont() {
    if (!PG.font) {
      var f = new FontFace('KV Card', 'url(/learn/fonts/bricolage-normal-500-800-latin.woff2) format("woff2")', { weight: '500 800' }); document.fonts.add(f);
      PG.font = f.load().catch(function () { PG.font = null; document.fonts.delete(f); });      /* offline, say: the next tap tries again */
    }
    return PG.font;
  }
  function pgMake() {
    var box = document.getElementById('pgshare'); if (!box) return;
    box.innerHTML = '<p class="muted chmaking" role="status">' + tr('Making your picture…') + '</p>';
    var te = LANG === 'te', fam = te ? '"Noto Sans Telugu", "Nirmala UI", "Gautami", system-ui, sans-serif' : PGF, fonts = [];
    try { fonts = [pgFont()]; if (te) fonts = fonts.concat(['500', '700', '800'].map(function (w) { return document.fonts.load(w + ' 40px ' + fam, 'అ'); })); } catch (e) { /* old browser: it draws with the phone's own font */ }
    Promise.race([Promise.all(fonts), new Promise(function (r) { setTimeout(r, 2500); })]).catch(function () {}).then(function () {
      var x = totals(), dw = doneWords(x), s = streakNow(), name = (st.name || '').trim(), sk = pgSkills(), cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
      var ctx = cv.getContext('2d'), k = te ? 0.88 : 1, INK = '#0C0D12', GREY = '#5A564F', word = PGF;
      function put(text, tx, ty, px, weight, color, align, maxW, f) { ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(fitText(ctx, text, maxW, Math.round(px * (f ? 1 : k)), Math.round(px * 0.55), weight, f || fam), tx, ty); }
      function steps(sx, sy, z, w, color) {      /* the rising steps of the logo */
        ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath();
        [[7, 24], [13, 24], [13, 19], [19, 19], [19, 14], [25, 14], [25, 8]].forEach(function (p) { ctx.lineTo(sx + p[0] * z, sy + p[1] * z); }); ctx.stroke();
      }
      ctx.fillStyle = '#F5BE3F'; ctx.fillRect(0, 0, 1080, 1350); steps(-330, 20, 54, 150, 'rgba(255,255,255,0.26)'); ctx.textBaseline = 'middle';
      ctx.fillStyle = '#A46400'; rrect(ctx, 60, 60, 80, 80, 20); ctx.fill(); steps(60, 60, 2.5, 7.5, '#fff');
      put('Kramavriddhi Learn', 162, 102, 42, '800', INK, 'left', 520, word); put(niceDate(today), 1020, 102, 32, '700', '#2A2B31', 'right', 320);
      /* the headline and the white box sit in the middle; the fewer skills, the larger the text in the box (WhatsApp shows the picture small) */
      var head = name ? 176 : 112, z = Math.min(1.25, (1034 - head) / (318 + 118 * sk.length)), row = 118 * z, boxH = 318 * z + sk.length * row, y = 186 + Math.max(0, (1034 - head - boxH) / 2);
      if (name) { put(name, 60, y + 44, 84, '800', INK, 'left', 960); put(tr('My learning progress'), 60, y + 120, 44, '700', '#2A2B31', 'left', 960); }
      else put(tr('My learning progress'), 60, y + 40, 78, '800', INK, 'left', 960);
      y += head; ctx.fillStyle = '#fff'; rrect(ctx, 60, y, 960, boxH, 40); ctx.fill();
      [s ? [s, tr('day streak')] : st.best > 0 ? [st.best, tr('best streak')] : [x.days, dw[2]], [x.cards, dw[0]], [x.units, dw[1]]].forEach(function (v, i) {
        var bx = 100 + i * 300;
        ctx.fillStyle = '#F8EACE'; rrect(ctx, bx, y + 40, 280, 150 * z, 24); ctx.fill();
        put(String(v[0]), bx + 140, y + 40 + 56 * z, 74 * z, '800', INK, 'center', 250, word); put(v[1], bx + 140, y + 40 + 116 * z, 34 * z, '500', '#4A463F', 'center', 260);
      });
      y += 40 + 188 * z; ['b', 'i', 'a'].forEach(function (l, i) { put(LEVEL[l], 100 + i * 300, y, 32 * z, '500', GREY, 'left', 270); });
      sk.forEach(function (q) {
        var col = chDark(chColors(q.t).tc), n = tr(q.n === 1 ? '1 card' : '{n} cards', { n: q.n }), h = 26 * z;
        put(n, 980, y + 58 * z, 34 * z, '500', GREY, 'right', 240); put(q.t.name, 100, y + 58 * z, 40 * z, '700', INK, 'left', 600);
        q.lv.forEach(function (p, i) {
          var bx = 100 + i * 300, by = y + 87 * z;
          ctx.save(); rrect(ctx, bx, by, 280, h, h / 2); ctx.clip(); ctx.fillStyle = '#E5E1D9'; ctx.fillRect(bx, by, 280, h);
          if (p) { ctx.fillStyle = col; ctx.fillRect(bx, by, Math.max(20, 280 * p), h); } ctx.restore();
        });
        y += row;
      });
      put(tr('Self-check, not a certificate'), 540, y + 49 * z, 31 * z, '500', GREY, 'center', 860);
      put('kramavriddhi.com/learn', 540, 1284, 44, '800', INK, 'center', 960, word);
      cv.toBlob(function (blob) { if (blob) pgShow(blob, x, s, sk); else box.innerHTML = ''; }, 'image/png');
    });
  }
  function pgText() {
    var mine = T.tracks.filter(function (t) { return st.tracks.indexOf(t.id) >= 0 || t.units.some(function (u) { return u.cards.some(isDone); }); });
    return tr('I have done {n} cards on Kramavriddhi Learn', { n: totals().cards }) + (st.best > 1 ? ' (🔥 ' + st.best + ')' : '') + ': ' + mine.map(function (t) { return t.name; }).join(', ') + '. ' + shareUrl(mine.map(function (t) { return t.id; }));
  }
  function pgShow(blob, x, s, sk) {
    var box = document.getElementById('pgshare'); if (!box) return;
    if (PG.url) URL_.revokeObjectURL(PG.url);
    PG.url = URL_.createObjectURL(blob); PG.file = null; try { PG.file = new File([blob], 'kramavriddhi-my-progress.png', { type: 'image/png' }); } catch (e) { /* old browser: Download still works */ }
    var can = !!(PG.file && navigator.canShare && navigator.canShare({ files: [PG.file] })), ios = K.installState && K.installState() === 'ios';
    box.innerHTML = '<img class="chalimg" src="' + PG.url + '" width="1080" height="1350" alt="' + K.esc(tr('My learning progress') + ': ' + (s ? s + ' ' + tr('day streak') + ', ' : '') + x.cards + ' ' + doneWords(x)[0] + ', ' + x.units + ' ' + doneWords(x)[1] + '. ' + sk.map(function (q) { return q.t.name; }).join(', ')) + '">' +
      '<div class="chsharebtns">' + (can ? '<button type="button" class="btn go" data-pgnative>' + tr('Share image') + '</button>' : '') +
      '<a class="share-btn wa" href="' + K.wa(pgText()) + '" target="_blank" rel="noopener" data-pgshare="wa">' + tr('WhatsApp') + '</a>' +
      '<a class="btn ghost" href="' + PG.url + '" download="kramavriddhi-my-progress.png" data-pgshare="download">' + tr('Download image') + '</a></div>' +
      (ios ? '<p class="small muted chtip">' + tr('Long-press the image to save it.') + '</p>' : '') + ((st.name || '').trim() ? '' : '<p class="small muted chtip">' + tr('Want your name on it? Type it at the top of this page and make the picture again.') + '</p>');
    box.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }
  function pgClick(e) {
    if (e.target.closest('[data-progress]')) { K.track('progress_card', {}); pgMake(); return true; }
    if (e.target.closest('[data-pgnative]')) { if (PG.file && navigator.share) navigator.share({ files: [PG.file], text: pgText() }).catch(function () {}); K.track('progress_share', { how: 'native' }); return true; }
    var a = e.target.closest('[data-pgshare]'); if (a) K.track('progress_share', { how: a.getAttribute('data-pgshare') });
    return !!a;
  }

  /* ---------- copy a code block (UX feature f1): plain text, never the highlighted HTML */
  function copyCode(btn) {
    var text = btn.getAttribute('data-copy'), lab = btn.textContent;
    function done(ok) {
      btn.textContent = ok ? tr('Copied ✓') : lab; btn.classList.toggle('ok', ok);
      var ed = btn.closest('.editor'), note = ed.nextElementSibling && ed.nextElementSibling.classList.contains('cpnote') ? ed.nextElementSibling : null;
      var ph = /<[^>]+>|YOUR_|PASSWORD|SECRET|TOKEN|KEY=/.test(text), msg = !ok ? tr('Could not copy. Press and hold the code to select it.')
        : ph ? tr('Change the <placeholders> to your own test values before running.') : !st.copyTip ? tr('Practise only in your own test account. Never paste passwords, keys or tokens into code you share or into a chat.') : '';
      if (ok && !ph) { st.copyTip = 1; save(); }
      if (msg) { if (!note) { ed.insertAdjacentHTML('afterend', '<p class="nhelp cpnote" role="status"></p>'); note = ed.nextElementSibling; } note.textContent = msg; }
      if (ok) setTimeout(function () { btn.textContent = lab; btn.classList.remove('ok'); }, 1500);
      K.track('code_copy', { ok: ok ? 1 : 0 });
    }
    function legacy() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (x) {} ta.remove(); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, legacy); else legacy();
  }

  /* =====================================================================
     Phase 11: level challenge + self-check badge (UX expert design, Nov 2026)
     10 questions from a finished level, 3 minutes in total (paused during
     feedback), up to 3 tries, best try kept. Badge by score only. Badge image
     drawn on this phone with canvas. A self-check badge, never a certificate.
     ===================================================================== */
  var CH_N = 10, CH_MS = 180000, CH_TRIES = 3, CH = null;
  st.chal = st.chal || {};
  var MEDAL = {
    g: { e: '🥇', name: 'Gold badge', short: 'Gold', c: '#D4A017', ring: '#8A6A00' },
    s: { e: '🥈', name: 'Silver badge', short: 'Silver', c: '#A8B0B8', ring: '#5F6B76' },
    b: { e: '🥉', name: 'Bronze badge', short: 'Bronze', c: '#B87333', ring: '#7A4A1E' },
    n: { e: '🌱', name: 'Not yet', short: 'Not yet' }
  };
  function chKey(t, lv) { return t.id + '-' + lv; }
  function chEntry(key) { return st.chal[key] || (st.chal[key] = { tries: 0 }); }
  function chParse(key) { var m = /^([a-z0-9]+)-([bia])$/.exec(key || ''); return m && TR[m[1]] ? { t: TR[m[1]], lv: m[2] } : null; }
  function levelUnits(t, lv) { return t.units.filter(function (u) { return u.level === lv && live(u); }); }
  function levelLeft(t, lv) { return levelUnits(t, lv).filter(function (u) { return !unitDone(u); }).length; }
  /* a level someone finished stays finished when we add units to it later: the challenge stays open, the badges stay */
  function levelHeld(t, lv) { var e = st.chal[chKey(t, lv)]; return !levelLeft(t, lv) || !!(e && (e.seen || e.tries || e.best)); }
  T.tracks.forEach(function (t) {
    ['b', 'i', 'a'].forEach(function (lv) {
      var us = levelUnits(t, lv), old = us.filter(function (u) { return !u.since; }), day = us.reduce(function (m, u) { return u.since ? Math.min(m, Date.parse(u.since) / DAY_MS) : m; }, 1e9);
      if (day < 1e9 && old.length && old.every(function (u) { return u.cards.every(function (c) { return isDone(c) && st.done[c.id].d <= day; }); })) chEntry(chKey(t, lv)).seen = 1;
    });
  });
  function gradable(c) { return c.t === 'choice' || c.t === 'output' || c.t === 'check'; }      /* they all have an answer and three wrong ones (check.js) */
  function chPoolSize(t, lv) { var n = 0; levelUnits(t, lv).forEach(function (u) { n += u.cards.filter(gradable).length; }); return n; }
  function chOpen(t, lv) { return levelUnits(t, lv).length > 0 && chPoolSize(t, lv) >= CH_N; }
  /* shuffle each unit, then take one card from each unit in turn so no unit takes over */
  function chPick(t, lv) {
    var us = levelUnits(t, lv), mine = us.filter(unitDone);      /* only what the learner has finished, as long as that is enough */
    if (mine.reduce(function (n, u) { return n + u.cards.filter(gradable).length; }, 0) >= CH_N) us = mine;
    var lists = K.shuffle(us.map(function (u) { return K.shuffle(u.cards.filter(gradable)); })), out = [], more = true;
    while (more && out.length < CH_N) { more = false; lists.forEach(function (l) { if (l.length && out.length < CH_N) { out.push(l.shift()); more = true; } }); }
    return K.shuffle(out);
  }
  function medalOf(s) { return s >= 9 ? 'g' : s >= 7 ? 's' : s >= 5 ? 'b' : 'n'; }
  function mmss(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function better(a, b) { return !b || a.s > b.s || (a.s === b.s && a.ms < b.ms); }
  function chDate(d) {
    var dt = new Date(d * DAY_MS);
    return LANG === 'te' ? dt.getUTCDate() + '/' + (dt.getUTCMonth() + 1) + '/' + dt.getUTCFullYear()
      : dt.getUTCDate() + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[dt.getUTCMonth()] + ' ' + dt.getUTCFullYear();
  }
  function fnv(s, h) { h = h === undefined ? 0x811c9dc5 : h; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function chCode(key, r, name) {
    var s = [name || '', key, r.s, r.ms, r.d, r.t].join('|'), a = fnv(s), b = fnv('kv-learn|' + s + '|' + a), A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    function enc(n, len) { var o = ''; for (var i = 0; i < len; i++) { o += A.charAt(n & 31); n >>>= 5; } return o; }
    return 'KV-' + enc(a, 4) + '-' + enc(b, 3);
  }
  function chSkill(t) { return t.name; }
  function chLabel(t, lv) { return tr('{skill} {level} challenge', { skill: chSkill(t), level: LEVEL[lv] }); }

  /* ---------- entry points */
  function levelJustDone(u) { return levelLeft(u.track, u.level) === 0 && chOpen(u.track, u.level); }
  function chalFeedCard(j, u) {
    var key = chKey(u.track, u.level), e = chEntry(key);
    if (e.seen) return;
    e.seen = 1; save();
    var after = document.getElementById('c-goal') || document.getElementById('c-' + j); if (!after) return;
    after.insertAdjacentHTML('afterend', '<section class="dcard chalcard t-' + tkey(u.track.topic) + '" id="c-chal-' + key + '" aria-label="' + K.esc(chLabel(u.track, u.level)) + '"><div class="dinner post">' +
      '<p class="goalfire" aria-hidden="true">🏅</p><h2 class="uh-title">' + tr('You finished {skill} {level}!', { skill: chSkill(u.track), level: LEVEL[u.level] }) + '</h2>' +
      '<p class="uh-sub">' + tr('Test yourself: 10 questions, 3 minutes. Up to 3 tries.') + '</p>' +
      '<div class="goalbtns"><a class="btn go" href="?challenge=' + key + '" data-chopen="' + key + '" data-from="feed">' + tr('Take the challenge') + '</a>' +
      '<button type="button" class="btn ghost" data-next>' + tr('Later ↓') + '</button></div></div></section>');
    budSay('challenge_unlocked:' + key, tr('Your {skill} {level} challenge is ready 🏅', { skill: chSkill(u.track), level: LEVEL[u.level] }), { prio: 1, own: true, anim: 'celebrate', action: { label: tr('Open'), run: function () { goChallenge(key, 'feed'); } } });
  }
  function chChip(t, lv) {
    if (!levelUnits(t, lv).length || !chOpen(t, lv)) return '';
    var key = chKey(t, lv), left = levelLeft(t, lv), e = st.chal[key];
    if (!levelHeld(t, lv)) return '<span class="chchip lock" role="img" aria-label="' + K.esc(tr('Challenge locked. Finish {n} more units of {level} to unlock.', { n: left, level: LEVEL[lv] })) + '">' + tr('🔒 {n} left', { n: left }) + '</span>';
    if (e && e.best) return '<a class="chchip on" href="?challenge=' + key + '&view=best" data-chopen="' + key + '" data-view="best" data-from="profile" aria-label="' + K.esc(tr(MEDAL[medalOf(e.best.s)].short) + ' ' + e.best.s + '/10, ' + tr('Open badge')) + '">' + MEDAL[medalOf(e.best.s)].e + ' ' + e.best.s + '/10</a>';
    return '<a class="chchip on" href="?challenge=' + key + '" data-chopen="' + key + '" data-from="profile">' + tr('🏅 Challenge') + '</a>';
  }
  function chProfileSection() {
    var items = [];
    Object.keys(st.chal).forEach(function (key) { var p = chParse(key), e = st.chal[key]; if (p && e.best && e.best.s >= 5) items.push({ key: key, p: p, b: e.best }); });
    items.sort(function (a, b) { return b.b.d - a.b.d; });
    return '<h2 class="pfh">🏅 ' + tr('My challenge badges') + ' (' + items.length + ')</h2>' + (items.length ? '<ul class="savedlist pfchal">' + items.map(function (x) {
      var m = MEDAL[medalOf(x.b.s)];
      return '<li class="t-' + tkey(x.p.t.topic) + '"><a href="?challenge=' + x.key + '&view=best" data-chopen="' + x.key + '" data-view="best" data-from="profile"><span class="pav" aria-hidden="true">' + K.esc((TOPIC[tkey(x.p.t.topic)] || TOPIC.devops).ab) + '</span><span>' +
        K.esc(tr('{skill} · {level}: {badge} {s}/10 · {time} · {date}', { skill: chSkill(x.p.t), level: LEVEL[x.p.lv], badge: m.e + ' ' + tr(m.short), s: x.b.s, time: mmss(x.b.ms), date: chDate(x.b.d) })) +
        '<br><strong>' + tr('Open badge') + ' →</strong></span></a></li>';
    }).join('') + '</ul>' : '<p class="muted">' + tr('Finish all units of a level to unlock its challenge.') + '</p>');
  }
  function chAny(min) { return Object.keys(st.chal).some(function (k) { return st.chal[k].best && st.chal[k].best.s >= min; }); }
  BADGES.push(['🏅', 'First challenge badge', 'Get any challenge badge', function () { return chAny(5); }]);
  BADGES.push(['🥇', 'Gold challenge', 'Get a Gold challenge badge', function () { return chAny(9); }]);

  /* ---------- the challenge page (?challenge=py-b) */
  function chStopTimer() { if (CH && CH.timer) { clearInterval(CH.timer); CH.timer = null; } }
  function chShell(t, inner, duel) {
    gbs.forEach(function (g) { if (g.timer) clearInterval(g.timer); });
    document.documentElement.classList.remove('snap-feed', 'reels-mode');
    pill.hidden = true; if (window.KVBuddy) window.KVBuddy.setInert(true);
    feed.innerHTML = '<section class="dcard chalpage' + (duel ? ' duelpage' : '') + ' t-' + tkey(t.topic) + '"' + (duel && LANG === 'te' ? ' lang="en"' : '') + ' aria-label="' + K.esc(duel ? 'Challenge from a friend' : chLabel(t, CH ? CH.lv : '')) + '"><div class="dinner post" id="chbody">' + inner + '</div><p class="chsr" aria-live="polite" id="chsr"></p></section>';
    window.scrollTo(0, 0);
    var h2 = feed.querySelector('.chalpage h2'); if (h2) { h2.setAttribute('tabindex', '-1'); h2.focus({ preventScroll: true }); }
  }
  function chHead(t, lv) {
    return '<header class="phead"><span class="pav" aria-hidden="true">' + K.esc((TOPIC[tkey(t.topic)] || TOPIC.devops).ab) + '</span><span class="pwho"><strong>' + K.esc(chSkill(t)) + '</strong><span>' + LEVEL[lv] + '</span></span></header>';
  }
  function renderChallenge() {
    chStopTimer();
    var q = /[?&]challenge=([a-z0-9]+-[bia])/.exec(location.search), p = q && chParse(q[1]);
    if (!p || !chOpen(p.t, p.lv)) { history.replaceState(null, '', location.pathname); return renderFeed(); }
    if (wait([p.t.id], renderChallenge)) return;
    var key = q[1], e = chEntry(key);
    CH = { key: key, t: p.t, lv: p.lv };
    if (e.run) return chFinish(true);                          /* a try was left open (reload / closed tab): score it fairly */
    var left = levelLeft(p.t, p.lv);
    if (!levelHeld(p.t, p.lv)) {
      var us = levelUnits(p.t, p.lv), pct = Math.round((us.length - left) / us.length * 100);
      return chShell(p.t, chHead(p.t, p.lv) + '<p class="chmedal" aria-hidden="true">🔒</p><h2 class="uh-title">' + tr('Challenge locked') + '</h2>' +
        '<p class="uh-sub">' + tr('Finish all units of {skill} {level} first. {n} units left.', { skill: chSkill(p.t), level: LEVEL[p.lv], n: left }) + '</p>' +
        '<span class="bar chbar" role="img" aria-label="' + (us.length - left) + ' / ' + us.length + '"><i style="width:' + pct + '%"></i></span>' +
        '<div class="introbtns"><a class="btn go" href="' + location.pathname + '" data-back>' + tr('Back to my feed') + '</a></div>');
    }
    if (/[?&]view=best/.test(location.search) && e.best) return chResult(e.best, false, true);
    chIntro();
  }
  function chIntro() {
    var e = chEntry(CH.key), triesLeft = Math.max(0, CH_TRIES - e.tries), b = e.best;
    chShell(CH.t, chHead(CH.t, CH.lv) + '<h2 class="uh-title">' + K.esc(chLabel(CH.t, CH.lv)) + '</h2>' +
      '<ul class="chalrules">' + ['10 questions from this level', '3 minutes to answer (the clock stops while you read each answer)', 'You see right or wrong after each answer', 'Up to 3 tries. Your best try is kept.'].map(function (r) { return '<li>' + tr(r) + '</li>'; }).join('') + '</ul>' +
      '<p class="chtries">' + (triesLeft ? tr('Tries left: {n} of 3', { n: triesLeft }) : tr('You used all 3 tries. Your best try is kept.')) + '</p>' +
      (b ? '<p class="chbest">' + tr('Your best so far: {badge} {s}/10 in {time}', { badge: MEDAL[medalOf(b.s)].e + ' ' + tr(MEDAL[medalOf(b.s)].short), s: b.s, time: mmss(b.ms) }) + (b.s >= 5 ? ' · <a href="?challenge=' + CH.key + '&view=best" data-chopen="' + CH.key + '" data-view="best" data-from="intro">' + tr('Open badge') + '</a>' : '') + '</p>' : '') +
      '<p class="nhelp">' + tr('This is a self-check badge from Kramavriddhi Learn, not an official certificate.') + '</p>' +
      '<div class="introbtns chgo">' + (triesLeft ? '<button type="button" class="btn go" data-chstart>' + tr('Start') + '</button>' : '<button type="button" class="btn go" data-chstart="practice">' + tr('Practice round (no badge)') + '</button>') +
      '<a class="btn ghost" href="' + location.pathname + '" data-back>' + tr('Not now') + '</a></div>');
  }
  function chStart(practice) {
    var e = chEntry(CH.key);
    CH.qs = chPick(CH.t, CH.lv); CH.i = 0; CH.right = 0; CH.ms = 0; CH.t0 = 0; CH.wrong = []; CH.over = false; CH.answered = 0;
    CH.practice = !!practice; CH.tryNo = e.tries + 1; CH.said = {};
    K.track('challenge_start', { track: CH.t.id, level: CH.lv, try: practice ? 0 : CH.tryNo });
    chQuestion();
    if (!practice) CH.timer = setInterval(chTick, 200);
  }
  function chElapsed() { return CH.ms + (CH.t0 ? Date.now() - CH.t0 : 0); }
  function chTick() {
    if (!CH || CH.over) return;
    var left = Math.max(0, CH_MS - chElapsed()), bar = document.querySelector('.chalpage .gbbar'), tl = document.querySelector('.chalpage .gbtime');
    if (bar) { bar.firstChild.style.width = (left / CH_MS * 100) + '%'; bar.className = 'gbbar' + (left <= 10000 ? ' danger' : left <= 30000 ? ' warn' : ''); }
    if (tl) tl.textContent = mmss(left);
    [60, 30, 10].forEach(function (s) { if (left <= s * 1000 && left > (s - 1) * 1000 && !CH.said[s]) { CH.said[s] = 1; var sr = document.getElementById('chsr'); if (sr) sr.textContent = tr('{n} seconds left', { n: s }); } });
    if (!left && CH.t0) {
      CH.ms = CH_MS; CH.t0 = 0; CH.over = true; chStopTimer();
      var fl = document.querySelector('.chalpage .gbflash'); if (fl) fl.textContent = tr('⏰ Time up!');
      document.querySelectorAll('.chalpage .choice').forEach(function (b) { b.disabled = true; });
      setTimeout(function () { chFinish(false, 'timeout'); }, 1000);
    }
  }
  function chAsk(c) {      /* one question with its options, also for a friend's challenge */
    return '<h2 class="gbq chq" tabindex="-1">' + (stdQ(c) ? stdText(c) : K.rich(c.q)) + '</h2>' + (c.code ? codeBlock(c.code.split('\n'), false, c.lang) : '') + choiceList(c);
  }
  function chQuestion() {
    var c = CH.qs[CH.i];
    var html = '<div class="chtop"><button type="button" class="btn ghost chquit" data-chquit>' + tr('✕ Quit') + '</button>' + (CH.practice ? '<span class="chtag">' + tr('Practice') + '</span>' : '') + '</div>' +
      (CH.practice ? '' : '<div class="gbbar" aria-hidden="true"><i style="width:' + ((CH_MS - CH.ms) / CH_MS * 100) + '%"></i></div>') +
      '<p class="gbmeta"><span>' + tr('Question {n} of {m}', { n: CH.i + 1, m: CH.qs.length }) + '</span><span class="gbtime">' + (CH.practice ? '' : mmss(CH_MS - CH.ms)) + '</span><span>' + tr('✓ {n}', { n: CH.right }) + '</span></p>' +
      chAsk(c) + '<p class="gbflash" role="status" aria-live="polite"></p>' +
      '<div class="mbar chnextbar" hidden><button type="button" class="btn primary" data-chnext>' + tr('Next →') + '</button></div>' +
      '<div class="chquitbox" hidden><p>' + tr(CH.practice ? 'Stop this practice round? It does not use any of your tries.' : 'Quit this try? It will count as 1 of your 3 tries, with the answers you gave so far.') + '</p>' +
      '<div class="mbar"><button type="button" class="btn primary" data-chkeep>' + tr('Keep going') + '</button><button type="button" class="btn ghost" data-chquityes>' + tr('Quit') + '</button></div></div>';
    if (document.getElementById('chbody')) document.getElementById('chbody').innerHTML = html; else chShell(CH.t, html);
    CH.t0 = Date.now(); CH.wait = false;
    var h = document.querySelector('.chalpage .chq'); if (h) h.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function chSaveRun() {
    if (CH.practice) return;
    var e = chEntry(CH.key);
    e.run = { ids: CH.qs.map(function (c) { return c.id; }), i: CH.i, right: CH.right, ms: Math.round(CH.ms), t: CH.tryNo, wrong: CH.wrong.map(function (c) { return c.id; }) };
    save();
  }
  function chAnswer(opt) {
    if (!CH || CH.over || CH.wait || CH.paused) return;
    var c = CH.qs[CH.i], ok = opt === c.a, sec = document.querySelector('.chalpage');
    if (CH.t0) { CH.ms += Date.now() - CH.t0; CH.t0 = 0; }              /* the clock pauses while feedback shows */
    CH.wait = true; CH.answered++;
    if (CH.answered === 1 && !CH.practice) { chEntry(CH.key).tries++; }  /* a try counts at its first answer */
    markChoices(sec, c, opt);
    if (ok) CH.right++; else CH.wrong.push(c);
    sec.querySelector('.gbflash').textContent = ok ? tr('✓ Right!') : tr('✗ It was: {a}', { a: optBare(c, c.a).replace(/\n/g, ' / ') });
    var meta = sec.querySelector('.gbmeta span:last-child'); if (meta) meta.textContent = tr('✓ {n}', { n: CH.right });
    CH.i++;
    chSaveRun();
    sec.querySelector('.chnextbar').hidden = false;
    var my = CH.i;
    CH.auto = setTimeout(function () { if (CH && !CH.over && CH.i === my && CH.wait) chNext(); }, ok ? 700 : 1600);
  }
  function chNext() {
    if (!CH || CH.over) return;
    clearTimeout(CH.auto);
    if (CH.i >= CH.qs.length) return chFinish(false);
    chQuestion();
  }
  function chFinish(fromSaved, how) {
    chStopTimer();
    var e = chEntry(CH.key), res;
    if (fromSaved) {
      var r = e.run; res = { s: r.right, ms: r.ms, d: today, t: r.t, wrong: r.wrong.concat(r.ids.slice(r.i)), unfinished: true };
    } else {
      if (CH.t0) { CH.ms += Date.now() - CH.t0; CH.t0 = 0; }
      CH.over = true;
      res = { s: CH.right, ms: Math.min(CH_MS, Math.round(CH.ms)), d: today, t: CH.tryNo, wrong: CH.wrong.map(function (c) { return c.id; }).concat(CH.qs.slice(CH.i).map(function (c) { return c.id; })) };
      if (CH.practice) { K.track('challenge_done', { track: CH.t.id, level: CH.lv, score: res.s, seconds: Math.round(res.ms / 1000), badge: 'practice', try: 0, timeout: 0, quit: how === 'quit' ? 1 : 0 }); return chResult(res, false, false, true); }
    }
    e.run = null;
    var newBest = better(res, e.best), gain = 0;
    e.last = res;
    if (newBest) e.best = { s: res.s, ms: res.ms, d: res.d, t: res.t };
    e.cr = e.cr || {};
    if (res.s >= 5 && !e.cr.b) { e.cr.b = 1; gain += 5; }
    if (res.s >= 9 && !e.cr.g) { e.cr.g = 1; gain += 5; }
    if (gain) st.cr += gain;
    save();
    K.track('challenge_done', { track: CH.t.id, level: CH.lv, score: res.s, seconds: Math.round(res.ms / 1000), badge: medalOf(res.s), try: res.t, timeout: how === 'timeout' ? 1 : 0, quit: how === 'quit' || fromSaved ? 1 : 0 });
    chResult(res, newBest, false, false, gain);
    if (newBest && res.s >= 5) { buddyBadges(); budSay('medal:' + CH.key + ':' + medalOf(res.s), tr('New badge: {badge}! 🏅', { badge: tr(MEDAL[medalOf(res.s)].name) + ' · ' + chSkill(CH.t) + ' ' + LEVEL[CH.lv] }), { prio: 1, own: true, anim: 'celebrate' }); }
  }
  function chResult(res, newBest, isBest, practice, gain) {
    var e = chEntry(CH.key), m = MEDAL[medalOf(res.s)], triesLeft = Math.max(0, CH_TRIES - e.tries), b = e.best;
    var lines = { g: 'Excellent! You got {s} of 10 right.', s: 'Great work! Just a few to look at again.', b: 'Good start! Review the answers below and you can go higher.', n: 'Not yet. Look again at these units, then try again.' };
    var wrong = (res.wrong || []).map(function (id) { return CARD[id]; }).filter(Boolean);
    var units = []; wrong.forEach(function (c) { if (units.indexOf(c.unit) < 0) units.push(c.unit); });
    var html = chHead(CH.t, CH.lv) +
      (practice ? '<p class="kicker">' + tr('Practice') + '</p>' : '') +
      (res.unfinished ? '<p class="uh-sub">' + tr('This try was not finished.') + '</p>' : '') +
      '<p class="chmedal' + (reduce ? '' : ' pop') + '" aria-hidden="true">' + (practice ? '📝' : m.e) + '</p>' +
      '<h2 class="uh-title chres">' + (practice ? tr('{n} of {m} right', { n: res.s, m: CH_N }) : tr(m.name)) + '</h2>' +
      '<div class="pfstats chstats">' + [[res.s + '/10', tr('score')], [mmss(res.ms), tr('time')], [practice ? '–' : res.t + '/3', tr('try')]]
        .map(function (v) { return '<div><strong>' + v[0] + '</strong><span>' + v[1] + '</span></div>'; }).join('') + '</div>' +
      (practice ? '' : '<p class="uh-sub">' + tr(lines[medalOf(res.s)], { s: res.s }) + '</p>') +
      (practice || isBest || medalOf(res.s) === 'n' ? '' : newBest ? '<p class="chtag ok">' + tr('New best! ✓') + '</p>' : '<p class="muted">' + tr('Your best stays: {badge} {s}/10', { badge: MEDAL[medalOf(b.s)].e + ' ' + tr(MEDAL[medalOf(b.s)].short), s: b.s }) + '</p>') +
      (gain ? '<p class="revnote"><span class="earn">' + tr('+{n} 🪙 for your challenge badge', { n: gain }) + '</span></p>' : '') +
      (isBest ? '' : '<details class="chreview"><summary>' + tr('Review your answers') + '</summary>' + (wrong.length ? '<ul class="gbwrong">' + wrong.map(function (c) {
        return '<li>' + K.esc(c.q ? c.q.replace(/`|\*\*/g, '') : c.code.split('\n')[0]) + ' → <strong>' + K.esc(optBare(c, c.a).replace(/\n/g, ' / ')) + '</strong></li>';
      }).join('') + '</ul>' : '<p>' + tr('All answers right. Well done!') + '</p>') + '</details>') +
      (!practice && medalOf(res.s) === 'n' && units.length ? '<div class="chagain"><p class="small">' + tr('Look again at:') + '</p><ul>' + units.sort(function (a, b) { return a.n - b.n; }).slice(0, 3).map(function (u) {
        var first = wrong.filter(function (c) { return c.unit === u; })[0];
        return '<li><a href="' + location.pathname + '#card=' + first.id + '">' + K.esc(tr('Unit {n}', { n: u.n }) + ': ' + u.title) + '</a></li>';
      }).join('') + '</ul>' + (units.length > 3 ? '<p class="small muted">' + tr('+{n} more', { n: units.length - 3 }) + '</p>' : '') + '</div>' : '') +
      (!practice && b && b.s >= 5 ? '<div class="chshare" id="chshare">' + chShareBox() + '</div>' : '') +
      '<div class="introbtns chgo">' + (triesLeft ? '<button type="button" class="btn ghost" data-chagain>' + tr('Try again ({n} left)', { n: triesLeft }) + '</button>' : (practice || e.tries >= CH_TRIES ? '<button type="button" class="btn ghost" data-chstart="practice">' + tr('Practice round (no badge)') + '</button>' : '')) +
      '<a class="btn go" href="' + location.pathname + '" data-back>' + tr('Back to my feed') + '</a></div>';
    chShell(CH.t, html);
    if (!practice && b && b.s >= 5) setTimeout(chMakeImage, 0);
  }

  /* ---------- badge image (canvas, 1080 x 1350) and sharing */
  function chShareBox() {
    var need = !(st.name || '').trim();
    return '<h3 class="pfh">' + tr('Share your badge') + '</h3>' +
      (need ? '<div class="chname"><label for="ch-name">' + tr('Your name for the badge') + '</label><input id="ch-name" type="text" maxlength="40" autocomplete="name" placeholder="' + K.esc(tr('Type your name')) + '">' +
        '<button type="button" class="btn go" data-chname>' + tr('Make my badge') + '</button></div>' : '<p class="muted chmaking">' + tr('Making your badge…') + '</p>');
  }
  function chColors(t) {
    var el = document.createElement('span'); el.className = 't-' + tkey(t.topic); el.hidden = true; document.body.appendChild(el);
    var cs = getComputedStyle(el), o = { tc: cs.getPropertyValue('--tc').trim() || '#1F2933', tc2: cs.getPropertyValue('--tc2').trim() || '#FFD43B', ink: cs.getPropertyValue('--tc-ink').trim() || '#fff' };
    el.remove(); return o;
  }
  function chDark(hex) {   /* make a brand colour dark enough for text on white */
    var m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return '#1F2933';
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function lum(r, g, b) { return [r, g, b].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
    while (1.05 / (lum(r, g, b) + 0.05) < 4.5 && r + g + b > 0) { r = Math.floor(r * 0.85); g = Math.floor(g * 0.85); b = Math.floor(b * 0.85); }
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function fitText(ctx, text, maxW, px, minPx, weight, family) {
    for (; px > minPx; px -= 2) { ctx.font = weight + ' ' + px + 'px ' + family; if (ctx.measureText(text).width <= maxW) return text; }
    ctx.font = weight + ' ' + minPx + 'px ' + family;
    if (ctx.measureText(text).width <= maxW) return text;
    while (text.length > 1 && ctx.measureText(text + '…').width > maxW) text = text.slice(0, -1);
    return text + '…';
  }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chMakeImage() {
    var box = document.getElementById('chshare'), e = chEntry(CH.key), b = e.best;
    if (!box || !b || !(st.name || '').trim()) return;
    var name = st.name.trim();
    if (b.name !== name || !b.code) { b.name = name; b.code = chCode(CH.key, b, name); save(); }
    var te = LANG === 'te', fam = te ? '"Noto Sans Telugu", "Nirmala UI", "Gautami", system-ui, sans-serif' : 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
    var ready = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve();
    ready.catch(function () {}).then(function () {
      var col = chColors(CH.t), m = MEDAL[medalOf(b.s)], cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
      var ctx = cv.getContext('2d'), k = te ? 0.92 : 1;
      ctx.fillStyle = col.tc; ctx.fillRect(0, 0, 1080, 1350);
      ctx.fillStyle = col.tc2; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(0, 1050); ctx.lineTo(1080, 700); ctx.lineTo(1080, 900); ctx.lineTo(0, 1250); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = col.ink; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.font = '800 34px system-ui, "Segoe UI", Roboto, Arial, sans-serif'; ctx.fillText('KRAMAVRIDDHI LEARN', 70, 130);
      ctx.fillStyle = col.tc2; ctx.beginPath(); ctx.arc(955, 130, 55, 0, 7); ctx.fill();
      ctx.fillStyle = col.tc; ctx.textAlign = 'center'; ctx.font = '800 44px system-ui, sans-serif'; ctx.fillText((TOPIC[tkey(CH.t.topic)] || TOPIC.devops).ab, 955, 132);
      ctx.fillStyle = '#fff'; rrect(ctx, 60, 220, 960, 950, 36); ctx.fill();
      /* medal: drawn shapes, not emoji (emoji fonts differ by phone) */
      ctx.fillStyle = m.ring; ctx.beginPath(); ctx.arc(540, 360, 98, 0, 7); ctx.fill();
      ctx.fillStyle = m.c; ctx.beginPath(); ctx.arc(540, 360, 84, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath();
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 22 : 52; ctx.lineTo(540 + rr * Math.cos(a), 360 + rr * Math.sin(a)); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1F2933';
      ctx.fillText(fitText(ctx, tr(m.name), 880, Math.round(72 * k), 40, '800', fam), 540, 520);
      ctx.fillText(fitText(ctx, name, 860, Math.round(64 * k), 40, '700', fam), 540, 605);
      ctx.fillStyle = chDark(col.tc);
      ctx.fillText(fitText(ctx, chSkill(CH.t) + ' · ' + LEVEL[CH.lv], 880, Math.round(44 * k), 28, '600', fam), 540, 680);
      [[b.s + '/10', tr('score')], [mmss(b.ms), tr('time')], [b.t + '/3', tr('tries')]].forEach(function (v, n) {
        var x = 220 + n * 320;
        ctx.fillStyle = '#F3F4F6'; rrect(ctx, x - 140, 730, 280, 140, 20); ctx.fill();
        ctx.fillStyle = '#1F2933'; ctx.font = '800 56px system-ui, sans-serif'; ctx.fillText(v[0], x, 785);
        ctx.fillStyle = '#52606D'; ctx.fillText(fitText(ctx, v[1], 250, Math.round(28 * k), 20, '500', fam), x, 840);
      });
      ctx.fillStyle = '#52606D'; ctx.font = '500 32px ' + fam; ctx.fillText(chDate(b.d), 540, 915);
      ctx.fillStyle = '#1F2933'; ctx.fillText(fitText(ctx, tr('Check code: {code}', { code: b.code }), 880, 30, 22, '600', te ? fam : 'ui-monospace, Consolas, monospace'), 540, 970);
      /* the honest line, up to 2 lines */
      ctx.fillStyle = '#52606D'; ctx.font = '500 ' + Math.round(27 * k) + 'px ' + fam;
      var words = tr('Self-check badge from Kramavriddhi Learn. Not an official certificate.').split(' '), ln = '', out = [];
      words.forEach(function (w) { var tt = ln ? ln + ' ' + w : w; if (ctx.measureText(tt).width > 860 && ln) { out.push(ln); ln = w; } else ln = tt; }); out.push(ln);
      out.slice(0, 2).forEach(function (l, n) { ctx.fillText(l, 540, 1060 + n * Math.round(40 * (te ? 1.15 : 1))); });
      ctx.fillStyle = col.ink; ctx.font = '800 40px system-ui, sans-serif'; ctx.fillText('kramavriddhi.com/learn', 540, 1260);
      cv.toBlob(function (blob) { if (blob) chShowImage(blob, b, m); }, 'image/png');
    });
  }
  function chShowImage(blob, b, m) {
    var box = document.getElementById('chshare'); if (!box) return;
    if (CH.url) URL_.revokeObjectURL(CH.url);
    var url = CH.url = URL_.createObjectURL(blob), fname = 'kramavriddhi-' + CH.t.id + '-' + CH.lv + '-badge.png';
    var file = null; try { file = new File([blob], fname, { type: 'image/png' }); } catch (x) {}
    CH.file = file;
    var canFiles = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
    var cap = tr('I got the {badge} ({s}/10) in the {skill} {level} challenge on Kramavriddhi Learn, a free website to learn tech skills with short cards and games. It is a self-check badge, not a certificate. Try it:', { badge: tr(m.name), s: b.s, skill: chSkill(CH.t), level: LEVEL[CH.lv] });
    CH.caption = cap;
    var link = URL + (LANG === 'te' ? '?lang=te' : ''), ios = K.installState && K.installState() === 'ios';
    var alt = tr('{badge} for {name}: {skill} {level} challenge, {s} of 10 in {time}, {date}. Check code {code}. Self-check badge from Kramavriddhi Learn, not an official certificate.', { badge: tr(m.name), name: b.name, skill: chSkill(CH.t), level: LEVEL[CH.lv], s: b.s, time: mmss(b.ms), date: chDate(b.d), code: b.code });
    box.innerHTML = '<h3 class="pfh">' + tr('Share your badge') + '</h3><img class="chalimg" src="' + url + '" alt="' + K.esc(alt) + '">' +
      '<div class="chsharebtns">' + (canFiles ? '<button type="button" class="btn go" data-chnative>' + tr('Share image') + '</button>' : '') +
      '<a class="share-btn wa" href="' + K.wa(cap + ' ' + link) + '" target="_blank" rel="noopener" data-chshare="wa">' + tr('WhatsApp') + '</a>' +
      '<a class="share-btn li" href="https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent('https://kramavriddhi.com/learn/daily/') + '" target="_blank" rel="noopener" data-chshare="linkedin">' + tr('LinkedIn') + '</a>' +
      '<a class="btn ghost" href="' + url + '" download="' + fname + '" data-chshare="download">' + tr('Download image') + '</a></div>' +
      '<p class="small muted chtip">' + tr(ios ? 'Long-press the image to save it.' : 'LinkedIn: download the image first, then add it to your post.') + '</p>' +
      '<details class="chcode"><summary>' + tr('What is the check code?') + '</summary><p class="small">' + tr('The check code is made by Kramavriddhi Learn on this phone from your result. There is no server, so nobody can check it online.') + '</p></details>';
  }
  var URL_ = window.URL || window.webkitURL;

  /* ---------- clicks on the challenge page and on challenge links */
  function chalClick(e) {
    var op = e.target.closest('[data-chopen]');
    if (op) {
      e.preventDefault();
      var key = op.getAttribute('data-chopen'), view = op.getAttribute('data-view');
      history.replaceState(null, '', location.pathname + '?challenge=' + key + (view ? '&view=' + view : ''));
      var p = chParse(key); if (p) K.track('challenge_open', { track: p.t.id, level: p.lv, from: op.getAttribute('data-from') || 'link' });
      renderChallenge(); return true;
    }
    if (!e.target.closest('.chalpage')) return false;
    if (e.target.closest('[data-back]')) { chStopTimer(); if (CH) { clearTimeout(CH.auto); CH = null; } return false; }
    var stb = e.target.closest('[data-chstart]'); if (stb) { chStart(stb.getAttribute('data-chstart') === 'practice'); return true; }
    if (e.target.closest('[data-chagain]')) { history.replaceState(null, '', location.pathname + '?challenge=' + CH.key); chIntro(); return true; }
    var ch = e.target.closest('.choice'); if (ch && !ch.disabled) { chAnswer(ch.getAttribute('data-opt')); return true; }
    if (e.target.closest('[data-chnext]')) { chNext(); return true; }
    if (e.target.closest('[data-chquit]')) {
      if (!CH.answered) { chStopTimer(); CH = null; history.replaceState(null, '', location.pathname); renderFeed(true); return true; }
      if (CH.t0) { CH.ms += Date.now() - CH.t0; CH.t0 = 0; }
      clearTimeout(CH.auto); CH.paused = true; document.querySelector('.chalpage').classList.add('chpaused');
      var qb = document.querySelector('.chquitbox'); qb.hidden = false; qb.querySelector('[data-chkeep]').focus(); return true;
    }
    if (e.target.closest('[data-chkeep]')) {
      document.querySelector('.chquitbox').hidden = true; CH.paused = false; document.querySelector('.chalpage').classList.remove('chpaused');
      if (CH.wait) chNext(); else { CH.t0 = Date.now(); var hq = document.querySelector('.chalpage .chq'); if (hq) hq.focus({ preventScroll: true }); }
      return true;
    }
    if (e.target.closest('[data-chquityes]')) { chFinish(false, 'quit'); return true; }
    if (e.target.closest('[data-chname]')) {
      var inp = document.getElementById('ch-name'), v = (inp.value || '').trim();
      if (!v) { inp.focus(); return true; }
      st.name = v; save();
      document.getElementById('chshare').innerHTML = chShareBox(); chMakeImage(); return true;
    }
    if (e.target.closest('[data-chnative]')) {
      if (CH.file && navigator.share) navigator.share({ files: [CH.file], text: CH.caption + ' ' + URL }).catch(function () {});
      K.track('challenge_share', { how: 'native', track: CH.t.id, level: CH.lv, badge: medalOf(chEntry(CH.key).best.s) });
      return true;
    }
    var sh = e.target.closest('[data-chshare]');
    if (sh) { K.track('challenge_share', { how: sh.getAttribute('data-chshare'), track: CH.t.id, level: CH.lv, badge: medalOf(chEntry(CH.key).best.s) }); return false; }
    return !!e.target.closest('.chalpage .dinner');
  }
  feed.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'ch-name') { e.preventDefault(); var b = document.querySelector('[data-chname]'); if (b) b.click(); } });

  /* =====================================================================
     Listen (audit item 62; UX expert design, 23 Dec 2026): the phone's own voice reads a Learn card, its title and text, never the code box.
     The button shows only when the phone has a voice for the language on the screen (html.can-say); on Android the list of voices comes late.
     It stops on a second tap, on "Got it", on another card, in a hidden tab and when Reels mode changes.
     ===================================================================== */
  var SAY = { v: null, b: null, timer: 0, on: 0, n: 0, q: [] }, SYN = null;
  var SAYS = { '==': 'double equals', '!=': 'not equal to', '**': 'double star', '//': 'double slash', '::': 'double colon', '>>': 'double greater than', '=': 'equals', '+': 'plus', '*': 'star', '/': 'slash', '%': 'percent',
    ':': 'colon', '|': 'pipe', '$': 'dollar', '@': 'at', '#': 'hash', '!': 'exclamation mark', '~': 'tilde', '<': 'less than', '>': 'greater than', '-': 'minus', '.': 'dot' };
  /* `code` inside a sentence, in words: git commit -m "message" becomes "git commit dash m message" */
  function sayCode(x) {
    var row = /^([<=>])\1{3,}$/.exec(x);
    if (row) return 'a row of ' + SAYS[row[1]] + ' signs';
    if (SAYS[x]) return SAYS[x];
    if (/^\{\{[\s}]*$/.test(x)) return 'double curly brackets';
    return x.replace(/<(\w[\w ]*)>/g, '$1').replace(/\.\.\.|["'()[\]{}]+/g, ' ').replace(/__(\w+?)__/g, ' double underscore $1 ').replace(/_/g, ' ')
      .replace(/:\s*$/, '').replace(/(^|\s)-(?=\d)/g, '$1minus ').replace(/(^|\s)--(?=\w)/g, '$1dash dash ').replace(/(^|\s)-(?=\w)/g, '$1dash ')
      .replace(/\.(?=[A-Za-z*])|(^|\s)\.(?=\s|$)/g, ' dot ').replace(/==|!=|\*\*|\/\/|::|>>|[=+*\/%:|$@#!~<>]/g, function (m) { return ' ' + SAYS[m] + ' '; }).replace(/\s+/g, ' ').trim() || 'brackets';
  }
  /* one sentence at a time: long texts stop halfway on some phones */
  function sayParts(c) {
    return (c.title + '\n' + c.body).split('`').map(function (x, i) {
      return i % 2 ? sayCode(x) : x.replace(/\*\*/g, '').replace(/[_\/]/g, ' ').replace(/ > /g, ', ').replace(/[=+]/g, function (m) { return ' ' + SAYS[m] + ' '; });
    }).join('').replace(/([.!?;])\s+/g, '$1\n').split('\n').filter(function (p) { return /[\w\u0C00-\u0C7F]/.test(p); });
  }
  /* the best voice: one that works without internet first, then Indian, British, American, any English. Telugu needs a Telugu voice */
  function sayVoices() {
    var best = null, low = 99, vs = []; try { vs = SYN.getVoices() || []; } catch (e) { /* no speech engine */ }
    for (var i = 0; i < vs.length; i++) {
      var l = String(vs[i].lang).toLowerCase().replace(/_/g, '-'),
        r = LANG === 'te' ? (/^tel?(-|$)/.test(l) ? 0 : 99) : /^eng?-in/.test(l) ? 0 : /^eng?-(gb|uk)/.test(l) ? 1 : /^eng?-us/.test(l) ? 2 : /^eng?(-|$)/.test(l) ? 3 : 99;
      if (vs[i].localService === false) r += 10;
      if (r < low) { low = r; best = r < 99 ? vs[i] : null; }
    }
    SAY.v = best; document.documentElement.classList.toggle('can-say', !!best);
  }
  function sayStop() {
    if (!SAY.b) return;
    clearInterval(SAY.timer); try { SYN.cancel(); } catch (e) { /* nothing is playing */ }
    SAY.b.classList.remove('on'); SAY.b.innerHTML = ICON.say; SAY.b.setAttribute('aria-label', tr('Listen')); SAY.b = null; SAY.q = [];
  }
  function sayCard(b) {
    if (SAY.b === b) { sayStop(); return; }
    sayStop(); if (!SAY.v) return;
    var sec = b.closest('.dcard'), c = feedCards[+sec.getAttribute('data-j')];
    SAY.b = b; SAY.on = SAY.n = 0;
    b.classList.add('on'); b.innerHTML = ICON.hush; b.setAttribute('aria-label', tr('Stop'));
    SAY.q = sayParts(c).map(function (p) { var u = new window.SpeechSynthesisUtterance(p); u.voice = SAY.v; u.lang = SAY.v.lang; u.rate = 0.95; SYN.speak(u); return u; });
    /* finished, another card on the screen, or no sound after 4 seconds (10 while the engine is still starting): the button goes back to "Listen".
       The "end" event is not reliable on every phone */
    SAY.timer = setInterval(function () {
      var r = sec.getBoundingClientRect(), h = window.innerHeight, busy = SYN.speaking || SYN.pending;
      if (SYN.speaking) SAY.on = 1;
      if (!sec.isConnected || r.bottom < h * 0.25 || r.top > h * 0.75 || (SAY.on ? !busy : ++SAY.n > (busy ? 33 : 13))) sayStop();
    }, 300);
    K.track('listen', { lang: LANG });
  }
  function sayInit() {      /* after the first card is drawn: starting the phone's speech engine takes time */
    SYN = window.SpeechSynthesisUtterance && window.speechSynthesis; if (!SYN) return;
    SYN.onvoiceschanged = sayVoices; sayVoices();      /* Safari has no addEventListener here */
    document.addEventListener('visibilitychange', function () { if (document.hidden) sayStop(); });
    window.addEventListener('pagehide', sayStop);
  }

  /* =====================================================================
     Challenge a friend (audit item 31; UX expert design, 23 Dec 2026). Five questions the learner has answered go into one link:
       /learn/daily/#duel=py-b.01.3-b.01.4-b.02.1-b.02.5-b.03.2&s=4      the skill, the card numbers, how many were right
     Nothing is sent to a server: a browser keeps what stands after the # to itself, Google Analytics leaves it out (measured 24 Dec 2026), and
     our events carry no card and no score. The friend's page is in English (owner decision 6d) and has no clock, no names and no saved result.
     ===================================================================== */
  var DUEL_N = 5, DU = null;
  function duelPick() {      /* the five questions answered last in one skill, or null */
    var ids = Object.keys(st.done), by = {}, i, c, d, l;
    for (i = ids.length - 1; i >= 0; i--) {
      c = CARD[ids[i]]; d = st.done[ids[i]];
      if (!c || !gradable(c) || d.skip || st.revealed[c.id]) continue;
      l = by[c.unit.track.id] = by[c.unit.track.id] || []; l.unshift(c);
      if (l.length === DUEL_N) return { t: c.unit.track, cards: l, s: l.filter(function (x) { return st.done[x.id].ok; }).length };
    }
    return null;
  }
  function duelLink(t, cards, s) { return URL + '#duel=' + t.id + cards.map(function (c) { return '-' + c.id.slice(t.id.length + 1); }).join('') + '&s=' + s; }
  function duelText(p) {
    return (todayCount() < GOAL ? '' : tr(GOAL === 1 ? 'I did my card on Kramavriddhi Learn today.' : 'I did my {n} cards on Kramavriddhi Learn today.', { n: GOAL }) + ' ') +
      tr(p.s < DUEL_N ? 'I got {s} of 5 right on these {skill} questions. Can you beat me?' : 'I got 5 of 5 right on these {skill} questions. Can you do it too?', { s: p.s, skill: p.t.name }) + ' ' + duelLink(p.t, p.cards, p.s);
  }
  /* the link is read strictly: a known skill, known questions, one digit. Questions that are gone are left out; with none left, the page opens as usual */
  function duelParse() {
    var m = /duel=([a-z0-9]+)((?:-[bia]\.\d\d\.\d{1,2}){1,5})(?:&s=([0-5]))?/.exec(location.hash), t = m && TR[m[1]]; if (!t) return null;
    var ids = m[2].slice(1).split('-'), cards = ids.map(function (x) { return CARD[t.id + '.' + x]; }).filter(function (c, i, a) { return c && gradable(c) && a.indexOf(c) === i; });
    return cards.length ? { t: t, cards: cards, n: ids.length, s: m[3] === undefined ? -1 : Math.min(+m[3], ids.length) } : null;
  }
  function duelShell(inner) {
    chShell(DU.t, '<header class="phead"><span class="pav" aria-hidden="true">' + K.esc((TOPIC[tkey(DU.t.topic)] || TOPIC.devops).ab) + '</span><span class="pwho"><strong>' + K.esc(DU.t.name) + '</strong><span>Challenge from a friend</span></span></header>' + inner, true);
  }
  function renderDuel(p) {
    if (wait([p.t.id], function () { renderDuel(p); })) return;
    var k = p.cards.length; chStopTimer(); CH = null; DU = { t: p.t, cards: p.cards, n: p.n, s: p.s, i: 0, right: 0 };
    K.track('duel_open', { track: p.t.id, new_user: Object.keys(st.done).length ? 0 : 1 });
    duelShell('<p class="chmedal" aria-hidden="true">🎯</p><h2 class="uh-title">' + (p.s < 0 ? 'Your friend challenges you!' : 'Your friend got ' + p.s + ' of ' + p.n + '. Can you ' + (p.s < p.n ? 'beat it?' : 'do it too?')) + '</h2>' +
      '<p class="uh-sub">' + k + ' ' + K.esc(p.t.name) + (k > 1 ? ' questions' : ' question') + '. No clock, no sign-up.</p>' +
      '<div class="introbtns chgo"><button type="button" class="btn go" data-dugo>Start</button><button type="button" class="btn ghost" data-duquit>Not now</button></div>' +
      '<p class="nhelp">Kramavriddhi Learn is a free way to learn tech skills with short cards. Your answers stay on this phone.</p>');
  }
  function duelAsk() {
    var c = DU.cards[DU.i];
    duelShell('<p class="gbmeta"><span>Question ' + (DU.i + 1) + ' of ' + DU.cards.length + '</span><span class="duok">✓ ' + DU.right + '</span>' + (DU.s < 0 ? '' : '<span>Friend: ' + DU.s + ' of ' + DU.n + '</span>') + '</p>' +
      '<div' + (LANG === 'te' ? ' lang="te"' : '') + '>' + chAsk(c) + '</div><div class="dres" hidden></div><p class="duleave"><button type="button" class="txtlink" data-duquit>Leave the challenge</button></p>');
    var h = feed.querySelector('.chq'); if (h) h.focus({ preventScroll: true });
  }
  function duelAnswer(opt) {
    var c = DU.cards[DU.i], ok = opt === c.a, sec = feed.querySelector('.duelpage'), res = sec.querySelector('.dres');
    markChoices(sec, c, opt); if (ok) DU.right++; sec.querySelector('.duok').textContent = '✓ ' + DU.right;
    sec.classList.add(ok ? 'is-right' : 'is-wrong'); sec.querySelector('.duleave').hidden = true;
    res.innerHTML = '<p class="verdict">' + (ok ? '✓ Correct!' : '✗ Not quite.<span class="vh"> Correct answer: ' + K.esc(optBare(c, c.a)) + '.</span>') + '</p>' +
      (c.why ? '<p' + (LANG === 'te' ? ' lang="te"' : '') + '>' + K.rich(c.why) + '</p>' : '') +
      '<button type="button" class="btn primary" data-dunext>' + (DU.i + 1 < DU.cards.length ? 'Next question →' : 'See the result →') + '</button>';
    res.hidden = false; res.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    sayVerdict(res.querySelector('.verdict'));
  }
  function duelEnd() {
    var k = DU.cards.length, me = DU.right, s = DU.s, d = s < 0 ? 0 : me * DU.n - s * k, name = K.esc(DU.t.name), mine = me + ' of ' + k, theirs = s + ' of ' + DU.n;
    function box(v, label, win) { return '<div' + (win ? ' class="win"' : '') + '><strong>' + v + '</strong><span>' + label + '</span></div>'; }
    var text = (s < 0 ? 'I got ' + mine + ' right on your ' + DU.t.name + ' questions.' : d > 0 ? 'I got ' + mine + ' right on your ' + DU.t.name + ' questions. You got ' + theirs + ' 😄 Your turn!'
      : d < 0 ? 'I got ' + mine + ' right on your ' + DU.t.name + ' questions. You win with ' + theirs + ' 👏' : 'I got ' + mine + ' right on your ' + DU.t.name + ' questions, the same as you 🤝') + ' ' + (d > 0 ? duelLink(DU.t, DU.cards, me) : URL);
    K.track('duel_done', { track: DU.t.id });
    duelShell('<p class="chmedal' + (reduce ? '' : ' pop') + '" aria-hidden="true">' + (s < 0 ? '🎯' : d > 0 ? '🏆' : d < 0 ? '👏' : '🤝') + '</p>' +
      '<h2 class="uh-title">' + (s < 0 ? 'You got ' + mine + ' right' : d > 0 ? 'You win!' : d < 0 ? 'Your friend wins this time' : 'It is a tie!') + '</h2>' +
      (s < 0 ? '' : '<div class="pfstats duscore">' + box(me + '/' + k, 'you', d > 0) + box(s + '/' + DU.n, 'your friend', d < 0) + '</div>') +
      '<p class="uh-sub">' + (d < 0 ? 'Learn a few ' + name + ' cards and ask for a rematch.' : 'Tell your friend how it went.') + '</p>' +
      '<div class="introbtns chgo"><a class="btn go" data-dureply href="' + K.wa(text) + '" target="_blank" rel="noopener">💬 Send my score back</a>' +
      (st.tracks.indexOf(DU.t.id) < 0 ? '<button type="button" class="btn ghost" data-dulearn>Learn ' + name + ' free</button>' : '<button type="button" class="btn ghost" data-duquit>Back to my feed</button>') + '</div>');
  }
  function duelLeave(learn) {
    var id = DU.t.id; DU = null;
    history.replaceState(null, '', location.pathname);
    if (learn) { if (st.tracks.indexOf(id) < 0) st.tracks.push(id); save(); K.track('skill_link', { track: id, from: 'duel' }); }
    if (st.tracks.length) renderFeed(true); else { renderPicker(); window.scrollTo(0, 0); }
  }
  function duelClick(e) {
    var mk = e.target.closest('[data-duel]'); if (mk) { K.track('duel_make', { from: mk.getAttribute('data-duel') }); return false; }      /* the link itself opens WhatsApp */
    if (!DU || !e.target.closest('.duelpage')) return false;
    var ch = e.target.closest('.choice');
    if (ch) { if (!ch.disabled) duelAnswer(ch.getAttribute('data-opt')); }
    else if (e.target.closest('[data-dugo]')) duelAsk();
    else if (e.target.closest('[data-dunext]')) { if (++DU.i < DU.cards.length) duelAsk(); else duelEnd(); }
    else if (e.target.closest('[data-dureply]')) K.track('duel_reply', { track: DU.t.id });
    else if (e.target.closest('[data-dulearn]')) duelLeave(true);
    else if (e.target.closest('[data-duquit]')) duelLeave(false);
    return true;
  }

  /* ---------- Pocket CLI drill (UX feature f2): fill the gap in commands the learner already built.
     No new facts: the blank is one word of a finished cmd card, the wrong choices are that card's reviewed extra words. */
  var DRILL = null;
  function drillPool() { return chosenCards(function (c) { return c.t === 'cmd' && isDone(c) && c.extra && c.extra.length; }); }
  function drillOpen() { return drillPool().length >= 5; }
  function drillQuestion(c) {
    var flagExtra = c.extra.some(function (w) { return w.charAt(0) === '-'; });
    var idx = c.parts.map(function (p, i) { return i; }).filter(function (i) { return i > 0 && (c.parts[i].charAt(0) === '-') === flagExtra; });
    if (!idx.length) idx = c.parts.map(function (p, i) { return i; }).filter(function (i) { return i > 0; });
    var at = K.shuffle(idx)[0], ans = c.parts[at];
    var isFlag = function (w) { return w.charAt(0) === '-'; };
    var wrong = c.extra.filter(function (w) { return c.parts.indexOf(w) < 0 && w !== ans; })
      .sort(function (x, y) { return (isFlag(y) === isFlag(ans)) - (isFlag(x) === isFlag(ans)); }).slice(0, 2);
    return { c: c, at: at, a: ans, opts: K.shuffle([ans].concat(wrong)) };
  }
  function drillStart(after) {
    st.drill = st.drill || {};
    var pool = drillPool().sort(function (a, b) { return (st.drill[a.id] || 0) - (st.drill[b.id] || 0); }), per = {}, pick = [];
    K.shuffle(pool.slice(0, 12)).concat(pool.slice(12)).forEach(function (c) { if (pick.length < 5 && (per[c.unit.id] || 0) < 2) { pick.push(c); per[c.unit.id] = (per[c.unit.id] || 0) + 1; } });
    DRILL = { qs: pick.map(drillQuestion), i: 0, right: 0 };
    var old = document.getElementById('c-drill'); if (old) old.remove();
    var html = '<section class="dcard drillcard" id="c-drill" aria-label="' + K.esc(tr('⚡ Pocket CLI drill')) + '"><div class="dinner post" id="drillin"></div></section>';
    if (after) after.insertAdjacentHTML('afterend', html); else feed.insertAdjacentHTML('afterbegin', html);
    drillRender();
    K.track('cli_drill', { action: 'start' });
    var sec = document.getElementById('c-drill'); scrollToCard(sec);
  }
  function drillRender() {
    var q = DRILL.qs[DRILL.i], el = document.getElementById('drillin'); if (!el) return;
    var cmd = q.c.parts.map(function (p, i) { return i === q.at ? '<span class="dgap" aria-label="' + K.esc(tr('blank')) + '">____</span>' : K.esc(p); }).join(' ');
    el.innerHTML = '<p class="kicker">' + tr('⚡ Pocket CLI drill') + '</p><p class="uh-sub">' + tr('Fill the gap in commands you already built.') + '</p>' +
      '<p class="gbmeta"><span>' + tr('Command {i} of 5', { i: DRILL.i + 1 }) + '</span><span>' + K.esc(q.c.unit.track.name + ' · ' + q.c.unit.title) + '</span></p>' +
      '<div class="editor dcode"><pre class="snippet drillcmd">$ ' + cmd + '</pre></div>' +
      '<details class="drilltask"><summary>' + tr('Show the task') + '</summary><p>' + K.rich(q.c.q) + '</p></details>' +
      '<div class="choices drillopts">' + q.opts.map(function (o, n) { return '<button type="button" class="choice" data-dopt="' + K.esc(o) + '"><span class="key" aria-hidden="true">' + 'ABC'.charAt(n) + '</span><pre>' + K.esc(o) + '</pre></button>'; }).join('') + '</div>' +
      '<p class="gbflash" role="status" aria-live="polite"></p><div class="mbar drillnext" hidden><button type="button" class="btn primary" data-dnext>' + tr('Next ↓') + '</button></div>';
  }
  function drillClick(e, sec) {
    if (!DRILL) return;
    var b = e.target.closest('[data-dopt]');
    if (b && !b.disabled) {
      var q = DRILL.qs[DRILL.i], pick = b.getAttribute('data-dopt'), ok = pick === q.a;
      sec.querySelectorAll('[data-dopt]').forEach(function (x) {
        x.disabled = true; var o = x.getAttribute('data-dopt');
        if (o === q.a) { x.classList.add('right'); x.setAttribute('aria-label', tr('Correct answer') + ': ' + o); }
        else if (o === pick) { x.classList.add('wrong'); x.setAttribute('aria-label', tr('Your answer, wrong') + ': ' + o); }
      });
      if (ok) DRILL.right++; else st.drill[q.c.id] = 0;
      if (ok) st.drill[q.c.id] = today;
      sec.querySelector('.drillcmd').innerHTML = '$ ' + q.c.parts.map(function (p, i) { return i === q.at ? '<mark>' + K.esc(p) + '</mark>' : K.esc(p); }).join(' ');
      sec.querySelector('.gbflash').innerHTML = (ok ? tr('✓ Right!') : tr('✗ It was:') + ' <code>' + K.esc(q.a) + '</code>') + '<br><span class="small">' + K.rich(q.c.why) + '</span>';
      sec.querySelector('.drillnext').hidden = false; sec.querySelector('[data-dnext]').focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-dnext]')) {
      DRILL.i++;
      if (DRILL.i < DRILL.qs.length) return drillRender();
      var first = st.drillDay !== today;
      if (first) { st.drillDay = today; gameCounts(sec, DRILL.right); }
      else { st.cr += DRILL.right; save(); updatePill(); refreshStats(); renderEnd(); }
      K.track('cli_drill', { action: 'done', right: DRILL.right });
      document.getElementById('drillin').innerHTML = '<p class="kicker">' + tr('⚡ Pocket CLI drill') + '</p><h2 class="uh-title">' + tr('{n} of 5 right · +{n} 🪙', { n: DRILL.right }) + '</h2>' +
        (first ? '<p class="revnote">' + tr('Done ✓ · it counts for today') + '</p>' : '') +
        '<div class="mbar"><button type="button" class="btn ghost" data-dagain>' + tr('Drill again') + '</button><button type="button" class="btn primary" data-next>' + tr('Back to learning ↓') + '</button></div>';
      if (window.KVBuddy && DRILL.right >= 4) window.KVBuddy.mood('happy');
      return;
    }
    if (e.target.closest('[data-dagain]')) { drillStart(sec.previousElementSibling); return; }
    if (e.target.closest('[data-next]')) { var nx = sec.nextElementSibling; if (nx) scrollToCard(nx); }
  }
  function nearestCard() {
    var cur = null, best = 1e9;
    feed.querySelectorAll('.dcard').forEach(function (d) { var t = Math.abs(d.getBoundingClientRect().top - 60); if (t < best) { best = t; cur = d; } });
    return cur;
  }

  /* ---------- Buddy Chiku glue: app.js knows the content, buddy.js only shows the bird, bubbles and the menu */
  var BUD = window.KVBuddy;
  function budOn() { return !!BUD && (st.buddy || {}).mode !== 'off'; }
  function budSay(key, text, o) { if (BUD) BUD.say(key, text, o); }
  function readyChallenge() {
    var best = null, bestDay = -1;
    st.tracks.forEach(function (id) {
      ['b', 'i', 'a'].forEach(function (lv) {
        var t = TR[id]; if (!chOpen(t, lv) || !levelHeld(t, lv)) return;
        var e = st.chal[chKey(t, lv)] || { tries: 0 };
        if (e.tries >= CH_TRIES || (e.best && e.best.s >= 9)) return;
        var d = levelUnits(t, lv).reduce(function (m, u) { return u.cards.reduce(function (mm, c) { return Math.max(mm, (st.done[c.id] && st.done[c.id].d) || 0); }, m); }, 0);
        if (d > bestDay) { bestDay = d; best = { t: t, lv: lv, e: e }; }
      });
    });
    return best;
  }
  function goChallenge(key, from) {
    history.replaceState(null, '', location.pathname + '?challenge=' + key);
    var p = chParse(key); if (p) K.track('challenge_open', { track: p.t.id, level: p.lv, from: from || 'buddy' });
    renderChallenge();
  }
  function toFeed(then) {
    if (feed.querySelector('.dcard[data-j], .dcard.unithead') && !/[?&](profile=1|challenge=)/.test(location.search)) return then && then();
    history.replaceState(null, '', location.pathname);
    if (wait(st.tracks, function () { toFeed(then); })) return;
    renderFeed(true);
    if (then) setTimeout(then, 80);
  }
  function nextOpenCard() {
    var near = nearestCard(), after = false, found = null;
    feed.querySelectorAll('.dcard').forEach(function (d) {
      if (d === near) after = true;
      if (!found && after && d.hasAttribute('data-j') && !d.classList.contains('answered')) {
        var j = +d.getAttribute('data-j'); if (!feedModes[j]) found = d;
      }
    });
    return found || feed.querySelector('.dcard[data-j]:not(.answered)');
  }
  function navContinue() {
    toFeed(function () {
      var c = nextOpenCard();
      if (!c && qi < queue.length) { var m = feed.querySelector('[data-more]'); if (m) m.click(); c = nextOpenCard(); }
      if (c) scrollToCard(c);
    });
  }
  function navReviews() { toFeed(function () { var r = feed.querySelector('.dcard.reviewhead'); if (r) scrollToCard(r); }); }
  function buddyItems() {
    var inFeed = !/[?&](profile=1|challenge=|pick=1|interview=)/.test(location.search), out = [], due = dueReviews().filter(function (c) { return !answeredToday(c.id); }).length;
    if (inFeed) {
      var c = nextOpenCard(), cc = c && feedCards[+c.getAttribute('data-j')];
      out.push({ icon: '▶', label: tr('Continue my lesson'), sub: cc ? cc.unit.track.name + ' · ' + cc.unit.title : '', run: navContinue });
    } else out.push({ icon: '←', label: tr('Back to my feed'), run: function () { toFeed(); } });
    if (due) out.push({ icon: '🔁', label: tr('Reviews due'), sub: tr('{n} left today', { n: due }), run: navReviews });
    var rc = readyChallenge();
    if (rc) out.push({ icon: '🏅', label: tr('Challenge ready'), sub: rc.e.best ? tr('{skill} {level} · best {s}/10', { skill: rc.t.name, level: LEVEL[rc.lv], s: rc.e.best.s }) : rc.t.name + ' ' + LEVEL[rc.lv], run: function () { goChallenge(chKey(rc.t, rc.lv)); } });
    var ivd = ivDueAll(), du = duelPick();
    out.push({ icon: '🎤', label: tr('Interview Prep'), sub: ivd ? tr('{n} to revisit', { n: ivd }) : tr('5 questions · say it aloud'), run: function () { ivOpen(null, 'buddy'); } });
    if (inFeed && drillOpen()) out.push({ icon: '⚡', label: tr('Pocket CLI drill'), sub: tr('5 quick commands · 1 min'), run: function () { drillStart(nearestCard()); } });
    if (inFeed && feed.querySelector('.dcard.cleanhead')) out.push({ icon: '🧹', label: tr('Cloud clean-up check'), run: function () { scrollToCard(feed.querySelector('.dcard.cleanhead')); } });
    if (!/[?&]profile=1/.test(location.search)) {
      var x = totals(), earned = BADGES.filter(function (b) { return b[3](x); }).length;
      out.push({ icon: '👤', label: tr('My profile and badges'), sub: tr('{earned}/{total} badges', { earned: earned, total: BADGES.length }), run: openProfile });
    }
    if (du) out.push({ icon: '💬', label: tr('Challenge a friend'), sub: tr('Send 5 {skill} questions on WhatsApp', { skill: du.t.name }), href: K.wa(duelText(du)), run: function () { K.track('duel_make', { from: 'menu' }); } });
    out.push({ icon: '🧭', label: tr('Change skills'), run: function () { history.replaceState(null, '', location.pathname + '?pick=1'); renderPicker(); window.scrollTo(0, 0); } });
    if (inFeed) out.push({ icon: '🎬', label: tr('Reels mode'), sw: !!st.reels, keepOpen: true, run: function (btn) { setReels(!st.reels); btn.setAttribute('aria-checked', !!st.reels); } });
    out.push({ icon: 'అ', label: tr('Language'), sub: LANG === 'te' ? 'తెలుగు → English' : 'English → తెలుగు', run: function () { st.lang = LANG === 'te' ? 'en' : 'te'; save(); K.track('lang_switch', { lang: st.lang }); location.href = location.pathname + '?lang=' + st.lang; } });
    return out;
  }
  var budApi = { st: st, save: save, tr: tr, esc: K.esc, track: K.track, today: today, items: buddyItems,
    onRename: function () { if (/[?&]profile=1/.test(location.search)) renderProfile(); },
    onStreak: function () { return buddyMemeOffer('streak'); } };
  if (BUD) BUD.init(budApi);

  /* an installed app often stays open in the background overnight. When the learner comes back on another day, that day begins: today's count,
     the streak, reviews and mixed questions are worked out again (before, the new cards were added to the day before) */
  function dayCheck() {
    var d = dayNo(new Date()); if (d === today) return;
    today = budApi.today = d; keepStreak();
    var a = document.activeElement, busy = a && /^(TEXTAREA|INPUT)$/.test(a.tagName) || gbs.some(function (g) { return g.timer; });
    if (feed.querySelector('.profilepage')) { if (!busy) renderProfile(); }
    else if (document.getElementById('c-end') && !busy) renderFeed(true);
    else if (!pill.hidden) { updatePill(); refreshStats(); renderEnd(); }      /* a note or a game is not interrupted; the new cards come with the next visit */
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) dayCheck(); });
  window.addEventListener('pageshow', dayCheck);
  window.addEventListener('focus', dayCheck);

  /* ---------- meme-style messages: a one-line teaser, the meme opens in a bottom card (UX expert design, 5 Dec 2026) */
  function buddyMemePick() {
    var all = window.KV_MEMES || [];
    if (st.memesOff || !all.length) return null;
    var seen = st.memeSeen || [], shown = {};
    feed.querySelectorAll('.memecard').forEach(function (x) { shown[x.getAttribute('data-meme')] = 1; });
    var pool = all.filter(function (m) { return st.tracks.indexOf(m.tr) >= 0 && TR[m.tr] && seen.indexOf(m.id) < 0 && !shown[m.id]; });
    if (!pool.length) return null;
    var near = nearestCard(), j = near && near.getAttribute('data-j'), cur = j !== null && j !== undefined && feedCards[+j], mine = cur && pool.filter(function (m) { return m.tr === cur.unit.track.id; });
    if (mine && mine.length) pool = mine;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function buddyMemeOffer(why) {
    var b = st.buddy || {};
    if (!BUD || b.mode && b.mode !== 'on' || st.memesOff) return false;
    if (Object.keys(st.days).filter(function (d) { return st.days[d] > 0; }).length < 2) return false;   /* not on the very first day */
    if ((b.memeDay || 0) === today) return false;                                                       /* one meme message a day */
    var m = buddyMemePick(); if (!m) return false;
    b.memeDay = today; st.buddy = b; save();
    budSay('meme:' + m.id, tr(why === 'goal' ? 'Goal done! Here is a meme to smile at. 😂' : 'On a roll! Fancy a meme? 😂'), { prio: 3, anim: 'happy', action: { label: tr('Show 😂'), run: function () { openMemeCard(m); } } });
    K.track('buddy_meme', { action: 'offer' });
    return true;
  }
  var mcard = null;
  function openMemeCard(m) {
    if (st.memesOff) return;
    var t = TR[m.tr], x = LANG === 'te' && m.te ? m.te : m, bn = BUD ? BUD.name() : tr('Chiku');
    var share = '😂 ' + x.top + '\n' + m.face + '\n' + x.bottom + '\n\n📚 ' + x.lesson.replace(/`|\*\*/g, '') + '\n\n' + tr('Learn {s} with memes and games on Kramavriddhi Learn:', { s: t.name }) + ' ' + URL;
    st.memeSeen = (st.memeSeen || []).concat(m.id).slice(-40); save();
    if (!mcard) { mcard = document.createElement('div'); mcard.className = 'bsheet bmeme'; document.body.appendChild(mcard); }
    mcard.innerHTML = '<div class="bsback" data-mclose></div><div class="bspanel" role="dialog" aria-modal="true" aria-labelledby="bm-title"><span class="bsgrab" aria-hidden="true"></span>' +
      '<div class="bshead"><h2 id="bm-title">' + K.esc(tr('😂 Meme from {name}', { name: bn })) + '</h2><button type="button" class="bsren" data-mclose aria-label="' + K.esc(tr('Close')) + '">✕</button></div>' +
      '<figure class="meme" role="figure" aria-label="' + K.esc(tr('Meme: {top} {bottom}', { top: x.top, bottom: x.bottom })) + '"><p class="mtop">' + K.esc(x.top) + '</p><div class="mface" aria-hidden="true">' + m.face + '</div><p class="mbot">' + K.esc(x.bottom) + '</p></figure>' +
      '<button type="button" class="btn ghost bmwhy" data-mwhy aria-expanded="false">' + tr("Why it's true") + '</button><p class="mlesson" hidden>📚 ' + K.rich(x.lesson) + '</p>' +
      '<div class="pactions"><button type="button" class="pact mlaugh" data-mlaugh aria-pressed="' + !!st.laughs[m.id] + '">😂 <span>' + tr('Haha') + '</span></button>' +
      '<a class="pact" href="' + K.wa(share) + '" target="_blank" rel="noopener" data-mshare>' + tr('Share on WhatsApp') + '</a>' +
      '<button type="button" class="pact moff" data-moff>' + tr('Turn off memes') + '</button></div></div>';
    mcard.opener = document.activeElement;
    mcard.hidden = false; document.documentElement.classList.add('bs-open');
    try { history.pushState({ kvsheet: 1 }, '', location.href); } catch (e) {}
    mcard.querySelector('[data-mwhy]').focus();
    mcard.onclick = function (e) {
      if (e.target.closest('[data-mclose]')) return closeMemeCard();
      var w = e.target.closest('[data-mwhy]');
      if (w) { var l = mcard.querySelector('.mlesson'); l.hidden = !l.hidden; w.setAttribute('aria-expanded', !l.hidden); if (!l.hidden) l.scrollIntoView({ block: 'nearest' }); return; }
      var hb = e.target.closest('[data-mlaugh]');
      if (hb) { var on = !st.laughs[m.id]; if (on) st.laughs[m.id] = 1; else delete st.laughs[m.id]; hb.setAttribute('aria-pressed', on); save(); if (on) K.track('meme_laugh', { meme: m.id }); return; }
      if (e.target.closest('[data-mshare]')) { K.track('meme_share', { meme: m.id }); return; }
      if (e.target.closest('[data-moff]')) { st.memesOff = true; save(); K.track('meme_toggle', { on: 0 }); closeMemeCard(); }
    };
    mcard.onkeydown = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeMemeCard(); return; }
      if (e.key !== 'Tab') return;
      var f = [].slice.call(mcard.querySelectorAll('button, a[href]')).filter(function (x) { return x.offsetParent !== null; });
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    K.track('buddy_meme', { action: 'open' });
  }
  function closeMemeCard(fromPop) {
    if (!mcard || mcard.hidden) return;
    mcard.hidden = true; document.documentElement.classList.remove('bs-open');
    if (!fromPop && history.state && history.state.kvsheet) history.back();
    var b = mcard.opener && mcard.opener.isConnected ? mcard.opener : document.getElementById('buddy'); if (b) b.focus();
  }
  window.addEventListener('popstate', function () { if (mcard && !mcard.hidden) closeMemeCard(true); });

  /* ---------- simple messages (in-app only; never phone notifications) */
  var lastAct = Date.now(), activeMs = 0;
  ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { lastAct = Date.now(); }, { passive: true, capture: true }); });
  window.addEventListener('scroll', function () { lastAct = Date.now(); }, { passive: true });
  setInterval(function () {
    if (document.hidden || Date.now() - lastAct > 60000) return;
    activeMs += 30000;
    if (activeMs >= 25 * 60000) { activeMs = 0; budSay('break', tr('You have studied for 25 minutes. Look away from the screen for 20 seconds. 👀'), { prio: 3, tip: true }); }
  }, 30000);
  var TIPS = [
    ['tip_5050', 'Tip: stuck on a question? 💡 50/50 removes two wrong choices.', function () { return true; }],
    ['tip_reels', 'Tip: try Reels mode for one card per swipe.', function () { return !st.reels; }],
    ['tip_save', 'Tip: tap the save icon to keep a card for later.', function () { return !Object.keys(st.saved).length; }],
    ['tip_notes', 'Tip: write a note on any card. It stays on this phone.', function () { return !Object.keys(st.notes).length; }]
  ];
  function buddyAfterAnswer() {
    if (!BUD) return;
    var h = new Date().getHours();
    if (h >= 23 || h < 4) budSay('late', tr('It is late. Sleep helps your memory. You can continue tomorrow.'), { prio: 3, tip: true });
    if (todayCount() >= 3) {
      var seen = (st.buddy || {}).seen || {}, tip = TIPS.filter(function (x) { return !seen[x[0]] && x[2](); })[0];
      if (tip) budSay(tip[0], tr(tip[1]), { prio: 3, tip: true, once: true, action: tip[0] === 'tip_reels' ? { label: tr('Try Reels'), run: function () { setReels(true); } } : null });
    }
  }
  function buddySlot() { return budOn() ? '<span id="buddy-slot"></span>' : ''; }
  function buddyOnFeed() {
    if (!budOn()) return;
    var due = dueReviews().filter(function (c) { return !answeredToday(c.id); }).length;
    if (due) budSay('reviews_due', tr(due > 1 ? '{n} cards to review today. Reviews help you remember.' : '1 card to review today. Reviews help you remember.', { n: due }), { prio: 2, action: { label: tr('Go to reviews'), run: navReviews } });
    if (feed.querySelector('.dcard.cleanhead')) budSay('cleanup', tr('Quick check: did you delete your practice cloud items? It saves money.'), { prio: 2, anim: 'think', action: { label: tr('Check'), run: function () { scrollToCard(feed.querySelector('.dcard.cleanhead')); } } });
    var rc = readyChallenge(), b = st.buddy || {};
    if (rc && !rc.e.tries && (!b.chRem || (today - b.chRem.d >= 3 && b.chRem.n < 2))) {
      var key = chKey(rc.t, rc.lv);
      budSay('challenge_reminder', tr('Your {skill} {level} challenge is waiting. 10 questions, 3 minutes.', { skill: rc.t.name, level: LEVEL[rc.lv] }), { prio: 3, action: { label: tr('Open'), run: function () { goChallenge(key); } } });
      b.chRem = { d: today, n: ((b.chRem || {}).n || 0) + 1 }; save();
    }
    ivBuddyDue();
    if (!(st.buddy || {}).firstTipDone && Object.keys(st.done).length) { st.buddy.firstTipDone = 1; save(); budSay('tip_tap_me', tr('Tap me any time to jump to reviews, challenges or your profile.'), { prio: 3, tip: true, once: true }); }
  }
  function buddyBadges() {
    if (!BUD) return;
    var x = totals(), now = BADGES.filter(function (b) { return b[3](x); }).map(function (b) { return b[1]; }), b = st.buddy || (st.buddy = {});
    if (!b.badges) { b.badges = now; save(); return; }
    var fresh = now.filter(function (n) { return b.badges.indexOf(n) < 0; });
    if (fresh.length) {
      b.badges = now; save();
      budSay('badge:' + fresh[0], tr('New badge: {badge}! 🏅', { badge: tr(fresh[0]) }), { prio: 1, own: true, anim: 'celebrate', action: { label: tr('See my badges'), run: openProfile } });
    }
  }
  function buddySettings() {
    var m = (st.buddy || {}).mode || 'on';
    var bn = BUD ? BUD.name() : tr('Chiku');
    return '<div class="pfbuddy" id="pf-buddy"><h2 class="pfh">🦜 ' + K.esc(tr('{name}, your guide', { name: bn })) + '</h2>' +
      '<p class="memerow">' + K.esc(tr('Name: {name}', { name: bn })) + ' <button type="button" class="btn ghost" data-brenameopen>' + tr('Edit') + '</button></p>' +
      '<div class="bseg" role="group" aria-label="' + K.esc(tr('{name}, your guide', { name: bn })) + '">' +
      [['on', 'Talk and move'], ['quiet', 'Quiet'], ['off', 'Hide Chiku']].map(function (o) { return '<button type="button" class="btn ghost" data-bmode="' + o[0] + '" aria-pressed="' + (m === o[0]) + '">' + tr(o[1]) + '</button>'; }).join('') +
      '</div><p class="memerow">' + tr('Calm motion') + ' <button type="button" class="btn ghost" data-bcalm aria-pressed="' + !!(st.buddy || {}).calm + '">' + tr((st.buddy || {}).calm ? 'On' : 'Off') + '</button></p>' +
      '<p class="nhelp">' + K.esc(tr('{name} shows short messages, at most a few a day, only while Learn is open. Quiet keeps {name} without messages. Saved only on this phone.', { name: bn })) + '</p></div>';
  }

  /* =====================================================================
     Interview Prep (N3; UX expert design 5 Dec 2026). English only (owner decision 6d).
     Its own screen (?interview=py), questions load per skill from learn/daily/interview-<id>.js.
     Think and say the answer aloud, see the model answer, tick key points, rate yourself.
     Self-rated practice: no coins, no badges from one session; honest "not a test" line.
     ===================================================================== */
  /* IV_V: one file version per skill, written by learn/_src/stamp.py (never by hand) */
  var IV_SKILLS = ['py', 'sql', 'lx', 'az', 'aws', 'de', 'git', 'pbi', 'dk', 'k8s', 'ops'], IV_V = { py: 'cfe6bb4c', sql: 'e233439a', lx: 'ef54fabe', az: '661489c9', aws: 'a04ba77f', de: '6dce8a9c', git: 'b8189209', pbi: 'd0656dce', dk: '4ee38308', k8s: 'e75b127c', ops: 'ada4620f' }, IV = null;
  var IV_BOX = [1, 3, 7, 14];
  function ivStore() { var s = st.iv || (st.iv = {}); s.q = s.q || {}; return s; }
  function ivLoad(sk, cb) {
    if (window.KV_IV && window.KV_IV[sk]) return cb(false);
    var sc = document.createElement('script'); sc.src = '/learn/daily/interview-' + sk + '.js?v=' + IV_V[sk];
    sc.onload = function () { cb(!(window.KV_IV && window.KV_IV[sk])); }; sc.onerror = function () { cb(true); };
    document.head.appendChild(sc);
  }
  function ivQs(sk) { return ((window.KV_IV || {})[sk] || []).filter(function (q) { return !q.retired; }); }
  function ivDue(sk) { var s = ivStore(); return Object.keys(s.q).filter(function (id) { return id.indexOf(sk + '.') === 0 && s.q[id].due <= today; }).length; }
  function ivDueAll() { var n = 0; IV_SKILLS.forEach(function (sk) { n += ivDue(sk); }); return n; }
  function ivReady(sk) {
    var s = ivStore(), qs = ivQs(sk), seen = 0, solid = 0, sum = 0, tot = qs.length || 24;
    Object.keys(s.q).forEach(function (id) { if (id.indexOf(sk + '.') !== 0) return; var r = s.q[id]; seen++; sum += r.r === 2 ? 1 : r.r === 1 ? 0.5 : 0; if (r.box >= 3 && r.r === 2) solid++; });
    var pct = Math.round(sum / tot * 100);
    return { pct: pct, seen: seen, solid: solid, tot: tot, label: pct >= 75 && seen >= Math.min(18, tot) ? 'Interview-ready' : pct >= 35 ? 'Warming up' : 'Getting started' };
  }
  function ivRate(q, r) {
    var s = ivStore(), o = s.q[q.id] || { n: 0, box: 0 };
    o.n++; o.r = r; o.d = today;
    if (r === 0) o.box = 0; else if (r === 1) o.box = Math.max(1, Math.min(o.box, 1)); else o.box = Math.min(3, o.box + 1);
    o.due = today + IV_BOX[o.box];
    s.q[q.id] = o; save();
  }
  function ivPick(sk, lv, n) {
    var s = ivStore(), order = ['b', 'i', 'a'], lvs = order.slice(0, order.indexOf(lv) + 1).reverse(), out = [], kinds = {};
    lvs.forEach(function (L) {
      var qs = ivQs(sk).filter(function (q) { return q.level === L && out.indexOf(q) < 0; });
      var due = qs.filter(function (q) { return s.q[q.id] && s.q[q.id].due <= today; }).sort(function (a, b) { return s.q[a.id].r - s.q[b.id].r; });
      var fresh = K.shuffle(qs.filter(function (q) { return !s.q[q.id]; }));
      var old = qs.filter(function (q) { return s.q[q.id] && s.q[q.id].due > today; }).sort(function (a, b) { return s.q[a.id].d - s.q[b.id].d; });
      due.concat(fresh, old).forEach(function (q) { if (out.length < n && (kinds[q.kind] || 0) < 3) { out.push(q); kinds[q.kind] = (kinds[q.kind] || 0) + 1; } });
    });
    return K.shuffle(out);
  }
  function ivName(sk) { return TR[sk] ? TR[sk].name : sk; }
  function ivLevelNow(sk) { var t = TR[sk]; if (!t) return 'b'; var nu = openUnits(t).filter(function (u) { return !u.since; })[0]; return nu ? nu.level : 'a'; }
  function ivShell(t, inner) {
    if (IV && IV.timer) { clearInterval(IV.timer); IV.timer = null; }
    gbs.forEach(function (g) { if (g.timer) clearInterval(g.timer); });
    document.documentElement.classList.remove('snap-feed', 'reels-mode');
    pill.hidden = true; if (BUD) BUD.setInert(true);
    feed.innerHTML = '<section class="dcard ivpage t-' + tkey(t.topic) + '" aria-label="' + K.esc(tr('Interview Prep')) + '"><div class="dinner post" id="ivbody">' + inner + '</div><p class="chsr" aria-live="polite" id="ivsr"></p></section>';
    var pg = feed.querySelector('.ivpage'); if (pg) pg.scrollIntoView({ block: 'start' });
    var h = feed.querySelector('.ivpage h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function ivHead(t) {
    return '<header class="phead"><span class="pav" aria-hidden="true">' + K.esc((TOPIC[tkey(t.topic)] || TOPIC.devops).ab) + '</span><span class="pwho"><strong>🎤 ' + tr('Interview Prep') + '</strong><span>' + K.esc(t.name) + '</span></span>' +
      '<a class="btn ghost ivleave" href="' + location.pathname + '" data-ivleave>' + tr('✕ Leave') + '</a></header>';
  }
  function renderInterview() {
    waitNo++;
    var m = /[?&]interview=([a-z0-9]+)/.exec(location.search), sk = m && IV_SKILLS.indexOf(m[1]) >= 0 ? m[1] : null;
    if (!sk) sk = IV_SKILLS.filter(function (x) { return st.tracks.indexOf(x) >= 0; })[0] || 'py';
    IV = { sk: sk, lv: (IV && IV.sk === sk && IV.lv) || ivLevelNow(sk) };
    ivShell(TR[sk], ivHead(TR[sk]) + '<p class="muted">' + tr('Loading questions…') + '</p>');
    ivLoad(sk, function (fail) {
      if (fail) return ivShell(TR[sk], ivHead(TR[sk]) + '<h2 class="uh-title">' + tr('Interview Prep') + '</h2><p>' + tr('Needs internet the first time. Try again.') + '</p><div class="introbtns chgo"><button type="button" class="btn go" data-ivretry>' + tr('Retry') + '</button></div>');
      ivSetup();
    });
  }
  function ivSetup() {
    var sk = IV.sk, t = TR[sk], s = ivStore(), rd = ivReady(sk), due = ivDue(sk);
    var mine = IV_SKILLS.filter(function (x) { return st.tracks.indexOf(x) >= 0; }), rest = IV_SKILLS.filter(function (x) { return mine.indexOf(x) < 0; });
    ivShell(t, ivHead(t) + '<h2 class="vh">' + tr('Interview Prep') + '</h2><p class="uh-sub">' + tr('Practise saying answers aloud. Interviews are usually in English, so try English.') + '</p>' +
      '<p class="ivlab">' + tr('Skill') + '</p><div class="ivchips" role="group" aria-label="' + K.esc(tr('Skill')) + '">' + mine.concat(rest).map(function (x) {
        return '<button type="button" class="ppchip' + (x === sk ? ' cur' : '') + '" data-ivskill="' + x + '" aria-pressed="' + (x === sk) + '">' + K.esc(ivName(x)) + '</button>'; }).join('') + '</div>' +
      '<p class="ivlab">' + tr('Level') + '</p><div class="ivchips" role="group" aria-label="' + K.esc(tr('Level')) + '">' + ['b', 'i', 'a'].map(function (L) {
        return '<button type="button" class="ppchip' + (L === IV.lv ? ' cur' : '') + '" data-ivlevel="' + L + '" aria-pressed="' + (L === IV.lv) + '">' + LEVEL[L] + '</button>'; }).join('') + '</div>' +
      (due ? '<p class="chtries">' + tr('Due to revisit: {n}', { n: due }) + '</p>' : '') +
      '<label class="ivtoggle"><input type="checkbox" data-ivtimer' + (s.timer ? ' checked' : '') + '> ' + tr('Thinking timer (60 s)') + '</label>' +
      ivReadyHtml(sk, rd) +
      (Object.keys(s.q).length < 10 ? '<p class="nhelp">' + tr('Mock is more useful after some practice, but you can try it now.') + '</p>' : '') +
      '<p class="nhelp">' + tr('Based on how you rate yourself. It is practice, not a test, and no guarantee of a job.') + '</p>' +
      '<div class="ivbar ivbar2"><button type="button" class="btn go" data-ivstart>' + tr('Start 5 questions') + '</button>' +
      '<button type="button" class="btn ghost" data-ivmock>' + tr('Mock interview') + '</button></div>');
  }
  function ivReadyHtml(sk, rd) {
    rd = rd || ivReady(sk);
    return '<div class="ivready"><p><strong>' + K.esc(ivName(sk)) + '</strong> · ' + tr(rd.label) + '</p><span class="bar chbar" role="img" aria-label="' + rd.pct + '%"><i style="width:' + rd.pct + '%"></i></span>' +
      '<p class="small muted">' + tr('{seen}/{tot} seen · {solid} solid', { seen: rd.seen, tot: rd.tot, solid: rd.solid }) + '</p></div>';
  }
  function ivStart(mock, only) {
    var s = ivStore(), sk = IV.sk;
    var qs = only || (mock ? ivPick(sk, 'b', 2).concat(ivPick(sk, 'i', 2).filter(function (q) { return q.level === 'i'; }), ivPick(sk, 'a', 1).filter(function (q) { return q.level === 'a'; })) : ivPick(sk, IV.lv, 5));
    if (mock) { var seenIds = {}; qs = qs.filter(function (q) { if (seenIds[q.id]) return false; seenIds[q.id] = 1; return true; }); if (qs.length < 5) qs = qs.concat(ivPick(sk, 'i', 5).filter(function (q) { return !seenIds[q.id]; })).slice(0, 5); }
    if (!qs.length) return;
    IV.qs = qs; IV.i = 0; IV.mock = !!mock; IV.res = []; IV.t0 = Date.now();
    if (!s.introDone) { s.introDone = 1; save(); }
    K.track('iv_start', { skill: sk, mock: mock ? 1 : 0, level: IV.lv });
    ivQuestion();
  }
  var KIND = { concept: '💬 Concept', scenario: '🧩 Scenario', code: '</> Code' };
  function ivQuestion() {
    var q = IV.qs[IV.i], t = TR[IV.sk], s = ivStore(), timed = IV.mock ? s.mockTimer !== 0 : !!s.timer, secs = IV.mock ? 90 : 60;
    IV.secs = secs; IV.left = secs * 1000; IV.running = false; IV.qStart = Date.now();
    ivShell(t, ivHead(t) +
      '<p class="gbmeta"><span>' + tr('Question {i} of {n}', { i: IV.i + 1, n: IV.qs.length }) + (IV.mock ? ' · ' + tr('Mock interview') : '') + '</span><span class="ivkind">' + tr(KIND[q.kind] || KIND.concept) + '</span></p>' +
      '<span class="bar chbar" aria-hidden="true"><i style="width:' + Math.round(IV.i / IV.qs.length * 100) + '%"></i></span>' +
      '<h2 class="ivq">' + K.rich(q.q) + '</h2>' + (q.code ? codeBlock(String(q.code).split('\n'), false, q.lang) : '') +
      '<p class="ivthink"><strong>' + tr('Think and say your answer aloud') + '</strong></p>' +
      '<div class="ivbar">' + (timed ? '<div class="ivtimer"><span class="ivclock" aria-hidden="true">' + mmss(secs * 1000) + '</span>' + (IV.mock ? '<button type="button" class="btn ghost" data-ivpause>' + tr('Pause') + '</button>' : '<button type="button" class="btn ghost" data-ivthink>' + tr('Start thinking') + '</button>') + '</div>' : '') +
      '<button type="button" class="btn go" data-ivshow>' + tr('Show model answer') + '</button></div>');
    if (timed && IV.mock) ivRun();
  }
  function ivRun() {
    IV.running = true; IV.last = Date.now();
    if (IV.timer) clearInterval(IV.timer);
    IV.timer = setInterval(function () {
      if (!IV || !IV.running) return;
      if (document.hidden) { IV.last = Date.now(); return; }
      var now = Date.now(); IV.left = Math.max(0, IV.left - (now - IV.last)); IV.last = now;
      var c = document.querySelector('.ivclock'); if (c) c.textContent = mmss(IV.left);
      var sec = Math.ceil(IV.left / 1000), sr = document.getElementById('ivsr');
      if (sr && (sec === 30 || sec === 10) && IV.said !== sec) { IV.said = sec; sr.textContent = tr('{n} seconds left', { n: sec }); }
      if (!IV.left) {
        clearInterval(IV.timer); IV.timer = null; IV.running = false;
        var tt = document.querySelector('.ivtimer'); if (tt) tt.innerHTML = '<span class="ivclock">' + tr(IV.mock ? 'Time is up. Show your answer.' : 'Time. Ready to check?') + '</span>';
        if (sr) sr.textContent = tr(IV.mock ? 'Time is up. Show your answer.' : 'Time. Ready to check?');
      }
    }, 250);
  }
  function ivShow() {
    var q = IV.qs[IV.i], t = TR[IV.sk];
    if (IV.timer) { clearInterval(IV.timer); IV.timer = null; }
    IV.used = Date.now() - IV.qStart;
    ivShell(t, ivHead(t) +
      '<p class="gbmeta"><span>' + tr('Question {i} of {n}', { i: IV.i + 1, n: IV.qs.length }) + '</span><span class="ivkind">' + tr(KIND[q.kind] || KIND.concept) + '</span></p>' +
      '<p class="ivqsmall">' + K.rich(q.q) + '</p>' + (q.code ? '<details class="ivmore" open><summary>' + tr('The code') + '</summary>' + codeBlock(String(q.code).split('\n'), false, q.lang) + '</details>' : '') +
      '<div class="ivans" tabindex="-1"><h2 class="ivh">' + tr('Model answer') + '</h2><p>' + K.rich(q.answer) + '</p></div>' +
      '<fieldset class="ivpts"><legend>' + tr('Key points: tick what you covered') + '</legend>' + (q.points || []).map(function (p, n) {
        return '<label class="ivpt"><input type="checkbox" data-ivpt="' + n + '"> <span>' + K.rich(p) + '</span></label>'; }).join('') + '</fieldset>' +
      (q.follow ? '<details class="ivmore"><summary>' + tr('Follow-up they may ask') + '</summary><p>' + K.rich(q.follow) + '</p></details>' : '') +
      (q.mistake ? '<details class="ivmore"><summary>' + tr('Common mistake') + '</summary><p>' + K.rich(q.mistake) + '</p></details>' : '') +
      '<div class="ivbar"><p class="ivrateq">' + tr('How did you do?') + '</p><div class="ivrate" role="group" aria-label="' + K.esc(tr('How did you do?')) + '">' +
        '<button type="button" class="btn ghost" data-ivrate="2">' + tr('✓ Got it') + '</button><button type="button" class="btn ghost" data-ivrate="1">' + tr('~ Partly') + '</button><button type="button" class="btn ghost" data-ivrate="0">' + tr('✗ Missed') + '</button></div></div>');
    var a = document.querySelector('.ivans'); if (a) a.focus({ preventScroll: true });
    ivSuggest();
  }
  function ivSuggest() {
    var box = document.querySelectorAll('[data-ivpt]'), n = 0; box.forEach(function (b) { if (b.checked) n++; });
    var sug = !box.length ? -1 : n === box.length ? 2 : n ? 1 : 0;
    document.querySelectorAll('[data-ivrate]').forEach(function (b) { b.classList.toggle('sug', +b.getAttribute('data-ivrate') === sug && n > 0); });
  }
  function ivRated(r) {
    var q = IV.qs[IV.i], left = [];
    document.querySelectorAll('[data-ivpt]').forEach(function (b) { if (!b.checked) left.push((q.points || [])[+b.getAttribute('data-ivpt')]); });
    ivRate(q, r); IV.res.push({ q: q, r: r, ms: IV.used || 0, left: left });
    IV.i++;
    if (IV.i < IV.qs.length) ivQuestion(); else ivSummary();
  }
  function ivSummary() {
    var s = ivStore(), t = TR[IV.sk], g = 0, p = 0, m = 0, pts = [];
    IV.res.forEach(function (x) { if (x.r === 2) g++; else if (x.r === 1) p++; else m++; x.left.forEach(function (l) { if (pts.length < 4 && l) pts.push(l); }); });
    if (IV.mock) s.mocks = (s.mocks || 0) + 1; else s.sessions = (s.sessions || 0) + 1;
    var bonus = 0; if (s.day !== today) { s.day = today; bonus = bumpDay(); st.cr += bonus; updatePill(); }
    save();
    K.track('iv_done', { skill: IV.sk, mock: IV.mock ? 1 : 0, got: g, partly: p, missed: m });
    var share = tr('I practised {n} {skill} interview questions on Kramavriddhi Learn: {g} Got it. Try it:', { n: IV.res.length, skill: t.name, g: g }) + ' ' + URL + '?interview=' + IV.sk;
    var mins = Math.max(1, Math.round((Date.now() - IV.t0) / 60000));
    ivShell(t, ivHead(t) + '<p class="chmedal" aria-hidden="true">🎤</p><h2 class="uh-title chres">' + tr(IV.mock ? 'Mock interview done' : 'Practice done') + '</h2>' +
      '<p class="ivcounts">' + tr('Got it {g} · Partly {p} · Missed {m}', { g: g, p: p, m: m }) + (IV.mock ? ' · ' + tr('Answered in {m} min', { m: mins }) : '') + '</p>' + (bonus ? '<p class="revnote">' + goalDone() + '</p>' : '') +
      '<ol class="ivsumlist">' + IV.res.map(function (x) { return '<li>' + K.esc(x.q.q.replace(/`|\*\*/g, '').slice(0, 90)) + ' — <strong>' + tr(['✗ Missed', '~ Partly', '✓ Got it'][x.r]) + '</strong>' + (IV.mock ? ' · ' + mmss(x.ms) : '') + '</li>'; }).join('') + '</ol>' +
      (pts.length ? '<h3 class="pfh">' + tr('Points to practise') + '</h3><ul class="ivsumlist">' + pts.map(function (l) { return '<li>' + K.rich(l) + '</li>'; }).join('') + '</ul>' : '') +
      ivReadyHtml(IV.sk) +
      '<p class="nhelp">' + tr('Based on how you rate yourself. It is practice, not a test, and no guarantee of a job.') + '</p>' +
      '<div class="introbtns chgo">' + (p + m ? '<button type="button" class="btn ghost" data-ivmissed>' + tr('Practise missed ones') + '</button>' : '') +
      '<button type="button" class="btn ghost" data-ivagain>' + tr(IV.mock ? 'Another mock' : 'Another 5') + '</button>' +
      '<a class="btn ghost" href="' + K.wa(share) + '" target="_blank" rel="noopener" data-ivshare>' + tr('Share on WhatsApp') + '</a>' +
      '<a class="btn go" href="' + location.pathname + '" data-ivleave>' + tr('Back to my feed') + '</a></div>');
    var line = g >= 4 ? 'Clear answers! Keep it up.' : g >= 2 ? 'Good practice. The tricky ones will come back.' : 'Hard set. That is how we learn. Missed ones will come back.';
    if (IV.mock) line = 'That was a real mock. Well done for finishing.';
    IV.after = line;
  }
  function ivClick(e) {
    if (!e.target.closest('.ivpage')) return false;
    if (e.target.closest('[data-ivleave]')) {
      e.preventDefault();
      if (IV && IV.timer) { clearInterval(IV.timer); IV.timer = null; }
      var after = IV && IV.after; IV = null;
      history.replaceState(null, '', location.pathname); renderFeed(true);
      if (after) budSay('iv_after:' + Date.now(), tr(after), { prio: 1, own: true, anim: 'happy' });
      return true;
    }
    if (e.target.closest('[data-ivretry]')) { renderInterview(); return true; }
    var sb = e.target.closest('[data-ivskill]');
    if (sb) { IV.sk = sb.getAttribute('data-ivskill'); IV.lv = ivLevelNow(IV.sk); history.replaceState(null, '', location.pathname + '?interview=' + IV.sk); ivLoad(IV.sk, function (fail) { if (fail) renderInterview(); else ivSetup(); }); return true; }
    var lb = e.target.closest('[data-ivlevel]'); if (lb) { IV.lv = lb.getAttribute('data-ivlevel'); ivSetup(); return true; }
    var tg = e.target.closest('[data-ivtimer]'); if (tg) { ivStore().timer = tg.checked ? 1 : 0; save(); return false; }
    if (e.target.closest('[data-ivstart]') || e.target.closest('[data-ivagain]') && !IV.mock) { ivStart(false); return true; }
    if (e.target.closest('[data-ivmock]') || e.target.closest('[data-ivagain]') && IV.mock) { ivStart(true); return true; }
    if (e.target.closest('[data-ivmissed]')) { ivStart(IV.mock, IV.res.filter(function (x) { return x.r < 2; }).map(function (x) { return x.q; })); return true; }
    if (e.target.closest('[data-ivthink]')) { e.target.closest('[data-ivthink]').remove(); ivRun(); var sh = document.querySelector('[data-ivshow]'); if (sh) sh.focus({ preventScroll: true }); return true; }
    var pb = e.target.closest('[data-ivpause]');
    if (pb) { IV.running = !IV.running; IV.last = Date.now(); pb.textContent = tr(IV.running ? 'Pause' : 'Resume'); return true; }
    if (e.target.closest('[data-ivshow]')) { ivShow(); return true; }
    if (e.target.closest('[data-ivpt]')) { setTimeout(ivSuggest, 0); return false; }
    var rb = e.target.closest('[data-ivrate]'); if (rb) { ivRated(+rb.getAttribute('data-ivrate')); return true; }
    if (e.target.closest('[data-ivshare]')) { K.track('iv_share', { skill: IV.sk }); return false; }
    return false;
  }
  function ivProfileSection() {
    var s = ivStore(), used = Object.keys(s.q).length, due = ivDueAll();
    return '<h2 class="pfh">🎤 ' + tr('Interview Prep') + '</h2>' + (used ? IV_SKILLS.filter(function (sk) { return Object.keys(s.q).some(function (id) { return id.indexOf(sk + '.') === 0; }); }).map(function (sk) {
        return ivReadyHtml(sk) + '<p><a class="btn ghost" href="?interview=' + sk + '" data-ivopen="' + sk + '">' + tr('Practise') + ' · ' + K.esc(ivName(sk)) + '</a></p>'; }).join('') : '') +
      (due ? '<p class="chtries">' + tr('{n} interview questions to revisit.', { n: due }) + '</p>' : '') +
      '<p><a class="btn ghost" href="?interview=1" data-ivopen="">' + tr(used ? 'Open Interview Prep' : 'Try Interview Prep: 5 questions, say it aloud') + '</a></p>' +
      '<p class="nhelp">' + tr('Based on how you rate yourself. It is practice, not a test, and no guarantee of a job.') + '</p>';
  }
  function ivOpen(sk, from) {
    history.replaceState(null, '', location.pathname + '?interview=' + (sk || '1'));
    K.track('iv_open', { from: from || 'link', skill: sk || '' });
    renderInterview();
  }
  function ivBuddyDue() {
    var s = ivStore(), due = ivDueAll();
    if (due && (s.sessions || s.mocks)) budSay('iv_due', tr('{n} interview questions to revisit. 5 minutes is enough.', { n: due }), { prio: 3, action: { label: tr('Practise'), run: function () { ivOpen(null, 'buddy'); } } });
  }

  /* ---------- my data: backup, restore, delete (launch plan 2 Dec 2026) */
  function dataBackup() {
    var n = K.backup('profile'), m = document.querySelector('.pfdatamsg');
    if (m) m.textContent = n ? tr('Backup downloaded. Keep the file safe.') : tr('Nothing to back up was found on this phone.');
  }
  /* a backup file is checked like saved progress: only Learn's own keys, each in the shape Learn writes (audit 7 Dec 2026, item 1) */
  var GAME_KEYS = ['kv-learn-pipeline', 'kv-learn-playbook', 'kv-learn-py-fix', 'kv-learn-py-output'];
  function readBackup(text) {
    if (typeof text !== 'string' || text.length > 3000000) return null;
    var d = JSON.parse(text), out = {};
    if (!d || typeof d !== 'object' || d.app !== 'kramavriddhi-learn' || !d.data || typeof d.data !== 'object' || typeof d.data[STORE] !== 'string') return null;
    var fs = JSON.parse(d.data[STORE]);
    if (!fs || typeof fs !== 'object' || Array.isArray(fs) || !fs.done || typeof fs.done !== 'object') return null;
    out[STORE] = JSON.stringify(cleanState(fs));
    GAME_KEYS.forEach(function (k) {
      if (typeof d.data[k] !== 'string') return;
      try { var g = JSON.parse(d.data[k]); if (g && Array.isArray(g.stars)) out[k] = JSON.stringify({ stars: g.stars.slice(0, 5).map(function (n) { return K.num(n, 0, 3); }) }); } catch (e) {}
    });
    if (d.data['kv-sw'] === '1') out['kv-sw'] = '1';
    return { saved: String(d.saved || '').replace(/[^0-9-]/g, '').slice(0, 10), data: out };
  }
  var pendingRestore = null;
  function dataRestore(file) {
    var m = document.querySelector('.pfdatamsg'), rd = new FileReader();
    rd.onload = function () {
      var d = null; try { d = readBackup(rd.result); } catch (e) {}
      if (!d) { if (m) m.textContent = tr('That file is not a Kramavriddhi Learn backup.'); return; }
      pendingRestore = d;
      var box = document.querySelector('.pfresask');
      box.querySelector('.pfresq').textContent = tr('Replace the progress on this phone with the backup from {date}?', { date: /^\d{4}-\d\d-\d\d$/.test(d.saved) ? niceDate(dayNo(new Date(+d.saved.slice(0, 4), d.saved.slice(5, 7) - 1, +d.saved.slice(8)))) : d.saved });
      box.hidden = false; box.querySelector('[data-resno]').focus();
      if (m) m.textContent = '';
    };
    if (file.size > 3000000) { if (m) m.textContent = tr('That file is not a Kramavriddhi Learn backup.'); return; }
    rd.readAsText(file);
  }
  /* all or nothing: if the phone cannot store the backup, the old progress is put back */
  function applyRestore() {
    var d = pendingRestore, m = document.querySelector('.pfdatamsg'); if (!d) return;
    var keys = Object.keys(d.data), before = {};
    try {
      keys.forEach(function (k) { before[k] = localStorage.getItem(k); });
      keys.forEach(function (k) { localStorage.setItem(k, d.data[k]); });
    } catch (e) {
      try { keys.forEach(function (k) { if (before[k] === null || before[k] === undefined) localStorage.removeItem(k); else localStorage.setItem(k, before[k]); }); } catch (x) {}
      pendingRestore = null; document.querySelector('.pfresask').hidden = true;
      if (m) m.textContent = tr('Could not restore. This phone’s storage is full or blocked. Your progress here is unchanged.');
      K.track('data_restore_fail', {});
      return;
    }
    K.freeze(); K.track('data_restore', {});
    document.querySelectorAll('[data-resyes], [data-resno]').forEach(function (b) { b.disabled = true; });
    if (m) m.textContent = tr('Backup restored. Reloading…');
    setTimeout(function () { location.href = location.pathname; }, 600);
  }
  function dataDelete() {
    document.querySelectorAll('[data-delyes], [data-delno]').forEach(function (b) { b.disabled = true; });
    var m = document.querySelector('.pfdatamsg'); if (m) m.textContent = tr('All your data was deleted. Starting fresh…');
    K.wipe(function () { setTimeout(function () { location.href = location.pathname; }, 700); });
  }
  feed.addEventListener('change', function (e) { var f = e.target.closest('[data-restore]'); if (f && f.files && f.files[0]) { dataRestore(f.files[0]); f.value = ''; } });

  keepStreak();
  try { history.scrollRestoration = 'manual'; } catch (e) { /* old browser */ }
  window.addEventListener('hashchange', function () { var d = duelParse(); if (d) renderDuel(d); else if (/card=/.test(location.hash) && st.tracks.length) renderFeed(); });

  /* a shared #card= link: add that card's skill so the card shows first, even for a brand-new visitor */
  var shm = /card=([\w.]+)/.exec(location.hash), shc = shm && CARD[shm[1]];
  if (shc && st.tracks.indexOf(shc.unit.track.id) < 0 && !/[?&](pick|profile|challenge|interview)=/.test(location.search)) {
    st.tracks.push(shc.unit.track.id); save(); K.track('shared_open', { track: shc.unit.track.id, new_user: Object.keys(st.done).length ? 0 : 1 });
  }
  /* public skill pages link here with ?skill=py: add that skill and open the feed */
  var sk = /[?&]skill=([a-z0-9]+)/.exec(location.search);
  if (sk && TR[sk[1]]) {
    if (st.tracks.indexOf(sk[1]) < 0) { st.tracks.push(sk[1]); save(); }
    K.track('skill_link', { track: sk[1] });
    history.replaceState(null, '', location.pathname + location.hash);
  }
  /* an ?interview=py link (shared by a friend, or on /learn/python/) must open the questions for a brand-new visitor too */
  var ivm = /[?&]interview=([a-z0-9]+)/.exec(location.search);
  if (ivm && !st.tracks.length && IV_SKILLS.indexOf(ivm[1]) >= 0) { st.tracks.push(ivm[1]); save(); }
  /* the ready-made picker (prepick.js) is replaced by the real one: a keyboard user stays on the same button */
  var on = document.activeElement, was = on && on.closest && on.closest('.prepick') ? on.dataset : null;
  var duel = duelParse();
  if (duel) renderDuel(duel);
  else if (!st.tracks.length || /[?&]pick=1/.test(location.search)) renderPicker();
  else if (/[?&]profile=1/.test(location.search)) renderProfile();
  else if (/[?&]challenge=/.test(location.search)) renderChallenge();
  else if (/[?&]interview=/.test(location.search)) renderInterview();
  else renderFeed();
  if (was) { on = feed.querySelector(was.track ? '[data-track="' + was.track + '"]' : was.lang ? '[data-lang="' + was.lang + '"]' : '#' + was.id); if (on) on.focus({ preventScroll: true }); }
  (window.kvTaps || []).splice(0).forEach(function (s) { var b = feed.querySelector(s); if (b) b.click(); });      /* taps on the ready-made picker while this file was still loading */
  K.ready = true;          /* the feed started: the error help only offers "Fix Learn" after this if errors repeat */

  /* the first card is drawn: now the memes, games and word meanings, and Google Analytics last (kvGA in the page head). Lessons that are on their way (the skill
     list asks for some) go first, for ten seconds at most: a learner who taps at once gets the first lesson sooner */
  function once(f) { return function () { var g = f; f = null; if (g) g(); }; }
  function drawn(f) { f = once(f); requestAnimationFrame(function () { setTimeout(f, 50); }); setTimeout(f, 3000); }      /* 3 s: a page opened in the background draws nothing until it is shown */
  var later = once(function () { drawn(function () { loadLater(); fillLists(); sayInit(); ahead(feed.querySelector('.dcard[data-j]')); setTimeout(function () { if (window.kvGA) window.kvGA(); }, 1500); }); });
  drawn(function () { kvLoad(Object.keys(kvGot).filter(function (name) { return typeof kvGot[name] !== 'number'; }), later); setTimeout(later, 10000); });
}
/* first the lessons this visit opens with, and the Telugu (the page head has asked for the same files already), then the app */
(function () {
  var K = window.KVLearn, T = window.KV_TRACKS;
  if (!K || !T || !T.tracks || !T.tracks.length) return kvFail();
  var lang = /[?&]lang=(te|en)\b/.exec(location.search), st = K.load('kv-learn-feed', null);
  if (lang) { st = st || {}; st.lang = lang[1]; K.save('kv-learn-feed', st); }
  var te = !!st && st.lang === 'te', names = te && !window.KV_TE ? ['te'] : [], ids = [].concat(st && st.tracks || []), slow, late;
  [/[#&](?:card|duel)=(\w+)/.exec(location.hash), /[?&](?:skill|challenge|interview)=(\w+)/.exec(location.search)].forEach(function (m) { if (m) ids.push(m[1]); });
  if (!/[?&]pick=1/.test(location.search)) T.tracks.forEach(function (t) { if (ids.indexOf(t.id) >= 0) names = names.concat(kvNames(t, te)); });      /* the skill list needs no lessons */
  K.starting = true;                                 /* the page's own error message (compose.py, DAILY_TAPS) waits now */
  slow = setTimeout(kvSlow, 5000); late = setTimeout(kvFail, 20000);
  kvLoad(names, function (bad) {
    clearTimeout(slow); clearTimeout(late); kvTell('');
    if (bad.some(function (n) { return !/^te$|\.te$/.test(n); })) kvFail(); else kvLearnMain();      /* only Telugu is missing: then in English */
  });
})();
