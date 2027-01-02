/* Shared helper for the Learn tests (tap_test.js, app_test.js, upgrade_test.js, speed_test.js). Not published.
   browser(): an invisible Microsoft Edge (or Chrome) with an empty profile and a phone-sized touch screen. Nobody's progress is touched, and no test
              counts as a visit: everything sent to Google Analytics is blocked.
   site():    a small local copy of the hosting that a test can disturb: hold a file back, change it, delay it, or go down.
   Plain Node, no packages. */
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), zlib = require('zlib'), crypto = require('crypto');
const REPO = path.resolve(__dirname, '..', '..');
const APPS = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* each test browser has its own temporary folder (20 to 50 MB). A test that is stopped leaves it behind: all_tests.js calls tidy() at the end, for the ones older than an hour */
const TEMP = 'kv-test-';
function tidy() {
  for (const f of fs.readdirSync(os.tmpdir()).filter(f => /^kv-test-\w{6}$/.test(f)).map(f => path.join(os.tmpdir(), f)))
    try { if (Date.now() - fs.statSync(f).mtimeMs > 36e5) fs.rmSync(f, { recursive: true, force: true }); } catch (e) { /* still in use */ }
}

async function browser(o = {}) {
  const exe = APPS.find(p => fs.existsSync(p)); if (!exe) throw new Error('no Edge or Chrome found');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), TEMP));
  /* without the graphics chip: when another program uses it (Blender renders clips on this laptop), pages are drawn seconds late, and tests fail for no reason */
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--disable-extensions', ...(o.gpu ? [] : ['--disable-gpu']), 'about:blank'], { stdio: 'ignore' });
  /* a test that hangs must not leave its browser running: it would slow the computer and every later test */
  const stop = () => { try { proc.kill(); } catch (e) { /* gone already */ } };
  process.on('exit', stop); ['SIGINT', 'SIGTERM'].forEach(x => process.on(x, () => process.exit(1)));
  setTimeout(() => { console.error('the test took longer than ' + (o.limit || 90) + ' s and was stopped'); process.exit(1); }, (o.limit || 90) * 1000).unref();
  /* the browser takes a free port and writes its number into the profile folder: with a port of our own choice, two tests at the same time could get the same browser */
  let page;
  for (let i = 0; i < 120 && !page; i++) { await sleep(100); try { const port = parseInt(fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8'), 10); page = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).find(t => t.type === 'page'); } catch (e) { /* not ready yet */ } }
  if (!page) { proc.kill(); throw new Error('the test browser did not start'); }
  const ws = new WebSocket(page.webSocketDebuggerUrl), waiting = {}, on = {};
  await new Promise(r => { ws.onopen = r; });
  let n = 0;
  const workers = {}, ask = (w, id, method, params) => new Promise(r => { w.addEventListener('message', function f(e) { const m = JSON.parse(e.data); if (m.id === id) { w.removeEventListener('message', f); r(m.result); } }); w.send(JSON.stringify({ id, method, params })); });
  const b = { errors: [], requests: [],
    cdp: (method, params = {}) => new Promise(r => { const id = ++n; waiting[id] = r; ws.send(JSON.stringify({ id, method, params })); }),
    on: (method, f) => { on[method] = f; },
    js: async code => {                                                                                  // run code in the page; a value comes back
      const r = await b.cdp('Runtime.evaluate', { expression: '(async () => {' + code + '})()', awaitPromise: true, returnByValue: true });
      if (!r.result || r.result.exceptionDetails) throw new Error('in the page: ' + JSON.stringify(r.result ? r.result.exceptionDetails.exception?.description : r.error).slice(0, 300));
      return r.result.result.value;
    },
    until: async (code, ms = 8000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(80)) { try { if (await b.js('return !!(' + code + ')')) return true; } catch (e) { /* page is changing */ } } return false; },
    open: url => b.cdp('Page.navigate', { url }),
    /* flight mode on or off, for the page and its service worker at the same moment; navigator.onLine says so too, in the worker up to a second later: wait for that.
       (A site that is down() is something else: the phone is online, but gets no answer) */
    offline: async yes => {
      const p = { offline: yes, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }, list = await (await fetch('http://' + new URL(page.webSocketDebuggerUrl).host + '/json')).json();
      for (const t of list.filter(x => x.type === 'service_worker' && /\/learn\/sw\.js$/.test(x.url))) {
        const w = workers[t.id] = workers[t.id] || await new Promise(r => { const s = new WebSocket(t.webSocketDebuggerUrl); s.onopen = () => r(s); });      // stays open: closing it would end the flight mode
        await ask(w, 1, 'Network.enable'); await ask(w, 2, 'Network.emulateNetworkConditions', p);
        for (let i = 3; i < 70; i++) { const x = await ask(w, i, 'Runtime.evaluate', { expression: 'navigator.onLine' }); if (!x || !x.result || x.result.value === !yes) break; await sleep(50); }
      }
      await b.cdp('Network.emulateNetworkConditions', p);
    },
    touch: (type, x, y) => b.cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }),
    tap: async p => { await b.touch('touchStart', p.x, p.y); await sleep(40); await b.touch('touchEnd'); },
    mid: sel => b.js(`const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };`),
    close: async () => { try { await Promise.race([b.cdp('Browser.close'), sleep(1500)]); } catch (e) { /* already closed */ } proc.kill(); await sleep(500); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 15, retryDelay: 200 }); } catch (e) { /* Windows still holds a file: see tidy() */ } }
  };
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (waiting[m.id]) { waiting[m.id](m); delete waiting[m.id]; }
    if (m.method === 'Runtime.exceptionThrown') b.errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Network.requestWillBeSent') b.requests.push(m.params.request.url);
    if (on[m.method]) on[m.method](m.params);
  };
  await b.cdp('Runtime.enable'); await b.cdp('Page.enable'); await b.cdp('Network.enable');
  /* with analytics: true the Analytics script itself may load (it costs a visitor time), but its hits are still blocked */
  await b.cdp('Network.setBlockedURLs', { urls: ['*/g/collect*', '*google-analytics.com*', '*analytics.google.com*'].concat(o.analytics ? [] : ['*googletagmanager.com*']) });
  await b.cdp('Emulation.setDeviceMetricsOverride', { width: o.width || 375, height: o.height || 667, deviceScaleFactor: 2, mobile: true });
  await b.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  return b;
}

const TYPE = { html: 'text/html; charset=utf-8', js: 'application/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webmanifest: 'application/manifest+json', woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml', json: 'application/json' };
function site(dir = REPO) {
  const s = { log: [], held: {}, changed: {}, delay: {}, missing: new Set(), maxAge: 0 }, sockets = new Set();
  s.server = http.createServer(async (req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    s.log.push(req.url);
    if (s.held[p]) await s.held[p].promise;
    if (s.delay[p]) await sleep(s.delay[p]);
    const f = path.join(dir, p);
    if (s.missing.has(p) || !(p in s.changed) && (!fs.existsSync(f) || fs.statSync(f).isDirectory())) { res.statusCode = 404; return res.end('not found'); }
    const body = p in s.changed ? Buffer.from(s.changed[p]) : fs.readFileSync(f), tag = '"' + crypto.createHash('md5').update(body).digest('hex').slice(0, 12) + '"';
    res.setHeader('content-type', TYPE[p.split('.').pop()] || 'application/octet-stream');
    res.setHeader('cache-control', 'max-age=' + s.maxAge); res.setHeader('etag', tag);                    // 0: no minutes to wait before a "release" shows. GitHub says 600
    if (req.headers['if-none-match'] === tag) { res.statusCode = 304; return res.end(); }
    if (/woff2|png/.test(p)) return res.end(body);
    res.setHeader('content-encoding', 'gzip'); res.end(zlib.gzipSync(body));
  });
  s.server.on('connection', c => { sockets.add(c); c.on('close', () => sockets.delete(c)); });
  s.read = p => fs.readFileSync(path.join(dir, p), 'utf8');
  s.hold = p => { let go; const promise = new Promise(r => { go = r; }); s.held[p] = { promise }; return () => { delete s.held[p]; go(); }; };
  s.start = port => new Promise(r => s.server.listen(port || 0, () => { s.port = s.server.address().port; s.url = 'http://localhost:' + s.port; r(s); }));
  s.down = () => new Promise(r => { s.server.close(() => r()); sockets.forEach(c => c.destroy()); });
  return s;
}

/* a plain result list: check(what, ok, detail); done() ends the program, exit code 1 when something failed or nothing was checked (a wrong part name, say) */
function report(name) {
  let failed = 0, n = 0;
  return { check: (what, ok, detail) => { n++; if (!ok) failed++; console.log((ok ? 'ok    ' : 'FAIL  ') + what + (detail !== undefined && detail !== '' ? ': ' + detail : '')); return ok; },
    done: () => { if (!n) { failed = 1; console.log('FAIL  nothing was checked: is the name of the part right?'); } console.log(failed ? name + ': ' + failed + ' check(s) FAILED' : name + ' OK'); process.exit(failed ? 1 : 0); } };
}

module.exports = { browser, site, report, sleep, REPO, tidy };
