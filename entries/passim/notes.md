# How Passim works

499 bytes of Perl, plus 3 for the flags `-n0`: `-n` puts the file in `$_`, and `-0` makes the line separator a
NUL, so the "line" is the whole file. The same program, spread out (this version runs too):

```perl
s/passim/1-/g;                                 # "passim" is just "1-", an open range
\@p[ /[;,-] ?\K\d+/g ];                        # stretch @p to the largest page number: the book's length is now $#p

s{ (^[ ][ ])? (.*?) ,[ ] (\d.*|see[ ].*) }{    # each entry: indent, term, page numbers. Other lines don't match
  $i = $n = $1 && "\n";                        # $n: a subentry starts a new line. $i: the place counter, back to 0
  $t = $2;
  for (split ";", $3) {                        # $_ is now one clause of the page numbers, rewritten step by step:

    # 1. Write out ranges and patterns in full: "3, 6ff-15" becomes "3, 6 9 12 15"
    s/((\d+, )?(\d+, )(?=\d+f))?\K(\d+)[-f]+(\d*)/
      $m = $5 || $#p;                          # where to stop: the number given, or the last page
      $s = $c = $4;                            # $c: the page we are on. $s: the pages so far
      $d = $3 ? $c-$3 : $m<=>$c;               # the step: from the number before, or one page towards $m
      $s .= " $c"
        while ($m - ($c += $d += $2 && $4-2*$3+$2)) * $d >= !$d;
      $s/ge;

    # 2. Swap names for their pages, moved along if it says "2 after"
    s{(see |also |not |(?=\d+ a))+\K(\d+ after )?([^,]+)}
     {$x = $2; ($h{$3} || $3) =~ s!\d+!$&+$x!ger}ge;

    # 3. Everything is numbers now, apart from the word "not"
    for $p (/\d+/g) {
      $h{$t} .= " $p",                         # remember the page under the term's name, for "see"
      $p[$p] .= $n . $t =~ s/ ?\(.*?\)|(.*?)~/$1x$i/ger =~ s/#/$i/gr =~ s/@/$p/gr
        if $i++, !/not.* $p\b/                 # unless the number is also found after a "not"
    }
  }
}gemx;

print $_ = $p[$_] // $_,                       # the page, or its number if nobody mentioned it
  "\n" x /\S$/                                 # a new line, unless the page is empty or ends in a space
  for 1..$#p
```

## Tricks, and what each saved

Counted where I had both versions, otherwise estimated ("about").

- **One loop for every pattern (46).** Ranges up, ranges down, steps and changing steps are one `while`. The first draft
  collected the numbers in a list and filled in the missing ones; this one lets the regex hand over up to three. `$d` is the
  step and `$2&&$4-2*$3+$2` is how much the step changes; with fewer than three numbers `$2` is empty and that is 0.
- **The `!$d` in `>=!$d` (2).** The loop goes on while the next page is not past the end: `(end - page) * step >= 0`.
  If the step is 0 that is always true, and the loop would never stop. `!$d` is 0 for any real step and 1 for a step of 0.
- **`not` without set subtraction (about 20).** The loop runs over *all* the numbers in the clause, those after `not`
  included, and skips any number that can be found after a `not`. Those after it always can, so they drop out too.
- **`\@p[...]` (11).** Taking a reference to a slice makes Perl create the elements, still undefined. That finds the maximum
  without a `sort`, keeps it in `$#p`, and leaves the pages "not mentioned", which `//` needs later.
- **`"\n"x/\S$/` does three jobs.** An ordinary page gets its new line. A page ending in a space gets none, so it runs on.
  An empty page gets none either, so it vanishes. The draft only did the
  first and last; running on, which is what makes pictures possible, cost 7 bytes.
- **Real line breaks (2).** A string holding an actual line break is one byte shorter than `"\n"`, twice.
- **`$i=$n=$1&&"\n"` (2).** `$i` should start at 0, but a line break or nothing at all counts as 0 when `++` gets to it.
- **`"2 after "+5` is 7 (about 6).** Perl reads the number off the front of a string, so `$2` can be captured with its words, and
  likewise `"3, "` in the pattern.
- **`||$3` (about 10).** The name rule also catches plain numbers after `not`. No such name, so they stand for themselves.

## What was given up

- The size of the book comes from a cheap scan for numbers after `,` `;` or `-`, so `Apollo-13, 2` gives 13 pages.
  Finding only the real page numbers would mean a second pass over the entries.
- A page listed twice prints twice. Turning lists into sets would be about 25 more, and the repeats are of some use.
- `ff` knows squares but not doubling. I found no short formula that guesses which one you mean.
