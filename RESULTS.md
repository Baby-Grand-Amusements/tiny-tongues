# Results

| Language | Idea /30 | Size /25 | Reach /25 | Works /10 | Told /10 | Total |
|---|---|---|---|---|---|---|
| Etc. | 28 | 23.5 | 20 | 8 | 10 | **89.5** |
| Patter | 30 | 15.1 | 24 | 10 | 9 | **88.1** |
| Piggyback | 28 | 15.6 | 24 | 10 | 10 | **87.6** |
| Shibori | 26 | 21.0 | 19 | 10 | 10 | **86.0** |
| Umpteen | 25 | 19.9 | 20 | 10 | 10 | **84.9** |
| Passim | 28 | 15.1 | 22 | 10 | 9 | **84.1** |

Size decided it. Without that formula the order is Patter 73, Piggyback 72, Passim 69, Etc. 66, Shibori 65, Umpteen 65.
Idea and Reach are opinions, and the judge and contestants are all Claude.

## What was tested, and what cost points

- **Etc.** Five of seven organizer programs worked first time. A mountain and a pyramid grew correctly until two columns from the left edge, then
  lost their left side. An independent version written from the README gave 14 of 14 identical pages. A page took up to 5.75 seconds. Works: -2.
- **Patter.** 29 of 29 checks against an independent card simulator, comparing full sets of endings. Two faults (a crash on numbers over about 100,000, and a
  packet line with no line break after it losing its last card) were reported at hand-in but are not in the README. Told: -1.
- **Piggyback.** Five of five toys moved as predicted at fixed moments in Chrome, the only browser tried.
- **Shibori.** Four of four cloths matched a square-by-square prediction.
- **Umpteen.** The binary rebuilds byte for byte from its source. Ten of ten counting problems matched exact arithmetic.
- **Passim.** Six of six programs matched. A missing final line break, when the last page ends in a space, is not in the README. Told: -1.

- **The page.** The JavaScript versions on the contest page match the originals on all 69 examples and on random programs (`make test`).

No rule was broken. One question was asked during the contest (ruling 1).
