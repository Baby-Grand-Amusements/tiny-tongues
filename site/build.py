"""Builds site/index.html from the entries, results.json and content.py. Usage: python3 site/build.py [repository URL]"""
import html, json, math, pathlib, subprocess, sys
S = pathlib.Path(__file__).resolve().parent; R = S.parent; E = R / "entries"
sys.path.insert(0, str(S)); sys.dont_write_bytecode = True
from content import LANGS
sh = lambda *a, i=b"": subprocess.run(a, input=i, capture_output=True, check=True).stdout.decode()
esc = lambda t: html.escape(str(t))
if len(sys.argv) > 1: repo = sys.argv[1]
else: repo = subprocess.run(["git", "-C", str(R), "remote", "get-url", "origin"], capture_output=True, text=True).stdout.strip().removesuffix(".git")
repo = repo if repo.startswith("https://github.com/") else ""
results = {r["dir"]: r for r in json.loads((R / "results.json").read_text())}
source = {
 "etc": (E/"etc/etc.rb").read_text(), "shibori": (E/"shibori/shibori.rb").read_text(), "passim": (E/"passim/passim.pl").read_text(),
 "patter": sh("ruby", "-Kn", "-e", 'puts eval(File.binread(ARGV[0]).sub("eval ",""))', str(E/"patter/patter.rb")),
 "piggyback": sh("perl", i=(E/"piggyback/piggyback.pl").read_bytes().replace(b"eval", b"print", 1)),
 "umpteen": (lambda b: "\n".join(b[i:i+16].hex(" ") for i in range(0, len(b), 16)))((E/"umpteen/umpteen").read_bytes())}
def program(lang, p):
    f = next((f for f in (E/lang/"examples").glob(p + ".*") if f.suffix not in (".out", ".in")), None) if p.replace("-", "").isalnum() else None
    return f.read_text().removesuffix("\n") if f else p
def section(i, L):
    r = results[L["id"]]; title, parts = L["how"]
    links = f'<p class="links"><a href="{repo}/tree/main/entries/{L["id"]}">Its folder on GitHub</a> <a href="{repo}/blob/main/entries/{L["id"]}/README.md">The language guide</a> <a href="{repo}/blob/main/entries/{L["id"]}/notes.md">Every byte trick</a></p>' if repo else ""
    return f'''<section class="band{" pale" if i % 2 else ""}" id="{L["id"]}">
<div class="top"><span class="num">{r["place"]}</span><div><h2>{esc(r["name"])}</h2><p class="tag">{esc(L["tag"])}</p></div></div>
<p class="facts"><b>{r["bytes"]} bytes</b> of {esc(L["host"])} · {r["total"]} points · {esc(r["card"])}</p>
<p>{esc(L["what"])}</p>
<div class="toy" data-lang="{L["id"]}"><div><label for="in-{L["id"]}">Program</label>
<textarea id="in-{L["id"]}" rows="{L["rows"]}" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
<div class="pick"></div><small>{esc(L["hint"])}</small></div>
<div><div class="lab"><span>Output</span><span class="count" aria-live="polite"></span></div><div class="screen" id="out-{L["id"]}"></div></div></div>
<div class="two"><div><h3>{esc(title)}</h3><dl>{"".join(f"<dt>{esc(a)}</dt><dd>{esc(b)}</dd>" for a, b in parts)}</dl></div>
<div><h3>Inside the {r["bytes"]} bytes</h3><p>{esc(L["inside"])}</p><h3>What the judge found</h3><p>{esc(L["found"])}</p></div></div>
<details><summary>{esc(L["size"])}</summary><pre>{esc(source[L["id"]])}</pre></details>{links}
</section>'''
for r in results.values():
    assert abs(sum(r[k] for k in ("idea", "size", "reach", "works", "told")) - r["total"]) < .05
    assert abs(25 - 5 * math.log2(r["bytes"] / 128) - r["size"]) < .06, r
rows = "".join(f'<tr><td><a href="#{d}">{esc(r["name"])}</a><span class="card">{esc(r["card"])}</span></td><td>{r["bytes"]}</td><td>{r["idea"]}</td><td>{r["size"]:.1f}</td><td>{r["reach"]}</td><td>{r["works"]}</td><td>{r["told"]}</td><td class="tot">{r["total"]:.1f}</td></tr>' for d, r in results.items())
data = json.dumps({L["id"]: [[t, program(L["id"], p)] for t, p in L["tries"]] for L in LANGS}, ensure_ascii=False).replace("</", "<\\/").replace("<!--", "<\\!--")
page = (S/"template.html").read_text()
for k, v in {"ROWS": rows, "NAV": "".join(f'<a href="#{L["id"]}">{esc(results[L["id"]]["name"])}</a>' for L in LANGS), "SECTIONS": "\n".join(section(i, L) for i, L in enumerate(LANGS)),
             "REPO": f'<p class="links"><a href="{repo}">Everything on GitHub</a> <a href="{repo}/blob/main/BRIEF.md">The full rules</a></p>' if repo else "", "DATA": data}.items():
    page = page.replace(f"<!--{k}-->" if k != "DATA" else "/*DATA*/{}", v)
(S/"index.html").write_text(page)
print("site/index.html", len(page.encode()), "bytes", "with links to " + repo if repo else "(no repository links)")
