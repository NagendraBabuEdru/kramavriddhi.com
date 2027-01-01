"""Builds the learn/ pages: wraps each body_*.html in the site shell (top.html + bottom.html).
   Run python learn/_src/stamp.py (it runs this file too). Every ?v= in a written page is set by stamp.py from the file's
   contents, so write ?v=auto in top.html and body_*.html and never type a version number by hand."""
import json, pathlib, re, subprocess, sys, html
sys.dont_write_bytecode = True   # no __pycache__ folder inside learn/
from stamp import stamp
from skills_info import SITE, SLUG, crumbs, load

S = pathlib.Path(__file__).parent
REPO = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else S.parent.parent  # default: the repo root
top = (S / "top.html").read_text(encoding="utf-8")
bottom = (S / "bottom.html").read_text(encoding="utf-8")

OLD_T = "Free Azure Data Engineering Course (Basic to Advanced) | Kramavriddhi"
OLD_D = "Free Azure Data Engineering course plan on YouTube: Data Factory, Databricks, Microsoft Fabric, Delta Lake, streaming, governance and CI/CD, from basic to advanced with projects."
OLD_U = "https://kramavriddhi.com/courses/azure-data-engineering/"

# The feed on a first visit downloads only what the first card needs (audit Batch 4, 23 Dec 2026). These lines of top.html are left out ...
DAILY_NOT_FIRST = (
    '  <script async src="https://www.googletagmanager.com/gtag/js?id=G-S6RF0STQM2"></script>\n',
    '  <link rel="preload" href="/learn/fonts/bricolage-normal-500-800-latin.woff2" as="font" type="font/woff2" crossorigin>\n',
    '  <link rel="stylesheet" href="/learn/common/fonts.css?v=auto">\n',
)
# ... and this script in <head> decides what comes when:
#   skill picker     at once, for a visitor who has no skills yet: the page carries it ready-made (prepick.js), pick-en / pick-te show it
#   lessons          at once, for a learner who comes back or opens a link to a card or a skill: the file of each skill this visit needs, and for a Telugu
#                    learner lessons/te.js and the Telugu of these skills. app.js runs them. kvFiles has the address of every lesson file (split.js makes them);
#                    sw.js reads it too. kvPre('sql') asks for one skill: a new visitor's early tap does that (DAILY_TAPS)
#   brand fonts      only when they are already on this phone: sw.js saved them (kv-sw), or another Learn page loaded them in the
#                    last 10 minutes (kv-fonts, set by learn.js). Then they must be ready before the first drawing (d.write keeps the
#                    page waiting for them; added later, every text would be laid out twice). Otherwise this visit uses the phone's own fonts
#   Analytics        after the first card: app.js calls kvGA(). If the app does not start, 6 seconds after the page has loaded.
#                    Events sent before that wait in dataLayer, so none is lost
DAILY_HEAD = """(function(){
    var d=document,q=location.search,r='',have=false,te,H=d.documentElement,F=window.kvFiles=FILES;
    function add(o){var l=d.createElement('link'),k;for(k in o)l[k]=o[k];d.head.appendChild(l)}
    function pre(n){if(F[n]&&!pre[n]){pre[n]=1;add({rel:'preload',as:'script',href:F[n]})}}
    function of(re,s){return (re.exec(s)||['',''])[1]+' '}
    try{r=localStorage.getItem('kv-learn-feed')||'';
      have=localStorage.getItem('kv-sw')==='1'||Date.now()-localStorage.getItem('kv-fonts')<6e5}catch(e){}
    te=/[?&]lang=te/.test(q)||(/"lang":"te"/.test(r)&&!/[?&]lang=en/.test(q));
    if(te)pre('te');
    window.kvPre=function(id){pre(id);if(te)pre(id+'.te')};
    if(!/[?&]pick=1/.test(q))(of(/"tracks":\\[([^\\]]*)/,r)+of(/[#&](?:card|duel)=(\\w+)/,location.hash)+of(/[?&](?:skill|challenge|interview)=(\\w+)/,q)).replace(/\\w+/g,function(id){kvPre(id)});
    if(!/"tracks":\\["/.test(r)&&!/(card|duel)=/.test(location.hash)&&!/[?&](skill|interview|profile|challenge)=/.test(q)){
      H.className+=te?' pick-te lang-te':' pick-en';if(te)H.lang='te'}
    if(have)d.write('<link rel="preload" href="/learn/fonts/bricolage-normal-500-800-latin.woff2" as="font" type="font/woff2" crossorigin>'+
      '<link rel="stylesheet" href="/learn/common/fonts.css?v=auto">'+(te?'<link rel="stylesheet" href="/learn/common/fonts-te.css?v=auto">':''));
    window.kvGA=function(){if(kvGA.on)return;kvGA.on=1;var s=d.createElement('script');s.async=true;
      s.src='https://www.googletagmanager.com/gtag/js?id=G-S6RF0STQM2';d.head.appendChild(s)};
    addEventListener('load',function(){setTimeout(kvGA,6000)})
  })();"""

# right after the feed: the ready-made picker answers a tap at once, and app.js repeats the taps on the real one (kvTaps).
# When the page has loaded but the app has not started, a file did not arrive: say so instead of a page that does nothing
DAILY_TAPS = """(function(){
    var q=window.kvTaps=[],f=document.getElementById('feed');
    f.addEventListener('click',function(e){
      var b=e.target.closest('.prepick button'),d=b&&b.dataset,t,x;if(!b)return;
      if(d.lang){location.href='/learn/daily/?lang='+d.lang;return}
      if(d.track)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
      else{b.style.minHeight=b.offsetHeight+'px';b.classList.add('wait');t=b.querySelector('.qs-txt span');
        if(t){x=WORDS[b.closest('.prepick').lang==='te'?1:0];t.textContent=x[0];setTimeout(function(){t.textContent=x[1]},5000)}}
      kvPre(d.track||'FIRST');
      q.push(d.track?'[data-track="'+d.track+'"]':'#'+d.id)});
    addEventListener('load',function(){
      if(window.KVLearn&&(KVLearn.ready||KVLearn.starting)||f.querySelector('.loadfail'))return;
      f.innerHTML='<section class="dcard loadfail" role="alert"><div class="dinner post"><h2 class="uh-title">Lessons could not load</h2><p>Check your internet, then tap Reload. Your saved progress is safe.</p><div class="introbtns"><button type="button" class="btn go">Reload</button></div></div></section>';
      f.querySelector('button').onclick=function(){location.reload()}})
  })();"""

# the address of every lesson file by its name ("py", "py.te", "te"); list.js stands in body_daily.html, because every visit needs it
FILES = json.dumps({p.name[:-3]: "/learn/daily/lessons/" + p.name + "?v=auto" for p in sorted((REPO / "learn/daily/lessons").glob("*.js")) if p.name != "list.js"}, separators=(",", ":"))
WORDS = ["Starting…", "Slow network. Still loading…"]   # the same words as in app.js, and their Telugu
WORDS = json.dumps([WORDS, [load("te")["KV_TE"]["ui"][w] for w in WORDS]], ensure_ascii=False, separators=(",", ":"))
FIRST = re.search(r"var FIRST = '(\w+)'", (REPO / "learn/daily/app.js").read_text(encoding="utf-8")).group(1)   # the skill of the one-tap start


def ld(*items):
    """structured data for Google: only what the reader can also see on the page"""
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": list(items)}, ensure_ascii=False).replace("</", "<\\/") + '</script>'


# below the feed: what Google and a new visitor can read without the app (audit item 27). Real HTML; learn.css hides it in Reels mode
def about():
    one = ('<div{lang}><h2>{h}</h2><p>{p}</p><h3>{sub}</h3><ul>' + "".join(f'<li><a href="/learn/skills/{SLUG[t["id"]]}/">{html.escape(t["name"])}</a></li>'
           for t in load("tracks")["KV_TRACKS"]["tracks"]) + '</ul></div>')
    return ('<section class="dabout">' +
            one.format(lang=' class="ab-en"', h="About Kramavriddhi Learn", sub="What each skill teaches",
                       p="Learn tech skills on your phone in short cards: read, answer, see why. It is free, needs no login and goes from Basic to Advanced.") +
            one.format(lang=' class="ab-te" lang="te"', h="Kramavriddhi Learn గురించి", sub="ప్రతి skill లో ఏం నేర్చుకుంటారు (English pages)",
                       p="Tech skills ని మీ phone లో చిన్న cards తో నేర్చుకోండి: చదవండి, జవాబు చెప్పండి, ఎందుకో చూడండి. ఇది free, login అవసరం లేదు. Basic నుంచి Advanced వరకు ఉంటుంది.") +
            '</section>\n      ' + ld(crumbs(("Home", "/"), ("Learn by Playing", "/learn/"), ("Daily", "/learn/daily/"))))


HUB_LD = ld(crumbs(("Home", "/"), ("Learn by Playing", "/learn/")),
            {"@type": "WebApplication", "name": "Kramavriddhi Learn", "url": SITE + "/learn/daily/", "applicationCategory": "EducationalApplication", "operatingSystem": "Any",
             "browserRequirements": "Requires JavaScript", "inLanguage": ["en", "te"], "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"},
             "description": "Learn tech skills on your phone in short cards, like reels, with quizzes, puzzles and games.",
             "publisher": {"@type": "Organization", "name": "Kramavriddhi", "url": SITE + "/"}})

PAGES = [
    ("learn/index.html", "body_hub.html", "Learn by Playing: Free Puzzle Games for Tech Skills | Kramavriddhi",
     "Learn Python, SQL, Azure, AWS and 11 more tech skills on your phone in short cards, with quizzes, puzzles and games. From Basic to Advanced, free, no sign-up."),
    ("learn/devops/index.html", "body_devops.html", "Cloud & DevOps Games: Learn Azure and Ansible by Playing | Kramavriddhi",
     "Free browser puzzle games that teach Azure data engineering and Ansible: build a data pipeline, fix a playbook, and earn stars. Works on phones."),
    ("learn/devops/azure-data-pipeline/index.html", "body_pipeline.html", "Build the Data Pipeline: Azure Puzzle Game | Kramavriddhi",
     "Put Azure services in the right order: Data Factory, Data Lake, Databricks, Synapse, Event Hubs, Stream Analytics and Power BI. 5 levels, free, works on phones."),
    ("learn/devops/ansible-fix-the-playbook/index.html", "body_playbook.html", "Fix the Playbook: Ansible YAML Puzzle Game | Kramavriddhi",
     "Fix broken Ansible playbooks: reorder YAML lines, fix the indentation and press Run. Learn apt, copy, service, variables and handlers in 5 levels."),
    ("learn/python/index.html", "body_python.html", "Python Games: Learn Python Coding by Playing | Kramavriddhi",
     "Free browser puzzle games that teach Python from the first line: variables, if/else, loops, lists and functions. Fix code and guess the output. Works on phones."),
    ("learn/python/fix-the-code/index.html", "body_pyfix.html", "Fix the Code: Python Indentation Puzzle Game | Kramavriddhi",
     "Fix scrambled Python programs: put the lines in order, fix the indentation and run them. Learn variables, if/else, for loops and functions in 5 levels."),
    ("learn/python/guess-the-output/index.html", "body_pyout.html", "Guess the Output: Python Quiz Game | Kramavriddhi",
     "Read short Python programs and pick what they print. Strings, maths, lists, loops, functions and dictionaries in 5 levels, with simple explanations."),
    ("learn/daily/index.html", "body_daily.html", "Kramavriddhi Learn: Pick Your Skills, Learn Step by Step | Kramavriddhi",
     "Pick Python, Azure, AWS, Google Cloud, Data Engineering, Snowflake, Power BI, SQL, Git, Linux, Red Hat, Docker, Kubernetes, Ansible or DevOps and learn it step by step, from basics to advanced, in a free Instagram-style feed. Works on phones."),
]

for out, body, title, desc in [p for p in PAGES if (S / p[1]).exists()]:
    url = "https://kramavriddhi.com/" + out.replace("index.html", "")
    t = top.replace(OLD_T, html.escape(title, quote=True)).replace(OLD_D, html.escape(desc, quote=True)).replace(OLD_U, url)
    extra = ('  <link rel="stylesheet" href="/learn/common/learn.css?v=auto">\n'
             '  <link rel="manifest" href="/learn/manifest.webmanifest">\n'
             '  <meta name="theme-color" content="#a46400">\n'
             '  <link rel="apple-touch-icon" href="/learn/icons/apple-touch-icon.png">\n'
             '  <meta name="apple-mobile-web-app-title" content="KV Learn">\n</head>')
    # Telugu font: loaded only in Telugu mode by the daily head script (launch plan 2 Dec 2026)
    t = t.replace("</head>", extra, 1)
    t = t.replace('content="width=device-width, initial-scale=1"', 'content="width=device-width, initial-scale=1, interactive-widget=resizes-content"', 1)
    if body == "body_daily.html":
        for line in DAILY_NOT_FIRST:
            assert t.count(line) == 1, line
            t = t.replace(line, "", 1)
        t = t.replace("</head>", "  <script>" + re.sub(r"\n\s*", "", DAILY_HEAD).replace("FILES", FILES) + "</script>\n</head>", 1)
    main = (S / body).read_text(encoding="utf-8")
    if body == "body_daily.html":
        picker = subprocess.run(["node", str(S / "prepick.js")], capture_output=True, text=True, encoding="utf-8", check=True).stdout
        for mark, new in (("<!-- PREPICK -->", picker), ("<!-- DAILY_TAPS -->", "<script>" + re.sub(r"\n\s*", "", DAILY_TAPS).replace("FIRST", FIRST).replace("WORDS", WORDS) + "</script>"), ("<!-- DAILY_ABOUT -->", about())):
            assert main.count(mark) == 1, mark
            main = main.replace(mark, new)
    if body == "body_hub.html":
        t = t.replace("</head>", "  " + HUB_LD + "\n</head>", 1)
    page = stamp(t + main + bottom)
    p = REPO / out
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(page, encoding="utf-8", newline="\n")
    print("wrote", out)
