/* Learn public pages test (about 15 seconds): "Try one question" on all skill pages, with and without its script, and the About block below the feed. Not published.
       node learn/_src/pages_test.js
   Run it after a change to skill_pages.py, skills_info.py, compose.py, common/try.js or the skill page part of learn.css (audit Batch 5, 23 Dec 2026). */
'use strict';
const { browser, site, report, sleep, REPO } = require('./test_browser.js');
const fs = require('fs'), path = require('path');
const slugs = fs.readdirSync(path.join(REPO, 'learn/skills'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);

(async () => {
  const r = report('pages_test.js'), check = r.check, s = await site().start(), b = await browser({ width: 320, height: 640 });
  const bad = { buttons: [], answer: [], wide: [], fold: [] };
  try {
    for (const g of slugs) {                                                       // 320 px is the narrowest phone we support
      await b.open(s.url + '/learn/skills/' + g + '/'); await b.until(`location.pathname.includes('/${g}/') && document.readyState !== 'loading' && document.querySelector('.sktry .choice')`, 5000);
      const v = await b.js(`
        const box = document.querySelector('.sktry'), all = [...box.querySelectorAll('.choice')], start = document.querySelector('.skgo').getAttribute('href');
        const shown = e => !!e && e.offsetHeight > 0, before = document.documentElement.scrollWidth - innerWidth;
        const okBefore = all.length === 4 && all.filter(x => x.kvOk).length === 1 && all.every(x => shown(x) && x.offsetHeight >= 44) && !shown(box.querySelector('details'));
        const wrong = all.find(x => !x.kvOk), right = all.find(x => x.kvOk); wrong.click(); right.click();
        const res = box.querySelector('.dres'), go = res.querySelector('a');
        const okAfter = box.querySelectorAll('.dres').length === 1 && wrong.classList.contains('wrong') && right.classList.contains('right') && all.every(x => x.disabled) && /Not quite/.test(res.textContent) &&
          shown(res.querySelector('.skwhy')) && go.getAttribute('href') === start && document.activeElement === res.querySelector('.verdict');
        return { okBefore, okAfter, wide: Math.max(before, document.documentElement.scrollWidth - innerWidth) };`);
      if (!v.okBefore) bad.buttons.push(g); if (!v.okAfter) bad.answer.push(g); if (v.wide > 0) bad.wide.push(g + ' +' + v.wide + ' px');
    }
    check('all ' + slugs.length + ' skill pages: four buttons, one right answer, the folded answer is gone', slugs.length > 10 && !bad.buttons.length, bad.buttons.join());
    check('a wrong tap: both are marked, the reason and the Start button come, nothing can be tapped twice', !bad.answer.length, bad.answer.join());
    check('nothing is wider than a 320 px phone', !bad.wide.length, bad.wide.join());
    await b.js(`const x = [...document.querySelectorAll('.sktry .choice')]`); await b.open(s.url + '/learn/skills/sql/'); await b.until(`document.querySelector('.sktry .choice')`);
    check('the right tap says Correct', await b.js(`[...document.querySelectorAll('.sktry .choice')].find(x => x.kvOk).click(); return /Correct/.test(document.querySelector('.dres .verdict').textContent) && !document.querySelector('.choice.wrong')`));

    s.missing.add('/learn/common/try.js');                                         // a phone without JavaScript, or the file did not arrive
    for (const g of slugs) {
      await b.open(s.url + '/learn/skills/' + g + '/?plain'); await b.until(`location.search === '?plain' && location.pathname.includes('/${g}/') && document.readyState === 'complete'`, 5000);
      if (!await b.js(`const d = document.querySelector('.sktry details'), li = document.querySelectorAll('.sktry .skopts li'); d.open = true; return li.length === 4 && li[0].offsetHeight > 0 && d.querySelector('.skans').offsetHeight > 0 && d.querySelector('.skwhy').offsetHeight > 0`)) bad.fold.push(g);
    }
    check('without the script: a list, and the answer unfolds', !bad.fold.length, bad.fold.join());

    await b.open(s.url + '/learn/daily/'); await b.until('window.KVLearn && KVLearn.ready');
    const about = `const d = document.querySelector('.dabout'), p = d.querySelector('.ab-en'), t = d.querySelector('.ab-te'); return [p.offsetHeight > 0, t.offsetHeight > 0, d.querySelectorAll('.ab-en a').length, d.getBoundingClientRect().top >= document.querySelector('#feed').getBoundingClientRect().bottom].join()`;
    check('the feed page: About below the feed, a link to every skill', await b.js(about) === 'true,false,' + slugs.length + ',true', await b.js(about));
    await b.js(`document.documentElement.classList.add('reels-mode')`);
    check('not in Reels mode', await b.js(`return document.querySelector('.dabout').offsetHeight === 0`));
    await b.open(s.url + '/learn/daily/?lang=te'); await b.until('window.KVLearn && KVLearn.ready');
    check('in Telugu: the Telugu text only', (await b.js(about)).startsWith('false,true,'), await b.js(about));
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 300));
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); await s.down(); }
  r.done();
})();
