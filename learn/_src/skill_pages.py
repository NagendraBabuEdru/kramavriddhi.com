"""Builds the public, Google-findable skill pages (owner: "make Learn public", 30 Nov 2026).
   learn/skills/index.html (hub) + learn/skills/<slug>/index.html for every skill in learn/daily/tracks.js.
   English only (owner decision 6d). Run: python learn/_src/skill_pages.py   (needs node on PATH)"""
import html, json, pathlib, re, subprocess, sys
sys.dont_write_bytecode = True   # no __pycache__ folder inside learn/
from stamp import stamp   # sets every ?v= from the file's contents (learn/_src/stamp.py)

S = pathlib.Path(__file__).parent
REPO = S.parent.parent
SLUG = {"py": "python", "az": "azure-data-engineering", "de": "data-engineering", "snow": "snowflake", "aws": "aws",
        "gcp": "google-cloud", "git": "git", "lx": "linux", "rh": "red-hat", "sql": "sql", "pbi": "power-bi",
        "dk": "docker", "k8s": "kubernetes", "ans": "ansible", "ops": "devops-ci-cd"}
LEVEL = {"b": "Basic", "i": "Intermediate", "a": "Advanced"}
OLD_T = "Free Azure Data Engineering Course (Basic to Advanced) | Kramavriddhi"
OLD_D = "Free Azure Data Engineering course plan on YouTube: Data Factory, Databricks, Microsoft Fabric, Delta Lake, streaming, governance and CI/CD, from basic to advanced with projects."
OLD_U = "https://kramavriddhi.com/courses/azure-data-engineering/"

dump = subprocess.run(["node", "-e", "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.KV_TRACKS))",
                       str(REPO / "learn/daily/tracks.js")], capture_output=True, text=True, encoding="utf-8", check=True).stdout
T = json.loads(dump)
top = (S / "top.html").read_text(encoding="utf-8")
bottom = (S / "bottom.html").read_text(encoding="utf-8")
esc = lambda s: html.escape(str(s), quote=True)

def rich(s):
    s = esc(s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)

def page(out, title, desc, url, body, jsonld):
    t = top.replace(OLD_T, esc(title)).replace(OLD_D, esc(desc)).replace(OLD_U, url)
    t = t.replace("</head>", '  <link rel="stylesheet" href="/learn/common/learn.css?v=auto">\n'
                  '  <script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False).replace("</", "<\\/") + '</script>\n</head>', 1)
    p = REPO / out
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(stamp(t + body + bottom), encoding="utf-8", newline="\n")
    print("wrote", out)

def sample(t):
    """one explainer + two practice questions (answer folded), from the first live units"""
    units = [u for u in t["units"] if u["cards"]]
    learn = next((c for u in units for c in u["cards"] if c["t"] == "learn"), None)
    qs = [c for u in units[:6] for c in u["cards"] if c["t"] in ("choice", "check") and c.get("q") and not c.get("code")][:2]
    out = ""
    if learn:
        out += '<div class="skcard"><p class="kicker">💡 Learn</p><h3>' + esc(learn["title"]) + '</h3><p>' + rich(learn["body"]) + '</p></div>'
    for c in qs:
        out += ('<div class="skcard"><p class="kicker">Try it</p><p><strong>' + rich(c["q"]) + '</strong></p><ul class="skopts">' +
                "".join("<li>" + rich(o) + "</li>" for o in sorted([c["a"]] + c["w"], key=lambda x: x.lower())) + '</ul>'
                '<details><summary>Show the answer</summary><p>✓ <strong>' + rich(c["a"]) + '</strong>. ' + rich(c.get("why", "")) + '</p></details></div>')
    return out

total_cards = sum(len(u["cards"]) for t in T["tracks"] for u in t["units"])
hub_items = []
for t in T["tracks"]:
    slug = SLUG[t["id"]]
    url = "https://kramavriddhi.com/learn/skills/" + slug + "/"
    units = [u for u in t["units"] if u["cards"]]
    n_cards = sum(len(u["cards"]) for u in units)
    title = "Learn " + t["name"] + " free, step by step (Basic to Advanced) | Kramavriddhi"
    desc = ("Free " + t["name"] + " lessons on your phone: " + str(len(units)) + " short units, " + str(n_cards) +
            " cards with quizzes and games, from Basic to Advanced. No login, works offline.")
    start = "/learn/daily/?skill=" + t["id"]
    levels = ""
    for lv in "bia":
        us = [u for u in units if u["level"] == lv]
        if not us: continue
        levels += ('<h3>' + LEVEL[lv] + ' <span class="muted">· ' + str(len(us)) + ' units</span></h3><ol class="sklist">' +
                   "".join('<li value="' + str(u["n"]) + '">' + esc(u["title"]) + '</li>' for u in us) + '</ol>')
    body = ('    <main class="game skillpage t-' + esc(t["topic"].lower()) + '">\n'
            '      <p class="crumbs"><a href="/">Home</a> › <a href="/learn/">Learn by Playing</a> › <a href="/learn/skills/">Skills</a> › ' + esc(t["name"]) + '</p>\n'
            '      <h1>Learn ' + esc(t["name"]) + ' free, step by step</h1>\n'
            '      <p class="lede">' + esc(t["blurb"]) + '</p>\n'
            '      <p class="skstats"><strong>' + str(len(units)) + '</strong> units · <strong>' + str(n_cards) + '</strong> cards · Basic → Intermediate → Advanced · free, no login</p>\n'
            '      <p><a class="btn go skgo" href="' + start + '">Start learning ' + esc(t["name"]) + ' ▶</a></p>\n'
            + ('      <p><a href="/learn/daily/?interview=' + t["id"] + '">🎤 Practise ' + esc(t["name"]) + ' interview questions</a></p>\n' if t["id"] in ("py", "sql", "lx", "az", "aws") else '') +
            '      <h2>How it works</h2><ul class="skhow"><li>Short cards like Instagram reels: read, answer, see why.</li>'
            '<li>Strict order: each unit builds on the one before.</li><li>Quizzes, code puzzles and game breaks keep it fun.</li>'
            '<li>Missed cards come back for review. A daily goal of 6 cards builds a streak.</li>'
            '<li>Finish a level, then take a 10-question challenge for a self-check badge (not an official certificate).</li>'
            '<li>Works on any phone, even offline after the first visit.</li></ul>\n'
            '      <h2>Try a few cards</h2>' + sample(t) + '\n'
            '      <h2>Full syllabus</h2>' + levels + '\n'
            '      <p><a class="btn go skgo" href="' + start + '">Start learning ' + esc(t["name"]) + ' ▶</a></p>\n'
            '      <p class="nhelp">Kramavriddhi Learn is free and independent. Facts are checked against the official documentation. Badges are self-checks, not official certificates. Found a mistake or have an idea? <a href="/contact/">Tell us</a>.</p>\n'
            '    </main>\n')
    jsonld = {"@context": "https://schema.org", "@type": "Course", "name": "Learn " + t["name"] + " step by step",
              "description": desc, "url": url, "inLanguage": "en", "isAccessibleForFree": True,
              "provider": {"@type": "Organization", "name": "Kramavriddhi", "url": "https://kramavriddhi.com/"},
              "educationalLevel": "Beginner to Advanced",
              "syllabusSections": [{"@type": "Syllabus", "name": LEVEL[u["level"]] + " " + str(u["n"]) + ": " + u["title"]} for u in units],
              "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": "PT10M"},
              "offers": {"@type": "Offer", "price": 0, "priceCurrency": "INR", "category": "Free"}}
    page("learn/skills/" + slug + "/index.html", title, desc, url, body, jsonld)
    hub_items.append('<li class="t-' + esc(t["topic"].lower()) + '"><a href="/learn/skills/' + slug + '/"><strong>' + esc(t["name"]) + '</strong><span>' +
                     esc(t["blurb"]) + '</span><em>' + str(len(units)) + ' units · ' + str(n_cards) + ' cards</em></a></li>')

hub_url = "https://kramavriddhi.com/learn/skills/"
hub_desc = ("Free tech skills on your phone: " + str(len(T["tracks"])) + " skills, " + str(total_cards) +
            " short cards from Basic to Advanced. Python, SQL, Azure, AWS, Google Cloud, Linux, Git, Docker, Kubernetes and more.")
hub_body = ('    <main class="game skillpage">\n'
            '      <p class="crumbs"><a href="/">Home</a> › <a href="/learn/">Learn by Playing</a> › Skills</p>\n'
            '      <h1>Free tech skills, step by step</h1>\n'
            '      <p class="lede">Pick a skill and learn it in short cards, like reels: Basic → Intermediate → Advanced. Free, no login, works on any phone.</p>\n'
            '      <ul class="skhub">' + "".join(hub_items) + '</ul>\n'
            '      <p><a class="btn go skgo" href="/learn/daily/">Open Kramavriddhi Learn ▶</a></p>\n'
            '    </main>\n')
page("learn/skills/index.html", "Free tech skills: learn step by step on your phone | Kramavriddhi", hub_desc, hub_url, hub_body,
     {"@context": "https://schema.org", "@type": "ItemList", "name": "Kramavriddhi Learn skills",
      "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": "https://kramavriddhi.com/learn/skills/" + SLUG[t["id"]] + "/", "name": t["name"]} for i, t in enumerate(T["tracks"])]})
print("skills", len(T["tracks"]), "cards", total_cards)
