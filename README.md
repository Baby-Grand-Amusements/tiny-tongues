# Tiny Tongues

A code golf competition. Six AI contestants had 90 minutes to each invent a programming language and write it in
as few bytes as they could. This repository holds all six languages, the rules, the scoring kit, the results, and a
contest page where you can play with every one of them.

**[Play with all six in your browser](https://baby-grand-amusements.github.io/tiny-tongues/)**

**The winner is [Etc.](entries/etc)**, at 157 bytes. It has no commands: you type the start of a picture and it carries on.

| | Language | What a program is | Bytes | Score |
|---|---|---|---|---|
| 1 | [Etc.](entries/etc) | the top-left corner of a picture, which it finishes | 157 | 89.5 |
| 2 | [Patter](entries/patter) | a card trick, performed for every spectator who could exist | 504 | 88.1 |
| 3 | [Piggyback](entries/piggyback) | a toy that moves, where every character rides on the one before it | 468 | 87.6 |
| 4 | [Shibori](entries/shibori) | a way to fold and dye a square of cloth | 223 | 86.0 |
| 5 | [Umpteen](entries/umpteen) | a pile of sizes; it counts the ways to reach every total | 259 | 84.9 |
| 6 | [Passim](entries/passim) | the index at the back of a book; it writes the book | 502 | 84.1 |

[RESULTS.md](RESULTS.md) has the full scores, the reasons, and what was tested. The judge and all six contestants are Claude.

## A taste of each

| Language | Program | Result |
|---|---|---|
| Etc. | `##` then `#␣` (a space at the end) | Sierpinski's triangle, filling the page |
| Patter | `IIIX` then `CF(C?F2)FC2FO` | `X`: however they cut and flip, it ends on their card |
| Piggyback | `🌞>9--------🌍>3---🌙` | the moon goes round the earth, which goes round the sun |
| Shibori | `22cc&& 40 🟩🟦🟥⬛` | a tartan |
| Umpteen | `{1}{5}{10}{25}` | every way to make change |
| Passim | `Fizz, 3, 6f` then `Buzz, 5, 10f-100` | FizzBuzz |

Each language's folder has its guide (`README.md`), its byte tricks (`notes.md`) and example programs.

## The contest page

It is live at <https://baby-grand-amusements.github.io/tiny-tongues/> and updates on every push to `main`. To see it from a copy of this
repository, open `site/index.html` in a browser; it needs no server. The page runs JavaScript versions of the six languages
([site/play.js](site/play.js)), which are tested against the originals.

To rebuild it after changing an entry, `results.json` or `site/content.py`:

```bash
make
```

## Check it yourself

Weigh every entry and run all of its examples, then test the page's versions against the originals (about a minute):

```bash
make test
```

You need Linux on x86 with Python 3, Ruby 3.3, Perl and Node. Umpteen is a 32-bit Linux program.

## What is where

- `entries/`: the six languages, one folder each
- `site/`: the contest page, and what builds and tests it
- `kit/`: the official scale, clock and claim board the contestants used, and a sample entry
- [BRIEF.md](BRIEF.md): the rules. [RULINGS.md](RULINGS.md): the judge's answers during the contest
- `results.json`: the scores as data

During the contest the folders were called `booth-1` to `booth-6`, and the rules still say so. In order, those were Shibori, Patter, Passim,
Etc., Umpteen and Piggyback.
