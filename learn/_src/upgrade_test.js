/* Learn upgrade test: a learner who has the published app saved on the phone gets the version in this folder (about 30 seconds). Not published.
       node learn/_src/upgrade_test.js [commit]        the older version comes from git; without a commit it is origin/main, the live one
   Run it before a push that changes sw.js, or which files the feed loads: a mistake there could keep people on an old version. */
'use strict';
const { browser, site, report, sleep, REPO } = require('./test_browser.js');
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const FEED = '/learn/daily/', COMMIT = process.argv[2] || 'origin/main';

(async () => {
  const OLD = fs.mkdtempSync(path.join(os.tmpdir(), 'kv-test-old-'));
  execFileSync('git', ['archive', '--format=tar', '-o', path.join(OLD, 'old.tar'), COMMIT, 'learn', 'assets'], { cwd: REPO }); execFileSync('tar', ['-xf', 'old.tar'], { cwd: OLD });
  const version = dir => /app\.js\?v=([0-9a-f]+)/.exec(fs.readFileSync(path.join(dir, 'learn/daily/index.html'), 'utf8'))[1], vOld = version(OLD), vNew = version(REPO);
  const WEB = /OFFLINE = false/.test(fs.readFileSync(path.join(REPO, 'learn/sw.js'), 'utf8'));      // web only since 29 Dec 2026
  const { check, done } = report('upgrade_test.js'), b = await browser(); let s = await site(OLD).start(); const port = s.port, U = s.url;
  console.log('from ' + COMMIT + ' (app.js ' + vOld + ') to this folder (app.js ' + vNew + ')' + (vOld === vNew ? ': the same version, nothing to upgrade' : ''));
  try {
    const active = new Set(); b.on('ServiceWorker.workerVersionUpdated', p => p.versions.forEach(v => { if (v.scriptURL.startsWith(U) && v.status === 'activated') active.add(v.versionId); })); await b.cdp('ServiceWorker.enable');
    const ready = () => b.until(`window.KVLearn && document.querySelector('.dcard[data-j]')`, 15000), running = () => b.js(`return (/app\\.js\\?v=(\\w+)/.exec(document.documentElement.innerHTML) || [])[1]`);
    const answer = () => b.js(`const c = document.querySelector('.dcard[data-j]:not(.answered)'), g = c.querySelector('[data-got], .choice, .bugline'); g.scrollIntoView({ block: 'center' }); g.click()`);
    const wait = async (n, ms) => { for (const end = Date.now() + ms; active.size < n && Date.now() < end; await sleep(150)); return active.size >= n; };
    const goOffline = () => s.down(), goOnline = async dir => { s = await site(dir).start(port); };

    const t = Math.floor(Date.now() / 864e5), state = { tracks: ['py'], done: { 'py.b.01.1': { ok: true, d: t - 1 }, 'py.b.01.2': { ok: true, d: t - 1 } }, likes: {}, saved: {}, streak: { n: 3, last: t - 1 }, best: 3, days: { [t - 1]: 6 }, reviewSeeded: 1, cr: 77, lang: 'en' };
    await b.open(U + '/learn/manifest.webmanifest'); await sleep(300); await b.js(`localStorage.setItem('kv-learn-feed', ${JSON.stringify(JSON.stringify(state))})`);
    await b.open(U + FEED); await ready(); await sleep(400); await answer();
    check('the older app is saved on the phone', await wait(1, 15000) && await b.until(`(await (await caches.open('kv-learn-3')).keys()).length > 15`, 15000) && await running() === vOld); await sleep(1000);
    await b.open(U + '/learn/'); await sleep(1500);                                   /* the start page is saved too, in the older version */

    await goOffline(); await goOnline(REPO); b.errors.length = 0;
    await b.open(U + FEED); check('first visit after the release: the lessons open in the new version', await ready() && await running() === vNew, await running());
    const p = await b.js(`return JSON.parse(localStorage.getItem('kv-learn-feed'))`);
    check('progress, streak and credits are kept', Object.keys(p.done).length >= 3 && p.streak.n >= 3 && p.cr >= 77, Object.keys(p.done).length + ' cards, streak ' + p.streak.n + ', ' + p.cr + ' credits');
    await sleep(300); await answer(); check('a card can be answered', await b.js(`return !!document.querySelector('.dcard.answered')`));
    const changed = execFileSync('git', ['diff', '--name-only', COMMIT, '--', 'learn/sw.js'], { cwd: REPO }).length > 0;
    if (changed) check('the new sw.js takes over during the visit', await wait(2, 20000)); else console.log('      sw.js has not changed');
    await b.until(`(await (await caches.open('kv-learn-3')).keys()).some(k => k.url.includes('app.js?v=${vNew}'))`); await sleep(700);
    /* until January 2027 all lessons were in two big files; now each skill has its own (audit item 26) */
    const files = () => b.js(`return (await (await caches.open('kv-learn-3')).keys()).map(k => k.url.replace(/^.*\\/learn\\//, '').replace(/\\?.*/, '')).filter(u => /^daily\\/(lessons\\/|tracks\\.js|te\\.js)/.test(u)).sort().join(' ')`);
    for (const end = Date.now() + 8000; Date.now() < end && await files() !== 'daily/lessons/list.js daily/lessons/py.js'; await sleep(200));
    check('the lessons of this learner are saved on the phone, and the old big files are gone', await files() === 'daily/lessons/list.js daily/lessons/py.js', await files());

    await goOffline(); await b.open(U + FEED);
    if (WEB) {
      const notice = () => b.until(`document.title === 'You are offline' && !document.querySelector('.dcard')`);
      check('then without internet: the saved lessons no longer open, the notice shows', await notice());
      await b.open(U + '/learn/'); check('the same for a page saved before the release', await notice());
      await goOnline(REPO); await b.open(U + FEED); check('back online: the lessons open in the new version, with the progress', await ready() && await running() === vNew && await b.js(`return Object.keys(JSON.parse(localStorage.getItem('kv-learn-feed')).done).length`) >= 4); await goOffline();
    } else {
    check('then without internet: the lessons open in the new version', await ready() && await running() === vNew);
    await b.open(U + '/learn/'); await sleep(900);
    check('a page saved before the release still works', await b.js(`return document.styleSheets.length > 1 && document.body.innerText.length > 300`), await b.js('return document.title'));
    }
    await goOnline(REPO); await b.open(U + '/learn/'); await sleep(900);
    check('back online: the start page is the new one', await b.js(`return document.documentElement.innerHTML.includes(${JSON.stringify(/learn\.js\?v=[0-9a-f]+/.exec(fs.readFileSync(path.join(REPO, 'learn/index.html'), 'utf8'))[0])})`));
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 300));
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); await s.down(); fs.rmSync(OLD, { recursive: true, force: true }); }
  done();
})();
