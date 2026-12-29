"""Opens every official page that a draft names (src of each card, link of each unit) and says which one does not answer, has moved or has lost its section. Not published.
       python learn/_src/draft/srcs.py <drafts.js> [more files]
   developers.redhat.com, gnu.org and the Fedora docs refuse scripts: they are only listed, look at them in a browser or with a web search. 91 pages took 15 seconds."""
import concurrent.futures as cf, json, re, subprocess, sys, urllib.error, urllib.parse, urllib.request
REFUSE = ('developers.redhat.com', 'www.gnu.org', 'docs.fedoraproject.org')
JS = ('const D = Object.assign({}, ...process.argv.slice(1).map(f => require(require("path").resolve(f)))), m = {};'
      'for (const [id, u] of Object.entries(D)) { (m[u.link[2]] = m[u.link[2]] || []).push(id + " link"); u.cards.forEach((c, i) => (m[c.src] = m[c.src] || []).push(id + " card " + (i + 1))); } process.stdout.write(JSON.stringify(m));')
PAGES = json.loads(subprocess.run(['node', '-e', JS, *sys.argv[1:]], capture_output=True, check=True).stdout.decode('utf-8'))

def look(url):
    if urllib.parse.urlparse(url).hostname in REFUSE: return 'look by hand'
    for _ in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; link-check)', 'Accept': 'text/html,*/*', 'Accept-Language': 'en'}), timeout=20) as a:
                page, now, part = a.read().decode('utf-8', 'replace'), a.geturl(), urllib.parse.urlparse(url).fragment
            if now.split('#')[0].rstrip('/') != url.split('#')[0].rstrip('/'): return 'moved to ' + now
            return 'no section #' + part if part and not re.search(r'''\bid=["']?%s["'\s>]''' % re.escape(part), page) else ''
        except urllib.error.HTTPError as e: err = 'HTTP %d' % e.code
        except Exception as e: err = str(e)[:80]
    return err

with cf.ThreadPoolExecutor(8) as ex: found = list(zip(PAGES, ex.map(look, PAGES)))
for url, what in found:
    if what: print(what, '|', url, '|', ', '.join(PAGES[url]))
print(len(found), 'pages,', sum(not w for _, w in found), 'answer,', sum(w == 'look by hand' for _, w in found), 'to look at by hand')
sys.exit(any(w and w != 'look by hand' for _, w in found))
