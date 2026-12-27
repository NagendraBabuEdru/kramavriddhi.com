/* Learn habit test: the daily goal, streak shields, welcome back, a new day while the app stays open, mixed practice (about half a minute). Not published.
       node learn/_src/habit_test.js [folder] [part ...]      folder: "." or another copy of the site, to see the test fail where it should
                                                              parts: goal shields back newday mixed telugu (all, when none is named)
   Run it after every change to goals, streaks, reviews or the place where the feed opens (audit Batch 5, 23 Dec 2026).
   The page gets a calendar of its own, which the test moves by days, so a week of learning takes seconds. */
'use strict';
const { browser, site, report, sleep, REPO } = require('./test_browser.js'), path = require('path');
const DIR = process.argv[2] && process.argv[2] !== '.' ? path.resolve(process.argv[2]) : REPO, ONLY = process.argv.slice(3), FEED = '/learn/daily/';
global.window = {}; require(path.join(DIR, 'learn/daily/tracks.js'));
const PY = window.KV_TRACKS.tracks.find(t => t.id === 'py'), now = new Date(), T0 = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);

const CLOCK = `(() => { const R = Date, off = () => { try { return +(localStorage.getItem('test-days') || 0) * 864e5; } catch (e) { return 0; } };
  class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off()); } static now() { return R.now() + off(); } }
  window.Date = D; try { if (localStorage.getItem('test-first')) Math.random = () => 0; } catch (e) { /* a page without storage */ } })();`;

/* a Python learner: `units` finished and `part` cards of the next one, all `ago` days before today; the last goal day was `last` days ago */
function learner({ units = 1, part = 0, ago = 10, last = 1, streak = 0, ...more } = {}) {
  const done = {}; PY.units.slice(0, units).flatMap(u => u.cards).concat(part ? PY.units[units].cards.slice(0, part) : []).forEach(c => { done[c.id] = { ok: true, d: T0 - ago }; });
  return { tracks: ['py'], done, days: { [T0 - last]: 6 }, streak: { n: streak, last: T0 - last }, best: streak, likes: {}, saved: {}, review: {}, reviewSeeded: 1, cr: 500, lang: 'en', firstSeen: T0 - 30, firstAns: T0 - 30, ...more };
}

(async () => {
  const r = report('habit_test.js'), check = r.check, s = await site(DIR).start(), b = await browser({ limit: 110 }), js = b.js;
  await b.cdp('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
  const go = async (query = '') => {
    await js(`window.oldPage = ${query[0] === '#' ? 0 : 1}`); await b.open(s.url + FEED + query);                 /* a #card link stays in the same page */
    if (!await b.until('!window.oldPage && window.KVLearn && KVLearn.ready && document.querySelector("#feed .dcard")', 20000)) throw new Error('the page did not open: ' + FEED + query);
    await sleep(170);
    const odd = await js(`return (document.getElementById('feed').innerText.match(/\\{\\w+\\}|undefined|NaN/) || [''])[0]`); if (odd) check('no unfinished text on the page', false, odd + ' at ' + query); };
  const use = async (state, query, extra = {}) => {
    await js(`window.oldPage = 1`); await b.open(s.url + '/learn/manifest.webmanifest'); await b.until(`!window.oldPage && location.pathname.endsWith('manifest.webmanifest')`, 20000);
    await js(`localStorage.clear(); const x = ${JSON.stringify({ 'kv-fonts': '1', 'kv-learn-feed': JSON.stringify(state), ...extra })}; for (const k in x) localStorage.setItem(k, x[k]);`); await go(query);
  };
  const st = () => js(`return JSON.parse(localStorage.getItem('kv-learn-feed'))`);
  const text = sel => js(`const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.innerText.replace(/\\s+/g, ' ') : ''`);
  const tap = sel => js(`document.querySelector(${JSON.stringify(sel)}).click()`);
  const later = days => js(`localStorage.setItem('test-days', ${days})`);
  const answer = async (ok = true, sel = '.dcard[data-j]:not(.answered)') => {                            /* answers the first card that fits; returns its id */
    const id = await js(`const s = document.querySelector(${JSON.stringify(sel)}); if (!s) return ''; s.id = s.id || 'x'; window.lastCard = s;
      const id = /#card=([\\w.]+)/.exec(decodeURIComponent(s.querySelector('.pshare').href))[1]; let c; KV_TRACKS.tracks.forEach(t => t.units.forEach(u => u.cards.forEach(x => { if (x.id === id) c = x; })));
      const o = [...s.querySelectorAll('.choice')], l = s.querySelectorAll('.bugline:not(.iline)'), got = s.querySelector('[data-got]');
      if (got) got.click(); else if (o.length) o.find(x => (x.dataset.opt === c.a) === ${ok}).click(); else if (c.t === 'bug' && l.length) l[${ok} ? c.bad : c.bad ? 0 : 1].click(); else { s.querySelector('[data-reveal]').click(); s.querySelector('[data-reveal]').click(); }
      return id`);
    if (id && !await b.until(`lastCard.classList.contains('answered')`, 1500)) { if (!ok) await js(`const l = [...lastCard.querySelectorAll('.bugline:not(:disabled)')]; if (l[0]) l[0].click()`); }
    return id;
  };
  const many = async (n, ok) => { for (let i = 0; i < n; i++) await answer(ok); };
  const topIs = sel => js(`const want = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, e = document.querySelector(${JSON.stringify(sel)}); return !!e && Math.abs(e.getBoundingClientRect().top - want) < 4`);
  const segments = () => js(`return [document.querySelectorAll('.isegs i').length, document.querySelectorAll('.isegs i.ok').length].join('/')`);
  const PARTS = {
    /* the daily goal */
    goal: async () => {
      let x, t;
      await use(learner({ units: 0, days: {}, streak: 0, streakLast: 0 })); await many(5);
      check('goal 6: not reached after 5 cards', !await text('#c-goal') && (await st()).streak.n === 0 && await segments() === '6/5', await segments());
      const cr = (await st()).cr; await many(1); x = await st(); t = await text('#c-goal');
      check('goal 6: reached with the 6th card, streak 1, +5 credits', x.streak.n === 1 && x.streak.last === T0 && x.cr - cr >= 5 && /Today · 6 of 6 cards/i.test(t), t.slice(0, 60));
      check('the first goal day explains the shield, once', /You have 1 shield/.test(t) && x.shSeen === 1);
      check('the reminder is the main button, three buttons in all', /Daily reminder/.test(await text('#c-goal .btn.go')) && await js(`return document.querySelectorAll('#c-goal .btn').length`) === 3);

      const says = n => js(`KVBuddy.say('test${n}', 'Test message ${n}', { prio: 1, own: true })`), bubble = `document.querySelector('.bbubble:not([hidden])')`;
      await says(1); const first = await b.until(bubble, 9000); await js(`document.getElementById('c-goal').scrollIntoView({ block: 'start' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`); await says(2); await sleep(2700);      /* the learner taps Next just when Chiku speaks */
      const quiet = await js(`const r = document.getElementById('c-goal').getBoundingClientRect(); return ${bubble} ? ${bubble}.innerText + ' over a card at ' + Math.round(r.top) + ' to ' + Math.round(r.bottom) : 'nothing'`); await js(`document.getElementById('c-goal').nextElementSibling.nextElementSibling.scrollIntoView({ block: 'start' })`);
      check('Chiku does not cover the goal card, and speaks after it', first && quiet === 'nothing' && await b.until(bubble, 9000), first + ', ' + quiet);

      await use(learner({ streak: 4, days: { [T0 - 1]: 6, [T0]: 3 } }), '?profile=1'); const cr3 = (await st()).cr; await tap('[data-goal="3"]'); x = await st();
      check('goal 3 chosen after 3 cards counts at once', x.goal === 3 && x.streak.n === 5 && x.cr === cr3 + 3 && /Goal done for today · 🔥 5/.test(await text('.goalnote')), await text('.goalnote'));
      check('the profile shows the choice and the shield', await js(`return document.querySelector('[data-goal="3"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('[data-goal][aria-pressed="true"]').length === 1`) && /1 shield ready/.test(await text('.pfstats + .shline')) && await segments() === '3/3');
      await tap('[data-goal="1"]'); await tap('[data-goal="6"]'); x = await st();
      check('changing it again does not count the day twice', x.streak.n === 5 && x.cr === cr3 + 3 && x.goal === undefined && await segments() === '6/3', await segments());
      await go(); await many(3); x = await st();
      check('one bonus a day: nothing more at 6 cards', x.streak.n === 5 && x.days[T0] === 6 && !await text('#c-goal'));

      await use(learner({ units: 2, streak: 2, days: { [T0 - 1]: 6, [T0]: 5 } }), '', { 'test-first': '1' }); await b.until(`document.querySelector('.gamebreak [data-gbstart]')`);
      await tap('.gamebreak [data-gbstart]'); for (let i = 0; i < 3; i++) { await js(`document.querySelector('.gbplay .choice:not(:disabled)').click()`); await b.until(i < 2 ? `document.querySelector('.gbplay .choice:not(:disabled)')` : `document.querySelector('.gbplay .verdict')`, 4000); }
      x = await st(); check('a game can reach the goal: the streak grows and the card stands right after it', x.streak.n === 3 && await js(`return !!document.querySelector('.gamebreak + #c-goal')`), 'streak ' + x.streak.n);

    },
    /* streak shields */
    shields: async () => {
      let x, t;
      await use(learner({ units: 1, part: 3, last: 2, streak: 8 })); x = await st(); t = await text('.backstrip');
      check('one missed day: a shield keeps the streak and the strip says so', x.streak.n === 8 && x.streak.last === T0 - 1 && x.shield === 0 && /A shield kept your 8-day streak/.test(t), t);
      await go(); check('opening again uses nothing more', (await st()).shield === 0 && (await st()).streak.n === 8);
      await tap('[data-goal="1"]'); await many(1); x = await st(); check('and the streak goes on', x.streak.n === 9 && x.best === 9);
      await go('?profile=1'); check('no shield left: the profile says how to get one', /every 7 days in a row/.test(await text('.pfstats + .shline')));

      await use(learner({ last: 3, streak: 8, goal: 1 })); x = await st(); t = await text('.backstrip');
      check('two missed days, one shield: the streak ends and the shield stays', !x.shUsed && x.shield === undefined && /Welcome back/.test(t) && !/shield/i.test(t));
      await many(1); x = await st(); t = await text('#c-goal'); check('a kind new start', x.streak.n === 1 && x.best === 8 && /New start today. Your best is 8 days/.test(t) && !/lost|broke/i.test(t));
      await use(learner({ last: 3, streak: 8, shield: 2 })); check('two missed days, two shields', (await st()).streak.last === T0 - 1 && (await st()).shield === 0 && /2 shields kept your 8-day streak/.test(await text('.backstrip')));
      await use(learner({ streak: 6, goal: 1, shSeen: 1 })); await many(1); x = await st(); check('7 days in a row: a new shield', x.streak.n === 7 && x.shield === 2 && /New shield earned/.test(await text('#c-goal')));
      await use(learner({ streak: 13, goal: 1, shSeen: 1, shield: 2 })); await many(1); x = await st(); check('never more than two', x.streak.n === 14 && x.shield === 2 && !/shield/i.test(await text('#c-goal')));
      await use(learner({ last: -1, streak: 5, goal: 1 })); await many(1); x = await st(); check('the date went back a day: nothing is lost, nothing counts twice', x.streak.n === 5 && x.streak.last === T0 + 1 && x.shield === undefined);
      await use(learner({ last: -300, streak: 5, goal: 1 })); await many(1); x = await st(); check('the clock was far ahead before: the streak goes on', x.streak.n === 6 && x.streak.last === T0);

    },
    /* coming back */
    back: async () => {
      await use(learner({ units: 1, part: 3, ago: 1 }));
      check('the next day: opens at the first card that is not done, no strip', await topIs('.dcard[data-j="0"]') && !await text('.backstrip') && /4\/\d/.test(await text('.dcard[data-j="0"] .dcount')), await text('.dcard[data-j="0"] .dcount'));
      check('the header above says the unit goes on', /Continue unit/i.test(await text('.unithead')));
      await many(2); await js(`scrollTo(0, 0)`); await tap('[data-start]'); check('"Continue" in the first card goes to the first open card', await b.until(`Math.abs(document.querySelector('.dcard[data-j]:not(.answered)').getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)) < 4`, 6000));
      await use(learner({ units: 2, ago: 1 })); check('a new unit opens at its header', await topIs('.unithead') && /New unit/i.test(await text('.unithead')));
      await use(learner({ units: 1, part: 3, last: 2 })); await later(0);
      check('2 days away: the strip stands on top, the card right under it', await topIs('.backstrip') && await js(`return document.querySelector('.backstrip').nextElementSibling.dataset.j === '0'`) && /Welcome back! You stopped here/.test(await text('.backstrip')) && !await text('[data-less]'), await text('.backstrip'));
      await many(1); await go(); check('gone once something is done', !await text('.backstrip'));
      await use(learner({ units: 1, part: 3, last: 4 })); await go(); check('4 days away: a smaller goal is offered all day', /Do 3 cards today/.test(await text('[data-less]')));
      await later(1); await go(); check('but not again on the next day', !!await text('.backstrip') && !await text('[data-less]'));
      await use(learner({ units: 1, part: 3, last: 4 })); await tap('[data-less]'); check('one tap sets 3 cards a day', (await st()).goal === 3 && await segments() === '3/0' && /3 cards a day/.test(await text('.backstrip')), await text('.backstrip'));
      await use(learner({ units: 1, part: 3, last: 4, review: { [PY.units[0].cards[2].id]: { due: T0 - 1, step: 0 } } }));
      check('with reviews: they come first, and the strip says so', await topIs('.backstrip') && await js(`return document.querySelector('.backstrip').nextElementSibling.classList.contains('reviewhead')`) && /Reviews first/.test(await text('.backstrip')));
      await use(learner({ units: 1, part: 3, last: 4 })); await many(6); await b.until(`document.getElementById('c-goal')`, 3000);      /* the strip is far above now, the goal card is on the screen */
      await js(`document.getElementById('c-goal').scrollIntoView({ block: 'start' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); KVBuddy.say('test', 'Test message', { prio: 1, own: true })`); await sleep(4500);
      check('after some days away Chiku is quiet on the goal card too', !!await text('.backstrip') && !!await text('#c-goal') && !await text('.bbubble:not([hidden])'), await text('.bbubble:not([hidden])'));
      await go('#card=' + PY.units[3].cards[1].id); check('a shared card: no strip', await topIs('.sharedhead') && !await text('.backstrip'));

    },
    /* the app stays open and a new day begins */
    newday: async () => {
      let x;
      const back = `document.dispatchEvent(new Event('visibilitychange'))`;
      await use(learner({ units: 1, part: 1, streak: 3 })); await many(2); await answer(false, '.dcard[data-j]:not(.answered):not(.learncard)'); const n0 = (await st()).days[T0];
      await later(1); await js(back); await sleep(150); await many(1); x = await st();
      check('a new day in the open app: cards count for the new day', x.days[T0] === n0 && x.days[T0 + 1] === 1, `${x.days[T0]} yesterday, ${x.days[T0 + 1]} today`);
      check('the card missed yesterday is there for review', !!await text('.reviewhead')); await sleep(500);
      await js(`const n = document.querySelector('.dcard[data-j] .pnotebox'); n.hidden = false; n.querySelector('textarea').value = 'half a note'; n.querySelector('textarea').focus()`);
      await later(2); await js(back); await sleep(100); check('a note that is being written stays', await js(`return document.activeElement.value === 'half a note'`));

    },
    /* mixed practice */
    mixed: async () => {
      let x;
      const mixed = () => js(`return [...document.querySelectorAll('.dcard[data-j]')].map((e, i) => /Mixed practice/.test(e.getAttribute('aria-label')) ? i : -1).filter(i => i >= 0).join()`), MIX = '.dcard[aria-label^="Mixed practice"]:not(.answered)';
      await use(learner({ units: 2, streak: 3 })); check('two mixed questions, after the 2nd and the 4th new card', await mixed() === '2,5', await mixed());
      const doneBefore = JSON.stringify((await st()).done), a1 = await answer(true, MIX), said = await text('.dcard[aria-label^="Mixed"].answered .revnote'), a2 = await answer(false, MIX); x = await st();
      check('right: noted for later', x.mix[a1].d === T0 && x.mix[a1].n === 1 && /Still in your memory/.test(said) && !x.review[a1]);
      check('wrong: comes back tomorrow with the reviews', x.mix[a2].n === 0 && x.review[a2].due === T0 + 1);
      check('they count for the day, the lesson stays as it was', x.days[T0] === 2 && JSON.stringify(x.done) === doneBefore && a1.split('.')[2] !== a2.split('.')[2], a1 + ', ' + a2);
      await go(); check('not more than two a day', await mixed() === '');
      await later(1); await go(); const again = []; for (let id; (id = await answer(true, MIX));) again.push(id); check('the next day two others', again.length === 2 && !again.includes(a1) && !again.includes(a2) && !!await text('.reviewhead'), again.join(', '));
      await use(learner({ units: 2, ago: 5 })); check('nothing that was learned less than 7 days ago', await mixed() === '');
      await use(learner({ units: 2, review: Object.fromEntries(PY.units[0].cards.slice(1, 5).map(c => [c.id, { due: T0, step: 0 }])) })); check('none on a day with 4 reviews', await mixed() === '');
      await use(learner({ units: PY.units.length, streak: 3, ago: 30 })); check('all units finished: mixed questions fill the goal', (await mixed()).split(',').length === 6 && /6 more to reach.*Scroll up for today/.test(await text('#c-end')), await mixed());
      await many(6); x = await st(); check('and the streak can go on', x.streak.n === 4 && !!await text('#c-goal'));
      let end = await text('#c-end'); check('then the end card promises nothing more', /Daily goal done/.test(end) && !/Scroll up|keep going/.test(end), end.slice(0, 90));
      const units = PY.units.flatMap(u => u.cards), tested = Object.fromEntries(units.map(c => [c.id, c.t === 'check' ? { ok: true, d: T0 - 9 } : { ok: true, d: T0 - 9, skip: true }]));
      await use(learner({ units: 0, done: tested, streak: 3 })); check('also for someone who skipped every unit by its checkpoint', (await mixed()).split(',').length === 6);
      const missed = Object.fromEntries(units.map(c => [c.id, { ok: false, d: T0 - 9 }]));
      await use(learner({ units: 0, done: missed, review: Object.fromEntries(units.map(c => [c.id, { due: T0 + 3, step: 1 }])) })); end = await text('#c-end');
      check('nothing to do today: "all caught up", not "6 more"', await mixed() === '' && /all caught up/.test(end) && !/more to reach/.test(end), end.slice(0, 60));

    },
    telugu: async () => {
      let t;
      await use(learner({ units: 1, part: 3, last: 2, streak: 8, lang: 'te', goal: 1 })); t = await text('.backstrip'); await many(1); t += await text('#c-goal');
      check('Telugu: strip and goal card', /స్వాగతం/.test(t) && /8 రోజుల streak/.test(t) && !/Welcome|Daily goal|Keep going/.test(t));
    } };
  try {
    for (const p in PARTS) if (!ONLY.length || ONLY.includes(p)) await PARTS[p]();
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 300));
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); await s.down(); }
  r.done();
})();
