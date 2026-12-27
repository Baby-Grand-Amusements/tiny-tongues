"""The claim board. No arguments: show it. With <booth> "<claim>": claim (replaces your earlier claim)."""
import fcntl, json, pathlib, sys, time
root = pathlib.Path(__file__).resolve().parent
board = root / "claims.json"
with open(root / "claims.lock", "w") as lock:
    fcntl.flock(lock, fcntl.LOCK_EX)
    claims = json.loads(board.read_text()) if board.exists() else {}
    if len(sys.argv) == 3:
        claims.pop(sys.argv[1], None)
        claims[sys.argv[1]] = {"at": time.strftime("%H:%M:%S"), "claim": sys.argv[2]}
        board.write_text(json.dumps(claims, indent=1))
    elif len(sys.argv) != 1:
        sys.exit('usage: claim.py [<booth> "<name>: <what it is for>"]')
print("Claim board, oldest first (first claim on a territory wins)")
print("- organizer: nested repeats of text (kit/example)")
for b, c in claims.items():
    print(f"- {b} [{c['at']}]: {c['claim']}")
