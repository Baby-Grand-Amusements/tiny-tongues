# Etc.

**You draw the start of a picture. It carries on.**

There are no commands. A program is the top-left corner of a page of text, and Etc. finishes the page:

```
|\                 |\
|_\                |_\
|\ |               |\ |\
             ->    |_\|_\
|\␣␣␣␣             |\    |\
|_\   |            |_\   |_\
                   |\ |\ |\ |\
                   |_\|_\|_\|_\         ... and so on for 32 rows
```

(27 bytes. `␣` is a space at the end of a line, where you could not see it.)

Run it with `ruby etc.rb program.etc`, or give the program on stdin.

## The one rule

> **A cell you left empty copies the earlier cell whose neighbours match its own the furthest down the checklist.**

- The page is **48 columns by 32 rows**. Line 1 of your file starts row 1, and so on. What you type stays as typed.
- Every other cell is filled in reading order: left to right, top to bottom. Each row is completed before the next begins.
- "Earlier" means before it in reading order, whether you typed that cell or Etc. filled it.
- The **checklist** is these twelve neighbours, most important first:

```
                          12
                       3   1   5         1  above          5     above right
 11 10  9  8  7  6  4  2  [ ]            2  left           6-11  three to eight left
                                         3  above left     12    two above
                                         4  two left
```

For each earlier cell, go down the list comparing its neighbour with yours, and **stop at the first difference**.
The cell that got furthest wins. A tie goes to the earliest one on the page.

Two facts about paper complete the picture:

- **Above the page there are three blank rows**, and they count as earlier cells. So blank among blanks stays blank, and if nothing has ever stood
  under a character, what goes under it is blank.
- **The left and right edges are not blank.** The edge is a neighbour of its own kind that matches only another edge, so the first column can
  behave differently from the rest.

### Watch it work

`stairs.etc` is 4 bytes, `#` then `##`. Two cells that it fills:

```
#          row 1, column 2: above is blank, left is #. The only thing earlier with blank above is the # itself
##         (whose left is the edge) and the blank paper above the page. Paper came first: blank.
##?
           row 3, column 3: above is blank, left is #, above left is #. Seen before: row 2, column 2. Copy it: #
```

So every row is one longer than the last.

## What falls out of it

**One line repeats** as soon as you have shown where it starts again. `<>-<` gives `<>-<>-<>-<>-...`
`HELLO` just gives `HELLO`: nothing has ever followed an O, so blank.

**A space at the end is a full stop.** `ab` + `a` runs on for ever as `ababab...`, `ab␣` stops at `ab`. If you have already shown something
following a space, end with two.

**An empty line** is a row left for Etc. to fill in, not a blank row. For a blank row, type spaces.

**Tiles.** Type the tile twice across, for its full height, then its first row again:

```
|___|___|          |___|___|___|___|___|___|___|
__|___|_     ->    __|___|___|___|___|___|___|__
|___|___|          |___|___|___|___|___|___|___|
```

(`bricks.etc` is this with every character it can do without removed.) Of 25 assorted tiles I tried, 21 worked this way. The hard ones have long
runs of one character, because the checklist only sees so far, or a blank left side, which looks just like an empty page starting.
For a gap between rows of tiles, type the gap in spaces.

**Growth.** Show a shape and the same shape one step bigger, with room on the left (the edge is a new situation, so a slope stops there):

```
      /\                 /\
     /  \    ->         /  \
                       /    \
                      /      \
```

**Fractals and counting.** `triangles.etc` (`##` then `#␣`, 5 bytes) is Sierpinski's triangle, because "copy what you saw" has just been
told that # above with # on the left makes a blank. `counter.etc` counts in binary, 0 to 31, lowest digit first:
it is shown 0, 1, 2, 3 and part of 5.

**Machines that read.** The cell above is an *input*, the cell to the left is a *state*. So a row under a row is a little machine, and you program
it by doing one example by hand. This replaces each letter by the one that was under it, making RNA from DNA (`rna.etc`, 18 bytes):

```
ACGT GATTACA␣      ->    ACGT GATTACA
ugca                     ugca cuaaugu
```

`ACGT`/`ugca` is the worked example, `GATTACA` is the question. Write answers in different characters from questions, here small letters:
nothing has been shown under a small letter, so the page stops after the answer instead of answering the answer.

Using the left cell too: are there an odd number of 1s? `a` means even so far, `b` means odd.

```
00101100 1 1101011␣␣     ->    00101100 1 1101011
aabbabbb b                     aabbabbb b baabbab
```

The example has to show each letter with each digit once, and each digit at the start of a number. That is all the programming there is.

**A blank row ends the page**, unless you have shown something coming after a blank row.

## When it goes wrong

Look at the first wrong cell. Either it met a new situation (blank, or a half-match), or something earlier matched as well.
Both have the same cure: type that row yourself, up to and including the wrong cell. It is now an example, and everything after it can change.

Going the other way is how you golf: delete from the end of each line until the picture breaks.

## The examples

| File | Bytes | What comes out |
|---|---|---|
| `showpiece.etc` | 27 | Sierpinski's triangle built from little triangles |
| `triangles.etc` | 5 | the same, in plain `#` |
| `pascal3.etc` | 19 | Pascal's triangle, tip in the corner, coloured by remainder after dividing by 3 (blank, `:`, `#`) |
| `chaos.etc` | 9 | a texture that does not settle down in 32 rows |
| `stairs.etc` | 4 | a staircase |
| `bricks.etc` | 12 | a brick wall |
| `cubes.etc` | 18 | stacked boxes seen from the corner |
| `honeycomb.etc` | 30 | hexagons |
| `counter.etc` | 24 | 0 to 31 in binary, lowest digit first |
| `rna.etc` | 18 | DNA to RNA |
| `rot13.etc` | 66 | the ROT13 cipher; the question is `HELLO WORLD` |
| `brackets.etc` | 52 | numbers each bracket with its depth, so partners share a number |
| `mod3.etc` | 42 | tests binary numbers for division by 3: an answer ending in `a` means it divides exactly |

## Limits

- The page is always 48 by 32. Rows after line 32 of your file are ignored, and a line longer than 48 characters spoils the alignment.
- Plain ASCII only. Other characters are not guaranteed to line up.
- It is slow for its size: 1 to 5 seconds a page, and mostly blank pages are the slowest.
- It only looks back. A cell cannot react to anything to its right or below, except what is above right.
- It copies characters and cannot invent one. Shown 1, 2, 3 it does not know about 4.
- It has no idea what you meant. A picture can have two sensible continuations, and it takes the one the checklist finds.
- Near the left edge, the "further left" neighbours (4 and 6 to 11) carry on past the edge into the end of the row above.
