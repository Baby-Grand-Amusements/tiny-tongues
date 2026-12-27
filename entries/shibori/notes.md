# How it works

Nothing is ever folded or opened out. Each printed square asks instead: "if I were a thread in this cloth, where would
the folds carry me, and how often would I get wet?" Folding only moves the thread, so opening out is free.

Flags: `-n` runs the file once per input line, `-a` splits that line into `$F`, `-Ku` reads it as UTF-8.

```ruby
s, w, p = *$F, "⬜🟦🟪⬛"               # steps, size, dyes. With no dyes on the line, the default slides into p

s[$&] = $` while s =~ /&/              # swap the first & for everything before it, until none are left

r = (0..a=1.57) % (a / w.to_i)         # thread positions. The cloth is 1.57 wide (see below)

r.map{|j|                              # each row
  puts r.map{|i|                       # each thread
    x, y = i, j                        # x: distance from the near edge, y: from the other edge
    (p*99)[                            # pick the shade by the number of dips
      s.bytes.count{|b|                # count the steps that are dips which reach this thread
        x, y = [
          [x+y, x-y],                  # /   (byte 32-47)  corner to corner
          [y, b%16*x % 3.14 - a],      # 2-9 (byte 48-63)  pleat, then turn
          (x+y.i).polar,               # @   (byte 64-79)  distance and angle
          [i, j]                       # _   (byte 80-95)  lay flat
        ][b/16-2] || [y, x]            # everything later: ` and letters just turn
        b-96 > 9*y=y.abs               # dipped? y is the old x, because of the turn. Also folds y back to positive
      }
    ]
  }*""
}
```

The file is 218 bytes, and the flags `-naKu` add 5: 223.

# Tricks

| Trick | Saved |
|---|---|
| **The cloth is 1.57 wide.** That is a quarter circle in radians, so the angle from Ruby's `polar` already fits the cloth and needs no scaling. The dip `9*y` then makes one letter 1/14 of the cloth, with a one-digit number | 8 |
| **`count` does the dyeing.** Every step ends in a yes or no, and only dips can say yes: for all other steps `b-96` is negative or zero. No counter, no `if` | 7 |
| **Running off the end.** Bytes from 96 up index past the list, get `nil`, and `\|\|[y,x]` handles all 26 letters and the backtick at once. Listing the entry twice costs 5 more | 5 |
| **One `abs` for two folds.** `/` and pleats both need their second number made positive. It is done once, inside the dip test | 6 |
| **`b-96>9*y=y.abs`** assigns in the middle of a comparison. Ruby allows it with no brackets | 2 |
| **Default by overflow.** `*$F,"⬜🟦🟪⬛"` puts the default dyes in third place, unless the line already has a third word | 3 |
| **`(p*99)[n]`** instead of `p[n%p.size]` | 2 |
| **`s[$&]=$\``** instead of rebuilding the string for `&` | 1 |
| **`range%step`** instead of `0.step(...)` | 1 |

Each saving was measured by undoing that one trick and checking that the output stayed the same (for the first one,
nearly the same: 1/14 instead of 1/14.13).

Emoji squares as the default shades cost one byte more than `" ░▒▓█"`, but they bring colour, and they are square
already, so nothing has to be printed twice to fix the proportions.

# What the bytes were spent on

- Own dyes: about 8 bytes. Without them there is no colour choice, no chessboard and no sums.
- `&`: 22 bytes. All the fractal cloths come from it.
- `_`: 6 bytes, for putting one design on top of another.
- `-Ku`: 2 bytes. Without it Ruby rejects emoji dyes when the system language is not set to UTF-8.
