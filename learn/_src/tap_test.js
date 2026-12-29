/* Learn tap test: real finger taps on a phone-sized page, in normal and Reels mode (about a minute). Not published.
       node learn/_src/tap_test.js                              tests this folder (it starts its own small web server)
       node learn/_src/tap_test.js https://kramavriddhi.com     tests the live site
   Use it when the browser pane is hidden: a hidden page does not animate, so timings from it are wrong. Exit code 1 when a check fails. */
'use strict';
const { browser, site, report, sleep } = require('./test_browser.js');

(async () => {
  const s = process.argv[2] ? null : await site().start(), BASE = s ? s.url : process.argv[2].replace(/\/$/, ''), r = report('tap_test.js'), check = r.check, b = await browser({ limit: 115 }), js = b.js;
  const open = async reels => {                                                     /* a new Python learner, straight in the feed */
    const state = { tracks: ['py'], done: {}, likes: {}, saved: {}, streak: { n: 0, last: 0 }, best: 0, days: {}, reviewSeeded: 1, cr: 10, lang: 'en', reels };
    await b.open(BASE + '/learn/manifest.webmanifest'); await sleep(500);
    await js(`localStorage.clear(); localStorage.setItem('kv-learn-feed', ${JSON.stringify(JSON.stringify(state))});`);
    await b.open(BASE + '/learn/daily/?cb=' + Date.now());
    await b.until(`document.querySelector('#c-4') && KVLearn.ready`, 15000); await sleep(400);
  };
  const rest = async code => { let same = 0, last = null; for (const end = Date.now() + 6000; same < 4 && Date.now() < end; await sleep(100)) { const y = await js(code); same = y === last ? same + 1 : 0; last = y; } return last; };   /* waits until nothing moves */
  const times = [];
  /* the slide from card 2 to card 3, measured in the page: [milliseconds until the last movement, where the card then stands] */
  const slide = async () => {
    await js(`document.querySelector('#c-2 [data-next]').scrollIntoView({ block: 'center' })`); await sleep(500);
    await js(`window.moves = []; document.addEventListener('click', () => { const t0 = performance.now(), el = document.getElementById('c-3'); let last = null;
      (function look() { const y = Math.round(el.getBoundingClientRect().top); if (y !== last) { moves.push([Math.round(performance.now() - t0), y]); last = y; }
        if (performance.now() - t0 < 1200) requestAnimationFrame(look); })(); }, { once: true, capture: true });`);
    await b.tap(await b.mid('#c-2 [data-next]')); await sleep(1300);
    return js(`return moves[moves.length - 1]`);
  };
  try {
    for (const reels of [false, true]) {
      const mode = reels ? 'Reels mode' : 'normal mode';
      await open(reels);
      await js(`document.getElementById('c-2').scrollIntoView({ block: 'start' })`); await sleep(300);
      await b.tap(await b.mid('#c-2 .choice')); await sleep(700);
      check(mode + ', a tap answers', await js(`return document.getElementById('c-2').classList.contains('answered')`));
      check(mode + ', no focus ring after a tap', await js(`return !document.querySelector(':focus-visible')`));

      const [ms, top] = await slide(), want = await js(`return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)`);
      check(mode + ', Next slides to the next card', Math.abs(top - want) < 2, 'card at ' + top + ' px (wanted ' + want + ')'); times.push(ms);

      /* card 3 is answered and its Next button is in the middle of the screen */
      const atNext = async () => {
        await open(reels); await js(`const c = document.getElementById('c-3'); c.scrollIntoView({ block: 'start' }); c.querySelector('.choice').click()`); await sleep(800);
        await js(`document.querySelector('#c-3 [data-next]').scrollIntoView({ block: 'center' })`); await sleep(500);
      };
      const card4 = async () => { const top = await rest(`return Math.round(document.getElementById('c-4').getBoundingClientRect().top)`);
        return js(`const s = document.getElementById('c-4'); return { top: ${top}, picked: s.classList.contains('answered') || !!s.querySelector('.picked') }`); };
      const ANSWER = `document.getElementById('c-4').querySelector('.choice, .bugline, .ord')`, OFF = `Math.round(Math.abs(document.getElementById('c-4').getBoundingClientRect().top - ${want}))`;

      let q = {};                          /* off: how far the page still had to go at the second tap. When this browser was too slow or too quick, try again */
      for (let i = 0; i < 4 && !(q.off <= 8); i++) {
        await atNext(); const goal = await js(`const b = ${ANSWER}.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top - document.getElementById('c-4').getBoundingClientRect().top + ${want} + b.height / 2 };`);
        await js(`document.addEventListener('click', () => document.addEventListener('pointerdown', () => { window.off = ${OFF}; }, { once: true, capture: true }), { once: true, capture: true })`);
        await b.tap(await b.mid('#c-3 [data-next]')); await sleep(300); await b.tap(goal); await sleep(700);
        q = { off: await js('return window.off'), ...await card4() };
      }
      check(mode + ', an answer tapped 0.3 s after Next counts', q.off <= 8 && q.picked, 'the page was ' + q.off + ' px from its place');

      let d = {};                          /* the second tap of a double tap comes while the page moves, and an answer is just passing under the finger */
      for (let i = 0; i < 4 && !(d.off > 8); i++) {
        await atNext(); await js(`document.addEventListener('click', () => { (function look() { const off = ${OFF}; if (off > 450) return requestAnimationFrame(look);
          window.off = off; const a = ${ANSWER}; a.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); a.click(); })(); }, { once: true, capture: true })`);
        await b.tap(await b.mid('#c-3 [data-next]')); await b.until('window.off !== undefined', 5000); await sleep(700);
        d = { off: await js('return window.off'), ...await card4() };
      }
      check(mode + ', a tap on the moving page answers nothing and the slide goes on', d.off > 8 && !d.picked && Math.abs(d.top - want) < 2,
        (d.picked ? 'it picked an answer' : 'nothing picked') + ' ' + d.off + ' px before the end, card at ' + d.top + ' px (wanted ' + want + ')');
    }
    /* the slide is 250 ms. A slow moment of this computer only adds time, so the fastest slide counts, and a slow one is measured again; the browser's own smooth scroll needs 420 or more */
    for (let i = 0; i < 4 && Math.min(...times) >= 380; i++) { await open(i % 2 > 0); await js(`document.querySelector('#c-2 .choice').click()`); await sleep(700); times.push((await slide())[0]); }
    check('the slide is quick', Math.min(...times) < 380, times.join(', ') + ' ms');

    /* a far jump over cards that were never on screen (their height is only a guess until then): it must end exactly at the checkpoint */
    const place = `return Math.round(document.querySelector('.check-type').closest('.dcard').getBoundingClientRect().top)`;
    for (const reels of [false, true]) {
      await open(reels); await js(`document.querySelector('.unithead').scrollIntoView({ block: 'start' })`); await sleep(400);
      const y0 = await js(`return scrollY`), want = reels ? 58 : 64;
      await b.tap(await b.mid('[data-testout]')); await b.until(`scrollY > ${y0} + 1500`, 6000);
      const far = await rest(place);
      check((reels ? 'Reels' : 'normal') + ' mode, a far jump ends at the card', Math.abs(far - want) < 3, 'card at ' + far + ' px (wanted ' + want + ')');
      for (const to of [!reels, reels]) {                                          /* the Reels button there: the learner stays on the same card */
        await b.tap(await b.mid('#pill [data-reels]')); await sleep(250); const y = await rest(place), goal = to ? 58 : 64;
        check('  Reels mode ' + (to ? 'on' : 'off') + ' keeps the card', Math.abs(y - goal) < 3 && await js(`return document.documentElement.classList.contains('reels-mode')`) === to, 'card at ' + y + ' px (wanted ' + goal + ')');
      }
    }

    /* a finger touches the page during the slide: it must stand still. 0.4 s later snapping is on again and the browser may settle on the card, so only
       the time before that counts. If this browser was so slow that the slide had already ended at the touch, try again */
    let f = {};
    for (let i = 0; i < 4 && !(f.left > 20); i++) {
      await open(false); await js(`const c = document.getElementById('c-2'); c.scrollIntoView({ block: 'start' }); c.querySelector('.choice').click()`); await sleep(900);
      await js(`document.querySelector('#c-2 [data-next]').scrollIntoView({ block: 'center' })`); await sleep(400);
      await js(`window.f = null; document.addEventListener('click', () => { const top = () => document.getElementById('c-3').getBoundingClientRect().top; let t1 = 0, y1;
        (function look() {
          if (!t1 && top() < 500) { t1 = performance.now(); y1 = scrollY; window.f = { left: Math.round(top() - 64), moved: 0, frames: 0 }; document.dispatchEvent(new PointerEvent('pointerdown', { width: 20, height: 20, pressure: 1, pointerType: 'touch' })); }
          else if (t1 && performance.now() - t1 < 380) { f.moved = Math.max(f.moved, Math.round(Math.abs(scrollY - y1))); f.frames++; }
          if (!t1 || performance.now() - t1 < 380) requestAnimationFrame(look);
        })(); }, { once: true, capture: true })`);
      await b.tap(await b.mid('#c-2 [data-next]')); await b.until('window.f', 5000); await sleep(900); f = await js('return window.f || {}');
    }
    check('a finger stops the slide', f.left > 20 && f.moved < 3 && f.frames > 2, 'moved ' + f.moved + ' px in the ' + f.frames + ' frames after the touch, ' + f.left + ' px before the end');
    check('cards snap again afterwards', await js(`return document.documentElement.style.scrollSnapType === ''`));
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 300));
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); if (s) await s.down(); }
  r.done();
})();
