/* Runs all Learn tests, three at a time (about five minutes): one line for each, and every failure in full. Not published.
       node learn/_src/all_tests.js               before every release
       node learn/_src/all_tests.js app share     only app_test.js and share_test.js
   Long tests run in parts that do not need each other. Not more than three at a time, and no other heavy work meanwhile: the laptop gets slow, and then tests fail for no reason.
   speed_test.js measures time, so it runs alone, after this:   node learn/_src/speed_test.js . new again */
'use strict';
const { execFile } = require('child_process'), fs = require('fs'), path = require('path'), T0 = Date.now(), ONLY = process.argv.slice(2);
const ALL = ['share . make friend open', 'habit . shields newday mixed telugu', 'habit . goal back', 'lessons . fail', 'app . nonet', 'app . release',      // the longest first
  'lessons . pick other all', 'tap', 'share . more layout', 'lessons . saved old', 'interview . sets', 'interview . screen words', 'share . listen picture', 'newunits . order level fresh words', 'app . first missing telugu',
  'upgrade', 'pages'];
const file = name => path.join(__dirname, name + '_test.js'), secs = t => Math.round((Date.now() - t) / 1000) + ' s';
let failed = 0, checks = 0;

/* a part that is added to a test later must also be in the list above */
for (const name of new Set(ALL.map(x => x.split(' ')[0]))) {
  const has = (/parts: ([a-z ]+?) \(all/.exec(fs.readFileSync(file(name), 'utf8')) || ['', ''])[1].split(' ').filter(Boolean).sort().join(' ');
  const runs = ALL.filter(x => x.split(' ')[0] === name).flatMap(x => x.split(' ').slice(2)).sort().join(' ');
  if (has !== runs) { failed++; console.log('FAIL  ' + name + '_test.js has the parts "' + has + '", but all_tests.js runs "' + runs + '"'); }
}

const todo = ALL.filter(x => !ONLY.length || ONLY.includes(x.split(' ')[0]));
if (!todo.length) { failed++; console.log('FAIL  no such test: ' + ONLY.join(' ')); }
async function worker() {
  for (let x; (x = todo.shift());) {
    const [name, ...args] = x.split(' '), t = Date.now();
    const [err, out] = await new Promise(r => execFile(process.execPath, [file(name), ...args], { maxBuffer: 1e8 }, (e, a, b) => r([e, a + b])));
    const n = (out.match(/^ok /gm) || []).length; checks += n; if (err) failed++;
    console.log((err ? 'FAIL  ' : 'ok    ') + x + ': ' + n + ' checks, ' + secs(t) + (err ? '\n' + out.split('\n').filter(l => l.trim() && !/^ok /.test(l)).map(l => '          ' + l).join('\n') : ''));
  }
}
Promise.all([worker(), worker(), worker()]).then(() => { require('./test_browser.js').tidy(); console.log(failed ? 'all_tests.js: ' + failed + ' FAILED' : 'all_tests.js OK: ' + checks + ' checks, ' + secs(T0)); process.exit(failed ? 1 : 0); });
