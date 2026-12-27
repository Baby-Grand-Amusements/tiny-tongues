# Umpteen

**How many ways are there?** Describe a pile of sizes, and Umpteen prints how many ways there are to reach
*every* total from 0 to 100. It reads a bit like a pattern matcher, except that it does not ask "does this
match?" but "how many different things would?".

`{1}{5}{10}{25}` is any number of 1s, then of 5s, 10s and 25s: the ways to give change.
`2(6[n])` is two dice. `100({n})` is a famous table that Percy MacMahon worked out by hand in the 1910s.

## Run it

The interpreter is `umpteen`, 259 bytes of 32-bit Linux machine code (x86). The program goes in on stdin.

```
$ chmod +x umpteen
$ echo '2(6[n])' | ./umpteen
2 1
3 2
4 3
5 4
6 5
7 6
8 5
9 4
10 3
11 2
12 1
```

Each row is a total and the number of ways to reach it. A total that cannot be reached gets no row.
The program is the **first line** only. Anything below it is ignored, so that is where notes go.

## Sizes

| Program | Read it as | Prints |
|---|---|---|
| `5` | a 5 | `5 1` |
| `2 3` | a 2 and a 3 | `5 1` |
| `1,5` | a 1 or a 5 | `1 1` `5 1` |
| `5,2 3` | a 5, or a 2 and a 3: two ways | `5 2` |
| `(1,2) 10` | a 1 or a 2, and a 10 | `11 1` `12 1` |
| `(1,2)(1,2)` | a 1 or a 2, twice | `2 1` `3 2` `4 1` |

Things side by side are **both** taken. A comma means **or**, and splits everything inside its brackets.
Order counts: 1 then 2, and 2 then 1, are two ways. A size may be 0, "nothing here", and you can leave the 0
out: `(0,5)` and `(,5)` are both an optional 5. Totals above 100 are dropped.

## Brackets: exactly, any number, one of

A number that **touches** a bracket says how many rounds it goes.

| | With a number | Without |
|---|---|---|
| `( )` | `3(1,2)` exactly 3 rounds, one after the other | once |
| `{ }` | `3{1,2}` 0, 1, 2 or 3 rounds | any number of rounds, 0 included |
| `[ ]` | `3[1,2]` only one round, picked out of 3 | once |

| Program | Read it as | Prints |
|---|---|---|
| `3(1,2)` | three things, each a 1 or a 2 | `3 1` `4 3` `5 3` `6 1` |
| `3{5}` | up to three 5s | `0 1` `5 1` `10 1` `15 1` |
| `6[1]` | a 1 that comes in 6 kinds | `1 6` |
| `10(0,1)` | ten things, each in or out | `0 1` `1 10` `2 45` `3 120` `4 210` `5 252` `6 210` `7 120` `8 45` `9 10` `10 1` |

Mind the space: `5{5}` is up to five 5s, `5 {5}` is a 5 and then any number of 5s.
After a closing bracket no space is needed: `(1,2)3`.

**To ignore order, give each size its own braces.** `{5,10}` picks a 5 or a 10 each time, so 5 5 10, 5 10 5 and
10 5 5 are three ways: its row 20 is `20 5`. `{5}{10}` takes all its 5s first and then its 10s, so those three are
one way: its row 20 is `20 3`.

## n: which round is this?

`n` is a size: the number of the round, 1, 2, 3 and so on.

| Program | Read it as | Prints |
|---|---|---|
| `4[n]` | one of 1, 2, 3, 4 | `1 1` `2 1` `3 1` `4 1` |
| `4(n)` | 1 and 2 and 3 and 4 | `10 1` |
| `4{n}` | the first few of 1, 2, 3, 4 | `0 1` `1 1` `3 1` `6 1` `10 1` |
| `4[nn]` | n and n: one of 2, 4, 6, 8 | `2 1` `4 1` `6 1` `8 1` |
| `4[1nn]` | 1 and n and n: one of 3, 5, 7, 9 | `3 1` `5 1` `7 1` `9 1` |

`2n` is a 2 and an n, not two times n. For a number *after* n, use a space: `n 5`.

**n belongs to the nearest bracket with a number in front.** Brackets without one leave it alone. So in
`100({n})` round 1 adds any number of 1s, round 2 any number of 2s, up to 100s. n also works as the number
in front: in `4{n[1]}`, round n gives n ways, so the ways multiply up to `0 1` `1 1` `2 2` `3 6` `4 24`.
Outside all numbered brackets n is 1.

## Phrases worth knowing

| Phrase | Meaning |
|---|---|
| `6[n]` | one die |
| `26[1]` | one letter: size 1, 26 ways |
| `3[0]` | three ways to do nothing: multiplies the ways by 3 |
| `(,7)` | a 7, or not |
| `n {n}` | one or more n (`{n}` is none or more) |
| `X{1}` | X with running totals: each row becomes "this much or less" |
| `1 9{1nn}` | a square: 1, then +3, +5, +7 and so on, up to 100 |

## Things to try

| Program | What it counts | A row to look at |
|---|---|---|
| `{1}{5}{10}{25}{50}{100}` | change for a dollar | `100 293` |
| `{6}{9}{20}` | nuggets from boxes of 6, 9 and 20 | 43 is the last one missing |
| `3(6[n])` | three dice, out of 216 | `10 27` |
| `3(6[n]){1}` | three dice, this or less | `10 108` |
| `49(,1)` | lottery tickets, 6 numbers out of 49 | `6 13983816` |
| `{1,2}` | climbing stairs 1 or 2 at a time | `10 89` |
| `{26[1]}` | words from 26 letters (good to row 69) | `4 456976` |
| `99[n {n}]` | divisors: the primes are the rows with 2 | `97 2` |
| `100({n})` | partitions: sums, order ignored | `100 190569292` |
| `100(0,n)` | the same with no number used twice | `100 444793` |
| `69{n[1]}` | factorials (70! is too long, see Limits) | `20 2432902008176640000` |
| `4(0,1 9{1nn})` | sums of four squares: no gaps, ever | `100 59` |
| `9(n{1})` | orders of ten cards, by the neighbour swaps it takes to sort them | `2 44` |
| `5{1 5{1 5{1 5{1 5{1}}}}}` | shapes a tree can have (good to row 5) | `5 42` |
| `{5[1],8[1]5[1]}` | possible Hawaiian words, by length | `4 5225` |
| `2(0,20[n,nn,nnn],25,50)(20[nn],50)` | darts: three to finish on a double or bull | `100 548` |

Ten of these are in `examples/` with a note on each: `./umpteen < examples/darts.ump`. The partitions are the
showpiece.

## Limits, honestly

- Totals run from 0 to 100. Sizes and round numbers can be 0 to 200; bigger ones go wrong.
- Counts are exact up to 99 digits. Past that they are wrong, and spoil the row above too.
- `{ }` without a number stops after 128 rounds. That is only visible if a round can have size 0, which would
  be infinitely many ways: `{0}` gives `0 129`.
- `{ }` without a number, inside another one, takes about a second. Three deep takes two minutes, so put
  numbers in front: `5{1 5{1 5{1}}}` is instant. A 0 in front is the same as no number.
- There are no error messages. Every bracket must be closed by its own kind. Characters other than digits,
  `n`, space, comma and brackets do unpredictable things, and that includes tabs and Windows line ends.
- It needs a Linux on x86 that still runs 32-bit programs (nearly all do).
