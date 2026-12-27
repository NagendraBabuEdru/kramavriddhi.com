/* Kramavriddhi Learn buddy "Chiku" (a parrot): gentle in-app tips + a "Where to?" menu.
   Built by learn/_src/buddy_build.py (puts the SVG from parrot.svg.html in place of __SVG__). Do not edit learn/daily/buddy.js by hand.
   app.js talks to it through window.KVBuddy (all calls are guarded, so the app works without it).
   Design: UX expert (b1_ux_design, Nov 2026). Rules: one bubble at a time, only at calm moments, at most 6 a day (2 tips),
   45 s apart, never guilt, auto-quiet after 3 quick closes, nothing during timed play. */
(function () {
  var SVG = __SVG__;
  var A = null, st = null, el = null, bubble = null, sr = null, sheet = null, queue = [], timer = null, oneShot = null;
  var lastInput = Date.now(), lastScroll = 0, firstPaint = Date.now(), lastShown = 0, inert = false, sleeping = false, quickCloses = 0, shownAt = 0;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var streak = 0, wrongRow = 0, placedOnce = false, yAtShow = 0, lastThink = 0, sheetThen = null;

  function today() { return A.today; }
  function bs() {
    st.buddy = st.buddy || {};
    var b = st.buddy;
    b.mode = b.mode || 'on'; b.seen = b.seen || {}; b.badges = b.badges || null;
    if (!b.day || b.day.d !== today()) b.day = { d: today(), n: 0, tips: 0, quiet: 0 };
    return b;
  }
  function mode() { return bs().mode; }
  function calm() { return mode() !== 'off' && (st.buddy.calm || reduce); }
  function tr(s, v) { return A.tr(s, v); }
  function bname() { return (st && st.buddy && st.buddy.name) || tr('Chiku'); }
  function cleanName(v) {
    var x = String(v || '');
    try { x = x.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '\-]/gu, ''); } catch (e) { x = x.replace(/[^A-Za-z0-9 '\-]/g, ''); }
    x = x.replace(/\s+/g, ' ').trim();
    var parts; try { parts = Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(x), function (g) { return g.segment; }); } catch (e) { parts = Array.from(x); }
    x = parts.slice(0, 12).join('').trim();
    try { if (!/[\p{L}\p{N}]/u.test(x)) x = ''; } catch (e) { if (!/[A-Za-z0-9]/.test(x)) x = ''; }
    return x;
  }
  function glen(x) { try { return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(x)).length; } catch (e) { return Array.from(x).length; } }

  /* ---------- the bird */
  function make() {
    if (el) return el;
    el = document.createElement('button');
    el.type = 'button'; el.id = 'buddy'; el.className = 'buddybtn';
    el.innerHTML = SVG.replace(' role="img" aria-label="Learn buddy, a green parrot"', ' aria-hidden="true"');
    el.setAttribute('aria-label', tr('{name}, your guide. Open the Where to? menu', { name: bname() }));
    el.setAttribute('aria-haspopup', 'dialog');
    el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openSheet(); });
    el.querySelector('.buddy').addEventListener('animationend', function (e) {
      if (oneShot && /bd-(hop|hop-big|peek|fly)/.test(e.animationName || '') ) { setState(sleeping ? 'sleep' : ''); }
    });
    return el;
  }
  function bird() { return el && el.querySelector('.buddy'); }
  function setState(s) {
    var b = bird(); if (!b) return;
    var again = b.classList.contains('is-' + s);
    b.classList.remove('is-talk', 'is-happy', 'is-celebrate', 'is-think', 'is-sleep', 'is-peek');
    oneShot = null;
    if (!s || calm() && s !== 'sleep' && s !== 'think' && s !== 'talk') return;
    if (again) void b.offsetWidth;          /* restart the same one-shot animation. Only then: this line makes the phone lay out the whole page at once */
    b.classList.add('is-' + s);
    if (s === 'happy' || s === 'celebrate' || s === 'peek') { oneShot = s; setTimeout(function () { if (oneShot === s) setState(''); }, s === 'celebrate' ? 1800 : 1300); }
    if (s === 'think') setTimeout(function () { var bb = bird(); if (bb && bb.classList.contains('is-think')) bb.classList.remove('is-think'); }, 3500);
  }
  function place() {
    var slot = document.getElementById('buddy-slot');
    if (!slot || mode() === 'off') { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    make();
    if (el.parentNode !== slot) {
      slot.appendChild(el);
      if (!placedOnce && !reduce) setState('peek');
      placedOnce = true;
    }
    el.classList.toggle('calm', !!calm());
    el.classList.toggle('inert', inert);
    el.tabIndex = inert ? -1 : 0;
    if (inert) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden');
    pauseIfNeeded();
  }
  function pauseIfNeeded() { var b = bird(); if (b) b.classList.toggle('is-paused', document.hidden || inert); }
  document.addEventListener('visibilitychange', pauseIfNeeded);

  /* ---------- sleep after 60 s without input; wake on any input */
  function onInput() {
    lastInput = Date.now();
    if (sleeping) { sleeping = false; setState(''); }
  }
  ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, onInput, { passive: true, capture: true }); });
  /* a message goes away when the page moves on; in its first moment a little later, so a small move does not swallow it */
  var movedT = 0;
  function pageMoved() { movedT = 0; if (bubble && !bubble.hidden && Math.abs(window.scrollY - yAtShow) > 24) closeBubble(false); }
  window.addEventListener('scroll', function () {
    lastScroll = Date.now(); onInput();
    if (!bubble || bubble.hidden) return;
    if (Date.now() - shownAt > 600) pageMoved(); else if (!movedT) movedT = setTimeout(pageMoved, 700);
  }, { passive: true });
  setInterval(function () {
    if (!el || inert || document.hidden || mode() === 'off') return;
    if (!sleeping && Date.now() - lastInput > 60000 && !(bubble && !bubble.hidden)) { sleeping = true; setState('sleep'); }
  }, 5000);

  /* ---------- speech bubble (one node, reused) */
  function makeBubble() {
    if (bubble) return;
    bubble = document.createElement('div'); bubble.className = 'bbubble'; bubble.hidden = true;
    bubble.innerHTML = '<p class="bbtext"></p><div class="bbact"></div><button type="button" class="bbx" aria-label="' + tr('Close message') + '">✕</button>';
    document.body.appendChild(bubble);
    sr = document.createElement('p'); sr.id = 'buddy-sr'; sr.className = 'chsr'; sr.setAttribute('aria-live', 'polite'); document.body.appendChild(sr);
    bubble.querySelector('.bbx').addEventListener('click', function () { closeBubble(true); });
    bubble.addEventListener('pointerenter', function () { bubble.dataset.hold = '1'; });
    bubble.addEventListener('pointerleave', function () { delete bubble.dataset.hold; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !bubble.hidden) closeBubble(true); });
    var y0 = null;
    bubble.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    bubble.addEventListener('touchmove', function (e) { if (y0 !== null && y0 - e.touches[0].clientY > 30) { y0 = null; closeBubble(true); } }, { passive: true });
  }
  var hideT = null;
  function closeBubble(byUser) {
    if (!bubble || bubble.hidden) return;
    bubble.hidden = true; clearTimeout(hideT); setState(sleeping ? 'sleep' : '');
    if (byUser && Date.now() - shownAt < 3000) { quickCloses++; if (quickCloses >= 3) { bs().day.quiet = 1; A.save(); } }
  }
  function show(m) {
    makeBubble();
    var b = bs(); b.day.n++; if (m.tip) b.day.tips++; b.seen[m.key] = today(); A.save();
    lastShown = shownAt = Date.now(); yAtShow = window.scrollY;
    bubble.querySelector('.bbtext').textContent = m.text;
    var act = bubble.querySelector('.bbact'); act.innerHTML = '';
    if (m.action) {
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn go bbgo'; btn.textContent = m.action.label;
      btn.addEventListener('click', function () { closeBubble(false); m.action.run(); });
      act.appendChild(btn);
    }
    var bar = document.getElementById('pill'), top = bar && bar.offsetParent !== null ? Math.max(8, bar.getBoundingClientRect().bottom + 6) : 64;
    bubble.style.top = top + 'px';
    bubble.hidden = false;
    sr.textContent = tr('{name} says:', { name: bname() }) + ' ' + m.text;
    setState(m.anim || 'talk');
    if (m.anim && m.anim !== 'talk') setTimeout(function () { if (!bubble.hidden) setState('talk'); }, m.anim === 'celebrate' ? 1700 : 950);
    var dur = Math.min(9000, Math.max(5000, 4500 + m.text.length * 50)) + (m.action ? 2000 : 0);
    (function tick(left) {
      hideT = setTimeout(function () {
        if (bubble.hidden) return;
        if (bubble.dataset.hold || bubble.contains(document.activeElement)) return tick(1000);
        closeBubble(false);
      }, left);
    })(dur);
    setTimeout(function () { var bb = bird(); if (bb && bb.classList.contains('is-talk')) setState(''); }, Math.min(2400, 600 + m.text.length * 25));
  }
  function isCalm() {
    var now = Date.now(), ae = document.activeElement;
    if (now - firstPaint < 2000 || now - lastScroll < 1200) return false;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return false;
    if (document.querySelector('.bsheet:not([hidden]), .ivpage, .chalpage')) return false;
    if (document.querySelector('.gpop:not([hidden])')) return false;
    /* these two speak for themselves; a message would cover them (after some days away both can be in the feed) */
    if ([].some.call(document.querySelectorAll('.goalcard, .backstrip'), function (x) { var r = x.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; })) return false;
    if (!el || !el.isConnected || el.offsetParent === null || inert || document.hidden) return false;
    return true;
  }
  function pump() {
    clearTimeout(timer); timer = null;
    queue = queue.filter(function (m) { return Date.now() - m.at < (m.prio === 1 ? 600000 : 120000); });
    if (!queue.length) return;
    queue.sort(function (a, b) { return a.prio - b.prio || a.at - b.at; });
    var m = queue[0], gapOk = Date.now() - lastShown > 45000 || (m.prio === 1 && m.own);
    if (bubble && !bubble.hidden || !gapOk || !isCalm()) { timer = setTimeout(pump, 700); return; }
    queue.shift(); show(m);
    if (queue.length) timer = setTimeout(pump, 1000);
  }

  /* say(key, text, opts): opts = { prio: 1|2|3, tip, anim, action: { label, run }, own, once (never again, not just today) } */
  function say(key, text, o) {
    o = o || {};
    if (!A || !el) return;
    var b = bs(), seenDay = b.seen[key];
    if (seenDay === today() || (o.once && seenDay)) return;
    if (queue.some(function (m) { return m.key === key; })) return;
    if (mode() !== 'on' || b.day.quiet || b.day.n >= 6 || (o.tip && b.day.tips >= 2)) {
      if (o.anim && mode() !== 'off') setState(o.anim);        /* quiet: the animation only, no words */
      return;
    }
    queue.push({ key: key, text: text, prio: o.prio || 3, tip: !!o.tip, anim: o.anim, action: o.action, own: !!o.own, at: Date.now() });
    if (queue.length > 3) { queue.sort(function (a, b) { return a.prio - b.prio || a.at - b.at; }); queue.length = 3; }
    if (!timer) timer = setTimeout(pump, 300);
  }

  /* ---------- "Where to?" bottom sheet (a real dialog) */
  function openSheet() {
    if (inert) return;
    onInput(); closeBubble(false);
    if (!sheet) {
      sheet = document.createElement('div'); sheet.className = 'bsheet'; sheet.hidden = true;
      sheet.innerHTML = '<div class="bsback" data-bclose></div><div class="bspanel" role="dialog" aria-modal="true" aria-labelledby="bs-title"><span class="bsgrab" aria-hidden="true"></span><div class="bshead"><h2 id="bs-title"></h2><button type="button" class="bsren" data-brename>✎</button></div><p class="bswith"></p><ul class="bslist"></ul><button type="button" class="btn ghost bsclose" data-bclose></button></div>';
      document.body.appendChild(sheet);
      sheet.addEventListener('click', function (e) {
        if (e.target.closest('[data-bclose]')) return closeSheet();
        if (e.target.closest('[data-brename]')) { closeSheet(true, openRename); return; }
        var it = e.target.closest('[data-bi]'); if (!it) return;
        var item = sheet._items[+it.getAttribute('data-bi')];
        if (item.href) { item.run(); setTimeout(function () { closeSheet(true); }, 0); return; }      /* a real link: the browser opens it (a window opened later by the program could be blocked) */
        if (item.keepOpen) { item.run(it); return; }
        closeSheet(true, item.run);
      });
      sheet.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
        if (e.key !== 'Tab') return;
        var f = [].slice.call(sheet.querySelectorAll('button, a[href]')).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      });
    }
    var items = A.items();
    sheet._items = items;
    sheet.querySelector('#bs-title').textContent = tr('Where to?');
    sheet.querySelector('.bswith').textContent = tr('with {name}', { name: bname() });
    sheet.querySelector('[data-brename]').setAttribute('aria-label', tr('Rename {name}', { name: bname() }));
    sheet.querySelector('.bsclose').textContent = tr('Close');
    sheet.querySelector('.bslist').innerHTML = items.map(function (it, i) {
      var link = it.href ? ' href="' + A.esc(it.href) + '" target="_blank" rel="noopener"' : '', tag = link ? 'a' : 'button';
      return '<li><' + tag + (link || ' type="button"') + ' class="bsitem" data-bi="' + i + '"' + (it.sw !== undefined ? ' role="switch" aria-checked="' + !!it.sw + '"' : '') + '><span class="bsic" aria-hidden="true">' + it.icon + '</span><span class="bstx"><strong>' + A.esc(it.label) + '</strong>' + (it.sub ? '<span>' + A.esc(it.sub) + '</span>' : '') + '</span>' + (it.sw !== undefined ? '<span class="bssw" aria-hidden="true"></span>' : '') + '</' + tag + '></li>';
    }).join('');
    sheet.hidden = false;
    document.documentElement.classList.add('bs-open');
    try { history.pushState({ kvsheet: 1 }, '', location.href); } catch (x) {}
    setState('talk'); setTimeout(function () { var bb = bird(); if (bb && bb.classList.contains('is-talk') && bubble && bubble.hidden !== false) setState(''); }, 400);
    var f = sheet.querySelector('.bsitem'); if (f) f.focus();
    A.track('buddy_menu', {});
  }
  function closeSheet(leaving, then) {
    if (!sheet || sheet.hidden) { if (then) then(); return; }
    sheet.hidden = true; document.documentElement.classList.remove('bs-open');
    if (!leaving && el && el.isConnected) el.focus();
    if (history.state && history.state.kvsheet) { sheetThen = then || null; history.back(); }   /* run the action after the extra history entry is gone */
    else if (then) then();
  }
  window.addEventListener('popstate', function () {
    if (sheet && !sheet.hidden) { sheet.hidden = true; document.documentElement.classList.remove('bs-open'); if (el && el.isConnected) el.focus(); }
    var t = sheetThen; sheetThen = null; if (t) setTimeout(t, 0);
  });

  var rsheet = null;
  function openRename() {
    onInput(); closeBubble(false);
    var def = tr('Chiku');
    if (!rsheet) {
      rsheet = document.createElement('div'); rsheet.className = 'bsheet'; rsheet.hidden = true;
      rsheet.innerHTML = '<div class="bsback" data-rclose></div><div class="bspanel" role="dialog" aria-modal="true" aria-labelledby="bn-title"><span class="bsgrab" aria-hidden="true"></span>' +
        '<h2 id="bn-title"></h2><label class="bnlabel" for="bn-input"></label><input id="bn-input" class="bninput" type="text" autocomplete="off" autocapitalize="words" enterkeyhint="done" spellcheck="false">' +
        '<p class="bnmeta"><span class="bnhint"></span><span class="bncount" aria-hidden="true"></span></p>' +
        '<button type="button" class="btn go bnsave" data-rsave></button><div class="bnrow"><button type="button" class="btn ghost" data-rreset></button><button type="button" class="btn ghost" data-rclose></button></div></div>';
      document.body.appendChild(rsheet);
      var inp = rsheet.querySelector('#bn-input');
      inp.addEventListener('input', function () {
        var raw = inp.value, c;
        try { c = raw.replace(/[^\p{L}\p{M}\p{N} '\-]/gu, ''); } catch (x) { c = raw.replace(/[^A-Za-z0-9 '\-]/g, ''); }
        if (c !== raw) inp.value = c;
        if (glen(inp.value) > 12) inp.value = cleanName(inp.value);
        rsheet.querySelector('.bncount').textContent = tr('{n}/12', { n: glen(cleanName(inp.value)) });
      });
      rsheet.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); closeRename(); return; }
        if (e.key === 'Tab') {
          var f = [].slice.call(rsheet.querySelectorAll('input, button')).filter(function (x) { return x.offsetParent !== null; });
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
        if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); saveName(inp.value); }
      });
      rsheet.addEventListener('click', function (e) {
        if (e.target.closest('[data-rclose]')) return closeRename();
        if (e.target.closest('[data-rreset]')) return saveName('');
        if (e.target.closest('[data-rsave]')) return saveName(inp.value);
      });
    }
    var inp2 = rsheet.querySelector('#bn-input');
    rsheet.querySelector('#bn-title').textContent = tr('Give your guide a name');
    rsheet.querySelector('.bnlabel').textContent = tr('Name (up to 12 characters)');
    rsheet.querySelector('.bnhint').textContent = tr('Letters and numbers only. Leave empty to use {default}.', { default: def });
    rsheet.querySelector('[data-rsave]').textContent = tr('Save');
    rsheet.querySelector('[data-rreset]').textContent = tr('Use {default}', { default: def });
    rsheet.querySelectorAll('[data-rclose]')[1].textContent = tr('Not now');
    inp2.placeholder = def; inp2.value = (st.buddy && st.buddy.name) || '';
    rsheet.querySelector('.bncount').textContent = tr('{n}/12', { n: glen(inp2.value) });
    rsheet.opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : el;
    rsheet.hidden = false; document.documentElement.classList.add('bs-open');
    try { history.pushState({ kvsheet: 1 }, '', location.href); } catch (x) {}
    setTimeout(function () { inp2.focus(); }, 60);
    bs().nameAsked = 1; A.save();
  }
  function closeRename(fromPop) {
    if (!rsheet || rsheet.hidden) return;
    rsheet.hidden = true; document.documentElement.classList.remove('bs-open');
    if (!fromPop && history.state && history.state.kvsheet) history.back();
    var o = rsheet.opener && rsheet.opener.isConnected ? rsheet.opener : el; if (o) o.focus();
  }
  window.addEventListener('popstate', function () { if (rsheet && !rsheet.hidden) closeRename(true); });
  function saveName(v) {
    var n = cleanName(v), b = bs();
    b.name = n; b.nameAsked = 1; A.save();
    A.track('buddy_rename', { custom: n ? 1 : 0 });
    if (el) el.setAttribute('aria-label', tr('{name}, your guide. Open the Where to? menu', { name: bname() }));
    if (sr) sr.textContent = n ? '' : tr('Name set to {default}', { default: tr('Chiku') });
    closeRename();
    if (A.onRename) A.onRename();
    if (n && mode() === 'on') { setState('happy'); say('named:' + n + ':' + Date.now(), tr('Nice! I am {name} now 🦜', { name: n }), { prio: 1, own: true }); }
  }

  window.KVBuddy = {
    name: bname,
    rename: openRename,
    init: function (api) { A = api; st = api.st; bs(); },
    place: place,
    say: say,
    mood: function (s) { if (!inert && mode() !== 'off') setState(s); },
    setInert: function (on) { inert = !!on; if (on) { queue = queue.filter(function (m) { return m.prio === 1; }); closeBubble(false); setState(''); } place(); if (!on && queue.length && !timer) timer = setTimeout(pump, 600); },
    answered: function (ok) {
      if (ok) { streak++; wrongRow = 0; if (streak % 5 === 0) { if (!(A.onStreak && A.onStreak())) say('right_streak', tr('5 right in a row! 🎉'), { prio: 3, anim: 'happy' }); } else if (streak % 3 === 0) setState('happy'); }
      else { streak = 0; wrongRow++; if (Date.now() - lastThink > 20000) { lastThink = Date.now(); setState('think'); } if (wrongRow >= 2) say('stuck', tr('Tricky ones. Read the card again, or try 💡 50/50.'), { prio: 3, tip: true, anim: 'think' }); }
    },
    open: openSheet,
    closeSheet: closeSheet
  };
})();
