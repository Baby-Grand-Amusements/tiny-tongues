# How Patter works

`patter.rb` is `eval Gem::Util.inflate'...'` around 477 bytes of zlib-compressed Ruby: 501 bytes. The flag `-Kn`, which lets Ruby accept
raw bytes in a string, is counted too, so it weighs 504. To see the real source, exactly as run:

    ruby -Kn -e 'puts eval(File.binread("patter.rb").sub("eval ",""))'

This is that source with room to breathe and longer names. It runs, and gives the same output.

```ruby
seen = {}
queue = [[gets.chop,                                       # line 1: the packet
  $<.read.gsub(/"(.*?)"|[^?-Z\d()]/) { $1&.size }]]        # the rest: "magic" becomes 5, patter becomes nothing

queue.map { |deck, prog, *log|                             # a world = packet, moves still to do, choices so far
  seen[[deck, prog]] ||=                                   # been here? then every future from here is already queued
  prog =~ /(\((\g<1>*?)\)|.)(\d+)?(@.|[N?V])?(\d+)?(.*)/ ? (   # one move or (group), then  low  ? N V or @card  high
    _, op, body, low, kind, high, rest = *$~

    kind =~ /[N?]/ ? high ||= deck.size :                  # a free choice goes up to the whole packet
      kind && low = kind == ?V ? deck[0].hex :             # V: value of the top card
        1 + (deck =~ /[#{kind}]|$/i)                       # @K: where K lies ("@" rides along in the character class)
    body || low ||= 1                                      # a move without a number does 1; a bare (group) stays nil

    (low.to_i..(high || low || 1).to_i).map { |n|          # one new world per number (a bare group tries 0 and 1)
      todo = (high || low ? body || "" : body + op) * n + rest   # (X)3 -> XXX.   bare (X) -> nothing, or X(X)
      top, = packets = deck.scan(/.{,#{n}}/)
      under = deck[top.size..]
      [*[                                                  # work out EVERY move, then pick one by letter
        deck + ?I * n,                                     # A add
        under[0] && under,                                 # B burn (nil when nothing is left: see || deck)
        under + top,                                       # C cut
        top.reverse + under,                               # D deal
        deck,                                              # E
        top.reverse.swapcase + under,                      # F flip: face up/down is upper/lower case
        n > 1 ? [] : deck,                                 # G glimpse: no worlds, or this one
        packets.map { _1.chars.sort } * "",                # H hands
        packets.partition { _1 =~ /x/i } * "",             # I in which
        deck,                                              # J
        top,                                               # K keep
        top[-1],                                           # L look
        top.chop + ?X + under,                             # M memorise
        deck,                                              # N
        [deck.swapcase, deck].map { _1.delete "a-z" }.min_by { _1.size },   # O odd ones out
        (0...n).map { |i| packets.map { _1[i] }.reverse } * "",             # P piles = the packets, transposed
        deck,                                              # Q
        (all = *0...deck.size).combination(top.size).lazy.map { |c|         # R riffle: choose where the top cards land,
          all.map { deck[(c | all).index _1] } * "" },     #   everyone else fills the gaps in order
        under + top.reverse                                # S spell
      ][op.ord % 65] || deck].map {                        # other letters, digits and brackets miss the array: no-op
        queue << [_1,
          kind == ?N ? todo.gsub(/\d*N\d*/) { n } : todo,  # the thought-of number is written into the rest of the script
          *log, *high && n] } }                            # only choices have a `high`, so only choices are logged
  ) : $><< [deck, *log] * " " + $/ }                       # script finished: print this ending
```

## The idea that makes it small

There is no trick "engine", only a queue of worlds. A world is a packet and *the rest of the script as text*. Doing a move
takes it off the front of the text. A repeat edits the text: `(X)3` becomes `XXX`, and a bare `(X)` becomes either nothing or `X(X)`.
The number the spectator thinks of is not a variable either: once chosen, it is written over every `N` still to come.

So "have I been here before?" is just "have I seen this packet with this text?", and that one test is what makes
endless repeats finish. A packet has only so many states. When a round of `(C?F2)` leads nowhere new, the queue runs dry, and
"as many times as you like" has been checked for every number of times. Taking worlds in order also means the first performance
to reach an ending is a shortest one, so the choices printed next to it are the simplest way to get there.

## What each trick saved

Measured in bytes of the final compressed file, by undoing one thing at a time.

| Trick | Saves |
|---|---|
| Compressing. The source is 732 characters; `Gem::Util.inflate` is already loaded by Ruby, so no `require'zlib'` | 228 |
| Working out every move at every step and picking one with `[...][letter.ord%65]`, against looking the letter up in a string. `%65` also throws digits, brackets, `?` and `@` past the end of the list, where they do nothing | 28 |
| Choosing variable names, spacing and equal-length spellings by a small search, to suit deflate rather than people | 17 |
| Writing a repeat out in full (`body*n+rest`) instead of counting it down | 8 |
| Keeping the log of choices as loose items at the end of each world: `*log, *high&&n` adds an item or nothing | 5 |
| `top.size` instead of `n` for the rest of the packet, so asking for too many cards needs no special case | 3 |

Things that cost a move nothing extra: face up and face down are small and capital letters, so turning cards over is `swapcase`; piles
are the packets of `n`, transposed; the unused letters `E J N Q` are filled with "leave the packet alone".

`.lazy` on the riffle looks like waste, but since every move is worked out at every step, without it each cut of a 52 card deck would first
list every riffle of it.

## What each feature costs

| | |
|---|---|
| `R` every possible riffle | 38 |
| `O` odd ones out | 21 |
| `N` the thought-of number | 15 |
| `I` which packet is yours in | 12 |
| `V` value of the top card | 11 |
| `P` piles | 9 |
| words as numbers | 8 |
| `H` hands | 8 |
| `G` glimpse | 6 |
| `A`, the printed choices | 4 each |
| `F` flip | 2 |

`O` nearly went. It stayed because it turns "one card faces the other way" into a single line of output for Hummer's tricks.

## Testing

The golfed file was checked against a second, slow implementation of the same rules (also mine) on more than 2,000 random tricks with nested
repeats, ranges and thought-of numbers, comparing the full set of endings. It found two bugs (cutting 0 cards lost the packet, and riffling more cards than there were killed the world), both fixed.
The printed choices were checked too: about 1,000 endings of random tricks without repeats were performed again with the listed numbers written in, and each came out as printed.
