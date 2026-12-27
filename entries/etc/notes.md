# How it works

157 bytes of Ruby (`etc.rb`), spread out here:

```ruby
s = '%49s' % $/ * 3                    # three rows of blank paper: 48 spaces and a newline, three times
32.times {
  gets && s << $_.chomp                # what you typed on this line, if there is a line
  s << s[                              # then, until the row is 48 wide, append a copy of...
    (-s.size..-1).max_by { |j|         # ...the earlier cell (first one, on a tie)
      'CHECKLIST'.bytes.index {        # that gets furthest down the checklist
        s[j - _1] != s[-_1]            # before its neighbour differs from ours
      } || 99                          # (no difference at all: best possible)
    }
  ] while s.size % 49 < 48
  s << $/                              # the edge: a real newline, stored in the page
}
$> << s[147..]                         # print all but the blank paper
```

The page is one flat string, 49 to a row (48 cells and a newline). The cell being filled is always the next one, so its neighbour `d` places back
is simply `s[-d]`, and the same neighbour of cell `j` is `s[j-d]`. The checklist is then just twelve distances. In the real file
they are the raw bytes of a string literal, several of them unprintable:

| above | left | above left | 2 left | above right | 3 to 8 left | two above |
|---|---|---|---|---|---|---|
| 49 `1` | 1 | 50 `2` | 2 | 48 `0` | 3 4 5 6 7 8 | 98 `b` |

## Tricks, and what they saved

- **The newline is the edge.** The character that ends each row is also the wall that the first and last columns see. No bounds checks, no padding,
  and the finished page prints as it is. (No figure: I never wrote it any other way.)
- **Stop at the first difference (6).** The first version scored all twelve neighbours of every earlier cell. `index` finds the first difference and
  stops there. On `triangles.etc` that is 3 to 4 times faster, though it gains nothing on mostly blank pages. It also gave the language its best habit:
  a character that has never had anything under it gets a blank, so pages can end.
- **Walls can never be copied (8, part of the 6 above, which is the net figure).** A copied newline would wreck the page, so the first version tested for it.
  Now the test is not needed: a wall always has a wall above it, no real cell has, so walls fail on item 1.
- **`'%49s'%$/*3` (2)** right-aligns a newline in 49 columns to make a blank row, against `(' '*48+$/)*3`.
- **Distances as a string (4).** `'...'.bytes` with raw control characters against `[49,1,50,2,48,*3..8,98]`.
- **`_1` (1)** for the inner block's argument, **`$/`** for `"\n"` (1), **`$><<`** for `puts` (1), **`gets&&s<<$_.chomp`** for `s<<gets.to_s.chomp` (1).
- **Ruby against Python (15).** I wrote the first version in both: 174 bytes of Python, 159 of Ruby.

Bytes I put back:

- `chomp` could be `chop` (1), but then a program with no newline at the end would lose its last character.
- The paper was once a plain run of blanks with one odd character at the end, `'%148c'%1` (3 bytes shorter all told). It made the edge beside row 1 different from
  every other edge, so a tile starting on row 1 could come back wrong further down. Blank rows with real edges have no such exception.

## How the checklist was chosen

By measuring. A throwaway script took about 18 target pictures (fractals, tiles, counters, cellular automata), and for each candidate checklist cut the target down to the
shortest corner that still grew back into it. The total size of those programs was the score. Findings:

- Above, then left, then above left has to come first: that gives the fractals and counters, and the "machine" reading (input above, state on the left).
- Looking up to 8 left costs one byte per step and pays for itself many times over. In the version being measured, a lattice of diamonds went from 147 bytes to 48 when 5 steps became 8.
- Ties to the earliest cell, not the latest: then blank paper is the default, and `HELLO` is not followed by a row of Os.
- Page width 48 because it divides by 2, 3, 4, 6, 8, 12 and 16, and because it was a third quicker than 60.

## Relatives

Computer graphics has *texture synthesis*, which continues an image by copying whatever has the most similar surroundings. That is where the idea starts.
What is new here is making it exact enough to program with: a fixed checklist, a fixed tie-break, and edges and blanks that mean something. Tables of worked cases are
also how cellular automata are written down.
