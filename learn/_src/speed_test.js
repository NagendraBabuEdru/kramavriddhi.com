/* Learn speed test: how long until a learner sees the first useful screen on slow 4G with a cheap phone (about a minute). Not published.
       node learn/_src/speed_test.js                              this folder
       node learn/_src/speed_test.js https://kramavriddhi.com     the live site
       node learn/_src/speed_test.js <folder with an older copy>  to compare: git archive <commit> learn assets | tar -x -C <folder>
       ... new|telugu|shared|again                                only one of the four visits; add --files to see every download
   Network: Lighthouse's "slow 4G" (1.5 Mbit/s, 0.56 s before every answer), processor 4 times slower than this computer. The middle of 3 runs counts.
   Numbers move by some tenths of a second from run to run, so compare two versions right after each other, with nothing heavy running.
   Another program is using the graphics chip (Blender)? Add --nogpu to both runs. */
'use strict';
const fs = require('fs'), { browser, site, sleep, REPO } = require('./test_browser.js');
const args = process.argv.slice(2), FILES = args.includes('--files'), RUNS = 3, FEED = '/learn/daily/';
const VISITS = { new: ['new visitor: the skill list', FEED], telugu: ['new visitor in Telugu', FEED + '?lang=te'], shared: ['new visitor with a shared card', FEED + '#card=sql.b.01.2'], again: ['learner who comes back', FEED] };
const only = args.filter(a => VISITS[a]), where = args.find(a => !VISITS[a] && !/^--/.test(a)) || REPO;

function learner() {                                      // two skills, 100 cards done, reviews waiting
  global.window = {}; require(REPO + '/learn/daily/tracks.js');
  const today = Math.floor(Date.now() / 864e5), done = {};
  window.KV_TRACKS.tracks.filter(t => ['py', 'sql'].includes(t.id)).forEach(t => t.units.slice(0, 6).forEach(u => u.cards.forEach((c, i) => { done[c.id] = { ok: i % 5 !== 4, d: today - 2 }; })));
  return JSON.stringify({ tracks: ['py', 'sql'], done, likes: {}, saved: {}, streak: { n: 4, last: today - 1 }, best: 6, days: { [today - 1]: 7, [today - 2]: 7, [today - 3]: 7, [today - 4]: 7 }, reviewSeeded: 1, cr: 43, lang: 'en', firstSeen: today - 9, firstAns: today - 9 });
}

(async () => {
  const s = /^https?:/.test(where) ? null : await site(where).start(), BASE = s ? s.url : where.replace(/\/$/, ''), b = await browser({ gpu: !args.includes('--nogpu'), width: 360, height: 740, analytics: true, limit: 170 });
  let net = {}, t0 = 0;
  b.on('Network.requestWillBeSent', p => { t0 = t0 || p.timestamp; net[p.requestId] = { url: p.request.url, start: p.timestamp - t0 }; });
  b.on('Network.loadingFinished', p => { if (net[p.requestId]) Object.assign(net[p.requestId], { end: p.timestamp - t0, kb: p.encodedDataLength / 1024 }); });
  await b.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.__t = {}; (function look() {
    if ([].some.call(document.querySelectorAll('.picker, .dcard[data-j]'), e => e.offsetHeight > 0)) requestAnimationFrame(() => setTimeout(() => { __t.first = performance.now(); }, 0)); else requestAnimationFrame(look); })();
    (function look() { if (window.KVLearn && KVLearn.ready) __t.app = performance.now(); else setTimeout(look, 30); })();` });
  const slow = async on => { await b.cdp('Network.emulateNetworkConditions', on ? { offline: false, latency: 562.5, downloadThroughput: 1474.56 * 128, uploadThroughput: 675 * 128 } : { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await b.cdp('Emulation.setCPUThrottlingRate', { rate: on ? 4 : 1 }); };
  const middle = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  console.log(where === REPO ? 'this folder' : where);
  for (const v of only.length ? only : Object.keys(VISITS)) {
    const [name, path] = VISITS[v], runs = [];
    const clean = async () => { await slow(false); await b.open(BASE + '/learn/manifest.webmanifest'); await sleep(400); if (v !== 'again') await b.cdp('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' }); await b.cdp('Network.clearBrowserCache'); };
    if (v === 'again') {                                  // let sw.js save the app first
      await clean(); await b.cdp('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
      await b.js(`localStorage.setItem('kv-learn-feed', ${JSON.stringify(learner())}); localStorage.setItem('kv-sw', '1')`);
      for (let i = 0; i < 2; i++) { await b.open(BASE + path); await sleep(500); await b.until(`navigator.serviceWorker.controller && (await (await caches.open('kv-learn-3')).keys()).length > 16`, 12000); await sleep(800); }
    }
    for (let i = 0; i < RUNS; i++) {
      await clean(); await slow(true); net = {}; t0 = 0;
      await b.open(BASE + path); await b.until('__t.first && __t.app', 25000);
      const t = await b.js('return __t'); await sleep(300);
      runs.push({ first: t.first, app: t.app, list: Object.values(net).filter(x => x.kb) });
    }
    const last = runs[RUNS - 1], kb = l => Math.round(l.reduce((a, x) => a + x.kb, 0));
    console.log('  ' + name.padEnd(32) + 'first screen ' + (middle(runs.map(r => r.first)) / 1000).toFixed(1) + ' s, ready to use ' + (middle(runs.map(r => r.app)) / 1000).toFixed(1) + ' s, ' + middle(runs.map(r => kb(r.list.filter(x => x.end * 1000 <= r.app)))) + ' KB before that   (' + runs.map(r => (r.first / 1000).toFixed(1) + '/' + (r.app / 1000).toFixed(1)).join(', ') + ')');
    if (FILES) last.list.sort((x, y) => x.end - y.end).forEach(x => console.log('      ' + x.start.toFixed(1) + ' to ' + x.end.toFixed(1) + ' s ' + x.kb.toFixed(1).padStart(7) + ' KB  ' + x.url.replace(BASE, '').slice(0, 80)));
  }
  await b.close(); if (s) await s.down(); process.exit(0);
})().catch(e => { console.error('speed_test.js could not run: ' + e.message); process.exit(1); });
