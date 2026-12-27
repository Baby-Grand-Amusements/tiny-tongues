# Piggyback

**Every character rides on the one before it.**

    🌞>9--------🌍>3---🌙

A sun. From there on everything spins, once every 9 seconds. Go out along an arm of 8 steps, put the
earth there. From *there* on everything spins every 3 seconds. Go out 3 more steps, put a moon. Because
the moon is written after the earth, it is carried round by the earth, which is carried round by the sun.
That is the whole idea: **a mark changes everything written after it.**

## Run it

    perl piggyback.pl examples/showpiece.pig > toy.html

Open `toy.html` in a current browser. A program is the **first line** of the file; lines below are notes to yourself.

## What you can write

You have a pen, starting in the middle of the page and facing right.

| Write | What it does |
|---|---|
| space | step the pen forward, leaving nothing |
| `-` | step the pen forward, leaving a line (an arm) |
| any other text or emoji | paint it centred on the pen, which stays where it is. A run like `(o_o)` is painted as one piece |

A step is one character wide, about 1/33 of the height of the window.

**A mark is a symbol with a number straight after it.** It acts on everything that follows.

| Mark | Everything after it... | |
|---|---|---|
| `>N` | spins clockwise, one turn every N seconds | moves |
| `<N` | spins the other way | moves |
| `~N` | swings to and fro (36° each side), there and back in N seconds | moves |
| `^N` | hops up (about 3 steps) and back down in N seconds. If the pen has been turned, "up" has turned with it: `/90^2` hops sideways | moves |
| `*N` | shrinks to nothing and grows back in N seconds | moves |
| `/N` | is turned N degrees clockwise | stays |
| <code>&#124;N</code> (vertical bar) | is leaned back N degrees, top edge away from you, into the page | stays |
| `%N` | is N percent of the size (steps too) | stays |
| `#N` | is this colour: three digits 0-9 for red, green, blue. `#900` red, `#060` green, `#999` light grey | stays |
| `'N` | moves 1/N of a cycle later | see below |

Numbers may have a point: `>.5` is two turns a second. Without a number, a symbol is just text: `(>_<)` is a face.

| Brackets | |
|---|---|
| `[...]` | do what is inside, then come back: place, direction, size and colour are all as they were before the `[` |
| `{...}N` | write what is inside N times over. Each copy moves 1/N of a cycle later than the copy before |

Both nest. `[` left open is fine; it just never comes back.

## Build something

| Program | You see |
|---|---|
| `/90~2-----⚫` | a pendulum: turn to face down, swing, arm, weight |
| `{~3-}9` | a wriggling tail. 9 hinges, each riding on the last, each a bit later, so a wave runs along it |
| `[~3------]'2[~3------]` | two arms that swing in opposite directions: `'2` is half a cycle later |
| `{[     ●]/45}8` | a ring of 8 dots: draw one, come back, turn 45°, again |
| `{[     *1●]/45}8` | the same ring with one mark added is a loading spinner, because the copies take turns |
| `{[>9-----🎈]}6` | a wheel. All 6 spokes spin, each 1/6 of a turn behind, so they spread out evenly by themselves |
| `{[>9-----<9🎪]}7` | a big wheel whose cabins stay upright: `<9` undoes the turning of `>9` |
| `{[/90~1---][/270~1---]--}9🐸` | a centipede: a leg down, a leg up, move along, 9 times, head |
| `[^1H]  '5[^1E]  '5[^1L]  '5[^1L]  '5[^1O]` | bouncing letters, one after another |

### Into the page

`|90` lays the page flat, so a spin after it goes round like a merry-go-round instead of a wheel. Things on it lie flat
too, so stand them up again with the opposite turn and lean, in reverse order:

    {[|75>9         <9|285^2🐎]}6

"Lean back 75°, spin, go out 9, unspin, unlean (75 + 285 = 360), bob up and down, horse", 6 times.
Near things are bigger and pass in front of far ones.

### Curves

Copies that are a little later than each other draw the path they travel. Two spins in a row add up, so this is
an arm going round once while its hand goes back three times, 90 times over (`examples/rose.pig`):

    {[>9       <9<9<9       #909●]}90

### Night

There is no background mark, but `█` is a square and squares can be big. This is dark blue sky, then light grey lines:

    [#002%9000█]#999🌞>9--------🌍>3---🌙

For a scene with depth, walk the sky backwards first so that nothing goes behind it: `[#002|90/270             /90|270%9000██]`.

## Examples

`showpiece` a merry-go-round at night, with chasing lights · `orrery` · `octopus` (31 bytes) · `dna` a turning double helix ·
`runner` · `clock` with a pendulum · `centipede` · `wheel` · `spinner` (21 bytes with its line end) · `rose`

## To look at one moment

Put this line in front of the output to stop everything at 1.5 seconds (also the way to take a screenshot):

    (echo '<meta charset=utf8><script>onload=()=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=1500})</script>'; perl piggyback.pl examples/showpiece.pig) > frozen.html

## Limits

- It loops. There is no input, no choice, no chance, and nothing that happens only once.
- The reach of a swing and a hop is fixed. Stack them (`~2~2` swings twice as far) or put a `%` before and undo it after (`%200^2%50🐎`).
- `-`, space, `[` and `]` always act, so they cannot be painted. Nor can a mark that is followed by a digit.
- Words do not push the pen along: leave spaces, or the next thing lands on top.
- `'N` counts in reading order and `]` does not undo it.
- Numbers must be above zero. `'0` stops with an error and no page.
- Things leaned towards you by about a window's height go past your eye and fill the screen or vanish.
- `#` has digits only, so its brightest red is a 60% red. Emoji bring their own bright colours.
- Emoji are drawn by your system, so a horse may face the other way on yours.
- Text is not escaped: a painted `<b>` or `&lt;` is read by the browser as HTML.
- Motions run 100,000 rounds, then stop. Hundreds of copies will make a slow computer stutter.
- Checked in Chrome only. It uses the separate CSS properties `rotate`, `scale` and `zoom`, so old browsers will not do.
