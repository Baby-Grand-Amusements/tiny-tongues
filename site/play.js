// The six languages again, in JavaScript, so that the contest page can run them.
// These are readable rewrites, not the golfed entries. site/test.mjs checks them against the originals.
const play = {
  // Each empty cell copies the earlier cell whose neighbours match its own furthest down this list of distances.
  etc(prog) {
    const LOOK = [49, 1, 50, 2, 48, 3, 4, 5, 6, 7, 8, 98], lines = prog.split('\n');
    const s = [...(' '.repeat(48) + '\n').repeat(3)];
    for (let r = 0; r < 32; r++) {
      s.push(...(lines[r] || '').slice(0, 48));
      while (s.length % 49 < 48) {
        const at = s.length;
        let best = -1, pick = ' ';
        for (let q = 0; q < at; q++) {
          let n = 0;
          while (n < 12 && s[q - LOOK[n]] === s[at - LOOK[n]]) n++;
          if (n > best) { best = n; pick = s[q]; }
        }
        s.push(pick);
      }
      s.push('\n');
    }
    return s.slice(147).join('');
  },

  // A queue of worlds: [packet, script still to do, ...choices so far].
  patter(prog, limit = 60000) {
    const [first, ...more] = prog.split('\n');
    const script = more.join('\n').replace(/"(.*?)"|[^?-Z\d()]/g, (m, word) => word === undefined ? '' : word.length);
    const rev = t => [...t].reverse().join('');
    const turn = t => t.replace(/[a-z]/gi, c => c < 'a' ? c.toLowerCase() : c.toUpperCase());
    // One move: a single character, or a bracketed group with the brackets inside it paired up.
    function* ends(s, i) {
      if (s[i] === '(') yield* close(s, i + 1);
      if (i < s.length) yield i + 1;
    }
    function* close(s, i) {
      if (s[i] === ')') yield i + 1;
      for (const e of ends(s, i)) yield* close(s, e);
    }
    const queue = [[first, script]], seen = new Set(), out = [];
    for (let at = 0; at < queue.length; at++) {
      if (seen.size > limit) throw Error('More than ' + limit.toLocaleString('en') + ' positions, so this page stopped. The original would carry on.');
      const [deck, todo, ...log] = queue[at], key = deck + '\n' + todo;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!todo) { out.push([deck, ...log].join(' ')); continue; }
      const cutAt = ends(todo, 0).next().value, op = todo.slice(0, cutAt), body = op.length > 1 ? op.slice(1, -1) : null;
      let [, low, kind, high, rest] = todo.slice(cutAt).match(/^(\d+)?(@.|[N?V])?(\d+)?(.*)/);
      if (kind === 'N' || kind === '?') high ??= deck.length;
      else if (kind === 'V') {
        if (!deck) throw Error('V needs a card to look at, and there are none left.');
        low = parseInt(deck[0], 16) || 0;
      } else if (kind) {
        const i = [...deck].findIndex(c => kind.includes(c.toUpperCase()));
        low = 1 + (i < 0 ? deck.length : i);
      }
      if (body === null) low ??= 1;
      for (let n = +(low ?? 0); n <= +(high ?? low ?? 1); n++) {
        const next = (high != null || low != null ? body || '' : body + op).repeat(n) + rest;
        const packets = n ? deck.match(RegExp(`.{1,${n}}`, 'g')) || [] : [], top = packets[0] || '', under = deck.slice(top.length);
        for (const d of move(op, n, deck, packets, top, under))
          queue.push([d, kind === 'N' ? next.replace(/\d*N\d*/g, n) : next, ...log, ...(high != null ? [n] : [])]);
      }
    }
    return out.map(l => l + '\n').join('');

    function* move(op, n, deck, packets, top, under) {
      switch (op) {
        case 'A': return yield deck + 'I'.repeat(n);
        case 'B': return yield under || deck;
        case 'C': return yield under + top;
        case 'D': return yield rev(top) + under;
        case 'F': return yield turn(rev(top)) + under;
        case 'G': if (n <= 1) yield deck; return;
        case 'H': return yield packets.map(p => [...p].sort().join('')).join('');
        case 'I': return yield [...packets.filter(p => /x/i.test(p)), ...packets.filter(p => !/x/i.test(p))].join('');
        case 'K': return yield top;
        case 'L': return yield top.at(-1) || deck;
        case 'M': return yield top.slice(0, -1) + 'X' + under;
        case 'O': {
          const up = turn(deck).replace(/[a-z]/g, ''), down = deck.replace(/[a-z]/g, '');
          return yield up.length <= down.length ? up : down;
        }
        case 'P': {
          let t = '';
          for (let i = 0; i < n; i++) t += packets.map(p => p[i] || '').reverse().join('');
          return yield t;
        }
        case 'R': { // every way to choose where the top cards land
          const N = deck.length, k = top.length, c = [...Array(k).keys()];
          for (;;) {
            let a = 0, b = k, t = '';
            for (let i = 0; i < N; i++) t += deck[c[a] === i ? a++ : b++];
            yield t;
            let i = k - 1;
            while (i >= 0 && c[i] === N - k + i) i--;
            if (i < 0) return;
            for (c[i]++; ++i < k;) c[i] = c[i - 1] + 1;
          }
        }
        case 'S': return yield under + rev(top);
        default: yield deck;
      }
    }
  },

  // Marks open an <o> element that is never closed, so the rest of the program rides inside it.
  piggyback(prog) {
    let s = prog.split('\n')[0], late = 0;
    for (let was; was !== s;) { was = s; s = s.replace(/{([^{]*?)}([\d.]*\d)/, (m, x, n) => (x + "'" + n).repeat(Math.min(n, 999))); }
    const num = x => String(+x.toPrecision(15));
    const css = (m, n) => m === '%' ? `zoom:${n}%` : m === '#' ? `color:#${n}` : m === '/' ? `rotate:${n}deg` : m === '|' ? `rotate:x ${n}deg`
      : `animation:\\${m} ${n}s -${num(late * n)}s 1e5 ${m > '@' ? 'ease-in-out' : 'linear'}`;
    return '\uFEFF<pre>' + (s + '\n').replace(/(.*?)(?:([%*<\/#'>^|~])([\d.]*\d)|([\][ -]|(?=\n?$)))/g, (all, text, m, n, b) => {
      let tag = b;
      if (m === "'") { if (!+n) throw Error("'0 has no meaning: a cycle can't be split into 0."); late += 1 - 1 / n; tag = ''; }
      else if (m) tag = +n || n !== '0' ? `<o style='${css(m, n)}'>` : m;
      else if (b === '-') tag = '─';
      else if (b === '[') tag = '<r>';
      else if (b === ']') tag = '</r>';
      return `<e>${text}</e>${tag}`;
    }) + `<style>*{transform-style:preserve-3d;position:fixed}pre{inset:45vh 50vw;font:5vh/0 monospace;perspective:95vh}e{translate:-50%}o{width:0}@keyframes \\>{to{rotate:360deg}}@keyframes \\^{50%{translate:0-2em}}@keyframes \\<{to{rotate:-360deg}}@keyframes \\~{0%,to{rotate:-36deg}50%{rotate:36deg}}@keyframes \\*{50%{scale:0`;
  },

  // Nothing is unfolded: each thread asks where the folds would carry it, and counts how often it gets wet.
  shibori(prog) {
    const A = 1.57;
    return prog.replace(/\n$/, '').split('\n').map(line => {
      let [steps, size, dyes = '⬜🟦🟪⬛'] = line.trim().split(/\s+/);
      size = parseInt(size);
      if (!steps || !(size > 0)) throw Error('Every line needs steps and then a size, such as 22c 10.');
      if (size > 200) throw Error('This page stops at size 200.');
      while (steps.includes('&')) { const i = steps.indexOf('&'); steps = steps.slice(0, i) + steps.slice(0, i) + steps.slice(i + 1); if (steps.length > 5000) throw Error('Too many & for this page.'); }
      const codes = [...new TextEncoder().encode(steps)], shades = [...dyes], unit = A / size;
      const at = [...Array(size + 1).keys()].map(i => Math.min(i * unit, A));
      return at.map(j => at.map(i => {
        let x = i, y = j, wet = 0;
        for (const b of codes) {
          const row = b >> 4;
          [x, y] = row === 2 ? [x + y, x - y] : row === 3 ? [y, (b % 16) * x % 3.14 - A] : row === 4 ? [Math.hypot(x, y), Math.atan2(y, x)] : row === 5 ? [i, j] : [y, x];
          y = Math.abs(y);
          if (b - 96 > 9 * y) wet++;
        }
        return wet < shades.length * 99 ? shades[wet % shades.length] : '';
      }).join('') + '\n').join('');
    }).join('');
  },

  // A state is 101 counts, one per total. "And a 5" shifts them, "or" adds them up.
  umpteen(prog) {
    const src = prog.split('\n')[0], add = (a, b) => a.map((v, i) => v + b[i]);
    let work = 0;
    const shift = (a, by) => a.map((v, i) => i >= by ? a[i - by] : 0n);
    // Runs the alternatives from `from` up to the closing bracket. Returns [sum, position after the bracket].
    function round(start, from, n) {
      let sum = from.map(() => 0n), cur = from, num = 0, i = start;
      if (++work > 60000) throw Error('Too slow for this page. Put a number in front of the inner { }.');
      for (; ; i++) {
        const c = src[i];
        if (c >= '0' && c <= '9') { num = num * 10 + +c; continue; }
        if (c && '([{'.includes(c)) { [cur, i] = bracket(c, num, i + 1, cur, n); i--; num = 0; continue; }
        if (num) cur = shift(cur, num);
        num = 0;
        if (c === 'n') num = n;
        else if (c === ',') { sum = add(sum, cur); cur = from; }
        else if (c === undefined || ')]}'.includes(c)) return [add(sum, cur), i + 1];
        else if (c !== ' ') throw Error(`Umpteen has no “${c}”. Use digits, n, commas, spaces and brackets.`);
      }
    }
    function bracket(kind, times, start, from, n) {
      let end, r;
      const rounds = times || (kind === '{' ? 128 : 1), run = (s, k) => ([r, end] = round(start, s, times ? k : n), r);
      if (kind === '[') { let sum = from.map(() => 0n); for (let k = 1; k <= rounds; k++) sum = add(sum, run(from, k)); return [sum, end]; }
      let s = from;
      for (let k = rounds; k; k--) {
        const next = run(s, k);
        const now = kind === '{' ? add(from, next) : next;
        if (kind === '{' && !times && now.every((v, i) => v === s[i])) break;   // settled: more rounds change nothing
        s = now;
      }
      return [s, end];
    }
    const [ways] = round(0, Array.from({ length: 101 }, (_, i) => i ? 0n : 1n), 1);
    return ways.map((v, i) => v ? `${i} ${v}\n` : '').join('');
  },

  // Line by line: work out each term's page numbers, and copy the term onto those pages.
  passim(prog) {
    prog = prog.replaceAll('passim', '1-');
    const pages = [], home = {};
    let last = 0;
    for (const m of prog.matchAll(/[;,-] ?(\d+)/g)) last = Math.max(last, +m[1]);
    if (last > 5000) throw Error('This page stops at 5,000 pages.');
    for (const [, indent, term, list] of prog.matchAll(/(^  )?(.*?), (\d.*|see .*)/gm)) {
      let place = 0;
      for (let part of list.split(';')) {
        // 1. Ranges and patterns, written out in full
        part = part.replace(/((\d+, )?(\d+, )(?=\d+f))?(\d+)[-f]+(\d*)/g, (all, lead = '', a, b, from, to) => {
          const end = +to || last;
          let page = +from, step = b ? page - parseInt(b) : Math.sign(end - page), text = from;
          const more = a ? from - 2 * parseInt(b) + parseInt(a) : 0;
          for (;;) {
            step += more; page += step;
            if ((end - page) * step < (step ? 0 : 1) || text.length > 40000) break;
            text += ' ' + page;
          }
          return lead + text;
        });
        // 2. Names, swapped for their pages
        part = part.replace(/((?:see |also |not |(?=\d+ a))+)(\d+ after )?([^,]+)/g, (all, lead, after, name) =>
          lead + (Object.hasOwn(home, name) ? home[name] : name).replace(/\d+/g, d => +d + (parseInt(after) || 0)));
        // 3. Only numbers and the word "not" are left
        for (const [page] of part.matchAll(/\d+/g)) {
          place++;
          if (RegExp(`not.* ${page}\\b`).test(part)) continue;
          home[term] = (home[term] || '') + ' ' + page;
          pages[page] = (pages[page] ?? '') + (indent ? '\n' : '') + term.replace(/ ?\(.*?\)|(.*?)~/g, (all, x) => (x || '').repeat(place)).replaceAll('#', place).replaceAll('@', page);
          last = Math.max(last, page);
        }
      }
    }
    let book = '';
    for (let i = 1; i <= last; i++) { const p = String(pages[i] ?? i); book += p + (/\S\n?$/.test(p) ? '\n' : ''); }
    return book;
  },
};
if (typeof module !== 'undefined') module.exports = play;
