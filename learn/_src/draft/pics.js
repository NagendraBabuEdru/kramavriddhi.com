/* Pictures and measurements of units, one phone picture for five cards: all units with "since", or the ones you name (older ones too). Not published.
       node learn/_src/draft/pics.js <site folder> <picture folder, or - to measure only> <width> <light|dark> <en|te> <1 = answered, 0 = open> [unit id ...]
       python learn/_src/draft/sheet.py <picture folder> <width> 1900      then makes one sheet with all ten cards of each unit
   The site folder is "." or a copy of learn/ and assets/ with the drafts merged in. It says what sticks out, scrolls sideways or cannot be answered. All 9 units of 27 Dec 2026
   took 45 seconds; two at the same time are fine. */
'use strict';
const [, , ROOT, OUT, W, THEME, LANG, ANS, ...ONLY] = process.argv, fs = require('fs'), path = require('path');
require('../split.js').write(path.resolve(ROOT));      // the drafts must be in the lesson files that the page loads
const { browser, site, sleep } = require('../test_browser.js'); global.window = {}; require(path.resolve(ROOT, 'learn/daily/tracks.js'));
const T = window.KV_TRACKS.tracks, D = new Date(), T0 = Math.floor(Date.UTC(D.getFullYear(), D.getMonth(), D.getDate()) / 864e5), units = T.flatMap(t => t.units.map((u, i) => ({ t, u, i }))).filter(x => ONLY.length ? ONLY.includes(x.u.id) : x.u.since);
if (!units.length || (ONLY.length && units.length !== new Set(ONLY).size)) { console.error('no unit called ' + (ONLY.filter(id => !units.some(x => x.u.id === id)).join(', ') || '(none has "since")')); process.exit(1); }
(async () => {
  const s = await site(ROOT).start(), b = await browser({ width: +W, height: 640, limit: 110 }), js = b.js, bad = [], tall = []; if (OUT !== '-') fs.mkdirSync(OUT, { recursive: true });
  await b.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: THEME }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const { t, u, i } of units) {
    const done = {}; t.units.slice(0, i).forEach(x => x.cards.forEach(c => { done[c.id] = { ok: true, d: T0 - 9 }; }));
    const st = { tracks: [t.id], done, days: { [T0 - 1]: 6 }, streak: { n: 3, last: T0 - 1 }, likes: {}, saved: {}, review: {}, mix: {}, reviewSeeded: 1, cr: 50, lang: LANG, firstSeen: T0 - 9, firstAns: T0 - 9, buddy: { mode: 'off', seen: {}, nameAsked: 1, firstTipDone: 1 } };
    await js('window.oldPage = 1'); await b.open(s.url + '/learn/manifest.webmanifest'); await b.until(`!window.oldPage && location.pathname.endsWith('webmanifest')`, 9000);
    await js(`localStorage.clear(); localStorage.setItem('kv-fonts', '1'); localStorage.setItem('kv-learn-feed', ${JSON.stringify(JSON.stringify(st))}); window.oldPage = 1`);
    await b.open(s.url + '/learn/daily/'); await b.until('!window.oldPage && window.KVLearn && KVLearn.ready && document.querySelector(".dcard[data-j]")', 15000); await sleep(200);
    /* all cards of the unit on the page: scroll until they are there */
    await js(`for (let n = 0; n < 25 && ![...document.querySelectorAll('.dcard[data-j] .pshare')].some(a => decodeURIComponent(a.href).includes('#card=${u.id}.${u.cards.length}')); n++) { window.scrollTo(0, document.body.scrollHeight); await new Promise(r => setTimeout(r, 60)); }`);
    const all = await js(`const U = ${JSON.stringify(u.cards)}, res = []; const wait = ms => new Promise(r => setTimeout(r, ms));
      const find = c => [...document.querySelectorAll('.dcard[data-j]')].find(s => { const a = s.querySelector('.pshare'); return a && decodeURIComponent(a.href).endsWith('#card=' + c.id); });
      if (${ANS}) for (const c of U) { const k = find(c); if (!k) continue; const o = [...k.querySelectorAll('.choice')], got = k.querySelector('[data-got]'), bug = k.querySelectorAll('.bugline');
          if (got) got.click(); else if (c.t === 'indent') { k.querySelectorAll('.iline').forEach((l, n) => { for (let x = 0; x < c.lines[n][0]; x += c.step) l.click(); }); k.querySelector('.mrun').click(); } else if (o.length) o.find(x => x.dataset.opt === ((window.KVLearn && document.documentElement.lang !== 'en' && window.KV_TE && KV_TE.cards[c.id] || {}).a || c.a)).click(); else if (bug.length) bug[c.bad].click();
          else if (c.t === 'cmd') { c.parts.forEach(w => { [...k.querySelectorAll('.ctray .cchip')].find(x => !x.disabled && x.textContent === w).click(); }); k.querySelector('.cmdrun').click(); }
          else { k.querySelector('[data-reveal]').click(); await wait(20); const again = k.querySelector('[data-reveal]'); if (again) again.click(); } await wait(20); }
      await wait(300);
      for (const c of U) { const k = find(c); if (!k) { res.push({ id: c.id, none: 1 }); continue; } const d = k.getBoundingClientRect(), E = [...k.querySelectorAll('*')];
        const wide = E.filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && e.clientWidth > 20).map(e => e.className + ' ' + e.scrollWidth + '>' + e.clientWidth), out = E.filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('.snippet, .editor, pre'); }).map(e => e.className || e.tagName), dres = k.querySelector('.dres');
        res.push({ id: c.id, x: d.left + scrollX, y: d.top + scrollY, w: d.width, h: d.height, wide, out: out.slice(0, 3), ok: k.className + ' | ' + (dres ? dres.className + ' ' + dres.innerText.slice(0, 60).replace(/\\n/g, ' ') : ''), txt: (k.innerText.match(/undefined|NaN|\\[object|\\{\\w+\\}/) || [''])[0] }); }
      return { page: document.documentElement.scrollWidth, res };`);
    if (all.page > +W) bad.push(u.id + ' the page is ' + all.page + ' px wide');
    for (const r of all.res) { if (r.none) { bad.push(r.id + ' not on the page'); continue; }
      if (r.txt) bad.push(r.id + ' shows ' + r.txt); if (r.out.length) bad.push(r.id + ' sticks out: ' + r.out.join()); if (r.wide.length) bad.push(r.id + ' scrolls sideways: ' + r.wide.slice(0, 2).join('; '));
      if (+ANS && !/answered/.test(r.ok)) bad.push(r.id + ' not answered: ' + r.ok); if (+ANS && /wrong|\bbad\b|not quite/i.test(r.ok) && !/solved-late/.test(r.ok)) bad.push(r.id + ' counted as wrong: ' + r.ok); tall.push([r.id, Math.round(r.h)]); }
    if (OUT !== '-') {      /* only the cards of this unit stay on the page; two pictures of five cards each (a longer picture repeats parts of the page) */
      const R = await js(`const U = ${JSON.stringify(u.cards.map(c => c.id))}, f = document.getElementById('feed'), K = U.map(id => [...document.querySelectorAll('.dcard[data-j]')].find(s => { const a = s.querySelector('.pshare'); return a && decodeURIComponent(a.href).endsWith('#card=' + id); }));
        K.forEach(k => { k.style.contentVisibility = 'visible'; }); f.replaceChildren(...K.filter(Boolean)); window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 200)); return K.map((k, i) => { const d = k.getBoundingClientRect(); return [U[i], d.top + scrollY, d.height]; });`);
      for (const part of [R.slice(0, 5), R.slice(5)]) { const top = part[0][1] - 4, l = part[part.length - 1], end = l[1] + l[2] + 6, p = await b.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 90, captureBeyondViewport: true, clip: { x: 0, y: top, width: +W, height: end - top, scale: 1 } });
        const n = part === R ? 0 : +part[0][0].split('.').pop(); fs.writeFileSync(path.join(OUT, u.id + '.' + n + '.jpg'), Buffer.from(p.result.data, 'base64')); fs.writeFileSync(path.join(OUT, u.id + '.' + n + '.json'), JSON.stringify(part.map(r => [+r[0].split('.').pop(), r[1] - top, r[2]]))); }
    }
  }
  console.log(tall.length + ' cards at ' + W + ' px, ' + THEME + ', ' + LANG + (+ANS ? ', answered' : '') + '; tallest: ' + tall.sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => x.join(' ')).join(', ') + (b.errors.length ? '\nERRORS ' + b.errors.join(' | ') : '')); console.log(bad.length ? bad.join('\n') : 'nothing sticks out, nothing scrolls sideways');
  await b.close(); await s.down(); process.exit(0);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
