# Passim

**You write the index at the back of a book. Running it writes the book.**

An index already is a program: it says what goes where. `Fizz, 3, 6ff.` means "Fizz" is on page 3, page 6
and so on. Passim opens every page in turn, copies in the terms that belong there, and prints the result.
Nobody who finds one of these files will take it for code.

Run it with `perl -n0 passim.pl program.idx`. (`-n0` is needed, and is counted.)

```index
Fizz, 3, 6ff.
Buzz, 5, 10ff-15
```
```output
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

That is most of the language. The rest makes it go further.

## The book

- **An entry is a line:** a term, then `, `, then its page numbers. The term may have commas of its own: it
  runs up to the first `, ` that is followed by a digit, `see ` or `passim`.
- **A page is a line of output.** Its terms are printed side by side, in the order the index lists them.
- **The book ends at the largest page number the index mentions.** To set the length, stop a pattern there: `ff-100`.
- **A page nobody mentions prints its own number.**
- **Anything without page numbers is ignored:** titles, blank lines, a lone `A` or `B` above a section.

## Page numbers

Separate them with a comma and a space. The full stop after `ff` is optional.

| Write | Pages |
|---|---|
| `3, 7, 12` | those three |
| `4-9` | 4 to 9 |
| `9-4` | 9 down to 4 (the order matters for `#`, below) |
| `5ff.` | 5 and every page after it |
| `3, 6ff.` | 3, 6, 9, 12... `ff.` carries on the step between the last two numbers |
| `3, 6ff-30` | 3, 6, 9... stopping at 30. It can run backwards: `30, 27ff-3` |
| `1, 4, 9ff.` | 1, 4, 9, 16, 25... with three numbers, the change in the step carries on too |
| `passim` | every page ("here and there throughout"). The same as `1ff.` |
| `not 4, 8ff.` | takes away everything after the `not`, up to the next `;` or the end of the line |
| `2, 4ff.; 7` | `;` starts afresh: a new pattern, and any `not` before it is over |

`ff` looks at the number it is attached to and up to two more just before it, so `1, 5, 10ff.` is one pattern (1, 5,
10, 16, 23...). For page 1 and then every fifth, write `1; 5, 10ff.`

**A page listed twice gets the term twice.** `*, 1, 1, 1, 2, 2, 3` is a small bar chart.

## Seeing other entries

| Write | Pages |
|---|---|
| `see Cats` or `see also Cats` | every page Cats is on |
| `not Cats` | takes those pages away |
| `2 after Cats` | two pages after each of them. Also `not 2 after Cats` |

Give the term exactly as written, with no full stop after it. It has to be further up the index, or be the
entry you are in: an entry can see itself as it stood at the last `;`, which is how patterns grow.

```index
Bins out, 2, 9ff-14
Bins in, 1 after Bins out
Nothing, passim, not Bins out, not Bins in, not 7, 14ff.
```
```output
Nothing
Bins out
Bins in
Nothing
Nothing
Nothing
7
Nothing
Bins out
Bins in
Nothing
Nothing
Nothing
14
```

## Marks inside a term

| Mark | Prints |
|---|---|
| `#` | the page's place in this entry's list: 1 for the first page listed, 2 for the second... |
| `@` | the page number |
| `~` | repeats what stands before it `#` times (`ho ~` on the third page listed: `ho ho ho `) |
| `(...)` | nothing, and the space before it goes too. Brackets are notes to yourself, as in `Mercury (planet)` |

So a list of pages works as a table from place to page:

```index
# squared is @, 1, 4, 9ff-25
, passim
```
```output
1 squared is 1
2 squared is 4
3 squared is 9
4 squared is 16
5 squared is 25
```

List pages backwards to count down. A page taken away by `not` still uses up its number (to number only what is
left, name the set in brackets first, then `see` it: `(leap), 4, 8ff., not 100` and `Leap year #, see (leap)`):

```index
# green bottles, 3-1, not 3
1 green bottle, 3
```
```output
3 green bottles
2 green bottles
1 green bottle
```

## Layout

- **Leaving pages out.** A page that is mentioned but has nothing to print is dropped. That is what the empty
  term in `, passim` did above, and it makes filters: hide what you don't want, and the numbers left are the answer.

```index
(one), 1
(composite), 4, 6ff.; 6, 9ff-30; 10, 15ff-30
```
```output
2
3
5
7
11
13
17
19
23
29
```

- **Subentries.** Indent an entry by two spaces and it starts on a new line within its page. An empty subentry,
  `  , passim`, at the end leaves a blank line after every page.

```index
Knock knock, passim
  Who's there?, passim
  Orange, 3
  Banana, 1-2
  , passim
```
```output
Knock knock
Who's there?
Banana

Knock knock
Who's there?
Banana

Knock knock
Who's there?
Orange

```

- **Running on.** A page that ends in a space runs straight on into the next page, on the same line. Now a page is a
  cell, and a whole book is a picture. Below, ` , passim` ends every page in a space, and the empty subentry
  breaks the line before pages 8, 15, 22...

```index
  , 8, 15ff-49
X, 1, 9ff., not 25; 7, 13ff-43
., passim, not X
 , passim
```
```output
X . . . . . X 
. X . . . X . 
. . X . X . . 
. . . X . . . 
. . X . X . . 
. X . . . X . 
X . . . . . X 
```

(Page 25 is on both diagonals. Without the `not 25` it would be listed twice, and get two.)

## Growing a pattern

In a picture 31 cells wide, `31 after *` is "the same again, one row down", 30 is down and to the left, and 32 down and
to the right. Each step below makes the triangle twice as tall by adding two copies of all there is so far, one down
to the left and one down to the right (`examples/triangle.idx`):

    *, 16; 30 after *, 32 after *; 60 after *, 64 after *; 120 after *, 128 after *; 240 after *, 256 after *

## The examples

| File | What it writes |
|---|---|
| `showpiece.idx` | The Twelve Days of Christmas, whole. A song that adds a line each verse *is* an index |
| `triangle.idx` | Sierpinski's triangle |
| `moon.idx` | a crescent moon, drawn by one three-number `ff.` pattern and its neighbours |
| `rota.idx` | four weeks of kitchen duties |
| `calendar.idx` | a month |
| `bottles.idx` | 99 bottles, singulars right |
| `heat.idx` | Celsius to Fahrenheit, with no arithmetic in sight |
| `leap.idx`, `primes.idx`, `fizzbuzz.idx` | what they say |

Short on space? `f` will do for `ff.`, so FizzBuzz to 100 is 28 bytes:

    Fizz, 3, 6f
    Buzz, 5, 10f-100

## Limits

- A term cannot contain `#`, `@`, `~` or a pair of round brackets as themselves, nor a comma followed by a number.
- You cannot `see` a term that has a comma or semicolon in it. An unknown name is ignored without complaint.
  Avoid names with a digit before a hyphen or an `f` (`5-a-side`), which look like page ranges. And if a term is itself just
  a number, say `5`, then `not 5` means that term and not page 5.
- The length of the book is read off the page numbers before anything runs: any number after a comma, a semicolon or
  a hyphen counts, even in a title or a term (`Apollo-13, 2` gives 13 pages). `after` can push a term past the end,
  and then the book grows.
- `ff` follows a steady step or a steadily changing one. It does not know doubling: `2, 4, 8ff.` goes on to 14.
- Programs take no input. A book of ten thousand pages takes a second or two.
