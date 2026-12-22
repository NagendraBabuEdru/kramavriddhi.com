/* Learn screen check, for testing only (folders starting with _ are not published). On the local site, in the browser console:
       await new Promise(r => { const s = document.createElement('script'); s.src = '/learn/_src/ui_check.js'; s.onload = r; document.head.append(s); });
       UI.contrast()    texts below 4.5:1 (big text 3:1). Reload after switching light/dark. Meme texts are reported wrongly: they sit on a gradient
       UI.taps()        buttons and links smaller than 44 px (a link inside a sentence is fine)
       UI.fit(640)      quiz cards whose last answer ends below a screen of that height (normal mode)
   To test every card at once: choose all skills, then click [data-more] until it is gone (in small steps, about a minute). */
(function () {
  'use strict';
  var px = document.createElement('canvas'); px.width = px.height = 1;
  var ctx = px.getContext('2d', { willReadFrequently: true }), seen = {};
  function rgba(c) {                                  /* any CSS colour (oklch, color-mix...) as red, green, blue, alpha */
    if (seen[c]) return seen[c];
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1);
    var d = ctx.getImageData(0, 0, 1, 1).data;
    return (seen[c] = [d[0], d[1], d[2], d[3] / 255]);
  }
  function over(top, base) { return [0, 1, 2].map(function (i) { return top[i] * top[3] + base[i] * (1 - top[3]); }).concat(1); }
  function lum(c) {
    var v = [0, 1, 2].map(function (i) { var x = c[i] / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function behind(el) {                               /* what is painted behind an element */
    var layers = [], base = [255, 255, 255, 1];
    for (var x = el; x; x = x.parentElement) { var c = rgba(getComputedStyle(x).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) break; }
    while (layers.length) base = over(layers.pop(), base);
    return base;
  }
  function name(e) { return e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : ''); }

  function contrast(root) {
    var out = {}, walk = document.createTreeWalker(document.querySelector(root || 'body'), NodeFilter.SHOW_TEXT), n;
    while ((n = walk.nextNode())) {
      var e = n.parentElement, text = n.textContent.trim(), r = e && e.getBoundingClientRect();
      if (!text || !r || r.width < 3 || !r.height || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName)) continue;
      var cs = getComputedStyle(e), op = 1;
      if (cs.visibility === 'hidden') continue;
      for (var x = e; x; x = x.parentElement) op *= +getComputedStyle(x).opacity;
      var bg = behind(e), ink = rgba(cs.color).slice(); ink[3] *= op;
      var a = lum(over(ink, bg)), b = lum(bg), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      var size = parseFloat(cs.fontSize), need = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
      if (op > 0 && k < need && !out[name(e)]) out[name(e)] = k.toFixed(2) + ' (needs ' + need + ') "' + text.slice(0, 40) + '"' + (e.closest(':disabled') ? ' disabled, allowed' : '');
    }
    return out;
  }

  function taps() {
    var out = {};
    document.querySelectorAll('main a, main button, main input, main summary, main textarea, .igbar button, .igbar a, .bbubble button, .bsheet button').forEach(function (e) {
      var box = e.tagName === 'INPUT' && e.closest('label') ? e.closest('label') : e, r = box.getBoundingClientRect(), w = r.width, h = r.height;
      if (!w || !h || e.closest('.crumbs')) return;
      var b = getComputedStyle(e, '::before');        /* some buttons have an invisible, bigger tap area */
      if (b.position === 'absolute' && b.content !== 'none') { h -= 2 * (parseFloat(b.top) || 0); w -= 2 * (parseFloat(b.left) || 0); }
      if (w >= 43.5 && h >= 43.5) return;
      out[name(e) + (getComputedStyle(e).display === 'inline' ? ' (link in a sentence)' : '')] = Math.round(w) + ' x ' + Math.round(h) + ' "' + e.textContent.trim().slice(0, 30) + '"';
    });
    return out;
  }

  function fit(height) {
    var cards = 0, below = [];
    document.querySelectorAll('.dcard[data-j]').forEach(function (s) {
      var opts = s.querySelectorAll('.choice'); if (!opts.length) return;
      cards++;
      var top = s.querySelector('.post').getBoundingClientRect().top, end = Math.max.apply(null, [].map.call(opts, function (o) { return o.getBoundingClientRect().bottom; }));
      var miss = Math.round(80 + end - top - height);  /* a card starts 80 px from the top, under the bar */
      if (miss > 0) below.push([miss, s.getAttribute('aria-label')]);
    });
    below.sort(function (a, b) { return b[0] - a[0]; });
    return { cards: cards, answersBelowScreen: below.length, worst: below.slice(0, 12).map(function (x) { return x[0] + ' px: ' + x[1]; }) };
  }

  window.UI = { contrast: contrast, taps: taps, fit: fit };
})();
