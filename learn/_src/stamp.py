"""Automatic ?v= version stamps for Learn (audit 7 Dec 2026, item 57).

Every Learn file that a page loads gets ?v=<first 8 hex characters of the md5 of the file>. A changed file therefore always
gets a new URL, and the files saved on the phone (sw.js serves ?v= files cache-first) can never keep an old copy.
Site files in /assets/ use the site's own rule from _tools/parts.py (one md5 over tokens.css, base.css, style.css, site.js),
so Learn pages load exactly the same URLs as the rest of the site.

Run after ANY change in learn/ (it is the Learn build):   python learn/_src/stamp.py
  1. makes the lesson files from tracks.js and te.js (split.js),
  2. stamps the versions of the Interview Prep files inside app.js,
  3. rebuilds the pages with compose.py and skill_pages.py, which stamp every ?v= in the pages they write.
`node learn/_src/check.js` fails when any ?v= does not match its file, so a forgotten build is caught before publishing.
"""
import hashlib, pathlib, re, subprocess, sys

S = pathlib.Path(__file__).parent
REPO = S.parent.parent
SITE_FILES = ("tokens.css", "base.css", "style.css", "site.js")
TEXT_EXT = (".js", ".css", ".html", ".json", ".webmanifest", ".svg", ".txt")
REF = re.compile(r"(/(?:learn|assets)/[A-Za-z0-9_./-]+?)\?v=[0-9A-Za-z]+")


def ver(rel):
    """version of one Learn file: the first 8 hex characters of its md5. In text files CRLF counts as LF, so Windows and
    Linux checkouts give the same version. learn/_src/check.js uses the same rule."""
    data = (REPO / rel.lstrip("/")).read_bytes()
    if rel.endswith(TEXT_EXT):
        data = data.replace(b"\r\n", b"\n")
    return hashlib.md5(data).hexdigest()[:8]


def site_ver():
    """the site's ASSET_VERSION, computed exactly like _tools/parts.py"""
    return hashlib.md5(b"".join((REPO / "assets" / n).read_bytes() for n in SITE_FILES)).hexdigest()[:8]


def stamp(text):
    """set every ?v= on a /learn/ file or a site /assets/ file to its current version; other URLs stay as they are"""
    def one(m):
        path = m.group(1)
        if path.startswith("/assets/"):
            return path + "?v=" + site_ver() if path.count("/") == 2 and path.rsplit("/", 1)[1] in SITE_FILES else m.group(0)
        return path + "?v=" + ver(path) if (REPO / path.lstrip("/")).is_file() else m.group(0)
    return REF.sub(one, text)


def stamp_app():
    """app.js loads the Interview Prep files itself, so their versions live inside app.js (the lesson files: kvFiles in the page head, compose.py)"""
    p = REPO / "learn/daily/app.js"
    src = p.read_bytes().decode("utf-8")   # bytes: keep the file's own line endings
    skills = re.findall(r"'([a-z0-9]+)'", re.search(r"IV_SKILLS = \[([^\]]*)\]", src).group(1))
    iv = "{ " + ", ".join(f"{s}: '{ver(f'learn/daily/interview-{s}.js')}'" for s in skills) + " }"
    out, n = re.subn(r"IV_V = \{[^}]*\}", "IV_V = " + iv, stamp(src))
    if n != 1:
        sys.exit("stamp.py: IV_V map not found in app.js")
    if out != src:
        p.write_bytes(out.encode("utf-8"))
    return out != src


if __name__ == "__main__":
    print(subprocess.run(["node", str(S / "split.js")], check=True, capture_output=True, text=True, encoding="utf-8").stdout.strip())
    changed = stamp_app()
    print("app.js versions", "updated" if changed else "already current")
    for tool in ("compose.py", "skill_pages.py"):
        subprocess.run([sys.executable, str(S / tool)], check=True, stdout=subprocess.DEVNULL)
        print("built pages with", tool)
