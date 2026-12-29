"""Runs every example of new lessons for real, before they are merged. Not published.
       python learn/_src/draft/run.py <drafts.js>
   A card says in "verify" what must come out (the field is left out when the card is merged):
     SQL (SQLite):  setup  the tables;  rows  the expected rows;  run  other code than the card's;  noRows;  error  part of the error text;
                    then  [query, rows]  a look at the table afterwards;  also  [[query, rows], ...]  the wrong options and what they really give
                    bug cards:  badRows / badError  and  fixRows,  after  a query that is run afterwards
     Linux (bash):  pre  what happens before the card's code;  run  other code than the card's;  post;  expect  the expected text;
                    any  the order of the lines is free;  trim / loose  spaces do not count;  also  [[command, text], ...]
                    bug cards:  badOut / fixOut / badLines / fixLines,  cd  the folder for a first line "cd ..."
   The answer on the card must be the real result, and no wrong option may be. Commands that need Linux itself or administrator rights (chown, systemctl) cannot run here:
   leave "verify" out and give the official page in "src".
   Without "verify", the text itself is still checked: every YAML (lang k8s, ci, compose, yaml; bug cards after the fix) must be valid YAML, every shell code must be readable for bash (bash -n)."""
import json, os, pathlib, re, shutil, sqlite3, subprocess, sys, tempfile, concurrent.futures as cf
D = json.loads(subprocess.run(['node', '-e', 'process.stdout.write(JSON.stringify(require(require("path").resolve(process.argv[1]))))', sys.argv[1]], capture_output=True, check=True).stdout.decode('utf-8'))
BASH = next((p for p in ('C:/Program Files/Git/usr/bin/bash.exe', 'C:/Program Files/Git/bin/bash.exe', '/bin/bash', shutil.which('bash')) if p and os.path.exists(p)), None)      # not the bash.exe of Windows itself
BASE = pathlib.Path(tempfile.mkdtemp(prefix='kv-draft-'))

def fmt(rows): return [[('NULL' if v is None else str(int(v)) if isinstance(v, float) and v == int(v) else str(v)) for v in r] for r in rows]
def split(code):
    out, buf = [], ''
    for line in code.split('\n'):
        if line.strip().startswith('--'): continue
        buf += line + '\n'
        if sqlite3.complete_statement(buf): out.append(buf); buf = ''
    if buf.strip(): out.append(buf)
    return out
def run(setup, code):
    c = sqlite3.connect(':memory:', isolation_level=None); c.executescript(setup or ''); rows = None
    try:
        for s in split(code):
            cur = c.execute(s)
            if cur.description: rows = cur.fetchall()
        return c, rows, ''
    except Exception as e: return c, rows, str(e)

def sql(job):
    uid, i, c = job; v = c['verify']; w = f'{uid} card {i} ({c["t"]})'; bad = []
    def exp(rows, want, what):
        if rows is None or fmt(rows) != fmt(want): bad.append(f'{w} {what}: got {rows} instead of {want}')
    if c['t'] == 'bug':
        wrong = '\n'.join(c['code']); right = '\n'.join(c['fix'] if n == c['bad'] else l for n, l in enumerate(c['code']))
        for name, code in (('bad', wrong), ('fix', right)):
            db, rows, err = run(v['setup'], code)
            if 'after' in v and not err: rows = db.execute(v['after']).fetchall()
            if name == 'bad' and 'badError' in v:
                if v['badError'] not in err: bad.append(f'{w} bad line: expected the error "{v["badError"]}", got "{err}" {rows}')
            elif err: bad.append(f'{w} {name}: {err}')
            elif name + 'Rows' in v: exp(rows, v[name + 'Rows'], name)
        return bad
    db, rows, err = run(v['setup'], v.get('run') or c['code'])
    if 'error' in v:
        if v['error'] not in err: bad.append(f'{w}: expected the error "{v["error"]}", got "{err}"')
    elif err: bad.append(f'{w}: {err}')
    elif not v.get('noRows'): exp(rows, v['rows'], 'result')
    if v.get('then'): exp(db.execute(v['then'][0]).fetchall(), v['then'][1], 'afterwards')
    for q, want in v.get('also', []): exp(run(v['setup'], q)[1], want, 'also')
    if c['t'] in ('output', 'check') and 'rows' in v:           # the answer on the card must be the real result
        R = fmt(v['rows']); forms = {'No rows'} if not R else {'\n'.join(' | '.join(r) for r in R), ', '.join(' | '.join(r) for r in R)}
        if c['a'] not in forms: bad.append(f'{w}: the answer says {c["a"]!r}, the database says {forms}')
        for x in c['w']:
            if x in forms: bad.append(f'{w}: a wrong option is the real result: {x!r}')
    elif c['t'] == 'choice' and 'rows' in v and c['a'] != fmt(v['rows'])[0][0]: bad.append(f'{w}: answer {c["a"]!r} but result {v["rows"]}')
    return bad

def sh(script):
    d = tempfile.mkdtemp(dir=BASE)
    try:
        r = subprocess.run([BASH, '--noprofile', '--norc', '-c', 'exec 2>&1\n' + script], cwd=d, capture_output=True, text=True, encoding='utf-8', stdin=subprocess.DEVNULL, timeout=40, env={**os.environ, 'LC_ALL': 'C', 'MSYS': 'winsymlinks:sys'})
        return r.stdout.replace('\r', '').rstrip('\n')
    finally: shutil.rmtree(d, ignore_errors=True)
def norm(s, v): return '\n'.join(sorted(s.split('\n'))) if v.get('any') else ' '.join(s.split()) if v.get('loose') else '\n'.join(x.strip() for x in s.split('\n')) if v.get('trim') else s
def shell(job):
    uid, i, c = job; v = c['verify']; w = f'{uid} card {i} ({c["t"]})'; out = []; pre = v.get('pre', '') + '\n'
    if c['t'] == 'bug':
        for name, lines in (('bad', c['code']), ('fix', [c['fix'] if n == c['bad'] else l for n, l in enumerate(c['code'])])):
            lines = [('cd ' + v['cd'] + ' || exit 9') if n == 0 and v.get('cd') else l for n, l in enumerate(lines)]
            got = sh(pre + '\n'.join(lines))
            if name + 'Out' in v and not re.search(v[name + 'Out'], got, re.M): out.append(f'{w} {name}: {got!r} does not contain {v[name + "Out"]!r}')
            if name == 'fix' and v.get('badOut') and re.search(v['badOut'], got, re.M): out.append(f'{w}: the fix still shows the error')
            if name + 'Lines' in v and len(got.split('\n')) != v[name + 'Lines']: out.append(f'{w} {name}: {got!r} has not {v[name + "Lines"]} line(s)')
        return out
    code = v.get('run') or c['code']; got = sh(pre + code + '\n' + v.get('post', ''))
    if norm(got, v) != norm(v['expect'], v): out.append(f'{w}: got {got!r} instead of {v["expect"]!r}')
    if c['t'] in ('output', 'check') and c.get('code') and not v.get('post') and not v.get('run'):
        if norm(got, v) != c['a']: out.append(f'{w}: the answer says {c["a"]!r}, bash says {got!r}')
        for x in c['w']:
            if x == norm(got, v): out.append(f'{w}: a wrong option is the real result {x!r}')
    for cmd, want in v.get('also', []):
        g = sh(pre + code + ' > /dev/null\n' + cmd)
        if norm(g, {'trim': 1}) != want: out.append(f'{w} also {cmd!r}: got {g!r} instead of {want!r}')
    return out

def text(c):                                                                     # the code of a card as one text, a bug card after its fix
    if c['t'] == 'indent': return '\n'.join(' ' * n + t for n, t in c['lines'])
    if c['t'] == 'bug': return '\n'.join(c['fix'] if n == c['bad'] else l for n, l in enumerate(c['code']))
    return c.get('code') or ''
def readable(job):
    uid, i, c = job; w = f'{uid} card {i} ({c["t"]})'
    if c['lang'] == 'shell':
        r = subprocess.run([BASH, '--noprofile', '--norc', '-n', '-c', text(c)], capture_output=True, text=True, encoding='utf-8', stdin=subprocess.DEVNULL, timeout=40)
        return [f'{w}: bash cannot read it: {r.stderr.strip()}'] if r.returncode or r.stderr.strip() else []
    import yaml
    try: return [] if isinstance(yaml.safe_load(text(c)), (dict, list)) else [f'{w}: the YAML is only one text']
    except yaml.YAMLError as e: return [f'{w}: not valid YAML: {e}']

jobs = [(uid, i, c) for uid, u in D.items() for i, c in enumerate(u['cards'], 1) if c.get('verify')]; plain = [(uid, i, c) for uid, u in D.items() for i, c in enumerate(u['cards'], 1) if c.get('lang') in ('shell', 'k8s', 'ci', 'compose', 'yaml') and text(c)]; isSql = lambda j: j[2].get('lang') == 'sql' or 'setup' in j[2]['verify']
S, B = [j for j in jobs if isSql(j)], [j for j in jobs if not isSql(j)]; bad = [x for j in S for x in sql(j)]
with cf.ThreadPoolExecutor(6) as ex: bad += [x for r in ex.map(shell, B) for x in r] + [x for r in ex.map(readable, plain) for x in r]
shutil.rmtree(BASE, ignore_errors=True); rest = sum(len(u['cards']) for u in D.values()) - len(jobs)
print(f'{len(S)} cards run in SQLite {sqlite3.sqlite_version}, {len(B)} in bash, {len(plain)} texts read as YAML or shell,', f'{len(bad)} problem(s)' if bad else 'all as written', f'({rest} cards have nothing to run)'); print('\n'.join(bad)); sys.exit(1 if bad else 0)
