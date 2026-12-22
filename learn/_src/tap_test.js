/* Learn tap test: real finger taps on a phone-sized page, in normal and Reels mode (about 25 seconds). For testing only, not published.
       node learn/_src/tap_test.js                         tests http://localhost:8765 (start the local site first)
       node learn/_src/tap_test.js https://kramavriddhi.com
   It starts its own invisible Microsoft Edge with an empty profile, so nobody's progress is touched, blocks Google Analytics, and closes it at the end.
   Use it when the browser pane is hidden: a hidden page does not animate, so timings from it are wrong. Exit code 1 when a check fails. */
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const BASE = (process.argv[2] || 'http://localhost:8765').replace(/\/$/, ''), PORT = 9300 + (process.pid % 600);
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => fs.existsSync(p));
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!EDGE) throw new Error('no Edge or Chrome found');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kv-tap-'));
  const browser = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile, '--no-first-run', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  let page, failed = 0;
  for (let i = 0; i < 40 && !page; i++) { await sleep(250); try { page = (await (await fetch('http://127.0.0.1:' + PORT + '/json')).json()).find(t => t.type === 'page'); } catch (e) { /* not ready yet */ } }
  if (!page) { browser.kill(); throw new Error('the test browser did not start'); }

  const ws = new WebSocket(page.webSocketDebuggerUrl), waiting = {}, errors = [];
  let n = 0;
  await new Promise(r => { ws.onopen = r; });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (waiting[m.id]) { waiting[m.id](m); delete waiting[m.id]; }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  };
  const cdp = (method, params = {}) => new Promise(r => { const id = ++n; waiting[id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const js = async code => {
    const r = await cdp('Runtime.evaluate', { expression: '(async () => {' + code + '})()', awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result.result.value;
  };
  const touch = (type, x, y) => cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tap = async p => { await touch('touchStart', p.x, p.y); await sleep(40); await touch('touchEnd'); };
  const mid = sel => js(`const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };`);
  const check = (what, ok, detail) => { if (!ok) failed++; console.log((ok ? 'ok    ' : 'FAIL  ') + what + (detail ? ': ' + detail : '')); };

  const open = async reels => {                                                     /* a new Python learner, straight in the feed */
    const state = { tracks: ['py'], done: {}, likes: {}, saved: {}, streak: { n: 0, last: 0 }, best: 0, days: {}, reviewSeeded: 1, cr: 10, lang: 'en', reels };
    await cdp('Page.navigate', { url: BASE + '/learn/manifest.webmanifest' }); await sleep(500);
    await js(`localStorage.clear(); localStorage.setItem('kv-learn-feed', ${JSON.stringify(JSON.stringify(state))});`);
    await cdp('Page.navigate', { url: BASE + '/learn/daily/?cb=' + Date.now() });
    for (let i = 0; i < 60; i++) { await sleep(150); if (await js(`return !!document.querySelector('#c-4')`)) break; }
    await sleep(300);
  };

  try {
    await cdp('Runtime.enable'); await cdp('Page.enable'); await cdp('Network.enable');
    await cdp('Network.setBlockedURLs', { urls: ['*googletagmanager.com*', '*google-analytics.com*'] });      /* a test is not a visitor */
    await cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 667, deviceScaleFactor: 2, mobile: true });
    await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    for (const reels of [false, true]) {
      const mode = reels ? 'Reels mode' : 'normal mode';
      await open(reels);
      await js(`document.getElementById('c-2').scrollIntoView({ block: 'start' })`); await sleep(300);
      await tap(await mid('#c-2 .choice')); await sleep(700);
      check(mode + ', a tap answers', await js(`return document.getElementById('c-2').classList.contains('answered')`));
      check(mode + ', no focus ring after a tap', await js(`return !document.querySelector(':focus-visible')`));

      await js(`document.querySelector('#c-2 [data-next]').scrollIntoView({ block: 'center' })`); await sleep(500);
      await js(`window.moves = []; document.addEventListener('click', () => { const t0 = performance.now(), el = document.getElementById('c-3'); let last = null;
        (function look() { const y = Math.round(el.getBoundingClientRect().top); if (y !== last) { moves.push([Math.round(performance.now() - t0), y]); last = y; }
          if (performance.now() - t0 < 1200) requestAnimationFrame(look); })(); }, { once: true, capture: true });`);
      await tap(await mid('#c-2 [data-next]')); await sleep(1300);
      const [ms, top] = await js(`return moves[moves.length - 1]`), want = await js(`return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)`);
      check(mode + ', Next slides to the next card', ms < 400 && Math.abs(top - want) < 2, ms + ' ms, card at ' + top + ' px (wanted ' + want + ')');

      await tap(await mid('#c-3 .choice')); await sleep(700);
      await js(`document.querySelector('#c-3 [data-next]').scrollIntoView({ block: 'center' })`); await sleep(500);
      const goal = await js(`const s = document.getElementById('c-4'), b = s.querySelector('.choice, .bugline, .ord').getBoundingClientRect();
        return { x: b.left + b.width / 2, y: b.top - s.getBoundingClientRect().top + ${want} + b.height / 2 };`);      /* where its first answer will be */
      await tap(await mid('#c-3 [data-next]')); await sleep(300); await tap(goal); await sleep(600);
      check(mode + ', an answer tapped 0.3 s after Next counts', await js(`const s = document.getElementById('c-4'); return s.classList.contains('answered') || !!s.querySelector('.picked')`));
    }
    await open(false);
    await js(`window.scrollTo(0, 0)`); await sleep(300);
    await tap(await mid('[data-testout]')); await sleep(120);
    await touch('touchStart', 5, 400);
    const y1 = await js(`return Math.round(scrollY)`); await sleep(200); const y2 = await js(`return Math.round(scrollY)`);
    await touch('touchEnd'); await sleep(700);
    check('a finger stops the slide', Math.abs(y2 - y1) < 3, 'moved ' + Math.abs(y2 - y1) + ' px after the touch');
    check('cards snap again afterwards', await js(`return document.documentElement.style.scrollSnapType === ''`));
    check('no script errors', !errors.length, errors.join(' | ').slice(0, 300));
  } finally {
    try { await cdp('Browser.close'); } catch (e) { /* already closed */ }
    browser.kill(); await sleep(600);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* Windows still holds a file; it is only a temp folder */ }
  }
  console.log(failed ? failed + ' check(s) failed' : 'tap_test.js OK');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('tap_test.js could not run: ' + e.message); process.exit(1); });
