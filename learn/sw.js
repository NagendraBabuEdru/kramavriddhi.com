/* Kramavriddhi Learn: quick second visits (service worker, scope /learn/).
   WEB ONLY (owner, 29 Dec 2026): without internet no lesson opens, the reader sees the page of noNet(). OFFLINE = true brings offline lessons back.
   Pages: from the network. The copy of the last visit comes when the network has not answered within WAIT; the new page is then saved
   for the next visit. Files with ?v= and fonts: the saved copy, downloaded only once, because a new version always gets a new URL (stamp.py).
   A page is saved only after every file it needs is saved, so the saved copy always works.
   On install only the feed is saved, with the files it loads later. Other Learn pages are saved when somebody opens them (audit Batch 4).
   Lessons: only the skills this learner opens are saved (learn/daily/lessons/, one file for each skill), and their new versions come with the new page. */
'use strict';
var CACHE = 'kv-learn-3', WAIT = 1000, OFFLINE = false;
var PAGES = ['/learn/daily/'];
var GONE = /^\/learn\/daily\/(tracks|te)\.js$/;      /* until January 2027 all lessons were in these two files: away with them as soon as the saved feed is a new one */
var EXTRA = ['/learn/manifest.webmanifest', '/learn/icons/icon-192.png', '/learn/icons/icon-512.png'];

/* the files a page needs, also the ones in its <template id="later">. Telugu and Interview Prep files are saved when a learner first uses them */
function assetsIn(html) {
  var out = [], re = /(?:src|href)="(\/(?:assets|learn)\/[^"#]+)"/g, m, u;
  while ((m = re.exec(html))) {
    u = m[1].replace(/&amp;/g, '&');
    if (!/\/$/.test(u) && !/\/(te|interview-[a-z0-9]+)\.js/.test(u) && out.indexOf(u) < 0) out.push(u);
  }
  return out;
}

/* the lesson files of the skills this learner uses: an older version is saved already */
function lessonsIn(html, saved) {
  return (html.match(/\/learn\/daily\/lessons\/[\w.]+\.js\?v=\w+/g) || []).filter(function (u) { return saved.indexOf(u.split('?')[0]) >= 0; });
}

/* delete saved files that have a newer version: files = { path: '?v=…' }; feed = the text of the feed page that was saved just now */
function dropOld(c, files, feed) {
  return c.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      var o = new URL(k.url), p = o.pathname;
      return (files[p] && files[p] !== o.search) || (feed && GONE.test(p) && feed.indexOf(p) < 0) ? c.delete(k) : null;
    }));
  });
}

/* the files that are not saved yet, then the page, then away with old versions. One missing file keeps the page that was saved before */
function savePage(c, key, res) {
  return Promise.all([res.clone().text(), c.keys()]).then(function (x) {
    var html = x[0], list = assetsIn(html), files = {};
    list = list.concat(lessonsIn(html, x[1].map(function (k) { return new URL(k.url).pathname; })).filter(function (u) { return list.indexOf(u) < 0; }));
    list.forEach(function (u) { var x = new URL(u, location.origin); if (x.search) files[x.pathname] = x.search; });
    return Promise.all(list.map(function (u) { return c.match(u).then(function (hit) { return hit || c.add(u); }); }))
      .then(function () { return c.put(key, res); })
      .then(function () { return dropOld(c, files, PAGES.indexOf(key) >= 0 && html); });
  });
}

/* no internet: a page with everything inside, because no file can arrive now. It opens the lessons by itself when the phone is online again: at once when
   the browser says so, or when the site answers (asked after 3, 6, 12 … seconds, because a weak network often comes back without a word) */
function noNet() {
  return new Response('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>You are offline</title><style>' +
    ':root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f4ef;color:#0c0d12;font:1.125rem/1.55 system-ui,"Noto Sans Telugu",sans-serif}' +
    'main{max-width:22rem;padding:24px;text-align:center}h1{font-size:1.6rem;line-height:1.25;margin:0 0 .6rem}p{margin:0 0 1rem}.i{font-size:3rem;line-height:1;margin:0 0 .8rem}' +
    'button{font:inherit;font-weight:700;min-height:48px;padding:8px 24px;border:0;border-radius:12px;background:#ad7323;color:#0c0d12}button:focus-visible{outline:3px solid;outline-offset:3px}' +
    '@media (prefers-color-scheme:dark){body{background:#0a1111;color:#f1eee7}button{background:#edbc5c;color:#181003}}</style></head><body><main><p class="i" aria-hidden="true">🌐</p><h1>You are offline</h1>' +
    '<p>Learn needs internet to open. Check your connection, then try again.</p><p><b>Your progress is safe on this phone.</b></p>' +
    '<p lang="te">మీరు offline లో ఉన్నారు. Learn తెరవడానికి internet కావాలి. Connection చూసుకుని మళ్ళీ ప్రయత్నించండి. <b>మీ progress ఈ phone లో భద్రంగా ఉంది.</b></p>' +
    '<button type="button">Try again</button></main><script>var b=document.querySelector("button");function go(){b.textContent="Checking…";setTimeout(function(){location.reload()},400)}b.onclick=go;addEventListener("online",go);' +
    '(function ask(s){setTimeout(function(){fetch(location.pathname,{method:"HEAD",cache:"no-store"}).then(go,function(){ask(s*2)})},s)})(3000)</script></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(EXTRA.map(function (u) { return c.add(new Request(u, { cache: 'no-cache' })).catch(function () {}); })
      .concat(PAGES.map(function (p) {
        return fetch(p, { cache: 'no-cache' }).then(function (r) { return r.ok ? savePage(c, p, r) : null; }).catch(function () {});
      })));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('kv-learn-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);

  if (u.origin !== location.origin) return;  /* analytics etc.: browser default (fonts are self-hosted in /learn/fonts/) */

  if (req.mode === 'navigate') {
    /* GitHub lets the browser itself keep a page for 10 minutes, and fetch(req) may answer with that copy, also in flight mode. So when the phone says it is
       offline, ask past it. navigator.onLine is not always right: if the site does answer, the page opens as usual */
    var key = u.pathname.replace(/index\.html$/, ''), net = !OFFLINE && navigator.onLine === false ? fetch(u.href, { cache: 'no-store', redirect: 'manual' }) : fetch(req);
    e.waitUntil(net.then(function (r) {
      if (!r.ok) return null;
      var copy = r.clone();
      return caches.open(CACHE).then(function (c) { return savePage(c, key, copy); });
    }).catch(function () {}));
    e.respondWith(caches.match(key).then(function (saved) {
      var none = function () { return !OFFLINE ? noNet() : saved || caches.match('/learn/daily/').then(function (feed) { return feed || noNet(); }); };
      if (!saved) return net.catch(none);
      return Promise.race([
        net.then(function (r) { return r.status < 500 ? r : saved; }, none),
        new Promise(function (ok) { setTimeout(function () { ok(saved); }, WAIT); })
      ]);
    }));
    return;
  }

  /* site and learn files: versioned = the saved copy; others (icons, manifest) = network first */
  if (/^\/(assets|learn)\//.test(u.pathname)) {
    var fixed = /[?&]v=/.test(u.search) || /^\/learn\/fonts\//.test(u.pathname);  /* font files never change: a new font gets a new name */
    e.respondWith(caches.open(CACHE).then(function (c) {
      return (fixed ? c.match(req) : Promise.resolve(null)).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (r) {
          if (r.ok) {
            var copy = r.clone(), files = {};
            if (u.search) files[u.pathname] = u.search;
            e.waitUntil(c.put(req, copy).then(function () { return fixed ? dropOld(c, files) : null; }).catch(function () {}));
          }
          return r;
        }).catch(function (err) {                /* offline and this version is not saved: another version of the same file is better than none */
          return c.match(req, { ignoreSearch: true }).then(function (old) { if (old) return old; throw err; });
        });
      });
    }));
  }
});
