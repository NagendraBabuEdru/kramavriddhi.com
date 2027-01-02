"""Builds the public, Google-findable skill pages (owner: "make Learn public", 30 Nov 2026).
   learn/skills/index.html (hub) + learn/skills/<slug>/index.html for every skill in learn/daily/tracks.js.
   English only (owner decision 6d). What each page says about its skill is in skills_info.py. Run: python learn/_src/skill_pages.py   (needs node on PATH)
   Order of a page (UX expert, 23 Dec 2026): start, try one question, how it works, a lesson card, 10 interview questions, syllabus, learn next, start.
   Everything is in the HTML and works without JavaScript; learn/common/try.js only turns the question into buttons."""
import html, json, re, sys
sys.dont_write_bytecode = True   # no __pycache__ folder inside learn/
from stamp import stamp   # sets every ?v= from the file's contents (learn/_src/stamp.py)
from skills_info import S, REPO, SITE, SLUG, TRY, IV10, NEXT, load, crumbs, interview_skills

LEVEL = {"b": "Basic", "i": "Intermediate", "a": "Advanced"}
OLD_T = "Free Azure Data Engineering Course (Basic to Advanced) | Kramavriddhi"
OLD_D = "Free Azure Data Engineering course plan on YouTube: Data Factory, Databricks, Microsoft Fabric, Delta Lake, streaming, governance and CI/CD, from basic to advanced with projects."
OLD_U = "https://kramavriddhi.com/courses/azure-data-engineering/"

if sorted(IV10) != sorted(interview_skills()):
    sys.exit("skills_info.py: IV10 must have the same skills as IV_SKILLS in app.js: " + " ".join(sorted(set(IV10) ^ set(interview_skills()))))
DATA = load("tracks", *["interview-" + sk for sk in IV10])
T, IV = DATA["KV_TRACKS"], DATA["KV_IV"]
CARD = {c["id"]: c for t in T["tracks"] for u in t["units"] for c in u["cards"]}
NAME = {t["id"]: t["name"] for t in T["tracks"]}
top = (S / "top.html").read_text(encoding="utf-8")
bottom = (S / "bottom.html").read_text(encoding="utf-8")
esc = lambda s: html.escape(str(s), quote=True)

def rich(s):
    s = esc(s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)

def page(out, title, desc, url, body, jsonld, script=""):
    t = top.replace(OLD_T, esc(title)).replace(OLD_D, esc(desc)).replace(OLD_U, url)
    t = t.replace("</head>", '  <link rel="stylesheet" href="/learn/common/learn.css?v=auto">\n' + script +
                  '  <script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False).replace("</", "<\\/") + '</script>\n</head>', 1)
    p = REPO / out
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(stamp(t + body + bottom), encoding="utf-8", newline="\n")
    print("wrote", out)

def try_box(t):
    """one question to answer on the page itself. Without JavaScript: the options as a list and the answer folded"""
    c = CARD[TRY[t["id"]]]
    opts = [c["a"]] + c["w"]
    code = bool(c.get("code")) or any("`" in o or re.match(r"(git|aws|docker|kubectl) ", o) for o in opts)
    show = (lambda o: "<code>" + esc(o.replace("`", "")) + "</code>") if code else (lambda o: rich(o))
    q = c.get("q") or ("What does it return?" if c.get("lang") == "sql" else "What does it print?")
    return ('<section class="skcard sktry post" id="try" data-try="' + t["id"] + '" aria-labelledby="try-q"><p class="kicker">Try one question</p><h2 id="try-q">' + rich(q) + '</h2>' +
            ('<div class="editor dcode"><pre class="snippet">' + esc(c["code"]) + '</pre></div>' if c.get("code") else '') +
            '<ul class="skopts">' + "".join('<li' + (' data-ok' if o == c["a"] else '') + '>' + show(o) + '</li>' for o in sorted(opts, key=lambda x: x.lower())) + '</ul>'
            '<details><summary>Show the answer</summary><p class="skans">✓ ' + show(c["a"]) + '</p><p class="skwhy">' + rich(c["why"]) + '</p></details></section>')

def lesson(t):
    """the first explainer of the skill, as it is in the feed"""
    c = next(c for u in t["units"] for c in u["cards"] if c["t"] == "learn")
    return '<div class="skcard"><p class="kicker">💡 The first lesson card</p><h3>' + esc(c["title"]) + '</h3><p>' + rich(c["body"]) + '</p></div>'

def interview(t):
    """10 reviewed interview questions, the answers folded; nothing for a skill that has none yet"""
    if t["id"] not in IV10: return ""
    qs = {q["id"]: q for q in IV[t["id"]] if not q.get("retired")}
    ten = [qs[t["id"] + ".ip." + n] for n in IV10[t["id"]].split()]
    assert len(ten) == 10
    return ('      <h2>10 ' + esc(t["name"]) + ' interview questions with answers</h2>\n      <p class="sknote">Say your answer aloud first, then open ours.</p>\n      <div class="skiv">' +
            "".join('<details><summary>' + rich(q["q"]) + '</summary><p>' + rich(q["answer"]) + '</p><p class="skmis"><strong>Common mistake:</strong> ' + rich(q["mistake"]) + '</p></details>' for q in ten) +
            '</div>\n      <p><a class="skmore" href="/learn/daily/?interview=' + t["id"] + '">🎤 Practise all ' + str(len(qs)) + ' ' + esc(t["name"]) + ' interview questions</a></p>\n')

def learn_next(t):
    return ('      <h2>Learn next</h2>\n      <ul class="skhub sknext">' + "".join('<li class="t-' + esc(next(x for x in T["tracks"] if x["id"] == i)["topic"].lower()) + '"><a href="/learn/skills/' + SLUG[i] + '/"><strong>' +
            esc(NAME[i]) + '</strong><span>' + esc(why) + '</span></a></li>' for i, why in NEXT[t["id"]]) + '</ul>\n')

for t in T["tracks"]:   # a new skill needs its lines in skills_info.py
    i = t["id"]
    if i not in SLUG or i not in NEXT or i not in TRY or CARD[TRY[i]]["t"] not in ("choice", "check", "output") or not TRY[i].startswith(i + "."):
        sys.exit("skills_info.py: SLUG, TRY or NEXT is missing or wrong for the skill " + i)
    if len({n for n, _ in NEXT[i]} - {i}) != 3 or any(n not in SLUG for n, _ in NEXT[i]):
        sys.exit("skills_info.py: NEXT needs 3 other skills for " + i)

total_cards = sum(len(u["cards"]) for t in T["tracks"] for u in t["units"])
hub_items = []
for t in T["tracks"]:
    slug = SLUG[t["id"]]
    url = "https://kramavriddhi.com/learn/skills/" + slug + "/"
    units = [u for u in t["units"] if u["cards"]]
    n_cards = sum(len(u["cards"]) for u in units)
    title = "Learn " + t["name"] + " free, step by step (Basic to Advanced) | Kramavriddhi"
    desc = ("Free " + t["name"] + " lessons on your phone: " + str(len(units)) + " short units, " + str(n_cards) +
            " cards with quizzes and games, from Basic to Advanced. No login needed.")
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
            + ('      <p><a class="skmore" href="/learn/daily/?interview=' + t["id"] + '">🎤 Practise ' + esc(t["name"]) + ' interview questions</a></p>\n' if t["id"] in IV10 else '') +
            '      ' + try_box(t) + '\n'
            '      <h2>How it works</h2>\n      <ul class="skhow"><li>Short cards: read, answer, see why. Each unit builds on the one before.</li>'
            '<li>Missed cards come back for review, and a small daily goal builds a streak.</li>'
            '<li>Finish a level, then take a 10-question challenge for a self-check badge (not an official certificate).</li></ul>\n'
            '      ' + lesson(t) + '\n'
            + interview(t) +
            '      <h2>Full syllabus</h2>' + levels + '\n'
            + learn_next(t) +
            '      <p><a class="btn go skgo" href="' + start + '">Start learning ' + esc(t["name"]) + ' ▶</a></p>\n'
            '      <p class="nhelp">Kramavriddhi Learn is free and independent. Facts are checked against the official documentation. Badges are self-checks, not official certificates. Found a mistake or have an idea? <a href="/contact/">Tell us</a>.</p>\n'
            '    </main>\n')
    # LearningResource, not Course: Google wants "Course" only for teaching led by an instructor with a group of students (Search Central, read 23 Dec 2026)
    jsonld = {"@context": "https://schema.org", "@graph": [
        crumbs(("Home", "/"), ("Learn by Playing", "/learn/"), ("Skills", "/learn/skills/"), (t["name"], "/learn/skills/" + slug + "/")),
        {"@type": "LearningResource", "name": "Learn " + t["name"] + " step by step", "description": desc, "url": url, "inLanguage": "en", "isAccessibleForFree": True,
         "learningResourceType": "Interactive lessons and quizzes", "educationalLevel": "Beginner to Advanced", "teaches": [u["title"] for u in units],
         "provider": {"@type": "Organization", "name": "Kramavriddhi", "url": SITE + "/"}}]}
    page("learn/skills/" + slug + "/index.html", title, desc, url, body, jsonld, '  <script defer src="/learn/common/try.js?v=auto"></script>\n')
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
     {"@context": "https://schema.org", "@graph": [
        crumbs(("Home", "/"), ("Learn by Playing", "/learn/"), ("Skills", "/learn/skills/")),
        {"@type": "ItemList", "name": "Kramavriddhi Learn skills",
         "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": SITE + "/learn/skills/" + SLUG[t["id"]] + "/", "name": t["name"]} for i, t in enumerate(T["tracks"])]}]})
print("skills", len(T["tracks"]), "cards", total_cards)
