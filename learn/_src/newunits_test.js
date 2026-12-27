/* Learn new-units test: what a learner keeps when we add units to a skill later (units with "since" in tracks.js; audit Batch 6). Not published.
       node learn/_src/newunits_test.js [folder] [part ...]      folder: "." or another copy of the site, to see the test fail where it should
                                                                 parts: order level fresh words (all, when none is named)
   Run it after every new unit, and after a change to the order of the feed, the challenges, the Path or how text becomes code on a card.
   The page's calendar stands 3 days after the newest unit, so the test also works in later years. */
'use strict';
const { browser, site, report, sleep, REPO } = require('./test_browser.js'), path = require('path');
const DIR = process.argv[2] && process.argv[2] !== '.' ? path.resolve(process.argv[2]) : REPO, ONLY = process.argv.slice(3), FEED = '/learn/daily/';
global.window = {}; require(path.join(DIR, 'learn/daily/tracks.js'));
const TRACKS = window.KV_TRACKS.tracks, dayOf = u => Date.parse(u.since) / 864e5, NEWEST = Math.max(...TRACKS.flatMap(t => t.units).filter(u => u.since).map(dayOf)), TODAY = NEWEST + 3;
/* a skill that got new units in Basic, and has old units in every level */
const T = TRACKS.find(t => t.units.some(u => u.since && u.level === 'b') && ['b', 'i', 'a'].every(l => t.units.some(u => !u.since && u.level === l)));
if (!T) { console.log('no skill has new units in Basic: nothing to test'); process.exit(1); }
const OLD = l => T.units.filter(u => !u.since && (!l || u.level === l)), NEW = l => T.units.filter(u => u.since && (!l || u.level === l));
const CLOCK = `(() => { const R = Date, off = ${TODAY} * 864e5 + 432e5 - R.now(); class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } } window.Date = D; })();`;

/* a learner who finished `units` (all cards, `ago` days ago) and `part` cards of the unit `then` */
function learner({ units = [], then = null, part = 0, ago = 30, ...more } = {}) {
  const done = {}; units.flatMap(u => u.cards).concat(then ? then.cards.slice(0, part) : []).forEach(c => { done[c.id] = { ok: true, d: TODAY - ago }; });
  return { tracks: [T.id], done, days: { [TODAY - ago]: 6, [TODAY - 1]: 6 }, streak: { n: 1, last: TODAY - 1 }, best: 3, likes: {}, saved: {}, review: {}, mix: {}, reviewSeeded: 1, cr: 500, lang: 'en', firstSeen: TODAY - ago, firstAns: TODAY - ago, buddy: { mode: 'off', seen: {}, nameAsked: 1, firstTipDone: 1 }, ...more };
}

(async () => {
  const r = report('newunits_test.js'), check = r.check, s = await site(DIR).start(), b = await browser({ limit: 80, width: 360, height: 640 }), js = b.js;
  await b.cdp('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
  const open = async (state, query = '') => {
    await js(`window.oldPage = 1`); await b.open(s.url + '/learn/manifest.webmanifest'); await b.until(`!window.oldPage && location.pathname.endsWith('manifest.webmanifest')`, 20000);
    await js(`localStorage.clear(); localStorage.setItem('kv-fonts', '1'); localStorage.setItem('kv-learn-feed', ${JSON.stringify(JSON.stringify(state))}); window.oldPage = 1`); await go(query);
  };
  const go = async query => {
    await js(`window.oldPage = 1`); await b.open(s.url + FEED + query);
    if (!await b.until('!window.oldPage && window.KVLearn && KVLearn.ready && document.querySelector("#feed > *")', 20000)) throw new Error('the page did not open: ' + FEED + query);
    await sleep(200);
  };
  const st = () => js(`return JSON.parse(localStorage.getItem('kv-learn-feed'))`), text = sel => js(`const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''`);
  const units = () => js(`return [...document.querySelectorAll('#feed .unithead')].map(e => e.querySelector('.uh-title').innerText)`);
  const all = async n => { for (let i = 0; i < 12 && (await units()).length < n; i++) { await js(`window.scrollTo(0, document.body.scrollHeight)`); await sleep(90); } return units(); };
  const chip = async l => { const i = 'bia'.indexOf(l); return js(`const c = [...document.querySelectorAll('.profile .chchip')].map(e => e.innerText.trim() + '|' + (e.getAttribute('href') || '')); return c[${i}] || ''`); };

  const PARTS = {
    /* what comes first in the feed */
    async order() {
      const a = OLD('a')[0], doneB = [...OLD('b'), ...OLD('i')];
      await open(learner({ units: doneB, then: a, part: 2 })); let u = await all(2);
      check('someone in the middle of a unit finishes it first, then comes the first new unit', u[0] === a.title && u[1] === NEW('b')[0].title, u.slice(0, 3).join(' / '));
      await open(learner({ units: doneB })); u = await all(2);
      check('someone between two units gets the new units in teaching order', u[0] === NEW('b')[0].title, u.slice(0, 2).join(' / '));
      await open(learner({ units: OLD('b').slice(0, 1), then: OLD('b')[1], part: 2, ago: 1 })); u = await all(2);
      check('a beginner goes on in the normal order', u[0] === OLD('b')[1].title, u.slice(0, 2).join(' / '));
    },
    /* a level that was finished stays finished: challenge, badge, interview level */
    async level() {
      const doneB = [...OLD('b'), ...OLD('i')];
      await open(learner({ units: doneB }), '?profile=1');
      check('the challenge of a finished level stays open', /challenge=/.test(await chip('b')) && !/🔒/.test(await chip('b')), await chip('b'));
      check('a level that was not finished stays locked', /🔒/.test(await chip('a')), await chip('a'));
      check('the badge "Basic complete" stays', await js(`return [...document.querySelectorAll('.pfbadges li')].some(e => e.className === 'on' && /Basic complete/.test(e.innerText))`));
      await go(`?challenge=${T.id}-b`); check('the challenge page opens', !/locked/i.test(await text('.chalpage h2')) && !!(await js(`return !!document.querySelector('[data-chstart]')`)), await text('.chalpage h2'));
      const mine = new Set(OLD('b').map(u => u.id)), seen = []; await js(`document.querySelector('[data-chstart]').click()`); await sleep(120);
      for (let i = 0; i < 10; i++) seen.push(await js(`const p = document.querySelector('.chalpage'), o = [...p.querySelectorAll('.choice')], t = o.map(x => x.dataset.opt).sort().join('\\u0001'); if (!o.length) return ''; o[0].click(); await new Promise(r => setTimeout(r, 50)); const n = p.querySelector('[data-chnext]'); if (n) n.click(); await new Promise(r => setTimeout(r, 40)); return t`));
      const home = q => T.units.filter(u => u.cards.some(c => c.a && c.w && [c.a, ...c.w].sort().join('\u0001') === q)).map(u => u.id);
      check('it asks only from the units the learner has finished', seen.length === 10 && seen.every(q => home(q).some(id => mine.has(id))), seen.length + ' questions, not from there: ' + seen.filter(q => !home(q).some(id => mine.has(id))).length);
      const before = learner({ units: doneB }); before.chal = { [T.id + '-b']: { tries: 2, seen: 1, best: { s: 9, ms: 90000, d: TODAY - 20, t: 1 } } };
      await open(before, '?profile=1'); check('a won medal stays', /9\/10/.test(await chip('b')), await chip('b'));
      const half = learner({ units: OLD('b').slice(0, -1) }); await open(half, '?profile=1'); check('someone who had one unit left did not finish the level', /🔒/.test(await chip('b')), await chip('b'));
      await open(learner({ units: doneB }), `?interview=${T.id}`); const lv = await js(`await new Promise(r => setTimeout(r, 400)); return [...document.querySelectorAll('.ivpage [aria-pressed="true"], .ivpage [aria-checked="true"], .ivpage input:checked')].map(e => (e.innerText || e.parentNode.innerText || '').trim()).join(' | ')`);
      check('Interview Prep does not fall back to Basic', /Advanced/.test(lv) && !/Basic/.test(lv), lv);
    },
    /* the word "new", and a learner who starts today */
    async fresh() {
      const tags = () => js(`const d = document.querySelector('[data-trow="${T.id}"] details'); d.open = true; await new Promise(r => setTimeout(r, 120)); return [...d.querySelectorAll('.p-new .pt')].map(e => e.textContent.trim())`), added = () => js(`return [...document.querySelectorAll('#feed .unithead')].map(e => (e.querySelector('.uh-new') || {}).innerText || '')`);
      await open(learner({ units: [...OLD('b'), ...OLD('i')], then: OLD('a')[0], part: 2 })); const mine = await tags();
      check('the Path says "new" at the new units, for someone who had begun the skill before', mine.length === NEW().length && NEW().every(u => mine.includes(u.title)), mine.join(' / '));
      await all(3); const l = await added(); check('the first card of a new unit says when we added it', l.length > 1 && !l[0] && l.slice(1, 3).every(x => /We added this unit to Basic on \d+\s\w{3}\s\d{4}\./.test(x)), l.slice(0, 3).join(' / '));
      const row = async () => (await text(`[data-trow="${T.id}"] .tr-txt`)).replace(/\u00a0/g, ' '); await open(learner({ units: OLD() })); const r1 = await row();
      check('a skill that was finished goes on, and says how many units are new', r1.includes(NEW('b')[0].title) && r1.includes(`${OLD().length} of ${T.units.length} done · ${NEW().length} new`), r1);
      await open(learner({ units: OLD(), then: NEW('b')[0], part: 1 })); const r2 = await row(), t3 = await tags();
      check('a new unit that was begun is not called new any more', r2.includes(`· ${NEW().length - 1} new`) && !t3.includes(NEW('b')[0].title), r2);
      const n = learner({ units: OLD('b').slice(0, 1), ago: 1 }); await open(n); const t2 = await tags(); await all(3);
      check('nothing about "new" for someone who began the skill after that', t2.length === 0 && (await added()).every(x => !x) && !/new/.test(await row()), t2.join(' / '));
      await open(learner({ units: OLD('b'), ago: 1 }), '?profile=1');
      check('a new learner finishes all units for the challenge, also the new ones', /🔒/.test(await chip('b')), await chip('b'));
    },
    /* text on cards: code looks like code, and an option like -f stays in one piece */
    async words() {
      const O = TRACKS.flatMap(t => t.units.flatMap(u => u.cards)).find(c => c.t === 'order' && c.items.some(x => /`/.test(x)));
      await open(learner({ units: [] }), '#card=' + O.id); await b.until(`document.querySelector('.ord')`);
      check('"Put in order" shows commands as code, without backticks', await js(`const l = [...document.querySelectorAll('#feed .ord')]; return l.length >= 3 && l.some(e => e.querySelector('code')) && !l.some(e => /\`/.test(e.innerText))`), O.id);
      const C = TRACKS.flatMap(t => t.units.flatMap(u => u.cards)).filter(c => c.why && /`[^`]* -\w/.test(c.why) && c.w).slice(0, 1)[0];
      await open(learner({ units: [] }), '#card=' + C.id); await b.until(`document.querySelector('.choice')`); await js(`document.querySelector('#feed .dcard[data-j] .choice').click()`); await sleep(150);
      check('an option like -f never breaks after its "-"', await js(`const l = [...document.querySelectorAll('#feed .dcard[data-j] .dres .nb')]; return l.length > 0 && l.every(e => getComputedStyle(e).whiteSpace.startsWith('nowrap') || getComputedStyle(e).textWrapMode === 'nowrap') && l.every(e => e.getClientRects().length === 1)`), C.id);
      const B = TRACKS.flatMap(t => t.units.flatMap(u => u.cards)).find(c => { if (c.t !== 'bug' || !c.fix) return 0; const a = c.code[c.bad]; let p = 0; while (a[p] === c.fix[p]) p++; return /\d/.test(a[p - 1] || '') && /\d/.test(a[p] || ''); });
      await open(learner({ units: [] }), '#card=' + B.id); await b.until(`document.querySelector('.bugline')`); await js(`document.querySelectorAll('#feed .bugline')[${B.bad}].click()`); await sleep(150);
      const cut = await js(`return [...document.querySelectorAll('#feed .bugdiff .dline')].map(l => { const m = l.querySelector('mark'), t = l.innerText, i = t.indexOf(m.innerText); return m.innerText + (/\\d\\d/.test(t[i - 1] + t[i]) || /\\d\\d/.test(t[i + m.innerText.length - 1] + t[i + m.innerText.length]) ? ' (cut)' : ''); }).join(' -> ')`);
      check('"What changed" never cuts a number in two', !!cut && !/cut/.test(cut), B.id + ' ' + cut);
      check('the code font shows >= as two signs, and 0 is not a small o', await js(`const c = document.querySelector('#feed .snippet, #feed code'); return !/Cascadia Code/.test(getComputedStyle(c).fontFamily) && /lining|normal/.test(getComputedStyle(document.querySelector('#feed .dres p')).fontVariantNumeric)`));
    }
  };
  for (const p of Object.keys(PARTS)) if (!ONLY.length || ONLY.includes(p)) await PARTS[p]();
  check('no error on any page', b.errors.length === 0, b.errors.join(' | '));
  await b.close(); await s.down(); r.done();
})().catch(e => { console.error('FAILED ' + e.message); process.exit(1); });
