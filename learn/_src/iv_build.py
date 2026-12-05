"""Builds learn/daily/interview-<track>.js from reviewed Interview Prep JSON files ({track: [questions]}).
   Run: python learn/_src/iv_build.py <file.json> [more.json ...]   (src/unit fields are dropped)"""
import json, pathlib, sys, datetime
OUT = pathlib.Path(__file__).parent.parent / "daily"
KEEP = ("id", "level", "kind", "q", "code", "lang", "answer", "points", "follow", "mistake", "retired")
for f in sys.argv[1:]:
    data = json.load(open(f, encoding="utf-8"))
    for track, qs in data.items():
        clean = [{k: q[k] for k in KEEP if k in q and q[k] not in (None, "")} for q in qs]
        ids = [q["id"] for q in clean]; assert len(ids) == len(set(ids)), "duplicate ids in " + track
        for q in clean:
            n = len(q["answer"].split()); assert 40 <= n <= 100, (q["id"], n, "words")
            assert 3 <= len(q["points"]) <= 5, (q["id"], "points")
        body = ("/* Kramavriddhi Learn Interview Prep: " + track + " (" + str(len(clean)) + " questions). English only. Reviewed on " +
                datetime.date.today().isoformat() + ". Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */\n"
                "window.KV_IV = window.KV_IV || {};\nwindow.KV_IV[" + json.dumps(track) + "] = " + json.dumps(clean, ensure_ascii=False, indent=0) + ";\n")
        (OUT / ("interview-" + track + ".js")).write_text(body, encoding="utf-8", newline="\n")
        print("wrote interview-" + track + ".js", len(clean))
