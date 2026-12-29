/* Format rules of learn/_review/WRITER.md for new units that are not merged yet. Not published.
       node learn/_src/draft/lint.js <drafts.js> [more files]      a draft file: { '<new unit id>': { title, level, after, link, cards: [...] } } */
const D = Object.assign({}, ...process.argv.slice(2).map(f => require(require('path').resolve(f)))); const out = [], n = {};
const FIELDS = { learn: ['title', 'body'], choice: ['q', 'a', 'w', 'why'], output: ['code', 'lang', 'a', 'w', 'why'], bug: ['q', 'code', 'lang', 'bad', 'why', 'fix'], order: ['q', 'items', 'why'], pipe: ['q', 'steps', 'extra', 'why'], indent: ['q', 'step', 'lang', 'lines', 'why'], cmd: ['q', 'parts', 'extra', 'why'], check: ['q', 'a', 'w', 'why'] };
for (const [id, u] of Object.entries(D)) {
  const ty = u.cards.map(c => c.t), main = ty.filter(t => t !== 'check');
  if (ty[0] !== 'learn' || ty.filter(t => t === 'learn').length !== 1) out.push(id + ': exactly one learn card, first');
  if (ty.slice(-2).join() !== 'check,check' || ty.filter(t => t === 'check').length !== 2) out.push(id + ': exactly two checks, last');
  if (main.length < 6 || main.length > 8) out.push(id + ': ' + main.length + ' cards before the checks'); if (new Set(main).size < 4) out.push(id + ': only ' + [...new Set(main)].join());
  u.cards.forEach((c, i) => {
    const w = id + ' card ' + (i + 1); n[c.t] = (n[c.t] || 0) + 1;
    for (const f of FIELDS[c.t]) if (c[f] === undefined) out.push(w + ': ' + f + ' is missing');
    if (!c.src) out.push(w + ': no src');
    const all = JSON.stringify(c, (k, v) => k === 'src' || k === 'verify' ? undefined : v);
    if (/[\u2013\u2014\u200b-\u200f\u2018\u2019\u201c\u201d]/.test(all)) out.push(w + ': a dash, a curly quote or an invisible character');
    if (/\b(he|she|his|her|him|hers)\b/i.test(all)) out.push(w + ': he/she');
    if (c.why) { const s = c.why.replace(/`[^`]*`/g, 'x').split(/[.!?](?:\s|$)/).filter(x => x.trim()).length; if (s > 3) out.push(w + ': why has ' + s + ' sentences'); if (c.why.length > 210) out.push(w + ': why has ' + c.why.length + ' characters'); }
    const lines = c.t === 'indent' ? c.lines.map(l => ' '.repeat(l[0]) + l[1]) : c.code === undefined ? [] : [].concat(c.code).join('\n').split('\n'); if (lines.length > (c.t === 'indent' ? 12 : 10)) out.push(w + ': ' + lines.length + ' code lines'); lines.forEach(l => { if (l.length > (c.t === 'bug' || c.t === 'indent' ? 27 : 33)) out.push(w + ': code line of ' + l.length + ' characters'); });
    if (c.t === 'pipe') c.steps.concat(c.extra).forEach(x => { if (x[0].length > 4) out.push(w + ': the label ' + x[0] + ' is cut off, 4 letters fit'); });
    if (c.w) { const L = c.w.map(x => x.length), a = c.a.length; if (a > 1.6 * Math.max(...L) && a > 25) out.push(w + ': the answer is much longer than the wrong options (' + a + ' / ' + L + ')'); if (new Set(c.w).size !== 3 || c.w.includes(c.a)) out.push(w + ': options repeat'); }
  });
}
console.log(Object.keys(D).length, 'units,', Object.values(D).reduce((s, u) => s + u.cards.length, 0), 'cards', JSON.stringify(n)); console.log(out.length ? out.join('\n') : 'format ok');
