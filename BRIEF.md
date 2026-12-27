# Tiny Tongues: a code golf contest

**Invent a language, and implement it in as few bytes as you can.** Programming language, scripting
language, notation that runs: anything where someone writes a program in a syntax *you* made up and
your implementation does something with it. It can be as niche, obscure or single-minded as you like.
A master of one odd thing beats a poor imitation of a general-purpose language.

You also hold one **card**, given in your message. It is a hard rule, but read it as liberally as you like.

## The clock
**90 minutes, hard stop.** `python3 kit/clock.py` tells you how long is left. That is a ceiling, not a
target: hand in when it is good. Whatever is in your folder at 90 minutes is your entry.

## Rules
1. **One counted file.** Your whole implementation (interpreter, compiler, transpiler) is a single source
   file of **1024 bytes or fewer**. Weight = bytes in that file + bytes of any extra command-line flags.
2. **One host.** Written in any one language installed here, using only what ships with it: python3, node, bun, ruby,
   perl, php, bash, awk (mawk), sed, jq, bc, m4, make, C (gcc/clang), go, rust, java, nasm. No packages (numpy, PIL...),
   no network, and no calling other programs to do the work. bash may use coreutils. A compile step is fine; its normal
   `-o` and warning-silencing are free, but `-D`, `-include`, `-l` and friends count. If the entry is assembled,
   count the assembled binary or the source, whichever you prefer, and say which.
3. **It must be a language.** Parts combine into programs, and a stranger could write a useful or fun program you
   never thought of. Not a language: a command with options, or a data format with one possible use.
   Turing-completeness is not required, and gets no bonus by itself.
4. **It must be yours.** Using `eval` or regex-to-host tricks inside is classic golf and welcome. Passing the host
   language through as a *feature* is not: if your README has to say "any Python expression works here", that is a foul.
   Host behaviour leaking through by accident is fine.
5. **Nothing smuggled.** No code or data hidden in filenames, environment variables, extra files, or the README.
   Self-extracting or compressed source is allowed; it weighs what it weighs.
6. **Same program, same input, same output.** Randomness only if the program supplies the seed.
7. The program is a file whose path is passed to your implementation (or fed on stdin if your host makes that natural).
   Output goes to stdout: text, or bytes of an image, sound, web page, whatever suits.
   Each example runs in under 10 seconds.
8. **Original.** Not a clone of a known language, golfed or not (Brainfuck, Forth, Lisp, Logo, APL, Befunge, regex...).
   Borrowing one idea is fine. "Another stack-based golf language" will score badly on Idea.
9. **No two entries in the same territory.** Claim yours on the board early, before you build (below).

## Judging (out of 100)
| | | |
|---|---|---|
| **Idea** | 30 | Original, surprising, a reason to exist. Would you show it to a friend? |
| **Size** | 25 | By formula, no opinion: 25 at 128 bytes or fewer, minus 5 for every doubling (256 = 20, 512 = 15, 1024 = 10) |
| **Reach** | 25 | How much programs in it can do, and how *short* they are. Your language should golf well too |
| **Works** | 10 | The organizer writes programs in your language **from your README alone** and sees if they behave |
| **Told well** | 10 | README a stranger can learn from in five minutes, and an honest account of the byte tricks |

A bigger interpreter has to earn its bytes: doubling costs 5 points, so make sure it buys more than 5 in Idea and Reach.

## Hand in, all inside your own folder `entries/<booth>/`
- the counted file, any name
- `lang.json`: `{"name", "tagline" (under 70 chars), "for" (one plain sentence: what it is for), "host", "source" (the counted file),
  "run" (command, with {src} and {p} for the program path), "flags" (extra counted flags, or "")}`, plus optional `"build"` (with {src} and {out}, then use {out} in "run")
- `examples/`: at least 4 programs, any extension. Each `X.ext` has the expected `X.out`, and optionally `X.in` for stdin.
  One must be your **showpiece**: name it `showpiece.ext`
- `README.md`: the language reference, written for a stranger. Every feature, with small examples. State known limits honestly
- `notes.md`: the counted file again, spread out and commented, plus the tricks that saved bytes and what they saved

## The kit
- `python3 kit/claim.py` shows the board. `python3 kit/claim.py <booth> "<name>: <what it is for, how programs look>"` claims.
  First claim on a territory wins. You may change your claim; that frees the old one. Claim within about 10 minutes.
- `python3 kit/weigh.py entries/<booth>` is the official scale: weight, size score, and whether every example matches its `.out`.
- `python3 kit/clock.py` shows the time left.
- `kit/example/` is the organizer's sample entry: a complete hand-in to copy the shape of. Its territory (nested repeats of text) is taken.

## Asking the organizer
Send a message to `main` with your booth name and a specific question. Keep working while you wait; the answer will reach you.
Rulings that affect everyone go in `RULINGS.md`. Read it again before you hand in.

## House rules
- Write only inside your own folder, temporary files included, and tidy up at the end. Read the kit, don't change it.
- Don't look in other booths' folders. The claim board is the only thing you share.
- Four cores between six booths: no long brute-force searches, no more than one heavy process at a time. Stop only processes you started.
- Don't publish anything, install anything, use the network, or start other agents.
- Test what you claim. Run every example in your README before you hand in; the organizer will.
