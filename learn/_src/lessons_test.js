/* Learn lesson-files test: a learner downloads only the skills they use, and nothing else changes for them (audit item 26, January 2027). Not published.
       node learn/_src/lessons_test.js [folder] [part ...]      folder: "." or another copy of the site, to see the test fail where it should
                                                                parts: pick other fail saved old all (all, when none is named)
   Run it after every change to split.js, sw.js, the page head (compose.py), or the start of app.js. In three pieces at the same time it takes about a minute:
       lessons_test.js . pick other all     and     lessons_test.js . fail     and     lessons_test.js . saved old
   pick: a new visitor · other: skills that were not chosen (saved cards, challenges, links) · fail: a file that does not arrive · saved: the next visits and a release
   · old: a page that a browser kept from before January 2027 · all: every card of all 15 skills is the card in tracks.js, in both languages */
'use strict';
const { browser, site, report, sleep, REPO } = require('./test_browser.js'), path = require('path'), { execFileSync } = require('child_process');
const DIR = process.argv[2] && process.argv[2] !== '.' ? path.resolve(process.argv[2]) : REPO, ONLY = process.argv.slice(3);
const FEED = '/learn/daily/', PAGE = FEED + 'index.html', APP = FEED + 'app.js', F = name => FEED + 'lessons/' + name + '.js';
global.window = {}; for (const f of ['tracks', 'te']) require(path.join(DIR, 'learn/daily', f + '.js'));
const TRACKS = window.KV_TRACKS.tracks, TE = window.KV_TE, now = new Date(), T0 = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
const track = id => TRACKS.find(t => t.id === id), cards = (id, lv) => track(id).units.filter(u => !lv || u.level === lv).flatMap(u => u.cards), quiz = c => /^(choice|output|check)$/.test(c.t);

/* notes every card whose text is read before its lessons are here: such a place would show "undefined" or an empty line to the learner */
const TRAP = `(() => { const early = window.early = [];
  for (const k of ['title', 'body', 'q', 'a', 'w', 'why', 'code', 'items', 'steps', 'extra', 'lines', 'parts', 'bad', 'fix', 'raw', 'lang']) Object.defineProperty(Object.prototype, k, { configurable: true,
    get() { if (this && this.unit && this.unit.track && !this.unit.track.here) early.push(this.id + '.' + k + ' ' + (new Error().stack.split('\\n')[2] || '').trim().replace(/http\\S*\\//, '')); return undefined; },
    set(v) { Object.defineProperty(this, k, { value: v, writable: true, enumerable: true, configurable: true }); } }); })();`;

function learner(more = {}) {
  const done = {}; cards('py').slice(0, 3).forEach(c => { done[c.id] = { ok: true, d: T0 - 2 }; });
  return { tracks: ['py'], done: { ...done, ...more.done }, days: { [T0 - 1]: 6 }, streak: { n: 2, last: T0 - 1 }, best: 2, likes: {}, saved: {}, review: {}, reviewSeeded: 1, cr: 50, lang: 'en', firstSeen: T0 - 30, firstAns: T0 - 30,
    buddy: { mode: 'off', seen: {}, nameAsked: 1, firstTipDone: 1 }, ...Object.fromEntries(Object.entries(more).filter(([k]) => k !== 'done')) };
}

(async () => {
  const r = report('lessons_test.js'), check = r.check, s = await site(DIR).start(), b = await browser({ limit: 110 }), js = b.js, U = s.url + FEED;
  const fresh = async state => {                                                                   // a phone with nothing saved, or with the progress `state`
    await js('window.oldPage = 1'); await b.open(s.url + '/learn/manifest.webmanifest'); await b.until(`!window.oldPage && location.pathname.endsWith('webmanifest')`, 9000);
    await b.cdp('Storage.clearDataForOrigin', { origin: s.url, storageTypes: 'all' }); await b.cdp('Network.clearBrowserCache');
    if (state) await js(`localStorage.setItem('kv-learn-feed', ${JSON.stringify(JSON.stringify(state))})`);
    s.log.length = 0;
  };
  const blank = async () => { await b.open('about:blank'); await b.until(`location.href === 'about:blank'`); };                   // without it, a link that differs only after the # does not load the page again
  const load = async (query = '') => { await blank(); await b.open(U + query); await b.until('document.getElementById("feed")', 9000); };
  const ready = ms => b.until('!window.oldPage && window.KVLearn && KVLearn.ready && document.querySelector("#feed > .dcard")', ms);
  const open = async (state, query) => { await fresh(state); await load(query); if (!await ready()) throw new Error('the page did not open: ' + (query || FEED)); };
  const st = () => js(`return JSON.parse(localStorage.getItem('kv-learn-feed') || '{}')`);
  const text = sel => js(`const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''`);
  const has = sel => js(`return !!document.querySelector(${JSON.stringify(sel)})`);
  const onScreen = sel => b.until(`(e => e && e.getBoundingClientRect().top > -5 && e.getBoundingClientRect().top < innerHeight / 2)(document.querySelector(${JSON.stringify(sel)}))`, 2000);
  const tap = sel => js(`const e = document.querySelector(${JSON.stringify(sel)}); if (!e) throw new Error('nothing to tap: ' + ${JSON.stringify(sel)}); e.click()`);
  const finger = async sel => { await js(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: 'center' })`); await sleep(120); await b.tap(await b.mid(sel)); await sleep(80); };
  const until = async (f, ms = 6000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(60)) if (await f()) return true; return false; };
  /* the lesson files the site was asked for, each once: list py sql.te ... and tracks or te from before January 2027 */
  const asked = () => [...new Set(s.log.map(u => (/\/lessons\/([\w.]+)\.js/.exec(u) || /\/daily\/(tracks|te)\.js/.exec(u) || [])[1]).filter(Boolean))].sort().join(' ');
  const memes = () => s.log.some(u => /\/memes\.js/.test(u));
  const saved = () => js(`const c = await caches.open('kv-learn-3'); return (await c.keys()).map(k => k.url.replace(location.origin, ''))`);
  const lessonsSaved = async () => (await saved()).filter(u => /\/lessons\//.test(u)).map(u => u.replace(/^.*\/|\.js.*$/g, '')).sort().join(' ');
  const early = async what => { const e = await js('return window.early || ["the trap is not there"]'); check('no text was read before its lessons were here (' + what + ')', !e.length, [...new Set(e)].slice(0, 4).join(' | ')); };
  const odd = async what => { const o = await js(`return (document.body.innerText.match(/undefined|NaN|\\[object/) || [''])[0]`); if (o) check('no unfinished text: ' + what, false, o); };
  const firstCard = () => js(`const a = document.querySelector('.dcard[data-j] .pshare'); return a ? /#card=([\\w.]+)/.exec(decodeURIComponent(a.href))[1] : ''`);

  const PARTS = {
    async pick() {
      await fresh(); const goApp = s.hold(APP), goPy = s.hold(F('py')); await load();
      await b.until(`document.querySelector('.prepick:not([lang])').offsetHeight > 500`); await finger('.prepick:not([lang]) [data-track="sql"]');
      check('new visitor: an early tap on SQL asks for the SQL lessons before the app is there', await until(() => asked() === 'list sql'), asked());
      goApp(); await ready(); await until(() => /py/.test(asked()));
      check('then Python comes by itself, for the one-tap start, and no other lessons', asked() === 'list py sql', asked());
      await sleep(400); check('memes and games do not get in the way of the lessons: they wait', !memes());
      await js('window.scrollTo(0, 0)'); const size = () => js(`return [...document.querySelectorAll('.picker button:not(#pick-go)')].map(x => Math.round(x.getBoundingClientRect().top + scrollY) + '/' + x.offsetHeight).join()`), was = await size();
      await finger('#pick-first');
      check('one-tap start, and the lessons are still on their way: the button says so, and nothing moves', /Starting…/.test(await text('#pick-first')) && !await has('.dcard[data-j]') && await size() === was, await text('#pick-first'));
      await finger('.picker [data-track="aws"]');
      check('a tap on another skill does nothing now', await js(`return document.querySelector('.picker [data-track="aws"]').getAttribute('aria-pressed')`) === 'false' && !/aws/.test(asked()));
      goPy();
      check('the lessons open when they have arrived', await b.until(`document.querySelector('.dcard[data-j]')`) && await firstCard() === 'py.b.01.1', await firstCard());
      check('and come right after the first lesson', await until(memes, 3000)); check('the chosen skills are saved', (await st()).tracks.join() === 'py,sql', (await st()).tracks.join());
      await sleep(500); check('nothing but the chosen skills was downloaded', asked() === 'list py sql', asked());

      await open(); await tap('[data-track="git"]'); await b.until('(window.KV_CARDS || {}).git', 4000);
      check('a ticked skill is downloaded at once: "Start learning" opens its lessons without waiting', await js(`document.getElementById('pick-go').click(); return !!document.querySelector('.dcard[data-j]')`) && await firstCard() === 'git.b.01.1');

      await fresh(); const goTe = s.hold(F('py.te')); await load('?lang=te'); await ready(); await until(() => js('return !!(window.KV_CARDS || {}).py')); await tap('#pick-first'); await sleep(400);
      check('Telugu visitor: the lessons wait for their Telugu, which comes later here', !await has('.dcard[data-j]') && /మొదలవుతోంది/.test(await text('#pick-first')), await text('#pick-first'));
      goTe(); await b.until(`document.querySelector('.dcard[data-j]')`); await sleep(300);
      check('Telugu visitor: the Telugu of Python and of the screens, nothing else', asked() === 'list py py.te te', asked());
      check('Telugu visitor: the lessons are in Telugu', (await text('.dcard[data-j] .dq')) === TE.cards['py.b.01.1'].title, await text('.dcard[data-j] .dq'));
      await open(undefined, '#card=rh.b.01.2'); await sleep(300);
      check('new visitor with a shared card: only its skill', asked() === 'list rh' && await firstCard() === 'rh.b.01.2', asked());
      await open(undefined, '?skill=snow'); await sleep(300); check('new visitor from a skill page: only this skill', asked() === 'list snow' && /^snow\./.test(await firstCard()), asked());
      await odd('a new visitor');
    },

    async other() {
      await b.cdp('Page.addScriptToEvaluateOnNewDocument', { source: TRAP });
      const SQL = {}; cards('sql', 'b').forEach(c => { SQL[c.id] = { ok: true, d: T0 - 9 }; });
      const GIT = cards('git').find(c => c.t === 'choice'), LX = cards('lx').find(c => c.t === 'learn'), AWS = cards('aws')[0], plain = x => x.replace(/`|\*\*/g, '').replace(/\s+/g, ' ').slice(0, 30);
      const state = learner({ done: SQL, saved: { [GIT.id]: 1 }, revealed: { [LX.id]: { d: T0 - 3 } }, notes: { [AWS.id]: { t: 'ask my teacher', d: T0 - 2 } }, chal: { 'sql-b': { tries: 1, seen: 1, best: { s: 9, ms: 90000, d: T0 - 5, t: 1 } } },
        review: { [cards('sql', 'b')[1].id]: { due: T0, step: 0 } } });
      await fresh(state); const goGit = s.hold(F('git')); await load(); await ready(); await until(() => /git/.test(asked()));
      check('a learner with Python opens Python without waiting for anything else', await firstCard() === 'py.b.01.4', await firstCard());
      check('a saved card of another skill shows its unit at first', (await text('[data-lists="end"]')).includes('Git · ' + track('git').units.find(u => u.cards.includes(GIT)).title));
      goGit();
      check('and its question when the lessons are here', await until(async () => (await text('[data-lists="end"]')).includes(plain(GIT.q))) && (await text('[data-lists="end"]')).includes(plain(LX.title)), (await text('[data-lists="end"]')).slice(0, 90));
      check('only the skills of these lists were added', asked() === 'git list lx py', asked()); await early('feed'); await odd('the feed');

      await tap('[data-profile]'); await sleep(150);
      check('profile: the note, the saved card and the opened solution are there', ['ask my teacher', plain(GIT.q), plain(LX.title)].every(x => true) && await js(`const t = document.querySelector('.profilepage').innerText.replace(/\\s+/g, ' '); return ${JSON.stringify(['ask my teacher', plain(GIT.q), plain(LX.title)])}.every(x => t.includes(x))`));
      check('profile: the badge of a skill that is not chosen is there', await has('.profilepage [data-chopen="sql-b"]') && !/sql/.test(asked())); await early('profile'); await odd('the profile');
      const goSql = s.hold(F('sql')); await tap('[data-chopen="sql-b"]');
      check('its challenge waits for the lessons: the grey placeholder shows', await onScreen('#feed > .skel i')); goSql();
      check('and opens', await b.until(`document.querySelector('.chalpage [data-chstart], .chalpage [data-chagain]')`)); if (await has('[data-chagain]')) await tap('[data-chagain]');
      await tap('[data-chstart]'); await b.until(`document.querySelector('.chalpage .choice')`);
      check('a question of the challenge is complete', (await text('.chq')).length > 5 && await js(`return [...document.querySelectorAll('.chalpage .choice')].filter(x => x.innerText.trim()).length`) === 4, (await text('.chq')).slice(0, 60)); await early('challenge'); await odd('the challenge');

      await open(state); await sleep(300); const DK = cards('dk').filter(quiz).slice(0, 3);
      await js(`location.hash = 'duel=dk' + ${JSON.stringify(DK.map(c => '-' + c.id.slice(3)).join(''))} + '&s=2'`);
      check('a friend\'s challenge in another skill opens', await b.until(`document.querySelector('.duelpage [data-dugo]')`) && /Docker/.test(await text('.duelpage'))); await tap('[data-dugo]');
      check('with its questions', await js(`return document.querySelector('.duelpage .chq').innerText.trim().length > 5 && document.querySelectorAll('.duelpage .choice').length === 4`));
      await tap('[data-duquit]'); await sleep(200); await js('window.scrollTo(0, document.body.scrollHeight)'); await sleep(150); const goAz = s.hold(F('az')); await js(`location.hash = 'card=az.b.02.1'`);
      check('a link to a card of another skill, far down in the feed: the grey placeholder shows, and it is on the screen', await onScreen('#feed > .skel i'), await js(`const e = document.querySelector('.skel i'); return e ? 'top ' + Math.round(e.getBoundingClientRect().top) : 'not there'`)); goAz();
      check('and then the card', await b.until(`document.querySelector('.sharedhead')`) && await firstCard() === 'az.b.02.1', await firstCard()); await odd('the card');
      const goK = s.hold(F('k8s')); await js(`location.hash = 'card=k8s.b.01.1'`); await sleep(350); await tap('#pill [data-profile]'); goK(); await sleep(700);
      check('what the learner opens in the meantime stays', await has('.profilepage') && !await has('.sharedhead'));
      await tap('.profilepage [data-pick]'); await tap('[data-track="ans"]'); await tap('#pick-go');
      check('a skill that is added later: its first unit is in the feed', await b.until(`[...document.querySelectorAll('.unithead')].some(x => /Ansible/.test(x.innerText))`), (await st()).tracks.join()); await early('links and new skills'); await odd('a new skill');
      await open(state, '?interview=aws'); await b.until(`document.querySelector('.ivpage button')`); check('Interview Prep of a skill that is not chosen needs no lessons of other skills', /AWS/.test(await text('.ivpage')) && !/sql|dk|k8s/.test(asked()), asked()); await early('Interview Prep');
    },

    async fail() {
      const LIMIT = `{ const real = window.setTimeout; window.setTimeout = (f, ms, ...a) => real(f, ms === 20000 ? 2500 : ms === 10000 ? 1200 : ms === 5000 ? 700 : ms, ...a); }`;      // the time limits, 5, 10 and 20 seconds, much shorter
      s.missing.add(F('py')); await fresh(learner()); await load(); await until(() => /py/.test(asked())); await sleep(200);
      const shown = await has('.loadfail'); s.missing.delete(F('py'));
      check('one failed download: no message, the app asks again and the lessons open', !shown && await ready(6000) && await firstCard() === 'py.b.01.4');
      s.missing.add(F('py')); await fresh(learner()); await load();
      check('lessons that never arrive: the page says so', await b.until(`document.querySelector('.loadfail')`, 9000) && /could not load.*Check your internet.*progress is safe/i.test(await text('.loadfail')), await text('.loadfail'));
      check('after three tries', s.log.filter(u => u.includes(F('py'))).length >= 3, s.log.filter(u => u.includes(F('py'))).length + ' requests');
      check('with two ways on, large enough for a finger, and the progress is kept', await js(`const a = [...document.querySelectorAll('.loadfail .btn')]; return a.length === 2 && a.every(x => x.offsetHeight >= 44)`) && Object.keys((await st()).done).length === 3);
      await js('window.oldPage = 1'); await tap('.loadfail a'); await ready();
      check('"Change skills" opens the skill list without any lessons', await has('.picker') && await has('.picker [data-track="py"][aria-pressed="true"]'));
      await tap('[data-track="py"]'); await tap('[data-track="lx"]'); await tap('#pick-go');
      check('and another skill works', await b.until(`document.querySelector('.dcard[data-j]')`) && /^lx\./.test(await firstCard()), await firstCard());

      await fresh(); await load(); await ready(); await js('window.scrollTo(0, document.body.scrollHeight)'); await sleep(150); await tap('#pick-first');
      check('new visitor, and the lessons do not arrive after the tap: the same message', /Starting…/.test(await text('#pick-first')) && await b.until(`document.querySelector('.loadfail')`, 9000));
      check('on the screen, also when the finger was far down in the skill list', await onScreen('.loadfail'), await js(`return 'top ' + Math.round(document.querySelector('.loadfail').getBoundingClientRect().top)`));
      s.missing.clear(); await js('window.oldPage = 1'); await tap('.loadfail [data-reload]');
      check('"Reload" opens the lessons, the choice was kept', await ready() && await firstCard() === 'py.b.01.1');

      await b.cdp('Page.addScriptToEvaluateOnNewDocument', { source: LIMIT });
      const SLOW = /Slow network\. Still loading…/, go = s.hold(F('py')); await fresh(learner()); await load(); const quiet = !await text('#feed .skel p');
      check('a network that hangs: after five seconds the grey placeholder says so, also to a screen reader', quiet && await onScreen('#feed .skel p') && SLOW.test(await text('#feed .skel p')) && SLOW.test(await js(`return document.getElementById('srsay').textContent`)), await text('#feed .skel p'));
      check('after the time limit the message comes', await b.until(`document.querySelector('.loadfail')`, 5000) && !await js(`return document.getElementById('srsay').textContent`)); go();
      check('and the lessons open by themselves when they arrive after all', await ready(4000) && await has('.dcard[data-j]'));
      const goK = s.hold(F('k8s')); await js(`location.hash = 'card=k8s.b.01.2'`); check('the same while a card of another skill is on its way', await onScreen('#feed .skel p') && SLOW.test(await text('#feed .skel p'))); goK();
      check('and the text is gone when the card is here', await b.until(`document.querySelector('.sharedhead')`) && !await js(`return document.getElementById('srsay').textContent`) && !await has('.skel'));

      await fresh(); const go2 = s.hold(F('py')); await load(); await ready(); const line = await text('#pick-first'), high = await js(`return document.getElementById('pick-first').offsetHeight`); await finger('#pick-first');
      check('the skill list on such a network: first "Starting…", and it is locked', /Starting…/.test(await text('#pick-first')) && await has('.picker.waiting'));
      check('after five seconds the button says why, in the same size', await b.until(`/Slow network\\. Still loading…/.test(document.getElementById('pick-first').textContent)`, 3000) && await js(`return document.getElementById('pick-first').offsetHeight`) === high, await text('#pick-first'));
      await finger('.picker [data-track="sql"]');
      check('and another skill can be chosen: the start is taken back', await text('#pick-first') === line && !await has('.picker .wait') && /Start learning \(2\)/.test(await text('#pick-go')) && !await js(`return document.getElementById('srsay').textContent`), await text('#pick-go'));
      check('memes, games and Analytics do not wait forever for lessons that hang', await until(memes, 3000)); go2(); await sleep(700); check('then nothing opens without a tap', await has('.picker') && !await has('.dcard[data-j]'));
      await tap('#pick-go'); check('and "Start learning" opens the lessons', await b.until(`document.querySelector('.dcard[data-j]')`) && (await st()).tracks.join() === 'py,sql', (await st()).tracks.join());

      await fresh(); const go3 = s.hold(F('py')); await load(); await ready(); await tap('#pick-first'); await b.until(`/Slow/.test(document.getElementById('pick-first').textContent)`, 3000); await tap('.picker [data-track="py"]');
      const none = await js(`return document.getElementById('pick-go').hidden`); await tap('.picker [data-track="py"]'); await tap('#pick-go'); const twice = await text('#pick-go'); go3(); await b.until(`document.querySelector('.dcard[data-j]')`);
      await js(`document.querySelector('.dcard[data-j]').mark = 1`); await sleep(800);
      check('start, take it back, start again while the lessons are still on their way: they open once', none && /Starting…/.test(twice) && await js(`return document.querySelector('.dcard[data-j]').mark === 1`) && (await st()).tracks.join() === 'py', twice);
      await fresh(); await b.cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 2, mobile: true });
      const goS = s.hold(F('sql')), fits = () => js(`const e = document.getElementById('pick-go'); return e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight ? e.offsetHeight : 'the text is ' + e.scrollWidth + 'x' + e.scrollHeight + ', the button ' + e.clientWidth + 'x' + e.clientHeight`);
      await load('?lang=te'); await ready(); await finger('.picker [data-track="sql"]'); const h1 = await fits(); await tap('#pick-go'); await b.until(`/Network/.test(document.getElementById('pick-go').textContent)`, 3000); await sleep(100); const h2 = await fits();
      check('the long Telugu text stays inside the button on a small phone, and the button keeps its size', h1 > 40 && h2 === h1, h2); goS(); await b.cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 667, deviceScaleFactor: 2, mobile: true });
      s.missing.add(F('py')); await fresh(learner({ lang: 'te' })); await load();
      check('the message in Telugu', await b.until(`document.querySelector('.loadfail')`, 9000) && await js('return document.documentElement.lang') === 'te' && /Lessons .*భద్రంగా.*Skills మార్చండి/.test(await text('.loadfail')), await text('.loadfail')); s.missing.clear();

      s.missing.add(F('py.te')); await fresh(learner({ lang: 'te' })); await load(); await ready(9000);
      check('only the Telugu of the lessons is missing: Telugu screens, English lessons', await js('return document.documentElement.lang') === 'te' && (await js(`return document.querySelector('.dcard[data-j]').innerText`)).includes(cards('py')[3].code.split('\n')[0]) && !await has('.loadfail'));
      s.missing.add(F('te')); await fresh(learner({ lang: 'te' })); await load();
      check('all Telugu is missing: the lessons open in English', await ready(9000) && await js('return document.documentElement.lang') === 'en' && await has('.dcard[data-j]')); s.missing.clear();
      s.missing.add(F('list')); await fresh(learner()); await load();
      check('without the list of units the page says so, with one button', await b.until(`document.querySelector('.loadfail')`, 6000) && await js(`return document.querySelectorAll('.loadfail .btn').length`) === 1); s.missing.clear();
    },

    async saved() {
      await open(undefined, '?skill=py'); await sleep(200); await js(`const g = document.querySelector('.learncard [data-got]'); g.scrollIntoView({ block: 'center' }); g.click()`);
      await until(async () => (await saved()).length >= 18 && /py/.test(await lessonsSaved()), 15000);
      check('the first answer saves the lessons of this learner, and no others', await lessonsSaved() === 'list py', await lessonsSaved());
      await sleep(300); s.log.length = 0; await load(); await ready(); await sleep(900);
      check('the next visit downloads no lessons again', asked() === '', asked());
      await load('?pick=1'); await ready(); await tap('[data-track="git"]'); await tap('#pick-go'); await b.until(`document.querySelector('.dcard[data-j]')`);
      check('a skill that is added later is saved too', await until(async () => await lessonsSaved() === 'git list py'), await lessonsSaved());

      /* a release with new Python lessons, on a network that hardly answers */
      const page = s.read(PAGE), v = /lessons\/py\.js\?v=(\w+)/.exec(page)[1], title = cards('py')[0].title;
      s.changed[F('py')] = s.read(F('py')).split(JSON.stringify(title)).join('"The new title"'); s.changed[PAGE] = page.split('lessons/py.js?v=' + v).join('lessons/py.js?v=dddd1111');
      const first = '#card=' + cards('py')[0].id, t = () => text('.sharedhead + .dcard .dq'); s.delay[PAGE] = 6000; s.log.length = 0; let t0 = Date.now();
      await load(first); await ready(); const ms1 = Date.now() - t0;
      check('a slow network: the saved lessons open at once, in the old version', await t() === title && ms1 < 5500, await t() + ', ' + ms1 + ' ms');
      check('the new lessons are saved meanwhile, together with the new page', await until(async () => (await saved()).some(u => u.includes('py.js?v=dddd1111')), 14000) && !/git/.test(asked()), asked());
      await sleep(500); s.log.length = 0; t0 = Date.now(); await load(first); await ready();
      check('the next slow visit opens the new version at once', await t() === 'The new title' && Date.now() - t0 < 5500 && !/py/.test(asked()), await t() + ', ' + (Date.now() - t0) + ' ms');
      check('the old version is deleted from the phone', (await saved()).filter(u => /\/py\.js/.test(u)).length === 1); delete s.delay[PAGE]; s.changed = {};
    },

    async old() {
      const html = execFileSync('git', ['show', '9e7be08:learn/daily/index.html'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1e7 }); s.changed[PAGE] = html;
      await open(); await tap('#pick-first');
      check('a page from before January 2027 with the new app: the lessons open', await b.until(`document.querySelector('.dcard[data-j]')`) && await firstCard() === 'py.b.01.1' && asked() === 'tracks', asked());
      await js(`location.hash = 'card=k8s.b.01.2'`); check('also a card of another skill', await b.until(`document.querySelector('.sharedhead')`) && await firstCard() === 'k8s.b.01.2');
      await open(learner({ lang: 'te' })); check('and in Telugu', (await js('return document.documentElement.lang')) === 'te' && await js(`return KV_TRACKS.tracks[0].units[0].title`) === TE.units['py.b.01'] && asked() === 'te tracks', asked());
      s.changed = {};
    },

    async all() {
      const order = (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v, flat = o => JSON.stringify(o, order);
      for (const lang of ['en', 'te']) {
        await open(learner({ tracks: TRACKS.map(t => t.id), lang }));
        const got = await js(`return KV_TRACKS.tracks.flatMap(t => t.units.flatMap(u => [[u.id, { n: u.n, level: u.level, title: u.title, since: u.since, skill: t.name, topic: t.topic, blurb: t.blurb }]].concat(u.cards.map(c => { const x = Object.assign({}, c); delete x.unit; delete x.pos; delete x.te; return [c.id, x]; }))))`);
        const want = TRACKS.flatMap(t => t.units.flatMap(u => [[u.id, { n: u.n, level: u.level, title: lang === 'te' && TE.units[u.id] || u.title, since: u.since, skill: t.name, topic: t.topic, blurb: lang === 'te' ? TE.tracks[t.id].blurb : t.blurb }]].concat(u.cards.map(c => {
          const x = { ...c }, te = lang === 'te' && TE.cards[c.id]; if (!te) return [c.id, x];
          for (const k of ['title', 'body', 'q', 'a', 'why', 'w', 'items']) if (te[k]) x[k] = te[k];
          for (const k of ['steps', 'extra']) if (te[k] && c[k]) x[k] = c[k].map((e, i) => [e[0], te[k][i] || e[1], ...e.slice(2)]);
          return [c.id, x];
        }))));
        const G = new Map(got.map(([id, x]) => [id, flat(x)])), wrong = want.filter(([id, x]) => G.get(id) !== flat(x));
        check((lang === 'te' ? 'Telugu' : 'English') + ': all ' + TRACKS.length + ' skills open, and every unit and card is the one in tracks.js', !wrong.length && got.length === want.length && want.length > 2000, want.length + ' compared' + (wrong.length ? '; different: ' + wrong.slice(0, 3).map(x => x[0]).join(', ') : ''));
      }
    }
  };

  try {
    for (const p in PARTS) if (!ONLY.length || ONLY.includes(p)) { await PARTS[p](); await sleep(100); }
    if (ONLY.some(p => !PARTS[p])) check('every named part exists', false, ONLY.join(' '));
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 400));
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); }
  r.done();
})();
