/* Kramavriddhi Learn: offline support (service worker, scope /learn/).
   Pages: from the network. The saved copy comes when the phone is offline or the network has not answered within WAIT; the new page is then saved
   for the next visit. Files with ?v= and fonts: the saved copy, downloaded only once, because a new version always gets a new URL (stamp.py).
   A page is saved only after every file it needs is saved, so the saved app always works.
   On install only the feed is saved, with the files it loads later. Other Learn pages are saved when somebody opens them (audit Batch 4). */
'use strict';
var CACHE = 'kv-learn-3', WAIT = 1000;
var PAGES = ['/learn/daily/'];
var EXTRA = ['/learn/manifest.webmanifest', '/learn/icons/icon-192.png', '/learn/icons/icon-512.png'];

/* the files a page needs, also the ones in its <template id="later">. Telugu and Interview Prep files are saved when a learner first uses them */
function assetsIn(html) {
  var out = [], re = /(?:src|href)="(\/(?:assets|learn)\/[^"#]+)"/g, m, u;
  while ((m = re.exec(html))) {
    u = m[1].replace(/&amp;/g, '&');
    if (!/\/$/.test(u) && !/\/(te|interview-[a-z]+)\.js/.test(u) && out.indexOf(u) < 0) out.push(u);
  }
  return out;
}

/* delete saved files that have a newer version: files = { path: '?v=…' } */
function dropOld(c, files) {
  return c.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { var o = new URL(k.url); return files[o.pathname] && files[o.pathname] !== o.search ? c.delete(k) : null; }));
  });
}

/* the files that are not saved yet, then the page, then away with old versions. One missing file keeps the page that was saved before */
function savePage(c, key, res) {
  return res.clone().text().then(function (html) {
    var list = assetsIn(html), files = {};
    list.forEach(function (u) { var x = new URL(u, location.origin); if (x.search) files[x.pathname] = x.search; });
    return Promise.all(list.map(function (u) { return c.match(u).then(function (hit) { return hit || c.add(u); }); }))
      .then(function () { return c.put(key, res); })
      .then(function () { return dropOld(c, files); });
  });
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
    var key = u.pathname.replace(/index\.html$/, ''), net = fetch(req);
    e.waitUntil(net.then(function (r) {
      if (!r.ok) return null;
      var copy = r.clone();
      return caches.open(CACHE).then(function (c) { return savePage(c, key, copy); });
    }).catch(function () {}));
    e.respondWith(caches.match(key).then(function (saved) {
      if (!saved) return net.catch(function () { return caches.match('/learn/daily/').then(function (feed) { return feed || Response.error(); }); });
      return Promise.race([
        net.then(function (r) { return r.status < 500 ? r : saved; }, function () { return saved; }),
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
