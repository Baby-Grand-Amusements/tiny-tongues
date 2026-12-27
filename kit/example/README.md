# Bunting

A program is text. `N(...)` repeats what is in the brackets N times, and brackets nest.

| Program | Output |
|---|---|
| `3(ho )merry` | `ho ho ho merry` |
| `2(a3(b))` | `abbbabbb` |

Everything else, new lines included, prints as itself.

**Limits.** There is no way to print a bare bracket, and a bracket without a number in front makes it run forever.
