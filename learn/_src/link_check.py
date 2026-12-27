"""Opens the official page of every unit (learn/daily/links.js) and says which ones need a new address. Not published.

    python learn/_src/link_check.py            all pages, in less than a minute
    python learn/_src/link_check.py az k8s.a   only the units whose id starts like this; prints the title of each page too

A page is a problem when it does not answer, when it sends the reader to another address, or when the #place in it is gone.
A page that opens can still be the wrong one: after changing an address, compare the title with the name in links.js.
Run it before every facts check (learn/_review/REVIEWER.md, section 6). Exit code 1 when there is a problem.
"""
import concurrent.futures, gzip, html, json, pathlib, re, sys, time, urllib.error, urllib.request

SRC = pathlib.Path(__file__).parent.parent / "daily/links.js"
LINKS = json.loads(re.search(r"=\s*(\{.*\});\s*$", SRC.read_text(encoding="utf-8"), re.S).group(1))
HEAD = {"User-Agent": "Mozilla/5.0 (compatible; link-check)", "Accept": "text/html,*/*", "Accept-Language": "en", "Accept-Encoding": "gzip"}
SAME = re.compile(r"[?&](view|hl)=[^&#]*|/$")   # learn.microsoft.com and others only add these


def fetch(url):
    """(status or name of the error, final address, text); a second try after a second, because one lost connection is no problem"""
    for wait in (1, 0):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEAD), timeout=25) as r:
                body = r.read()
                return r.status, r.geturl(), (gzip.decompress(body) if r.headers.get("Content-Encoding") == "gzip" else body).decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            return e.code, url, ""
        except Exception as e:
            err = type(e).__name__
            time.sleep(wait)
    return err, url, ""


def look(page, places):
    """opens one page: {place: (problem or '', title of the page)}"""
    status, final, text = fetch(page)
    title = re.search(r"<h1[^>]*>(.*?)</h1>|<title[^>]*>(.*?)</title>", text, re.S)
    title = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>|¶", "", (title.group(1) or title.group(2) or "") if title else ""))).strip()
    if status != 200:
        return {p: (f"answers {status}", title) for p in places}
    if SAME.sub("", final) != SAME.sub("", page):
        return {p: (f"now leads to {final}", title) for p in places}
    found = lambda p: not p or re.search(r'\b(?:id|name)="?' + re.escape(p) + r'["\s>]', text)
    return {p: ("" if found(p) else f"has no place #{p} any more", title) for p in places}


def main(starts):
    units = [u for u in LINKS if not starts or u.startswith(tuple(starts))]
    pages = {}
    for u in units:
        page, _, place = LINKS[u][2].partition("#")
        pages.setdefault(page, set()).add(place)
    with concurrent.futures.ThreadPoolExecutor(28) as pool:
        seen = dict(zip(pages, pool.map(look, pages, pages.values())))
    wrong = 0
    for u in units:
        who, page, url = LINKS[u][:3]
        page_url, _, place = url.partition("#")
        problem, title = seen[page_url][place]
        wrong += bool(problem)
        if problem or starts:
            print(f"{'PROBLEM' if problem else 'ok     '} {u}  Official {who} page: {page}  {url}  {problem or 'title: ' + title[:80]}")
    print(f"link_check.py: {len(units)} units, {len(pages)} pages, {wrong or 'no'} problem{'' if wrong == 1 else 's'}")
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main(sys.argv[1:]))
