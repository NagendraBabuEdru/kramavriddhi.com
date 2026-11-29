"""Builds learn/daily/buddy.js from buddy_src.js + parrot.svg.html. Run: python learn/_src/buddy_build.py"""
import json, pathlib
S = pathlib.Path(__file__).parent
svg = (S / "parrot.svg.html").read_text(encoding="utf-8").strip()
svg = " ".join(l.strip() for l in svg.splitlines())
src = (S / "buddy_src.js").read_text(encoding="utf-8")
assert "__SVG__" in src
(S.parent / "daily" / "buddy.js").write_text(src.replace("__SVG__", json.dumps(svg, ensure_ascii=False)), encoding="utf-8", newline="\n")
print("wrote learn/daily/buddy.js", len(svg), "bytes of SVG")
