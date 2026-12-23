/* Learn tap test: real finger taps on a phone-sized page, in normal and Reels mode (about 25 seconds). Not published.
       node learn/_src/tap_test.js                              tests this folder (it starts its own small web server)
       node learn/_src/tap_test.js https://kramavriddhi.com     tests the live site
   Use it when the browser pane is hidden: a hidden page does not animate, so timings from it are wrong. Exit code 1 when a check fails. */
'use strict';
const { browser, site, report, sleep } = require('./test_browser.js');

(async () => {
  const s = process.argv[2] ? null : await site().start(), BASE = s ? s.url : process.argv[2].replace(/\/$/, ''), r = report('tap_test.js'), check = r.check, b = await browser(), js = b.js;
  const open = async reels => {                                                     /* a new Python learner, straight in the feed */
    const state = { tracks: ['py'], done: {}, likes: {}, saved: {}, streak: { n: 0, last: 0 }, best: 0, days: {}, reviewSeeded: 1, cr: 10, lang: 'en', reels };
    await b.open(BASE + '/learn/manifest.webmanifest'); await sleep(500);
    await js(`localStorage.clear(); localStorage.setItem('kv-learn-feed', ${JSON.stringify(JSON.stringify(state))});`);
    await b.open(BASE + '/learn/daily/?cb=' + Date.now());
    await b.until(`document.querySelector('#c-4') && KVLearn.ready`, 15000); await sleep(400);
  };
  const times = [];
  try {
    for (const reels of [false, true]) {
      const mode = reels ? 'Reels mode' : 'normal mode';
      await open(reels);
      await js(`document.getElementById('c-2').scrollIntoView({ block: 'start' })`); await sleep(300);
      await b.tap(await b.mid('#c-2 .choice')); await sleep(700);
      check(mode + ', a tap answers', await js(`return document.getElementById('c-2').classList.contains('answered')`));
      check(mode + ', no focus ring after a tap', await js(`return !document.querySelector(':focus-visible')`));

      await js(`document.querySelector('#c-2 [data-next]').scrollIntoView({ block: 'center' })`); await sleep(500);
      await js(`window.moves = []; document.addEventListener('click', () => { const t0 = performance.now(), el = document.getElementById('c-3'); let last = null;
        (function look() { const y = Math.round(el.getBoundingClientRect().top); if (y !== last) { moves.push([Math.round(performance.now() - t0), y]); last = y; }
          if (performance.now() - t0 < 1200) requestAnimationFrame(look); })(); }, { once: true, capture: true });`);
      await b.tap(await b.mid('#c-2 [data-next]')); await sleep(1300);
      const [ms, top] = await js(`return moves[moves.length - 1]`), want = await js(`return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)`);
      check(mode + ', Next slides to the next card', Math.abs(top - want) < 2, 'card at ' + top + ' px (wanted ' + want + ')'); times.push(ms);

      await b.tap(await b.mid('#c-3 .choice')); await sleep(700);
      await js(`document.querySelector('#c-3 [data-next]').scrollIntoView({ block: 'center' })`); await sleep(500);
      const goal = await js(`const s = document.getElementById('c-4'), b = s.querySelector('.choice, .bugline, .ord').getBoundingClientRect();
        return { x: b.left + b.width / 2, y: b.top - s.getBoundingClientRect().top + ${want} + b.height / 2 };`);      /* where its first answer will be */
      await b.tap(await b.mid('#c-3 [data-next]')); await sleep(300); await b.tap(goal); await sleep(600);
      check(mode + ', an answer tapped 0.3 s after Next counts', await js(`const s = document.getElementById('c-4'); return s.classList.contains('answered') || !!s.querySelector('.picked')`));
    }
    /* a far jump over cards that were never on screen (their height is only a guess until then): it must end exactly at the checkpoint */
    /* the slide is 250 ms. A slow moment of this invisible browser only adds time, so the fastest slide counts; the browser's own smooth scroll needs 420 or more */
    check('the slide is quick', Math.min(...times) < 380, times.join(' and ') + ' ms');
    const place = `return Math.round(document.querySelector('.check-type').closest('.dcard').getBoundingClientRect().top)`;
    const rest = async code => { let same = 0, last = null; for (const end = Date.now() + 6000; same < 4 && Date.now() < end; await sleep(100)) { const y = await js(code); same = y === last ? same + 1 : 0; last = y; } return last; };   /* waits until nothing moves */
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

    await open(false); await js(`const c = document.getElementById('c-2'); c.scrollIntoView({ block: 'start' }); c.querySelector('.choice').click()`); await sleep(900);
    await js(`document.querySelector('#c-2 [data-next]').scrollIntoView({ block: 'center' })`); await sleep(400);
    await js(`document.addEventListener('click', () => { const f = () => { const k = document.getElementById('c-3').getBoundingClientRect().top; if (k < 500) { window.y1 = scrollY; document.dispatchEvent(new PointerEvent('pointerdown', { width: 20, height: 20, pressure: 1, pointerType: 'touch' })); } else requestAnimationFrame(f); }; f(); }, { once: true, capture: true })`);
    await b.tap(await b.mid('#c-2 [data-next]')); await b.until('window.y1 !== undefined', 5000); await sleep(400);
    const [y1, y2, end] = await js(`return [Math.round(window.y1), Math.round(scrollY), Math.round(document.getElementById('c-3').getBoundingClientRect().top)]`);
    await sleep(500);
    check('a finger stops the slide', y1 !== null && Math.abs(y2 - y1) < 3 && end - 64 > 20, 'moved ' + Math.abs(y2 - y1) + ' px after the touch, ' + (end - 64) + ' px before the end');
    check('cards snap again afterwards', await js(`return document.documentElement.style.scrollSnapType === ''`));
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 300));
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); if (s) await s.down(); }
  r.done();
})();
