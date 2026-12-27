# How it works

```python
import re, sys
s = open(sys.argv[1]).read()
while "(" in s:                                  # until no brackets are left...
    s = re.sub(r"(\d+)\(([^()]*)\)",             # ...find the innermost N(...) groups
               lambda m: int(m[1]) * m[2], s)    # ...and write them out in full
print(end=s)
```

- No parser: expanding the innermost brackets first means a regex can handle any depth.
- `print(end=s)` prints without adding a new line, and is shorter than `sys.stdout.write(s)`.
