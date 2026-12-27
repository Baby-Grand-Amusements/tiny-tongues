# Patter

**Patter is a language for card magicians. A program is a self-working card trick. Running it performs the trick
for every spectator who could ever exist, making every choice they could make, and prints every way it can end.**

One line of output means the trick cannot fail. More than one, and Patter shows you which choices beat you.

    IIIX
    CF(C?F2)FC2FO

That is a real trick, the Baby Hummer, in 18 bytes. Four cards; the spectator remembers the bottom one, `X`. Cut one card
under, flip the next. Now they cut anywhere and flip the top two together, *as many times as they like*. Three more moves,
and the odd card out is theirs. Patter prints:

    X

It did not sample: it followed every possible sequence of cuts, however long, until nothing new could happen.
Change `F2` to `F3` (`examples/hummer-broken.trick`) and it prints six endings, five of them wrong. Better to find out now than on stage.

Run a program with `ruby -Kn patter.rb trick.txt`.

## Writing a trick

**Line 1 is the packet**, top card first, one character per card, no spaces. Capital = face down, small = face up.
`X` is the spectator's card. `I` is an *indifferent* card, one nobody cares about. Line 1 may be blank (see `A`).

**Everything after is the routine**: moves, each a capital letter and usually a number. Only capitals, digits and `? @ ( ) "`
mean anything. The rest is patter, so you can write the trick as you would say it. These two are the same:

    Cut anywhere you like? then Flip the top 2.
    C?F2

So keep capitals for moves, whatever your English teacher says: "Now cut" contains an `N`, and "I" is a move too.
Letters that are not moves (`E J Q T U W X Y Z`) do nothing.

## Moves

`n` is the number after the move; leave it out and it is 1. Examples start from the packet `ABCDEF`.

| Move | | Example | Leaves |
|---|---|---|---|
| `C` | **Cut** n cards from top to bottom | `C2` | `CDEFAB` |
| `D` | **Deal** n cards into a pile, which reverses them, and put the pile back on top | `D3` | `CBADEF` |
| `S` | **Spell**: deal n cards into a pile, then drop the rest on top of it | `S2` | `CDEFBA` |
| `F` | **Flip** the top n over together: reversed, and each turned over | `F2` | `baCDEF` |
| `P` | deal the packet into n **Piles**, stack them with the first pile on top | `P2` | `ECAFDB` |
| `R` | cut off n and **Riffle** them into the rest: every possible riffle, not one | `K3R1` | `ABC` `BAC` `BCA` |
| `B` | **Burn** (discard) n off the top; does nothing if that would leave no cards | `B2` | `CDEF` |
| `K` | **Keep** the top n, lose the rest | `K2` | `AB` |
| `L` | **Look** at the nth card, lose the rest | `L4` | `D` |
| `A` | **Add** n indifferent cards at the bottom | `A2` | `ABCDEFII` |
| `M` | the spectator **Memorises** the nth card: it becomes `X` | `M3` | `ABXDEF` |
| `I` | "**In** which is your card?" Take packets of n; the one with the `X` goes on top | `M5I2` | `XFABCD` |
| `O` | keep only the **Odd** ones out, those facing the way fewer cards face (the face-up ones if it is a tie), and show them face down | `F2O` | `BA` |
| `H` | look at the packet in **Hands** of n, ignoring order: each hand is sorted | `D6H3` | `DEFABC` |
| `G` | **Glimpse**: the performance goes on only if n is 1. `G@K` means "only if `K` is on top". If nobody gets through, nothing is printed | `C?G@D` | `DEFABC 3` |

## Numbers

| Write | Means |
|---|---|
| `C5` | five |
| `C?` | the spectator chooses: 1 up to the whole packet |
| `C?8` `C3?` `C3?8` | the spectator chooses: at most 8, at least 3, from 3 to 8 |
| `CN` | the number the spectator is thinking of. Chosen at the first `N`, the same at every later `N`. Limits go on the first one: `CN8`, `C3N8` |
| `C@K` | how deep the card `K` lies, either way up: `C@K` cuts `K` to the bottom |
| `CV` | the value of the top card: digits count as themselves, `A` to `F` as 10 to 15, other cards 0 |
| `C"magic"` | one for each letter: 5 |

## Repeats

| Write | Means |
|---|---|
| `(C?F2)` | as many times as the spectator likes, from never to forever |
| `(CR)` | the same idea: riffle the top card in anywhere, over and over. This is "shuffle all you want": every order comes out |
| `(CB)9` | nine times |
| `(C)?` `(C)2?4` `(C)N` | the spectator chooses how many times (`?` starts from 0) |
| `(C3)?1` | the spectator says whether to do it at all |

Repeats nest.

## Reading the output

Each line is one possible ending: the packet, then the choices that led there, in order, one for each `?` or first `N`.
Each ending is listed once, with the performance that takes the fewest moves. `ABC` / `C?B?1` prints

    CA 1 1
    AB 2 1
    BC 3 1

so cutting 2 and burning 1 leaves `AB`. The number of rounds of an "as many times as you like" is not listed, only the choices made inside it.

## Tricks to try (all in `examples/`)

**Gilbreath's principle**, 19 bytes. Suits in rotation; deal off any number you think of, riffle the two piles together
as badly as you please. Every four cards still hold one of each suit: one ending, `CDHSCDHSCDHS`.

    SHCDSHCDSHCD
    DNRNH4

**The 21 card trick**, 20 bytes. Deal three piles, "which is yours in?", bury that pile in the middle, three times over. It is the 11th card.

    I
    A20M?(P3I7C14)3L11

**Jim Steinmeyer's nine card problem.** The third card down. Spell its value (3 to 5 letters), "of", its suit (5 to 8), then "magic".
It turns up on the last letter, whichever of the 52 it is.

    IIX
    A6S3?5S"of"S5?8S"magic"L5

**Ask Patter to invent the method.** `G` throws away performances that go wrong, so what is left is an answer. To bring the top card of 52
to 10th place, which perfect riffles do you need? `P26` is one that sends the top card *in*, to second place; cut 26 first and it stays *out*, on top.
The `?1` chooses: 1 for in, 0 for out.

    X
    A51(C26(C26)?1P26)C9G@XL

It prints `X 1 0 0 1`. Nine cards must go above it, and 1001 is nine in binary: the method Alex Elmsley found in the 1950s.

**The Kruskal count.** Start on any of the first ten cards, move on by the value of the card you are on, and repeat until you run out.
Everyone lands on the same card, usually. It works on the digits of e and fails on the digits of pi (zeros left out).

    27182818284594523536287471352662
    B0?9(BV)99L

Also there: `clock` (think of an hour), `keycard`, `royal` (ten cards, two colours, sorted by chaos), `downunder` (who survives the
duck-and-deal), `sort` (the fewest reversals that put `DBCA` in order), and `showpiece`, the trick at the top as a spoken script.

## Limits

- Every possible state of the packet is really visited, at a few thousand a second. 52 cards that are mostly `I` are quick; endlessly shuffling
  8 different cards (40,320 orders) takes about ten seconds, and 12 would take for ever. Use `I` for every card that does not matter.
- `A` inside an endless repeat never finishes.
- Cards are plain ASCII characters. Digits and symbols have no other side, so `F` moves them but cannot turn them; `O` counts them as face down.
- One `X` at a time makes sense, and one thought-of number `N`. No arithmetic: "your number plus ten" cannot be written.
- Every `?` is a choice, so ask no idle questions. "Cut 3, alright?" reads as `C3?`, at least 3.
- A spelled word counts every character between the quotes, spaces included.
- There is no error checking. A bracket without its partner is ignored, and `V` with no cards left crashes.
