/* Learn test of Interview Prep and of the word meanings, played like a learner on a small phone (audit items 44 and 45, January 2027). Not published.
       node learn/_src/interview_test.js [folder] [part ...]      folder: "." or another copy of the site, to see the test fail where it should
                                                                  parts: sets screen words (all, when none is named). They do not need each other
   sets: every question of every skill: the question and its code fit on the screen, then our answer, the key points, the follow-up and the mistake
   screen: the skills to choose from, what is downloaded, the progress that is kept, the mock interview, the profile
   words: a tap on a bold word opens the meaning that belongs to the skill of its card ("role" is something else in AWS, Kubernetes and Ansible)
   Run it after a change of an interview-<skill>.js file, of glossary.js, or of their code in app.js. About half a minute. */
'use strict';
const { browser, site, report, sleep, REPO } = require('./test_browser.js'), path = require('path');
const DIR = process.argv[2] && process.argv[2] !== '.' ? path.resolve(process.argv[2]) : REPO, ONLY = process.argv.slice(3);
const FEED = '/learn/daily/', now = new Date(), T0 = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
const learner = (tracks, more) => ({ tracks, done: { 'py.b.01.1': { ok: true, d: T0 - 2 } }, days: { [T0 - 1]: 6 }, streak: { n: 2, last: T0 - 1 }, best: 2, likes: {}, saved: {}, review: {}, reviewSeeded: 1, cr: 50, lang: 'en', firstSeen: T0 - 30, firstAns: T0 - 30,
  buddy: { mode: 'off', seen: {}, nameAsked: 1, firstTipDone: 1 }, ...more });

(async () => {
  const r = report('interview_test.js'), check = r.check, s = await site(DIR).start(), b = await browser({ width: 360, height: 640 }), js = b.js, U = s.url + FEED;
  const SKILLS = (/IV_SKILLS = \[([^\]]*)\]/.exec(s.read(FEED + 'app.js')) || ['', ''])[1].match(/[a-z0-9]+/g) || [];
  const open = async (state, query) => {                                                          // a phone with the progress `state`
    await js('window.oldPage = 1'); await b.open(s.url + '/learn/manifest.webmanifest'); await b.until(`!window.oldPage && location.pathname.endsWith('webmanifest')`, 9000);
    await b.cdp('Storage.clearDataForOrigin', { origin: s.url, storageTypes: 'all' });
    await js(`localStorage.setItem('kv-learn-feed', ${JSON.stringify(JSON.stringify(state))})`); s.log.length = 0;
    await b.open(U + query); if (!await b.until('window.KVLearn && KVLearn.ready && document.querySelector("#feed > .dcard")', 9000)) throw new Error('the page did not open: ' + query);
  };
  const st = () => js(`return JSON.parse(localStorage.getItem('kv-learn-feed') || '{}')`);
  const text = sel => js(`const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''`);
  const tap = sel => js(`const e = document.querySelector(${JSON.stringify(sel)}); if (!e) throw new Error('nothing to tap: ' + ${JSON.stringify(sel)}); e.click()`);
  const setup = sk => b.until(`document.querySelector('.ivpage [data-ivstart]') && document.querySelector('[data-ivskill="${sk}"]').getAttribute('aria-pressed') === 'true'`);
  const files = () => [...new Set(s.log.map(u => (/interview-(\w+)\.js/.exec(u) || [])[1]).filter(Boolean))].join(' ');

  const PARTS = {
    async sets() {
      await open(learner(['py']), '?interview=py');
      for (const sk of SKILLS) {
        const x = { bad: [], seen: new Set(), side: 0, all: 0, ready: '' };
        for (const lv of ['b', 'i', 'a']) {
          await js('window.oldPage = 1'); await b.open(U + '?interview=' + sk); await b.until('!window.oldPage'); if (!await setup(sk)) { x.bad.push('the questions did not open'); break; }
          /* five questions at a time until each one of this level was there. Everything that a learner sees is compared with the file */
          const y = await js(`
            const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], bad = [], seen = new Set(), flat = t => String(t).replace(/\`([^\`]+)\`/g, '$1').replace(/\\*\\*([^*]+)\\*\\*/g, '$1');
            const all = window.KV_IV['${sk}'].filter(q => !q.retired), want = all.filter(q => q.level === '${lv}');
            const code = () => { const p = $('.ivpage pre.snippet'); if (!p) return ''; const c = p.cloneNode(true); c.querySelectorAll('.num').forEach(n => n.remove()); return c.textContent; };
            const covers = () => { const p = $('.ivpage pre.snippet'), c = $('.ivpage .cpbtn'); if (!p || !c) return false; const d = c.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(p);
              return [...g.getClientRects()].some(x => x.width && x.right > d.left + 1 && x.left < d.right - 1 && x.bottom > d.top + 1 && x.top < d.bottom - 1); };
            let side = 0; $('[data-ivlevel="${lv}"]').click();
            for (let n = 0; n < 12 && want.some(q => !seen.has(q.id)); n++) {
              $(n ? '[data-ivagain]' : '[data-ivstart]').click(); let cards = 0;
              for (; $('[data-ivshow]'); cards++) {
                const t = $('.ivq').textContent, same = all.filter(q => flat(q.q) === t), q = same.find(q => (q.code || '') === code()) || same[0]; if (!q) return { bad: ['not in the file: ' + t], seen: [] };
                const say = (wrong, t) => { if (wrong) bad.push(q.id + ': ' + t); }, page = t => { say(document.documentElement.scrollWidth > innerWidth, t + ' is wider than the screen'); say(/undefined|NaN|\\[object/.test($('.ivpage').textContent), t + ' has unfinished text'); say(code() !== (q.code || ''), t + ' does not show the code of the file'); say(covers(), 'the Copy button stands on the code'); };
                seen.add(q.id); page('the question'); if ($$('.ivpage pre').some(p => p.scrollWidth > p.clientWidth + 1)) side++;
                $('[data-ivshow]').click(); page('the answer');
                say($('.ivans p').textContent !== flat(q.answer), 'our answer is not the one of the file'); say($$('[data-ivpt]').length !== q.points.length, 'the key points are not all there');
                say($('.ivpts legend').getBoundingClientRect().top <= $('.ivpts').getBoundingClientRect().top, 'the heading of the key points cuts the box open');
                say($$('.ivmore p').map(p => p.textContent).join('|') !== [q.follow, q.mistake].filter(Boolean).map(flat).join('|'), 'the follow-up or the mistake is missing');
                $('[data-ivrate="2"]').click();
              }
              if (cards !== 5) bad.push('a round has ' + cards + ' questions, not 5');
            }
            return { bad, seen: [...seen], side, all: all.length, ready: $('.ivready').innerText.replace(/\\s+/g, ' ') };`);
          x.bad.push(...y.bad); y.seen.forEach(id => x.seen.add(id)); x.side += y.side || 0; x.all = y.all; x.ready = y.ready;
        }
        check(`${sk}: every question was played, and the progress says so`, x.all >= 24 && x.seen.size === x.all && x.ready.includes(`${x.all}/${x.all} seen`), x.ready);
        check(`${sk}: question, code, answer and points are the ones of the file, and fit on the screen`, !x.bad.length, [...new Set(x.bad)].slice(0, 4).join(' | ') || (x.side ? x.side + ' long line(s) of code to move sideways' : ''));
      }
    },

    async screen() {
      await open(learner(['k8s', 'git', 'py']), '?interview=1'); await setup('py');
      const chips = await js(`return [...document.querySelectorAll('[data-ivskill]')].map(x => x.dataset.ivskill)`);
      check('the own skills stand first, then the others', chips.length === SKILLS.length && chips.slice(0, 3).sort().join() === 'git,k8s,py', chips.join(' '));
      check('every button is high enough for a finger, and nothing is wider than a small phone', await js(`return [...document.querySelectorAll('.ivpage button, .ivpage .btn')].every(x => x.offsetHeight >= 44) && document.documentElement.scrollWidth <= innerWidth`));
      check('the chosen skill and level are filled, the others are not', await js(`const c = e => getComputedStyle(e).backgroundColor, all = [...document.querySelectorAll('[data-ivskill], [data-ivlevel]')], on = all.filter(x => x.getAttribute('aria-pressed') === 'true'); return on.length === 2 && c(on[0]) === c(on[1]) && all.every(x => (c(x) === c(on[0])) === on.includes(x))`));
      check('only the questions of one skill are downloaded', files() === 'py', files());
      await tap('[data-ivskill="k8s"]'); await setup('k8s');
      check('a tap on Kubernetes opens its questions', /Kubernetes/.test(await text('.ivready')) && files() === 'py k8s' && await js(`return location.search === '?interview=k8s'`), files());

      await tap('[data-ivmock]'); let n = 0; const lv = [];
      while (await js(`return !!document.querySelector('[data-ivshow]')`) && n < 9) {
        lv.push(await js(`const t = document.querySelector('.ivq').textContent, q = window.KV_IV.k8s.find(x => x.q.replace(/\`|\\*\\*/g, '') === t); return q.level`));
        if (!n) check('the mock interview runs a clock', /^1:(30|29|28)$/.test(await text('.ivclock')), await text('.ivclock'));
        await tap('[data-ivshow]'); await js(`document.querySelectorAll('[data-ivpt]')[0].click()`); await tap(`[data-ivrate="${n % 3}"]`); n++;
      }
      check('a mock interview has five questions, from Basic to Advanced', n === 5 && lv.filter(x => x === 'b').length === 2 && lv.filter(x => x === 'i').length === 2 && lv.filter(x => x === 'a').length === 1, lv.sort().join(' '));
      const q = (await st()).iv.q;
      check('the ratings are kept: missed ones come back tomorrow, good ones later', Object.keys(q).length === 5 && Object.values(q).every(x => x.due - T0 === [1, 3, 3][x.r]), Object.values(q).map(x => x.r + ':+' + (x.due - T0)).join(' '));
      check('the end shows what to practise', /Mock interview done/.test(await text('.ivpage')) && /Points to practise/.test(await text('.ivpage')));
      await tap('[data-ivleave]'); check('Leave goes back to the lessons', await b.until(`document.querySelector('.dcard[data-j]') && !document.querySelector('.ivpage')`));
      await open(learner(['git'], { iv: { q } }), '?profile=1');
      check('the profile shows the skill', await b.until(`document.querySelector('[data-ivopen="k8s"]')`) && /Kubernetes · .*5\/24 seen/.test(await text('#feed')));
      await tap('[data-ivopen="k8s"]'); check('and opens it again', await setup('k8s') && /5\/24 seen/.test(await text('.ivready')), await text('.ivready'));
    },

    async words() {
      /* in the text of a lesson: it is drawn before the word meanings arrive (glossMark) */
      const box = async w => js(`const g = [...document.querySelectorAll('.dcard[data-j="0"] .gterm')].find(x => x.textContent.toLowerCase() === ${JSON.stringify(w)}); if (!g) return 'no box'; g.click(); const p = document.querySelector('.gpop .gdef strong'); return p ? p.textContent : 'nothing opened'`);
      for (const [id, word, term] of [['aws.b.02.1', 'role', 'Role (AWS)'], ['gcp.b.02.1', 'role', 'Role (Google Cloud)'], ['k8s.a.09.1', 'role', 'Role (Kubernetes)'], ['k8s.a.09.1', 'rbac', 'RBAC'], ['ans.a.09.1', 'role', 'Role (Ansible)'], ['pbi.i.11.1', 'role', 'Row-level security (RLS)'],
        ['aws.b.04.1', 'key', 'Object (in storage)'], ['de.a.15.1', 'key', 'Key (Kafka)'], ['lx.i.10.1', 'where', 'no box']]) {
        await open(learner([id.split('.')[0]]), '#card=' + id); await b.until(`window.KV_GLOSS && document.querySelector('.gamebreak, .memecard')`);
        const was = await box(word); check(`lesson ${id}: "${word}" opens ${term === 'no box' ? 'no box (it is an ordinary word there)' : term}`, was === term, was);
      }
      /* in an explanation: it is written after the word meanings have arrived (gl) */
      for (const [id, word, term] of [['az.b.02.3', 'containers', 'Container (Blob Storage)'], ['az.a.16.5', 'module', 'Module (Bicep)'], ['sql.a.12.6', 'key', 'Key'], ['dk.b.01.2', 'container', 'Container']]) {
        await open(learner([id.split('.')[0]]), '#card=' + id); await b.until(`window.KV_GLOSS && document.querySelector('.gamebreak, .memecard')`);
        await tap('.dcard[data-j="0"] .choice, .dcard[data-j="0"] .bugline'); await b.until(`!document.querySelector('.dcard[data-j="0"] .dres').hidden`, 2000);
        const was = await box(word); check(`explanation ${id}: "${word}" opens ${term}`, was === term, was);
      }
      check('the meaning fits on the screen and can be closed', await js(`const p = document.querySelector('.gpop'), ok = p && p.offsetHeight > 30 && document.documentElement.scrollWidth <= innerWidth; p && p.querySelector('[data-gclose]').click(); return ok && !document.querySelector('.gpop')`));
    }
  };

  try {
    for (const p in PARTS) if (!ONLY.length || ONLY.includes(p)) await PARTS[p]();
    if (ONLY.some(p => !PARTS[p])) check('every named part exists', false, ONLY.join(' '));
    check('no script errors', !b.errors.length, b.errors.join(' | ').slice(0, 300));
  } catch (e) { check('the test ran to the end', false, e.message); } finally { await b.close(); }
  r.done();
})();
