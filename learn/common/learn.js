/* Learn by Playing: small shared helpers (storage, analytics, stars, share). */
(function () {
  'use strict';

  function load(key, fallback) {
    try {
      var v = window.localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }

  /* returns false when the phone did not save (storage full or blocked); tells the learner once per visit */
  var saveWarned = false, frozen = false;
  function save(key, value) {
    if (frozen) return true;           /* a restore or reset is reloading the page: keep the old copy in memory from writing back */
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) {
      if (!saveWarned) { saveWarned = true; track('save_fail', {}); notice('Your progress is not being saved on this phone. Storage may be full or blocked, for example in private browsing.'); }
      return false;
    }
  }
  /* a whole number from min to max; anything else becomes min. For values read back from storage or a backup file */
  function num(v, min, max) { v = Math.floor(Number(v)); return v >= min && v <= max ? v : v > max ? max : min; }

  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) { /* ignore */ }
  }

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>';

  function stars(n, max) {
    max = max === undefined ? 3 : num(max, 1, 10); n = num(n, 0, max);
    var s = '';
    for (var i = 0; i < max; i++) s += '<span class="st' + (i < n ? ' on' : '') + '">' + STAR + '</span>';
    return '<span class="stars" role="img" aria-label="' + n + ' of ' + max + ' stars">' + s + '</span>';
  }

  function wa(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* no line break inside an option (-f, --all, --name-only) or an arrow (->): "-" at the end of one line and "f" on the next would teach a wrong command.
     An option of more than 20 signs may break after its first word, so that it never sticks out on a small phone. html = text that went through esc() */
  function keep(html) {
    return html.replace(/(^|[\s(=`[]|&#39;|&quot;)(--?\w+(?:-\w+)*|-&gt;)/g, function (all, before, word) {
      return before + (word.length > 20 ? word.replace(/^--?\w+/, '<span class="nb">$&</span>') : '<span class="nb">' + word + '</span>');
    });
  }

  /* inline `code` and **bold** in short teaching strings */
  function rich(s) {
    return keep(esc(s)).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  /* ---------- app (PWA): offline, install, daily reminder */
  /* offline support: register the service worker only for people who already use Learn, or after the first answer
     (launch plan 2 Dec 2026: a first visit on slow 4G should not download the whole app in the background) */
  function enableOffline() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    try { localStorage.setItem('kv-sw', '1'); } catch (e) {}
    navigator.serviceWorker.register('/learn/sw.js', { scope: '/learn/' }).catch(function () {});
  }
  function usedBefore() {
    try {
      if (localStorage.getItem('kv-sw') === '1') return true;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k === 'kv-learn-feed') { if (/"done":\{"/.test(localStorage.getItem(k) || '')) return true; }   /* answered at least one card */
        else if (/^kv-learn-/.test(k)) return true;                                                          /* played a game */
      }
    } catch (e) {}
    return false;
  }
  /* ---------- my data: a backup file of everything Learn saved here, and a full reset (profile page and error help).
     backup() returns how many Learn items it saved; with none (nothing saved yet, or storage blocked) it downloads nothing */
  function backup(from) {
    var t = new Date(), p2 = function (x) { return (x < 10 ? '0' : '') + x; }, n = 0,      /* the phone's own date, not UTC */
      dump = { app: 'kramavriddhi-learn', v: 1, saved: t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()), data: {} };
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^kv-/.test(k)) { dump.data[k] = localStorage.getItem(k); if (/^kv-learn-/.test(k)) n++; } } } catch (e) {}
    track('data_backup', { from: from || 'profile', items: n });
    if (!n) return 0;
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(dump)], { type: 'application/json' }));
    a.href = u; a.download = 'kramavriddhi-learn-backup-' + dump.saved + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
    return n;
  }
  function freeze() { frozen = true; }
  function wipe(done) {
    frozen = true;
    try { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^kv-/.test(k)) ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
    var jobs = [];
    try {
      if (window.caches) jobs.push(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return /^kv-learn-/.test(k); }).map(function (k) { return caches.delete(k); })); }));
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
    } catch (e) {}
    Promise.all(jobs).then(done, done);
  }

  /* ---------- friendly message bar: a Learn script broke, or the phone cannot save. Reset is only ever on a tap,
     after a confirm, with a backup offered first (audit 7 Dec 2026, item 7) */
  var bar = null, RESTORE_HOW = 'open My profile, then My data, then Restore a backup.';
  function notice(text, o) {
    o = o || {};
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { notice(text, o); }); return; }
    if (bar && bar.isConnected) { if (!o.replace) return; bar.remove(); }
    var b = bar = document.createElement('div'), madeBackup = -1;     /* -1: no backup tried yet; 0: nothing to back up; more: items saved */
    b.className = 'kverr' + (o.fix ? ' big' : ''); b.setAttribute('role', 'alert');
    b.innerHTML = '<span class="kverrt"></span>' + (o.reload ? '<button type="button" data-r>Reload</button>' : '') +
      (o.fix ? '<button type="button" data-fix aria-expanded="false" aria-controls="kverrfix">Fix Learn</button>' : '') +
      '<button type="button" class="kverrx" aria-label="Close">✕</button>' +
      (o.fix ? '<div class="kverrfix" id="kverrfix" role="group" aria-label="Fix Learn" hidden><p>If Learn keeps breaking on this phone:</p>' +
        '<p><button type="button" data-fbak>1. Download a backup</button> It saves your progress in a file.</p>' +
        '<p><button type="button" data-fres>2. Reset Learn</button> It deletes your progress, notes and badges from this phone. Afterwards, ' + RESTORE_HOW + '</p>' +
        '<div class="kverrask" role="group" aria-label="Confirm reset" hidden><p><strong>Delete your Learn progress, notes and badges on this phone and start again?</strong> Your backup file keeps a copy.</p>' +
        '<p class="kverrnob">You have not downloaded a backup yet.</p>' +
        '<p><button type="button" data-fno>Keep my data</button> <button type="button" data-fyes>Yes, reset</button></p></div>' +
        '<p class="kverrmsg" role="status"></p></div>' : '');
    b.querySelector('.kverrt').textContent = text;
    b.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      var fix = b.querySelector('.kverrfix'), ask = b.querySelector('.kverrask'), msg = b.querySelector('.kverrmsg');
      if (t.hasAttribute('data-r')) location.reload();
      else if (t.classList.contains('kverrx')) { b.remove(); bar = null; }
      else if (t.hasAttribute('data-fix')) { fix.hidden = !fix.hidden; t.setAttribute('aria-expanded', !fix.hidden); if (!fix.hidden) { b.querySelector('[data-fbak]').focus(); track('fix_open', {}); } }
      else if (t.hasAttribute('data-fbak')) { madeBackup = backup('fix'); msg.textContent = madeBackup ? 'Backup downloaded. Keep the file safe.' : 'Nothing to back up was found on this phone.'; }
      else if (t.hasAttribute('data-fres')) {
        var nob = b.querySelector('.kverrnob'); nob.hidden = madeBackup > 0;
        nob.textContent = madeBackup === 0 ? 'There was nothing to back up on this phone.' : 'You have not downloaded a backup yet.';
        ask.hidden = false;
        b.querySelector('[data-fno]').focus(); ask.scrollIntoView({ block: 'nearest' });
      }
      else if (t.hasAttribute('data-fno')) { ask.hidden = true; b.querySelector('[data-fres]').focus(); }
      else if (t.hasAttribute('data-fyes')) {
        b.querySelectorAll('.kverrfix button').forEach(function (x) { x.disabled = true; });
        track('fix_reset', { backup: madeBackup > 0 ? 1 : 0 }); msg.textContent = 'Learn was reset. Reloading…';
        wipe(function () {
          try { sessionStorage.setItem('kv-learn-reset', '1'); } catch (x) {}      /* after the reload: say how to get the progress back */
          setTimeout(function () { location.href = '/learn/daily/'; }, 700);
        });
      }
    });
    document.body.appendChild(b);
  }
  try { if (sessionStorage.getItem('kv-learn-reset')) { sessionStorage.removeItem('kv-learn-reset'); notice('Learn was reset. To get your progress back, ' + RESTORE_HOW); } } catch (e) {}
  /* the same tab broke on 2 loads within 10 minutes: reloading alone is not helping */
  function errRepeat() {
    try {
      var r = JSON.parse(sessionStorage.getItem('kv-learn-err') || 'null'), now = Date.now();
      r = r && now - r.t < 600000 ? { n: r.n + 1, t: now } : { n: 1, t: now };
      sessionStorage.setItem('kv-learn-err', JSON.stringify(r));
      return r.n;
    } catch (e) { return 1; }
  }
  var errShown = false;
  function showErr() {
    if (errShown) return; errShown = true;
    var stuck = errRepeat() >= 2 || (!!document.getElementById('feed') && !api.ready);   /* the feed did not start */
    notice(stuck ? 'Learn is not working right now. Your saved progress is still on this phone.' : 'Something went wrong. Your saved progress is safe.', { reload: true, fix: stuck, replace: true });
  }
  /* events carry no personal data: message start, line and file name only */
  window.addEventListener('error', function (ev) {
    if (!ev || !ev.filename || ev.filename.indexOf('/learn/') < 0) return;
    track('js_error', { m: String(ev.message || '').slice(0, 80), l: ev.lineno || 0, f: ev.filename.split('/').pop().split('?')[0] });
    showErr();
  });
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev && ev.reason, stack = r && r.stack ? String(r.stack) : '';
    if (stack.indexOf('/learn/') < 0) return;
    track('js_error', { m: String(r.message || '').slice(0, 80), l: 0, f: 'promise' });
    if (/^(TypeError|ReferenceError|RangeError|SyntaxError)$/.test(r.name)) showErr();    /* not a cancelled share or a blocked download */
  });
  /* this page has loaded the brand fonts: for the next minutes the feed may use them without a download (compose.py, DAILY_HEAD) */
  window.addEventListener('load', function () {
    if (document.getElementById('feed') || !document.fonts || !document.fonts.ready) return;
    document.fonts.ready.then(function () { try { if (document.fonts.check('700 16px "Bricolage Grotesque"')) localStorage.setItem('kv-fonts', Date.now()); } catch (e) {} });
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { if (usedBefore()) navigator.serviceWorker.register('/learn/sw.js', { scope: '/learn/' }).catch(function () {}); });
  }
  var deferred = null, onInstallChange = [];
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; onInstallChange.forEach(function (f) { f(); }); });
  window.addEventListener('appinstalled', function () { deferred = null; track('app_install', { how: 'prompt' }); onInstallChange.forEach(function (f) { f(); }); });
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  /* 'installed' | 'prompt' (browser can install with one tap) | 'ios' (Share → Add to Home Screen) | 'manual' (browser menu) */
  function installState() { return standalone() ? 'installed' : deferred ? 'prompt' : isIOS() ? 'ios' : 'manual'; }
  function install() {
    if (!deferred) return Promise.resolve('none');
    var d = deferred; deferred = null; d.prompt();
    return d.userChoice.then(function (c) { track('app_install_prompt', { outcome: c.outcome }); onInstallChange.forEach(function (f) { f(); }); return c.outcome; });
  }

  /* daily reminder as a repeating calendar event (works on every phone, no server and no sign-in needed) */
  var REM_TITLE = 'Kramavriddhi Learn: your cards for today', REM_URL = 'https://kramavriddhi.com/learn/daily/';
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function remStart(hhmm) {
    var p = String(hhmm || '19:00').split(':'), d = new Date(), h = +p[0] || 0, m = +p[1] || 0;
    if (d.getHours() * 60 + d.getMinutes() >= h * 60 + m) d.setDate(d.getDate() + 1);
    return { d: d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()), t: pad(h) + pad(m) + '00', t2: pad(m + 10 >= 60 ? (h + 1) % 24 : h) + pad((m + 10) % 60) + '00', wrap: h === 23 && m >= 50 };
  }
  function reminderGoogle(hhmm) {
    var s = remStart(hhmm), end = s.wrap ? s.d + 'T235900' : s.d + 'T' + s.t2;
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(REM_TITLE) +
      '&dates=' + s.d + 'T' + s.t + '/' + end + '&recur=' + encodeURIComponent('RRULE:FREQ=DAILY') +
      '&details=' + encodeURIComponent('Open your feed: ' + REM_URL);
  }
  function reminderIcs(hhmm) {
    var s = remStart(hhmm), end = s.wrap ? '235900' : s.t2, now = new Date();
    var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds()) + 'Z';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kramavriddhi//Learn//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:learn-reminder-' + stamp + '@kramavriddhi.com', 'DTSTAMP:' + stamp, 'DTSTART:' + s.d + 'T' + s.t, 'DTEND:' + s.d + 'T' + end,
      'RRULE:FREQ=DAILY', 'SUMMARY:' + REM_TITLE, 'DESCRIPTION:Open your feed: ' + REM_URL, 'URL:' + REM_URL,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + REM_TITLE, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
    return URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  }

  var api = window.KVLearn = { load: load, save: save, num: num, track: track, stars: stars, wa: wa, shuffle: shuffle, esc: esc, rich: rich, keep: keep,
    installState: installState, install: install, enableOffline: enableOffline, onInstallChange: function (f) { onInstallChange.push(f); },
    reminderGoogle: reminderGoogle, reminderIcs: reminderIcs, backup: backup, wipe: wipe, freeze: freeze, notice: notice, ready: false };

  /* opened from a game break in the Learn feed: offer a way back */
  if (/[?&]from=feed/.test(location.search)) {
    var main = document.querySelector('main.game:not(.daily)');
    if (main) main.insertAdjacentHTML('afterbegin', '<a class="backfeed" href="/learn/daily/">← Back to my feed</a>');
  }
})();
