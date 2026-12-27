/* Learn app test: first visit, offline use and updates, played like a learner (about half a minute). Not published.   node learn/_src/app_test.js
   Run it after every change to sw.js, to the start of app.js, or to what learn/daily/index.html loads (audit Batch 4, 23 Dec 2026).
   It uses its own invisible browser and its own small web server (test_browser.js), so nothing has to be running. */
'use strict';
const { browser, site, report, sleep } = require('./test_browser.js');
const FEED = '/learn/daily/', APP = '/learn/daily/app.js', PAGE = '/learn/daily/index.html';

(async () => {
  const r = report('app_test.js'), check = r.check, s = await site().start(), b = await browser();
  const st = () => b.js(`return JSON.parse(localStorage.getItem('kv-learn-feed') || '{}')`);
  const seen = sel => b.js(`return [].some.call(document.querySelectorAll(${JSON.stringify(sel)}), e => e.offsetHeight > 0)`);
  const saved = () => b.js(`const c = await caches.open('kv-learn-3'); return (await c.keys()).map(k => k.url.replace(location.origin, ''))`);
  const fresh = async () => { await b.open(s.url + '/learn/manifest.webmanifest'); await sleep(250); await b.cdp('Storage.clearDataForOrigin', { origin: s.url, storageTypes: 'all' }); b.requests.length = 0; };
  const ready = () => b.until('window.KVLearn && KVLearn.ready');
  const asked = re => b.requests.filter(u => re.test(u)).length;
  try {
    /* 1. a new visitor on a slow network: the skills are there before the app */
    await fresh(); let go = s.hold(APP);
    await b.open(s.url + FEED);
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

    /* 3. the first answer saves the app on the phone; then without internet */
    await b.open(s.url + FEED); await ready(); await sleep(200);
    await b.js(`const g = document.querySelector('.learncard [data-got]'); g.scrollIntoView({ block: 'center' }); g.click()`);
    const full = await b.until(`(await (await caches.open('kv-learn-3')).keys()).length >= 18 && navigator.serviceWorker.controller`, 15000);
    let files = await saved();
    check('the first answer saves the app for offline use', full && files.includes(FEED), files.length + ' files');
    const need = [/tracks\.js/, /app\.js/, /memes\.js/, /arcade\.js/, /glossary\.js/, /fonts\.css/, /bricolage-.*latin\.woff2/, /sourceserif4-normal-latin\.woff2/];
    check('also what comes later, and the fonts', need.every(x => files.some(f => x.test(f))));
    check('but not the old game pages', !files.some(f => /python|devops/.test(f)));
    const port = s.port; await s.down();
    await b.open('http://localhost:' + port + FEED);
    check('offline: the lessons open', await ready() && await seen('.dcard[data-j]'));
    check('offline: memes, games and word meanings work', await b.until(`window.KV_MEMES && window.KV_GLOSS && window.KV_LINKS && document.querySelector('.gamebreak, .memecard')`));
    check('offline: the brand font is there', await b.until(`document.fonts.check('700 16px "Bricolage Grotesque"') && [...document.fonts].some(f => /Bricolage/.test(f.family) && f.status === 'loaded')`, 4000));
    await b.open('http://localhost:' + port + '/learn/python/');
    check('offline: a page that was never opened shows the feed instead of an error', await b.until(`document.querySelector('#feed .dcard')`));

    /* 4. coming back: nothing is downloaded twice */
    const s2 = await site().start(port), page = s2.read(PAGE), app = s2.read(APP), v = /app\.js\?v=([0-9a-f]+)/.exec(page)[1];
    await b.open(s2.url + FEED); await ready(); await sleep(2500);
    const again = s2.log.filter(u => /[?&]v=|\.woff2/.test(u));
    check('a second visit downloads no saved file again', !again.length, again.length ? again.slice(0, 3).join(', ') : s2.log.length + ' request(s)');

    /* 5. a new release arrives on the next visit, and the old files go */
    const release = (tag, extra = '') => { s2.changed[APP] = app + '\nwindow.__release = "' + tag + '";' + extra; s2.changed[PAGE] = page.split('app.js?v=' + v).join('app.js?v=' + tag); };
    release('aaaa1111'); await b.open(s2.url + FEED); await ready();
    check('a new release shows on the next visit', await b.until(`window.__release === 'aaaa1111'`));
    await b.until(`!(await (await caches.open('kv-learn-3')).keys()).some(k => k.url.endsWith('app.js?v=${v}'))`);
    files = await saved(); check('the old version is deleted from the phone', files.filter(f => /app\.js/.test(f)).join() === '/learn/daily/app.js?v=aaaa1111', files.filter(f => /app\.js/.test(f)).join());

    /* 6. a network that hardly answers: the saved lessons open after a second, the new release waits for the next visit */
    release('bbbb2222'); s2.delay[PAGE] = 3500; const t0 = Date.now();
    await b.open(s2.url + FEED); await b.until(`document.querySelector('.dcard[data-j]') && KVLearn.ready`); const ms = Date.now() - t0;
    check('slow network: the saved lessons open without waiting', ms < 3000 && await b.js(`return window.__release`) === 'aaaa1111', (ms / 1000).toFixed(1) + ' s (the page itself needed 3.5 s)');
    await sleep(4000); delete s2.delay[PAGE];
    files = await saved(); check('the new release was saved meanwhile', files.some(f => /app\.js\?v=bbbb2222/.test(f)));

    /* 7. a broken release must not break the saved app */
    s2.changed[PAGE] = page.split('app.js?v=' + v).join('app.js?v=cccc3333').replace('/learn/daily/buddy.js', '/learn/daily/buddy-gone.js');
    await b.open(s2.url + FEED); await b.until(`document.readyState === 'complete'`); await sleep(800);
    await s2.down(); await b.open(s2.url + FEED);
    check('after a broken release the last good app still opens offline', await ready() && await seen('.dcard[data-j]') && await b.js(`return !!window.KVBuddy`));

    /* 8. files that do not arrive */
    const s3 = await site().start(port); s3.missing.add('/learn/daily/memes.js'); await fresh();
    await b.open(s3.url + FEED + '?skill=py'); await ready();
    check('without the memes file the lessons and games still work', await b.until(`document.querySelector('.gamebreak')`) && !await b.js(`return !!document.querySelector('.memecard')`));
    s3.missing.add(APP); await fresh(); await b.open(s3.url + FEED);
    check('without the app file the page says so', await b.until(`document.querySelector('.loadfail')`));

    /* 9. Telugu */
    s3.missing.clear(); await fresh(); go = s3.hold(APP); await b.open(s3.url + FEED + '?lang=te');
    check('Telugu visitor: the Telugu list shows before the app', await b.until(`document.querySelector('.prepick[lang="te"]').offsetHeight > 500 && document.querySelector('.prepick:not([lang])').offsetHeight === 0`));
    const same = async (what, sel) => {                                                                   // nothing may move when the real list takes over
      const look = q => b.js(`const p = document.querySelector('${q}'); return [p.offsetHeight, p.querySelector('h1').textContent, [...p.querySelectorAll('button')].map(x => Math.round(x.getBoundingClientRect().top + scrollY)).join()].join('|')`);
      const before = await look(sel + ' .picker'); go(); await ready(); await sleep(120);
      const after = await look('#feed > .picker'); check(what, before === after, before === after ? before.split('|').slice(0, 2).join(' px, ') : before + ' -> ' + after);
    };
    await same('Telugu visitor: the real list takes its place without a move', '.prepick[lang="te"]');
    await fresh(); go = s3.hold(APP); await b.open(s3.url + FEED); await b.until(`document.querySelector('.prepick').offsetHeight > 500`);
    await b.js(`document.querySelector('.prepick:not([lang]) [data-track="aws"]').focus({ preventScroll: true })`);
    await same('English visitor: the same', '.prepick:not([lang])');
    check('a keyboard user stays on the same button', await b.js(`return document.activeElement.dataset.track === 'aws' && !document.activeElement.closest('.prepick')`));
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 300));
    await s3.down();
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); }
  r.done();
})();
