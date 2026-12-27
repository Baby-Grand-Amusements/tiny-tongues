"""The official scale. Usage: python3 kit/weigh.py entries/<booth>   Exit code 1 if anything is wrong."""
import json, math, os, pathlib, signal, subprocess, sys, tempfile, time
d = pathlib.Path(sys.argv[1]).resolve()
bad = []
L = json.loads((d / "lang.json").read_text())
for k in ("name", "tagline", "for", "host", "source", "run"):
    if not L.get(k): bad.append(f"lang.json is missing {k}")
if len(L.get("tagline", "")) >= 70: bad.append("tagline is 70 characters or more")
src = d / L["source"]
flags = L.get("flags", "")
w = src.stat().st_size + len(flags.encode())
score = max(0, min(25, 25 - 5 * math.log2(w / 128)))
print(f"{L['name']}: {w} bytes ({src.name}{' + flags ' + repr(flags) if flags else ''}), size score {score:.1f} / 25")
if w > 1024: bad.append("over 1024 bytes")
for f in ("README.md", "notes.md"):
    if not (d / f).exists(): bad.append(f"no {f}")
with tempfile.TemporaryDirectory() as t:
    fill = lambda s, p="": s.replace("{src}", f"'{src}'").replace("{out}", f"'{t}/a.out'").replace("{p}", f"'{p}'")
    if L.get("build"):
        r = subprocess.run(fill(L["build"]), shell=True, cwd=t, capture_output=True, text=True)
        if r.returncode: sys.exit("BUILD FAILED\n" + r.stderr[-2000:])
    ex = sorted(p for p in (d / "examples").iterdir() if p.is_file() and p.suffix not in (".out", ".in"))
    if len(ex) < 4: bad.append(f"only {len(ex)} examples, need 4")
    if not any(p.stem == "showpiece" for p in ex): bad.append("no showpiece")
    for p in ex:
        want, inp = p.with_suffix(".out"), p.with_suffix(".in")
        t0 = time.time()
        # Runs in an empty folder, so an entry cannot lean on files lying around.
        r = subprocess.Popen(fill(L["run"], p), shell=True, cwd=t, start_new_session=True,
                             stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        try:
            got, err = r.communicate(inp.read_bytes() if inp.exists() else b"", timeout=10)
            err, slow = err.decode(errors="replace").strip(), False
        except subprocess.TimeoutExpired:
            os.killpg(r.pid, signal.SIGKILL); r.communicate()
            got, err, slow = b"", "", True
        if slow: bad.append(f"example {p.name} took over 10 seconds")
        ok = not slow and want.exists() and got == want.read_bytes()
        if not ok and not slow: bad.append(f"example {p.name} " + ("does not match its .out" if want.exists() else "has no .out"))
        print(f"  {'ok  ' if ok else 'FAIL'} {p.name}: program {p.stat().st_size} bytes, output {len(got)} bytes, {time.time()-t0:.2f}s" + (f"  stderr: {err[-150:]}" if err else ""))
print("\n".join("PROBLEM: " + b for b in bad) or "All good.")
sys.exit(bool(bad))
