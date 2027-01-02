/* Learn share test: Challenge a friend, the Listen button, "My progress card" and the Learn more box (audit Batch 5, 27 Dec 2026). Not published.
       node learn/_src/share_test.js [folder] [part ...]      folder: "." or another copy of the site
                                                              parts: make friend open listen picture more layout (all, when none is named)
   Run it after every change to the goal card, Chiku's menu, a card's head, the Learn more box or the profile. In two halves at the same time it takes half a minute:
       share_test.js . make friend open     and     share_test.js . listen picture more layout
   The phone's voice is a silent stand-in, and links to WhatsApp are noted, never opened. */
'use strict';
const { browser, site, report, sleep, REPO } = require('./test_browser.js'), path = require('path');
const DIR = process.argv[2] && process.argv[2] !== '.' ? path.resolve(process.argv[2]) : REPO, ONLY = process.argv.slice(3), FEED = '/learn/daily/';
global.window = {}; require(path.join(DIR, 'learn/daily/tracks.js')); require(path.join(DIR, 'learn/daily/te.js')); require(path.join(DIR, 'learn/daily/links.js'));
const TRACKS = window.KV_TRACKS.tracks, TE = window.KV_TE, PY = TRACKS.find(t => t.id === 'py'), now = new Date(), T0 = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
const CARDS = {}; TRACKS.forEach(t => t.units.forEach(u => u.cards.forEach(c => { CARDS[c.id] = c; })));
const quiz = c => /^(choice|output|check)$/.test(c.t), FIVE = PY.units[2].cards.filter(quiz).slice(0, 5), LINK = '#duel=py' + FIVE.map(c => '-' + c.id.slice(3)).join('');

/* window.say: voices(list) makes voices appear, as late as on Android; said = what was spoken; end() finishes one sentence. Links that open a new tab are only noted */
const PHONE = `(() => { let list = [], cur = null, q = []; const L = window.say = { said: [], cancels: 0, stuck: false,
    voices(v) { list = v.map(x => ({ lang: x[0], name: x[0] + (x[1] === false ? ' online' : ''), localService: x[1] !== false })); if (S.onvoiceschanged) S.onvoiceschanged(); }, end() { cur = null; next(); } };
  function next() { if (!cur && q.length && !L.stuck) { cur = q.shift(); L.said.push(cur.text); L.voice = cur.voice.name; } }
  const S = { onvoiceschanged: null, get speaking() { return !!cur; }, get pending() { return !L.stuck && q.length > 0; }, getVoices: () => list, speak(u) { q.push(u); next(); }, cancel() { L.cancels++; q = []; cur = null; } };
  const def = (k, v) => Object.defineProperty(window, k, { value: v, configurable: true, writable: true });
  let none; try { none = localStorage.getItem('test-novoice'); } catch (e) { /* a page without storage */ }
  def('speechSynthesis', none ? undefined : S); def('SpeechSynthesisUtterance', none ? undefined : class { constructor(t) { this.text = t; } });
  window.opened = []; document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[target=_blank]'); if (a) { e.preventDefault(); window.opened.push(a.href); } }, true); })();`;

function learner({ units = 1, part = 0, tracks = ['py'], ok = () => true, streak = 0, ...more } = {}) {
  const done = {}; PY.units.slice(0, units).flatMap(u => u.cards).concat(part ? PY.units[units].cards.slice(0, part) : []).forEach((c, i) => { done[c.id] = { ok: ok(c, i), d: T0 - 10 }; });
  return { tracks, done, days: { [T0 - 1]: 6 }, streak: { n: streak, last: T0 - 1 }, best: streak, likes: {}, saved: {}, review: {}, reviewSeeded: 1, cr: 500, lang: 'en', firstSeen: T0 - 30, firstAns: T0 - 30, buddy: { seen: {}, nameAsked: 1, firstTipDone: 1 }, ...more };
}

(async () => {
  const r = report('share_test.js'), check = r.check, s = await site(DIR).start(), b = await browser({ limit: 110, width: 360, height: 640 }), js = b.js;
  await b.cdp('Page.addScriptToEvaluateOnNewDocument', { source: PHONE });
  const open = async (state, query = '', extra = {}) => {
    await js(`window.oldPage = 1`); await b.open(s.url + '/learn/manifest.webmanifest'); await b.until(`!window.oldPage && location.pathname.endsWith('manifest.webmanifest')`, 20000);
    await js(`localStorage.clear(); const x = ${JSON.stringify({ 'kv-fonts': '1', ...(state ? { 'kv-learn-feed': JSON.stringify(state) } : {}), ...extra })}; for (const k in x) localStorage.setItem(k, x[k]); window.oldPage = 1`);
    await b.open(s.url + FEED + query); await ready(query);
  };
  const ready = async query => {
    if (!await b.until('!window.oldPage && window.KVLearn && KVLearn.ready && document.querySelector("#feed > *")', 20000)) throw new Error('the page did not open: ' + FEED + query);
    await b.until('!window.speechSynthesis || speechSynthesis.onvoiceschanged', 5000); await sleep(250);      /* the app listens for voices a moment after the first card, later on a busy computer */
    const odd = await js(`return (document.getElementById('feed').innerText.match(/\\{\\w+\\}|undefined|NaN|\\[object/) || [''])[0]`); if (odd) check('no unfinished text on the page', false, odd + ' at ' + query);
  };
  const st = () => js(`return JSON.parse(localStorage.getItem('kv-learn-feed') || '{}')`);
  const text = sel => js(`const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''`);
  const has = sel => js(`return !!document.querySelector(${JSON.stringify(sel)})`);
  const tap = async (sel, ms = 60) => { await js(`const e = document.querySelector(${JSON.stringify(sel)}); if (!e) throw new Error('nothing to tap: ' + ${JSON.stringify(sel)}); e.click()`); await sleep(ms); };
  const says = sel => js(`const a = document.querySelector(${JSON.stringify(sel)}); return a ? new URL(a.href).searchParams.get('text') || '' : ''`);      /* the message a WhatsApp link would write */
  const events = name => js(`return [...(window.dataLayer || [])].filter(a => a[0] === 'event' && a[1] === ${JSON.stringify(name)}).map(a => a[2])`);
  const clean = l => l.length > 0 && l.every(e => !/\.\d\d\.\d/.test(JSON.stringify(e)) && !('score' in e) && !('s' in e));       /* owner decision D6 is open: no card number and no score in any event */
  const right = (c, te) => te && TE.cards[c.id].a ? TE.cards[c.id].a : c.a;
  /* answers the friend's questions; wins(i) says whether the i-th one is right */
  const play = async (cards, wins, te) => { for (let i = 0; i < cards.length; i++) { await js(`const o = [...document.querySelectorAll('.duelpage .choice')], a = ${JSON.stringify(right(cards[i], te))}; o.find(x => (x.dataset.opt === a) === ${!!wins(i)}).click()`); await sleep(40); if (i < cards.length - 1) await tap('[data-dunext]', 40); } };
  const goalCard = async ok => {      /* today's cards, until the goal card comes */
    await js(`const right = ${ok ? 'true' : 'false'}; for (let i = 0; i < 9 && !document.getElementById('c-goal'); i++) { const s = document.querySelector('.dcard[data-j]:not(.answered)'), id = /#card=([\\w.]+)/.exec(decodeURIComponent(s.querySelector('.pshare').href))[1];
      let c; KV_TRACKS.tracks.forEach(t => t.units.forEach(u => u.cards.forEach(x => { if (x.id === id) c = x; }))); const o = [...s.querySelectorAll('.choice')], got = s.querySelector('[data-got]'), bug = s.querySelectorAll('.bugline');
      if (got) got.click(); else if (o.length) o.find(x => (x.dataset.opt === c.a) === (right || i % 2 === 0)).click(); else if (bug.length) bug[c.bad].click(); else { s.querySelector('[data-reveal]').click(); s.querySelector('[data-reveal]').click(); } await new Promise(f => setTimeout(f, 30)); }`);
    return b.until(`document.getElementById('c-goal')`, 2000);
  };

  const PARTS = {
    /* the learner who sends a challenge */
    make: async () => {
      await open(learner()); await goalCard(false); let t = await says('#c-goal [data-duel]'), x = await st();
      const want = Object.keys(x.done).filter(id => quiz(CARDS[id]) && !(x.revealed || {})[id]).slice(-5), n = want.filter(id => x.done[id].ok).length, m = /#duel=py((?:-[bia]\.\d\d\.\d+){5})&s=(\d)$/.exec(t);
      check('the goal card offers "Challenge a friend"', /Challenge a friend/.test(await text('#c-goal [data-duel]')) && await js(`return document.querySelectorAll('#c-goal .btn').length`) === 3);
      check('its message has the result and the challenge', t.startsWith('I did my 6 cards on Kramavriddhi Learn today. I got ' + n + ' of 5 right on these Python questions. Can you beat me? https://kramavriddhi.com/learn/daily/#duel=py-'), t);
      check('the link carries the last five questions, in order, and the real score', !!m && m[1] === want.map(id => '-' + id.slice(3)).join('') && +m[2] === n && n < 5, m && m[0]);
      await tap('#c-goal [data-duel]'); check('a tap opens WhatsApp and is counted without cards or score', (await js('return opened.length')) === 1 && clean(await events('duel_make')), JSON.stringify(await events('duel_make')));

      await open(learner({ units: 0, goal: 1, days: {} })); await goalCard(true); t = await says('#c-goal .goalbtns a.ghost');
      check('fewer than five answers: a plain share, to the page of the one skill', !await has('#c-goal [data-duel]') && /I finished my daily goal/.test(t) && t.endsWith('https://kramavriddhi.com/learn/skills/python/'), t);
      await open(learner({ goal: 1 })); await goalCard(true); check('a goal of one card is said in the singular', (await says('#c-goal [data-duel]')).startsWith('I did my card on Kramavriddhi Learn today. '));

      const base = learner({ units: 2 }), ids = Object.keys(base.done).filter(id => quiz(CARDS[id])); base.done[ids[ids.length - 1]].skip = 1; base.revealed = { [ids[ids.length - 2]]: 1 };
      await open(base); await tap('#buddy', 500); t = await says('#bsheet a.bsitem, .bsheet a.bsitem, a.bsitem');
      check('Chiku\'s menu has the same entry, as a real link', /Send 5 Python questions/.test(await text('a.bsitem')) && await js(`return document.querySelector('a.bsitem').target`) === '_blank');
      check('before the goal the message does not say the cards are done', t.startsWith('I got 5 of 5 right on these Python questions. Can you do it too? '), t.slice(0, 90));
      check('skipped questions and shown solutions are left out', t.includes(ids.slice(-7, -2).map(id => '-' + id.slice(3)).join('')), t.slice(-60));
      await tap('a.bsitem', 700); check('a tap closes the menu and opens the link', (await js('return opened.length')) === 1 && !await has('.bsheet.open, .bsheet.on') && (await events('duel_make'))[0].from === 'menu');

      await open(learner({ units: 3, tracks: ['py'] }), '?profile=1'); check('one skill: the shared text leads to its page', (await says('.profile .share .wa')).endsWith('Python. https://kramavriddhi.com/learn/skills/python/'));
      await open(learner({ units: 3, tracks: ['py', 'sql'] }), '?profile=1'); check('two skills: it leads to the feed', (await says('.profile .share .wa')).endsWith('https://kramavriddhi.com/learn/daily/'));
      await open(learner({ units: 3, lang: 'te' }), '?profile=1'); check('in Telugu: the feed in Telugu', (await says('.profile .share .wa')).endsWith('https://kramavriddhi.com/learn/daily/?lang=te'));
      await open(learner({ lang: 'te' })); await goalCard(true); t = await says('#c-goal [data-duel]');
      check('the Telugu goal card: Telugu message, and the button says the page is in English', /[\u0C00-\u0C7F].*#duel=py/.test(t) && !/lang=te/.test(t) && /English/.test(await text('#c-goal [data-duel]')), await text('#c-goal [data-duel]'));
    },

    /* the friend who opens the link for the first time */
    friend: async () => {
      let t; await open(null, LINK + '&s=4'); t = await text('.duelpage');
      check('the link opens the challenge, not the list of skills', /Your friend got 4 of 5\. Can you beat it\?/.test(t) && /5 Python questions\. No clock, no sign-up/.test(t) && !await has('.picker'), t.slice(0, 80));
      check('opening it is counted without cards or score, and saves nothing', clean(await events('duel_open')) && (await events('duel_open'))[0].new_user === 1 && !(await st()).tracks?.length, JSON.stringify(await events('duel_open')));
      await tap('[data-dugo]'); check('question 1 of 5, with the friend\'s score', /Question 1 of 5.*Friend: 4 of 5/.test(await text('.duelpage .gbmeta')));
      const wrong = await js(`const a = ${JSON.stringify(FIVE[0].a)}, o = [...document.querySelectorAll('.choice')].find(x => x.dataset.opt !== a); o.click(); return o.dataset.opt`); await sleep(60);
      check('a wrong answer does not count', await text('.duok') === '✓ 0'); check('a wrong answer shows the right one and the reason', /Not quite/.test(await text('.duelpage .verdict')) && await js(`return document.querySelector('.choice.right').dataset.opt`) === FIVE[0].a && (await text('.duelpage .dres')).length > 40 && wrong !== FIVE[0].a);
      await js(`window.oldPage = 1; location.reload()`); await ready('reload'); check('after a reload the challenge is still there', /Can you beat it/.test(await text('.duelpage')));

      await tap('[data-dugo]'); await play(FIVE.slice(0, 1), () => true); check('a right answer counts at once', await text('.duok') === '✓ 1'); await tap('[data-dunext]'); await play(FIVE.slice(1), () => true); await tap('[data-dunext]'); t = await says('[data-dureply]');
      check('5 against 4: a win, both scores', /You win!/.test(await text('.duelpage')) && await text('.duscore') === '5/5 you 4/5 your friend', await text('.duscore'));
      check('"Send my score back" has both scores and the same questions', t === 'I got 5 of 5 right on your Python questions. You got 4 of 5 😄 Your turn! https://kramavriddhi.com/learn/daily/' + LINK + '&s=5', t);
      check('the end is counted without cards or score', clean(await events('duel_done')), JSON.stringify(await events('duel_done')));
      await tap('[data-dureply]'); await tap('[data-dulearn]', 400);
      check('"Learn Python free" adds the skill, opens the feed and clears the address', (await st()).tracks.join() === 'py' && await has('.dcard[data-j]') && !await has('.duelpage') && await js('return location.hash') === '' && (await events('skill_link'))[0].from === 'duel');

      await open(null, LINK + '&s=4'); await tap('[data-dugo]'); await play(FIVE, i => i); await tap('[data-dunext]'); check('4 against 4: a tie', /It is a tie!/.test(await text('.duelpage')) && /the same as you/.test(await says('[data-dureply]')));
      await open(null, LINK + '&s=5'); check('5 of 5 cannot be beaten: "Can you do it too?"', /got 5 of 5\. Can you do it too\?/.test(await text('.duelpage')));
      await tap('[data-dugo]'); await play(FIVE, i => i > 2); await tap('[data-dunext]'); t = await says('[data-dureply]');
      check('2 against 5: friendly words, and the reply leads to Learn', /Your friend wins this time.*ask for a rematch/.test(await text('.duelpage')) && /You win with 5 of 5/.test(t) && t.endsWith('/learn/daily/'), t);
      await tap('.crumbs a', 0).catch(() => {}); await open(null, LINK + '&s=4'); await tap('[data-duquit]', 200); check('"Not now" shows the list of skills', await has('.picker') && await js('return location.hash') === '');
    },

    /* odd links, and a learner who already uses Learn */
    open: async () => {
      let t; await open(null, '#duel=py' + FIVE.slice(0, 2).map(c => '-' + c.id.slice(3)).join('') + '-b.01.99-a.77.1-i.55.3&s=4');
      check('questions that are gone are left out', /got 4 of 5.*2 Python questions/.test(await text('.duelpage')), (await text('.duelpage')).slice(0, 90));
      await tap('[data-dugo]'); await play(FIVE.slice(0, 2), () => true); await tap('[data-dunext]'); check('2 of 2 against 4 of 5 is a win', /You win!/.test(await text('.duelpage')) && await text('.duscore') === '2/2 you 4/5 your friend');
      for (const [what, h] of [['only unknown questions', '#duel=py-b.88.1&s=3'], ['an unknown skill', '#duel=zz-b.01.3&s=3'], ['a built-in name as skill', '#duel=constructor-b.01.3&s=3'], ['a lesson card, not a question', '#duel=py-' + PY.units[0].cards.find(c => c.t === 'learn').id.slice(3) + '&s=1'], ['an empty link', '#duel='], ['code in the link', '#duel=<img src=x onerror=window.bad=1>&s=<b>']]) {
        await open(null, h); check(what + ': the page opens as usual', await has('.picker') && !await has('.duelpage') && !await js('return window.bad || 0') && !b.errors.length, b.errors[0]);
      }
      await open(null, LINK + '&s=9'); check('a wrong score is ignored', /Your friend challenges you!/.test(await text('.duelpage')) && !/Friend:|got/.test(await text('.duelpage')));
      await tap('[data-dugo]'); await play(FIVE, () => true); await tap('[data-dunext]'); check('without a score there is no winner', /You got 5 of 5 right/.test(await text('.duelpage')) && !await has('.duscore') && /on your Python questions\. https/.test(await says('[data-dureply]')));
      await open(null, '#duel=py-' + FIVE[0].id.slice(3) + '-' + FIVE[0].id.slice(3) + '-' + FIVE[1].id.slice(3) + '&s=2'); check('a question that is named twice comes once', /2 Python questions/.test(await text('.duelpage')));

      const me = learner({ units: 2, streak: 3, reels: true }); await open(me); const before = await st();
      await js(`location.hash = ${JSON.stringify(LINK + '&s=3')}`); await sleep(400);
      check('Learn is already open: the link shows the challenge, without Reels mode', await has('.duelpage') && !await js(`return document.documentElement.classList.contains('reels-mode')`));
      await tap('[data-dugo]'); await play(FIVE, () => true); await tap('[data-dunext]'); check('someone who learns Python sees "Back to my feed"', !await has('[data-dulearn]') && /Back to my feed/.test(await text('.duelpage')));
      const after = await st(); check('a friend\'s challenge changes no progress', JSON.stringify([before.done, before.days, before.streak, before.cr, before.review]) === JSON.stringify([after.done, after.days, after.streak, after.cr, after.review]));
      await tap('[data-duquit]', 400); check('back in the feed, in Reels mode again', await has('.dcard[data-j]') && await js(`return document.documentElement.classList.contains('reels-mode')`) && await js('return location.hash') === '');
      await open(learner({ tracks: ['sql'] }), LINK + '&s=3'); await tap('[data-dugo]'); await play(FIVE, () => true); await tap('[data-dunext]'); await tap('[data-dulearn]', 400); check('a new skill is added to the ones you have', (await st()).tracks.join() === 'sql,py');

      await open(learner({ lang: 'te' }), LINK + '&s=4'); check('in Telugu: the frame is marked as English', await js(`return document.querySelector('.duelpage').lang`) === 'en' && /Can you beat it/.test(await text('.duelpage')));
      await tap('[data-dugo]'); check('and the questions as Telugu', await js(`return document.querySelector('.duelpage .chq').closest('[lang]').lang`) === 'te'); await play(FIVE, i => i !== 1, true); await tap('[data-dunext]'); check('Telugu questions are counted right', await text('.duscore') === '4/5 you 4/5 your friend', await text('.duscore'));
    },

    /* the Listen button */
    listen: async () => {
      const btn = '.learncard .saybtn', shown = () => js(`return getComputedStyle(document.querySelector('${btn}')).display !== 'none'`), label = () => js(`return document.querySelector('${btn}').getAttribute('aria-label')`), said = () => js('return say.said');
      await open(learner({ units: 0, days: {} })); const y0 = await js(`return document.querySelector('.learncard h2').getBoundingClientRect().top`);
      check('no voices yet: no button', !await shown()); await js(`say.voices([['te-IN'], ['hi-IN']])`); check('no English voice: no button', !await shown());
      await js(`say.voices([['en-US'], ['en-GB'], ['en_IN'], ['en-AU']])`); check('voices that come late: the button appears and nothing moves', await shown() && await js(`return document.querySelector('.learncard h2').getBoundingClientRect().top`) === y0);
      const box = await js(`const r = document.querySelector('${btn}').getBoundingClientRect(), p = document.querySelector('.learncard .post').getBoundingClientRect(); return [r.width, r.height, r.right <= p.right, r.left > p.left + p.width / 2]`); check('44 by 44, inside the card, on the right', box.join() === '44,44,true,true', box.join());

      await js(`document.querySelector('.learncard').scrollIntoView()`); await tap(btn); check('a tap speaks, with the Indian voice, and the button says Stop', (await said()).length === 1 && await js('return say.voice') === 'en_IN' && await label() === 'Stop');
      await sleep(400); for (let i = 0; i < 9; i++) await js('say.end()'); const c = CARDS['py.b.01.1'], all = (await said()).join(' ');
      check('it reads the title and the text in sentences, not the code box', (await said())[0] === c.title && (await said()).length >= 4 && all.includes('case-sensitive') && !all.includes('Asha') && !/[`*_]/.test(all), (await said()).length + ' sentences');
      await sleep(500); check('at the end the button says Listen again', await label() === 'Listen'); check('it is counted, without the card', JSON.stringify(await events('listen')) === '[{"lang":"en"}]', JSON.stringify(await events('listen')));
      await tap(btn); await tap(btn); check('a second tap stops', await label() === 'Listen' && await js('return say.cancels') > 0 && !await js('return speechSynthesis.speaking'));
      await tap(btn); await js(`document.querySelectorAll('.dcard[data-j]')[1].scrollIntoView()`); await sleep(500); check('it stops on another card', await label() === 'Listen' && !await js('return speechSynthesis.speaking'));
      await js(`document.querySelector('.learncard').scrollIntoView()`); await tap(btn); await tap('[data-reels]', 60); check('it stops when Reels mode changes', await label() === 'Listen'); await sleep(200);
      await js(`document.querySelector('.learncard').scrollIntoView()`); await tap(btn); await js(`Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden`); check('it stops when you leave the tab', await label() === 'Listen');
      await js('say.stuck = true'); await tap(btn); await sleep(2000); const mid = await label(); await sleep(2900); check('no sound for four seconds: the button gives up', mid === 'Stop' && await label() === 'Listen', mid); await js('say.stuck = false');
      await tap(btn); await tap('.learncard [data-got]'); check('"Got it" stops the voice', await label() === 'Listen' && !await js('return speechSynthesis.speaking'));
      await tap(btn); await tap('.learncard [data-next]', 30); check('so does "Next"', await label() === 'Listen' && !await js('return speechSynthesis.speaking')); await sleep(500);

      await js(`say.voices([['en-IN', false], ['en-US']])`); await js(`document.querySelector('.learncard').scrollIntoView()`); await tap(btn); check('a voice that works without internet comes first', await js('return say.voice') === 'en-US', await js('return say.voice')); await tap(btn);
      await open(learner({ units: 0, days: {}, lang: 'te' })); await js(`say.voices([['en-IN']])`); const no = await shown(); await js(`say.voices([['en-IN'], ['te-IN']])`); check('Telugu: only with a Telugu voice', !no && await shown());
      await tap(btn); check('and it reads the Telugu text', /[\u0C00-\u0C7F]/.test((await said()).join('')) && await js('return say.voice') === 'te-IN' && await label() === TE.ui.Stop);
      await open(learner({ units: 0, days: {} }), '', { 'test-novoice': '1' }); check('a browser without speech: no button and no error', !await shown() && !b.errors.length, b.errors[0]);
    },

    /* My progress card */
    picture: async () => {
      const pic = () => js(`const i = document.querySelector('#pgshare img'); if (!i) return null; await i.decode(); const c = document.createElement('canvas'); c.width = 54; c.height = 68; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 54, 68); let sum = 0; x.getImageData(0, 0, 54, 68).data.forEach((v, n) => { sum = (sum * 31 + v) % 1e9; }); return { w: i.naturalWidth, h: i.naturalHeight, sum, alt: i.alt }`);
      const make = async () => { await tap('[data-progress]'); return await b.until(`document.querySelector('#pgshare img')`, 12000) ? pic() : null; };
      await open(learner({ units: 0, days: {} }), '?profile=1'); check('no cards done: no button', !await has('[data-progress]'));
      const one = learner({ units: 0, days: { [T0 - 3]: 1 } }); one.done[PY.units[0].cards[0].id] = { ok: true, d: T0 - 3 }; await open(one, '?profile=1'); const p1 = await make();
      check('one card: "1 card done", and no "0 day streak"', !!p1 && p1.alt === 'My learning progress: 1 card done, 0 units done. Python' && /1 card done 0 units done .* 1 day active/.test(await text('.pfstats')), p1 && p1.alt);
      const me = learner({ units: 9, streak: 12, tracks: ['py', 'sql'] }); TRACKS.find(t => t.id === 'az').units[0].cards.forEach(c => { me.done[c.id] = { ok: true, d: T0 - 3 }; });
      await open(me, '?profile=1'); await js(`navigator.canShare = () => true; navigator.share = d => { window.shared = d; return Promise.resolve(); }`); const n = Object.keys(me.done).length, a = await make();
      check('the picture is 1080 by 1350 and has a text for screen readers', !!a && a.w === 1080 && a.h === 1350 && a.alt === 'My learning progress: 12 day streak, ' + n + ' cards done, 10 units done. Python, Azure Data Engineering', a && a.alt);
      check('three ways to share', await js(`return [...document.querySelectorAll('#pgshare .chsharebtns > *')].map(e => e.innerText).join('|')`) === 'Share image|WhatsApp|Download image');
      check('Download gives a named PNG', await js(`const d = document.querySelector('#pgshare [download]'), r = await fetch(d.href), x = new Uint8Array(await r.arrayBuffer()); return d.download + ' ' + r.headers.get('content-type') + ' ' + (x[1] === 80 && x[2] === 78 && x[3] === 71)`) === 'kramavriddhi-my-progress.png image/png true');
      await tap('[data-pgnative]'); check('Share image sends the picture and the text', await js(`return !!window.shared && shared.files[0].name === 'kramavriddhi-my-progress.png' && shared.text.startsWith('I have done ${n} cards on Kramavriddhi Learn')`));
      check('it is counted without cards or score', clean([...await events('progress_card'), ...await events('progress_share')]), JSON.stringify([...await events('progress_card'), ...await events('progress_share')]));
      check('without a name it says how to add one', /Want your name on it/.test(await text('#pgshare')));
      await js(`const i = document.getElementById('pf-name'); i.value = 'Asha'; i.dispatchEvent(new Event('change', { bubbles: true }))`); check('a new name removes the old picture', await text('#pgshare') === '' && !await has('#pgshare img'));
      const named = await make(); check('the name changes the picture', !!named && named.sum !== a.sum && !/Want your name/.test(await text('#pgshare')));
      await js(`delete navigator.canShare; navigator.canShare = undefined`); await make(); check('a phone that cannot share pictures: WhatsApp text and Download', await js(`return [...document.querySelectorAll('#pgshare .chsharebtns > *')].map(e => e.innerText).join('|')`) === 'WhatsApp|Download image');
      /* a first visit: the page shows the phone's own fonts, only the picture gets ours; without the font file there is still a picture */
      await b.cdp('Network.setBypassServiceWorker', { bypass: true }); await b.cdp('Network.setCacheDisabled', { cacheDisabled: true });
      const loaded = () => js(`return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')).join()`), font = '/learn/fonts/bricolage-normal-500-800-latin.woff2';
      await open(me, '?profile=1'); const before = await loaded(), ours = await make(); check('the picture has our font, the page keeps its own', before === '' && !!ours && await loaded() === 'KV Card', before + ' / ' + await loaded());
      s.missing.add(font); await open(me, '?profile=1'); const without = await make(); check('no font file: still a picture, in the phone’s font', !!without && without.w === 1080 && without.sum !== ours.sum);
      s.missing.delete(font); await js(`document.getElementById('pgshare').innerHTML = ''`); const again = await make(); check('the next tap tries the font again', !!again && again.sum === ours.sum);
      await b.cdp('Network.setBypassServiceWorker', { bypass: false }); await b.cdp('Network.setCacheDisabled', { cacheDisabled: false });
      await open({ ...me, lang: 'te' }, '?profile=1'); const te = await make(); check('the Telugu picture', !!te && te.sum !== a.sum && te.alt.startsWith(TE.ui['My learning progress']), te && te.alt.slice(0, 60));
    },

    /* the Learn more box: first the official page of the unit; when its facts were checked, for 6 months */
    more: async () => {
      const U = 'az.i.10', [who, page, url] = window.KV_LINKS[U], ago = n => new Date(Date.UTC(now.getFullYear(), now.getMonth() - n, 1)), month = d => d.toISOString().slice(0, 7);
      const says = (d, lang) => new Intl.DateTimeFormat(lang === 'te' ? 'te-IN' : 'en-IN', { month: lang === 'te' ? 'long' : 'short', timeZone: 'UTC' }).format(d) + ' ' + d.getUTCFullYear();
      const box = () => js(`return [...document.querySelectorAll('.plearnbox:not([hidden]) li')].map(l => { const a = l.querySelector('a'), n = l.querySelector('.lnote'); return { text: a.innerText.replace(/\\s+/g, ' ').trim(), url: a.href, safe: a.target === '_blank' && a.rel === 'noopener', note: n ? n.innerText.replace(/\\s+/g, ' ') : '', high: a.getBoundingClientRect().height }; })`);
      const more = async (card, d, state = {}) => {
        await open(learner({ units: 0, days: {}, tracks: ['az'], ...state }), '#card=' + card); if (!s.missing.size) await b.until('window.KV_LINKS', 8000);
        await js(`const l = (window.KV_LINKS || {})['${U}']; if (l) { l.length = 3; if (${JSON.stringify(d ? month(d) : '')}) l.push(${JSON.stringify(d ? month(d) : '')}); }`); await tap('#c-0 [data-learn]'); return box();
      };
      let l = await more(U + '.1', ago(0));
      check('the first link is the official page of the unit', l[0].text === 'Official ' + who + ' page: ' + page + ' ↗' && l[0].url === url && l[0].safe, JSON.stringify(l[0]));
      check('under it: when we checked the card', l[0].note === 'We checked this card: ' + says(ago(0)) && l.slice(1).every(x => !x.note), l[0].note);
      check('then our course, without the general page', l.length === 2 && /Free Azure Data Engineering course/.test(l[1].text), l.map(x => x.text).join(' | '));
      check('the links are easy to tap', l.every(x => x.high >= 44), l.map(x => x.high).join());
      check('opening is counted by subject, without the card', JSON.stringify(await events('daily_learn_more')) === '[{"topic":"Azure"}]', JSON.stringify(await events('daily_learn_more')));
      await tap('#c-0 [data-learn]'); check('a second tap closes the box', !(await box()).length && await js(`return document.querySelector('#c-0 [data-learn]').getAttribute('aria-expanded')`) === 'false');
      l = await more(U + '.1', ago(6)); check('6 months later the date is still there', l[0].note === 'We checked this card: ' + says(ago(6)), l[0].note);
      l = await more(U + '.1', ago(7)); check('after that it goes', l[0].note === '' && l[0].url === url, l[0].note);
      l = await more(U + '.1', null); check('a unit that was not checked has no date', l[0].note === '' && l[0].url === url, l[0].note);
      l = await more(U + '.1', ago(0), { lang: 'te' }); check('in Telugu, with the month in Telugu', l[0].text === TE.ui['Official {who} page: {page}'].replace('{who}', who).replace('{page}', page) + ' ↗' && l[0].note === TE.ui['We checked this card: {month}'].replace('{month}', says(ago(0), 'te')) && /[\u0C00-\u0C7F]/.test(says(ago(0), 'te')), l[0].text + ' / ' + l[0].note);
      const game = TRACKS.flatMap(t => t.units).flatMap(u => u.cards).find(c => c.t === 'pipe' && c.topic === 'Azure'); l = await more(game.id, null); check('a game card: the full game, then the official page and our course', l.length === 3 && /Build the Data Pipeline/.test(l[0].text) && /^Official /.test(l[1].text) && /course/.test(l[2].text), l.map(x => x.text).join(' | '));
      /* the heading, the links and the date have a contrast of 4.5 to 1 on every subject's colours, in light and dark mode; without transitions, else the first colour is measured every time */
      const topics = [...new Set(Object.values(CARDS).map(c => c.topic.toLowerCase()))];
      for (const mode of ['light', 'dark']) {
        await b.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: mode }] }); await more(U + '.1', ago(0));
        const low = await js(`document.head.insertAdjacentHTML('beforeend', '<style>*{transition:none!important}</style>');
          const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), paint = l => { l.forEach(c => { x.fillStyle = c; x.fillRect(0, 0, 1, 1); }); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
          const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05; }, card = document.getElementById('c-0'), box = card.querySelector('.plearnbox'), low = [], colours = new Set();
          for (const t of ${JSON.stringify(topics)}) { card.className = card.className.replace(/\\bt-\\w+/, 't-' + t); const back = ['#fff']; for (let e = box, n = 1; e; e = e.parentElement) back.splice(n, 0, getComputedStyle(e).backgroundColor);
            for (const q of ['p', 'a', '.lnote']) { const f = getComputedStyle(box.querySelector(q)).color, m = light(paint(back.concat(f))), k = light(paint(back)), r = Math.max(m, k) / Math.min(m, k); if (r < 4.5) low.push(t + ' ' + q + ' ' + r.toFixed(1)); if (q === 'a') colours.add(f); } }
          return { low, colours: colours.size };`);
        check('the box is easy to read in the colours of all ' + topics.length + ' subjects, ' + mode + ' mode', !low.low.length && low.colours > 8 && topics.length >= 15, low.low.join(', ') + ' (' + low.colours + ' colours)');
      }
      await b.cdp('Emulation.setEmulatedMedia', { features: [] });

      await b.cdp('Network.setBypassServiceWorker', { bypass: true }); s.missing.add('/learn/daily/links.js');
      l = await more(U + '.1', null); check('without the list of official pages: the general pages, as before', !await js('return !!window.KV_LINKS') && l.length === 2 && l[1].url === 'https://learn.microsoft.com/en-us/training/azure/' && l.every(x => !x.note), l.map(x => x.url).join(' | '));
      s.missing.delete('/learn/daily/links.js'); await b.cdp('Network.setBypassServiceWorker', { bypass: false });
    },

    /* nothing sticks out of its card, on small phones, in both languages */
    layout: async () => {
      const out = () => js(`const bad = []; document.querySelectorAll('#feed .dcard').forEach(d => { const p = (d.querySelector('.post, .dinner') || d).getBoundingClientRect(); d.querySelectorAll('.btn, .share-btn, .choice, .txtlink, .uh-title, .pfstats, .chalimg, .saybtn, .plearnbox a, .lnote').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > p.right + 1 || r.left < p.left - 1)) bad.push(e.innerText.slice(0, 30) || e.className); if (e.scrollWidth > e.clientWidth + 1 && e.matches('.btn')) bad.push('text too wide: ' + e.innerText.slice(0, 30)); }); }); return [...new Set(bad)].slice(0, 4).join(' | ')`);
      const covered = () => js(`const all = [...document.querySelectorAll('#feed .hascp')], bad = all.filter(e => { const b = e.querySelector('.cpbtn').getBoundingClientRect(), w = document.createTreeWalker(e.querySelector('.snippet'), 4), r = document.createRange();
        for (let t; (t = w.nextNode());) { if (t.parentNode.className === 'num') continue; r.selectNodeContents(t); if ([...r.getClientRects()].some(q => q.width > 1 && q.right > b.left + 1 && q.left < b.right && q.top + 2 < b.bottom && q.bottom - 2 > b.top)) return true; } return false; }); return { boxes: all.length, bad: bad.map(e => e.querySelector('.snippet').textContent.replace(/\\s+/g, ' ').slice(0, 40)) };`);
      for (const w of [320, 360]) for (const lang of ['en', 'te']) {
        await b.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: 640, deviceScaleFactor: 2, mobile: true }); const at = w + ' px, ' + lang + ': ', bad = [];
        await open(learner({ units: 1, streak: 2, shSeen: 1, goalDays: 3, lang })); await goalCard(true); bad.push(await out());
        await b.until('window.KV_LINKS', 8000); await js(`for (const k in KV_LINKS) KV_LINKS[k] = ['OpenShift (OKD)', 'Create applications with the CLI', 'https://docs.okd.io/', '${new Date().toISOString().slice(0, 7)}']; document.querySelectorAll('#feed [data-learn]').forEach(b => b.click())`); await sleep(60); bad.push(await out());      /* the longest link text, on every card */
        await open(learner({ units: 3, streak: 2, lang }), '?profile=1'); bad.push(await out()); await tap('[data-progress]'); await b.until(`document.querySelector('#pgshare img')`, 4000); bad.push(await out());
        await open(lang === 'te' ? learner({ lang }) : null, LINK + '&s=4'); bad.push(await out()); await tap('[data-dugo]'); bad.push(await out()); await play(FIVE, () => true, lang === 'te'); await tap('[data-dunext]'); bad.push(await out());
        check(at + 'the goal card, the profile and the challenge fit', !bad.some(Boolean), bad.filter(Boolean).join(' / '));
        const code = []; for (const reels of [false, true]) { await open(learner({ units: 3, lang, reels })); code.push(await covered()); }      /* unit 4 of Python has long first lines */
        check(at + 'the Copy button covers no code', code.every(c => c.boxes >= 4 && !c.bad.length), JSON.stringify(code));
      }
    }
  };
  const names = ONLY.length ? ONLY : Object.keys(PARTS), wrong = names.filter(p => !PARTS[p]); if (wrong.length) { console.error('no such part: ' + wrong.join(', ')); process.exit(1); }
  for (const p of names) { const t = Date.now(); try { await PARTS[p](); } catch (e) { check(p + ' ran to the end', false, e.message); } console.log('      (' + p + ': ' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); }
  check('no errors in the page', !b.errors.length, b.errors.slice(0, 2).join(' | ')); await b.close(); await s.down(); r.done();
})().catch(e => { console.error('share_test.js stopped: ' + e.message); process.exit(1); });
