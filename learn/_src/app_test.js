/* Learn app test: first visit, no internet, quick second visits and updates, played like a learner (about half a minute). Not published.
       node learn/_src/app_test.js [folder] [part ...]      folder: "." or another copy of the site, to see the test fail where it should
                                                            parts: first nonet release missing telugu (all, when none is named). They do not need each other,
                                                            so ". nonet", ". release" and ". first missing telugu" can run at the same time
   Run it after every change to sw.js, to the start of app.js, or to what learn/daily/index.html loads (audit Batch 4, 23 Dec 2026).
   It uses its own invisible browser and its own small web server (test_browser.js), so nothing has to be running. */
'use strict';
const { browser, site, report, sleep, REPO } = require('./test_browser.js'), path = require('path');
const DIR = process.argv[2] && process.argv[2] !== '.' ? path.resolve(process.argv[2]) : REPO, ONLY = process.argv.slice(3);
const FEED = '/learn/daily/', APP = '/learn/daily/app.js', PAGE = '/learn/daily/index.html';

(async () => {
  const r = report('app_test.js'), check = r.check, b = await browser();
  let s = await site(DIR).start();
  const port = s.port, U = s.url, back = async () => { s = await site(DIR).start(port); };                    // the same address again, after s.down()
  const st = () => b.js(`return JSON.parse(localStorage.getItem('kv-learn-feed') || '{}')`);
  const seen = sel => b.js(`return [].some.call(document.querySelectorAll(${JSON.stringify(sel)}), e => e.offsetHeight > 0)`);
  const saved = () => b.js(`const c = await caches.open('kv-learn-3'); return (await c.keys()).map(k => k.url.replace(location.origin, ''))`);
  const fresh = async () => { await b.open(U + '/learn/manifest.webmanifest'); await sleep(250); await b.cdp('Storage.clearDataForOrigin', { origin: U, storageTypes: 'all' }); b.requests.length = 0; };
  const ready = () => b.until('window.KVLearn && KVLearn.ready');
  /* waits until every one of these files is on the phone: on a busy laptop that takes longer */
  const savedAll = async (need, ms = 15000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(120)) { const f = await saved(); if (need.every(x => f.some(u => x.test(u)))) return true; } return false; };
  const asked = re => b.requests.filter(u => re.test(u)).length;
  const WEB = /OFFLINE = false/.test(s.read('/learn/sw.js'));      // web only (owner, 29 Dec 2026); with OFFLINE = true in sw.js the checks for offline lessons run instead
  const notice = () => b.until(`document.title === 'You are offline' && document.querySelector('button').offsetHeight >= 44 && !document.querySelector('.dcard, main.game')`);
  /* a Python learner answers the first card: from now on sw.js keeps the files on the phone */
  const answer = async () => {
    await fresh(); await b.open(U + FEED + '?skill=py'); await ready(); await b.open(U + FEED); await b.until(`!location.search`); await ready(); await b.until(`document.querySelector('.learncard [data-got]')`); await sleep(200);
    await b.js(`const g = document.querySelector('.learncard [data-got]'); g.scrollIntoView({ block: 'center' }); g.click()`);
    return b.until(`(await (await caches.open('kv-learn-3')).keys()).length >= 18 && navigator.serviceWorker.controller`, 15000);
  };

  const PARTS = {
    async first() {
      /* 1. a new visitor on a slow network: the skills are there before the app */
      await fresh(); const go = s.hold(APP);
      await b.open(U + FEED);
      check('new visitor: the skill list shows before the app has arrived', await b.until(`document.querySelector('.prepick') && document.querySelector('.prepick:not([lang])').offsetHeight > 500`));
      await b.js(`document.querySelector('.prepick:not([lang]) [data-track="sql"]').scrollIntoView({ block: 'center' })`); await sleep(100);
      await b.tap(await b.mid('.prepick:not([lang]) [data-track="sql"]')); await sleep(80);
      check('an early tap ticks the skill at once', await b.js(`return document.querySelector('.prepick:not([lang]) [data-track="sql"]').getAttribute('aria-pressed') === 'true'`));
      await b.js(`window.scrollTo(0, 0)`); await sleep(100);
      const box = `const q = document.querySelector('.prepick:not([lang]) .qstart'); return [Math.round(q.offsetHeight), q.querySelector('.qs-txt span').textContent]`, was = await b.js(box);
      await b.tap(await b.mid('.prepick:not([lang]) .qstart')); await sleep(80);
      const now = await b.js(box);
      check('an early tap on the big button says so, and nothing moves', now[1] === 'Starting…' && now[0] === was[0], now.join(' px, '));
      const EXTRA = /fonts|memes|glossary|arcade|googletagmanager|\/te\.js/;
      check('nothing extra was asked for before the first screen', !asked(EXTRA), b.requests.filter(u => EXTRA.test(u)).join(' '));
      go(); await ready(); await sleep(150);
      const t1 = (await st()).tracks || [];
      check('the early taps count: Python (one tap) and SQL (ticked)', t1.join() === 'py,sql', t1.join());
      check('the lessons are open', await seen('.dcard[data-j]'));

      /* 2. everything else comes after the first card */
      check('memes, games and word meanings arrive afterwards', await b.until(`window.KV_MEMES && window.KV_GLOSS && window.KV_ARCADE && window.KV_LINKS`));
      check('no brand fonts on a first visit', !asked(/\.woff2/));
      await sleep(200);
      check('games and memes stand between the cards', await b.js(`return document.querySelectorAll('.gamebreak').length > 0 && document.querySelectorAll('.memecard').length > 0`),
        await b.js(`return document.querySelectorAll('.gamebreak').length + ' games, ' + document.querySelectorAll('.memecard').length + ' memes'`));
      check('word meanings work on a card that was drawn before', await b.js(`const g = document.querySelector('.lbody .gterm'); if (!g) return false; g.click(); return !!document.querySelector('.gpop')`));
      check('Analytics is asked for after the first card', await b.until('kvGA.on', 4000) && asked(/googletagmanager/) === 1);
    },

    async nonet() {
      /* 3. the first answer saves the files on the phone; then without internet */
      const full = await answer();
      const need = [/lessons\/list\.js/, /lessons\/py\.js/, /app\.js/, /memes\.js/, /arcade\.js/, /glossary\.js/, /fonts\.css/, /bricolage-.*latin\.woff2/, /sourceserif4-normal-latin\.woff2/];
      const later = await savedAll(need), files = await saved(); check('the first answer saves the files for quick visits', full && files.includes(FEED), files.length + ' files');
      check('also what comes later, and the fonts', later);
      check('but not the old game pages', !files.some(f => /python|devops/.test(f)));
      if (!WEB) {
        await b.offline(true); await b.open(U + FEED);
        check('flight mode: the lessons open', await ready() && await seen('.dcard[data-j]'));
        await b.offline(false); await s.down(); await b.open(U + FEED);
        check('offline: the lessons open', await ready() && await seen('.dcard[data-j]'));
        check('offline: memes, games and word meanings work', await b.until(`window.KV_MEMES && window.KV_GLOSS && window.KV_LINKS && document.querySelector('.gamebreak, .memecard')`));
        check('offline: the brand font is there', await b.until(`document.fonts.check('700 16px "Bricolage Grotesque"') && [...document.fonts].some(f => /Bricolage/.test(f.family) && f.status === 'loaded')`, 4000));
        await b.open(U + '/learn/python/');
        check('offline: a page that was never opened shows the feed instead of an error', await b.until(`document.querySelector('#feed .dcard')`));
        return back();
      }
      await s.down(); await b.open(U + '/learn/python/');
      check('no answer from the site: a page that was never opened shows the notice', await notice());
      const both = await b.js(`return document.querySelector('p[lang="te"]').textContent.length > 30 && document.documentElement.scrollWidth <= innerWidth`);
      await back(); await b.tap(await b.mid('button'));
      check('the notice is in both languages, and "Try again" opens the page', both && await b.until(`/python/i.test(document.title) && document.querySelector('main')`), await b.js('return document.title'));
      await s.down(); await b.open(U + FEED + '#card=py.b.01.1');
      check('no answer from the site: the saved lessons do not open, the notice shows', await notice());
      check('the progress is still on the phone', Object.keys((await st()).done).length === 1);
      await back(); const t0 = Date.now();
      check('the network is back without a sign from the browser: the notice asks again and opens the lessons', await b.until(`document.querySelector('.dcard[data-j]')`, 14000), ((Date.now() - t0) / 1000).toFixed(1) + ' s');
      s.maxAge = 600; await b.cdp('Page.reload'); await sleep(300); await ready(); await sleep(300);              // like GitHub: now the browser itself keeps the page for 10 minutes
      await b.open('about:blank'); await sleep(200); await b.offline(true); await b.open(U + FEED + '#card=py.b.01.1');
      const off = await notice(); check('flight mode, a moment after the last visit: the lessons do not open, the notice shows', off);
      await b.js(`window.fetch = () => new Promise(() => {})`); await b.offline(false);                          // so that only the sign of the browser can open the page
      check('flight mode off: the lessons open by themselves, at the same card', off && await b.until(`document.querySelector('.dcard[data-j]')`) && await ready() && await b.js(`return location.hash === '#card=py.b.01.1'`));
    },

    async release() {
      /* 4. coming back: nothing is downloaded twice */
      await answer(); await sleep(300);
      const page = s.read(PAGE), app = s.read(APP), v = /app\.js\?v=([0-9a-f]+)/.exec(page)[1]; s.log.length = 0;
      await b.open(U + FEED); await b.until(`!document.querySelector('.learncard.answered')`); await ready(); await sleep(2500);
      const again = s.log.filter(u => /[?&]v=|\.woff2/.test(u));
      check('a second visit downloads no saved file again', !again.length, again.length ? again.slice(0, 3).join(', ') : s.log.length + ' request(s)');

      /* 5. a new release arrives on the next visit, and the old files go */
      const release = tag => { s.changed[APP] = app + '\nwindow.__release = "' + tag + '";'; s.changed[PAGE] = page.split('app.js?v=' + v).join('app.js?v=' + tag); };
      release('aaaa1111'); await b.open(U + FEED); await ready();
      check('a new release shows on the next visit', await b.until(`window.__release === 'aaaa1111'`));
      await b.until(`!(await (await caches.open('kv-learn-3')).keys()).some(k => k.url.endsWith('app.js?v=${v}'))`);
      const apps = (await saved()).filter(f => /app\.js/.test(f)).join();
      check('the old version is deleted from the phone', apps === '/learn/daily/app.js?v=aaaa1111', apps);

      /* 6. a network that hardly answers: the saved lessons open after a second, the new release waits for the next visit */
      release('bbbb2222'); s.delay[PAGE] = 8000; const t0 = Date.now();
      await b.open(U + FEED); await b.until(`document.querySelector('.dcard[data-j]') && KVLearn.ready`); const ms = Date.now() - t0;
      check('slow network: the saved lessons open without waiting', ms < 7000 && await b.js(`return window.__release`) === 'aaaa1111', (ms / 1000).toFixed(1) + ' s (the page itself needed 8 s)');
      check('the new release was saved meanwhile', await savedAll([/app\.js\?v=bbbb2222/], 20000)); delete s.delay[PAGE];

      /* 7. a broken release must not break the saved copy */
      s.changed[PAGE] = page.split('app.js?v=' + v).join('app.js?v=cccc3333').replace('/learn/daily/buddy.js', '/learn/daily/buddy-gone.js');
      await b.open(U + FEED); await b.until(`document.readyState === 'complete'`); await sleep(800);
      if (WEB) s.delay[PAGE] = 8000; else await s.down();
      const t7 = Date.now(); await b.open(U + FEED);
      check('after a broken release the last good copy is still on the phone', await b.until(`window.__release === 'bbbb2222'`) && await ready() && await seen('.dcard[data-j]') && await b.js(`return !!window.KVBuddy`) && (!WEB || Date.now() - t7 < 7000),
        ((Date.now() - t7) / 1000).toFixed(1) + ' s');
      if (WEB) { await sleep(Math.max(0, t7 + 8300 - Date.now())); await s.down(); }      // the slow answer first
      await back();
    },

    async missing() {
      /* 8. files that do not arrive */
      s.missing.add('/learn/daily/memes.js'); await fresh();
      await b.open(U + FEED + '?skill=py'); await ready();
      check('without the memes file the lessons and games still work', await b.until(`document.querySelector('.gamebreak')`) && !await b.js(`return !!document.querySelector('.memecard')`));
      s.missing.add(APP); await fresh(); await b.open(U + FEED);
      check('without the app file the page says so', await b.until(`document.querySelector('.loadfail')`));
      s.missing.clear();
    },

    async telugu() {
      /* 9. Telugu */
      await fresh(); let go = s.hold(APP); await b.open(U + FEED + '?lang=te');
      check('Telugu visitor: the Telugu list shows before the app', await b.until(`document.querySelector('.prepick[lang="te"]').offsetHeight > 500 && document.querySelector('.prepick:not([lang])').offsetHeight === 0`));
      const same = async (what, sel) => {                                                                   // nothing may move when the real list takes over
        const look = q => b.js(`const p = document.querySelector('${q}'); return [p.offsetHeight, p.querySelector('h1').textContent, [...p.querySelectorAll('button')].map(x => Math.round(x.getBoundingClientRect().top + scrollY)).join()].join('|')`);
        const before = await look(sel + ' .picker'); go(); await ready(); await sleep(120);
        const after = await look('#feed > .picker'); check(what, before === after, before === after ? before.split('|').slice(0, 2).join(' px, ') : before + ' -> ' + after);
      };
      await same('Telugu visitor: the real list takes its place without a move', '.prepick[lang="te"]');
      await fresh(); go = s.hold(APP); await b.open(U + FEED); await b.until(`document.querySelector('.prepick').offsetHeight > 500`);
      await b.js(`document.querySelector('.prepick:not([lang]) [data-track="aws"]').focus({ preventScroll: true })`);
      await same('English visitor: the same', '.prepick:not([lang])');
      check('a keyboard user stays on the same button', await b.js(`return document.activeElement.dataset.track === 'aws' && !document.activeElement.closest('.prepick')`));
    }
  };

  try {
    for (const p in PARTS) if (!ONLY.length || ONLY.includes(p)) await PARTS[p]();
    if (ONLY.some(p => !PARTS[p])) check('every named part exists', false, ONLY.join(' '));
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 300));
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); }
  r.done();
})();
