# How it works

`piggyback.pl` is 468 bytes. It is a 695-byte Perl program, squeezed with zlib and unpacked by Perl's own `Compress::Zlib`:

    use Compress::Zlib;eval uncompress+'...431 bytes...'

To read what is inside, print it instead of running it:

    LC_ALL=C sed 's/eval/print/' piggyback.pl | perl

which gives exactly this (there is an invisible byte order mark before `<pre>`):

```perl
$_=<>;1while s/{([^{]*?)}([\d.]*\d)/"$1'$2"x$2/e;print"﻿<pre>".s{(.*?)(?|([%*</#'>^|~])([\d.]*\d)|([][ -]|$))}{"<e>$1</e>".($2eq"-"?"─":$2eq"]"?"</r>":$2eq"["?"<r>":$2eq"'"?($y+=1-1/$3)x0:$3?"<o style='".($2eq"%"?"zoom:$3%":$2eq"#"?"color:#$3":$2eq"/"?"rotate:$3deg":$2eq"|"?"rotate:x $3deg":"animation:\\$2 $3s -".$y*$3."s 1e5 ".($2gt"@"?"ease-in-out":linear))."'>":$2)}erg.'<style>*{transform-style:preserve-3d;position:fixed}pre{inset:45vh 50vw;font:5vh/0 monospace;perspective:95vh}e{translate:-50%}o{width:0}@keyframes \>{to{rotate:360deg}}@keyframes \^{50%{translate:0-2em}}@keyframes \<{to{rotate:-360deg}}@keyframes \~{0%,to{rotate:-36deg}50%{rotate:36deg}}@keyframes \*{50%{scale:0'
```

## Spread out

```perl
$_ = <>;                                   # the program: one line

# {X}8 -> X'8X'8X'8...  Innermost first ([^{] cannot cross another brace), until none are left.
# '8 means "from here on, 1/8 of a cycle later", so repeating also spreads the copies out in time.
1 while s/{([^{]*?)}([\d.]*\d)/"$1'$2" x $2/e;

print "<BOM><pre>" . s{
    (.*?)                                  # $1: text to paint, up to the next thing that acts
    (?| ([%*</#'>^|~]) ([\d.]*\d)          # $2 $3: a mark and its number
      | ([][ -]|$) )                       # or $2: a bracket, a space, an arm, or the end
}{
    "<e>$1</e>" . (                        # paint (often an empty <e>, which shows nothing)
      $2 eq "-" ? "─" :                    # an arm is a box-drawing line, so arms join up
      $2 eq "]" ? "</r>" :                 # closing <r> also closes every <o> opened inside it
      $2 eq "[" ? "<r>" :
      $2 eq "'" ? ($y += 1 - 1/$3) x 0 :   # change the lateness, print nothing
      $3 ? "<o style='" . (                # any other mark opens an <o> and never closes it:
        $2 eq "%" ? "zoom:$3%" :           # the rest of the program is inside, so it rides along
        $2 eq "#" ? "color:#$3" :
        $2 eq "/" ? "rotate:$3deg" :
        $2 eq "|" ? "rotate:x $3deg" :
        "animation:\\$2 $3s -" . $y*$3 . "s 1e5 " . ($2 gt "@" ? "ease-in-out" : linear)
      ) . "'>" :
      $2 )                                 # a space stays a space
}erg . '<style>
*   { transform-style: preserve-3d; position: fixed }    /* fixed without top/left = "right where you are" */
pre { inset: 45vh 50vw; font: 5vh/0 monospace; perspective: 95vh }
e   { translate: -50% }                                  /* centre what is painted */
o   { width: 0 }                                         /* so its middle, the pivot, is at its left end */
@keyframes \> { to { rotate: 360deg } }
@keyframes \^ { 50% { translate: 0 -2em } }
@keyframes \< { to { rotate: -360deg } }
@keyframes \~ { 0%, to { rotate: -36deg } 50% { rotate: 36deg } }
@keyframes \* { 50% { scale: 0 } }'
```

## The ideas that made it small

- **Never close a tag.** "Every character rides on the one before it" is just what nested HTML elements do. So a mark
  only opens an element, and the rest of the program falls inside it. There is no parser, no tree and no stack: the browser's
  HTML parser keeps the tree, and its error recovery does `]`, because `</r>` closes everything still open inside the `<r>`.
- **The mark is the name of its animation.** `>5` becomes `animation:\> 5s`, and the style sheet has `@keyframes \>`. A new
  motion needs its keyframes and one character in the pattern, about 11 bytes in all, and no code.
- **Line height 0** (`font:5vh/0`). Every box is then 0 high and, with `width:0`, 0 wide, so the default pivot
  (the middle of the box) is always the pen. Giving the boxes a real height instead costs 9.5 bytes more, and `transform-origin` 4.
- **Copies carry their own timing.** `{X}8` turns into eight times `X'8`. After 8 copies the lateness has gone up
  by a whole number of cycles, so it cancels out, and nested repeats work without any bookkeeping.
- **`1-1/$3`** rather than `-1/$3`: a CSS animation that is late would first stand still, so instead it starts
  almost a full cycle early. Same thing to look at, and never a positive delay.
- **`$2 gt "@"`** splits the motions by character code: `*` `<` `>` run evenly, `^` `~` are eased.
- **`<style>` comes last**, so its closing tag and the last two braces can be left off: 7 bytes.
- `1e5` rounds for `infinite`: about 2 bytes.

## Golfing for the squeezer

Unpacking costs 37 bytes, plus 6 for the zlib header and checksum and 3 for escapes, and still saves 227 net. Once it was in, the rules changed:

- Lookup tables were shorter as text, but a chain of `$2eq"x"?"...":` repeats itself and squeezes better: 13 bytes for the four still marks alone.
- `rotate:360deg` beats `rotate:1turn`, because `deg` and `rotate:` are already there. The swing is 36° because `36` is in `360`.
- Order is free, so a small script shuffled the order of the tests, the character class, the CSS rules and the one-letter names,
  about 14,000 tries: 9 bytes. That is why the order looks random.
- My own small deflate encoder (dynamic programming over the matches instead of zlib's greedy search): 3 bytes.

## What I paid for on purpose

Leaning into the page needs `preserve-3d`, `perspective` and the lean mark, about 40 bytes. That turns a language of flat wheels into one with
merry-go-rounds and double helices, so it stayed. Asking for `ease-in-out` on swings and hops is
7 bytes over the default `ease`, which sets off with a jerk at each end.
