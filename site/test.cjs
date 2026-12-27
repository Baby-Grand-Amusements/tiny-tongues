// Checks the page's JavaScript versions against the original entries: every example, then random programs.
// node site/test.cjs [random programs per language, default 40]
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process'), play = require('./play.js');
const E = path.join(__dirname, '..', 'entries'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'tongues-')), N = +(process.argv[2] ?? 40);
const cmd = { etc: ['ruby', 'etc.rb'], patter: ['ruby', '-Kn', 'patter.rb'], piggyback: ['perl', 'piggyback.pl'], shibori: ['ruby', '-naKu', 'shibori.rb'], passim: ['perl', '-n0', 'passim.pl'], umpteen: ['umpteen'] };
let seed = 11;
const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) >> 8 & 0x7fffff, int = n => rnd() % n, pick = a => a[int(a.length)], many = (lo, hi, f) => Array.from({ length: lo + int(hi - lo + 1) }, f);
const make = {
  etc: () => { const a = pick(['# ', '/\\_ ', 'ab ', '01 ']); return many(1, 4, () => many(1, 8, () => pick(a)).join('')).join('\n') + '\n'; },
  patter: () => { const num = () => pick(['', '1', '2', '3', '?', '2?3', '?2', 'N', '@B', '1N3', 'V']), mv = d => d && !int(4) ? `(${many(1, 2, () => mv(d - 1)).join('')})${pick(['', '2', '?2', '?1'])}` : pick('BCDFHIKLMOPRSG') + num();
    return pick(['ABCD', 'IIIX', 'AbXd', '123X']) + '\n' + many(1, 4, () => mv(1)).join('') + '\n'; },
  piggyback: () => { const a = d => pick([() => pick('>~^*<') + (1 + int(9)), () => '/' + int(360), () => '%' + (50 + int(200)), () => "'" + (1 + int(7)), () => '|' + int(90), () => '#9' + int(10) + '0', () => '--', () => ' ', () => pick(['●', 'Hi', '>_<', '🐎']), () => d ? `[${b(d - 1)}]` : '-', () => d ? `{${b(d - 1)}}${1 + int(5)}` : '-'])(), b = d => many(1, 5, () => a(d)).join(''); return b(2) + '\n'; },
  shibori: () => many(1, 8, () => pick('2345`/@_&bcdefghkn')).join('').replace(/^&+/, '2').replace(/(&.*&).*&/g, '$1') + ' ' + (4 + int(20)) + pick(['', ' .oO#', ' ⬛🟥🟧']) + '\n',
  umpteen: () => { const u = d => !d || int(2) ? pick(['1', '2', '5', 'n', 'nn', '1 2', '10', '1n']) : pick(['', '2', '3', 'n']) + pick([['(', ')'], ['[', ']']]).join(b(d - 1)), b = d => many(1, 3, () => many(1, 2, () => u(d)).join(pick([' ', '']))).join(','); return pick([b(2), `{${b(1)}}`, `4{${b(1)}}`, `${b(1)} {${b(0)}}`]) + '\n'; },
  passim: () => { const p = () => pick(['3', '1, 4', '2, 4ff.', '3, 6ff-20', '1, 4, 9ff.', '4-9', '9-4', 'passim', '12, 10ff-2']), term = pick(['a', 'Cat']), l = i => pick(['', '', '  ']) + pick(['A', 'B #', 'ho ~', '@ (x)', 'C']) + ', ' + p() + pick(['', '', '; ' + p(), ', not 4, 8ff.', ', not A']); return 'A, ' + p() + '\n' + many(1, 4, l).join('\n') + pick(['', '\nD, 2 after A', '\n , passim', '\nE, see A']) + '\nZ, 20\n'; },
};
const original = (lang, file) => new Promise(done => {
  const c = cmd[lang], args = c.slice(1, -1), src = path.join(E, lang, c.at(-1)), p = c.length > 1 ? spawn(c[0], [...args, src, file]) : spawn(src);
  const out = []; let late = false; const t = setTimeout(() => { late = true; p.kill('SIGKILL'); }, 12000);
  p.stdout.on('data', d => out.push(d)); p.stderr.resume(); p.on('close', code => { clearTimeout(t); done(late || code ? null : Buffer.concat(out).toString()); });
  if (c.length === 1) { p.stdin.on('error', () => {}); p.stdin.end(fs.readFileSync(file)); }
});
(async () => {
  let bad = 0; const jobs = [];
  for (const lang of Object.keys(cmd)) {
    const dir = path.join(E, lang, 'examples'), ex = fs.readdirSync(dir).filter(f => f.endsWith('.out')); let ok = 0;
    for (const f of ex) {
      const prog = fs.readFileSync(path.join(dir, fs.readdirSync(dir).find(g => g !== f && path.parse(g).name === path.parse(f).name)), 'utf8');
      if (play[lang](prog) === fs.readFileSync(path.join(dir, f), 'utf8')) ok++; else { bad++; console.log('DIFFERS', lang, f); }
    }
    console.log(`${lang}: ${ok} of ${ex.length} examples match`);
    const r = { lang, same: 0, skipped: 0, limit: 0 }; jobs.push(r);
    r.todo = Array.from({ length: lang === 'etc' ? Math.ceil(N / 4) : N }, (_, i) => { const f = path.join(T, lang + i), prog = make[lang](); fs.writeFileSync(f, prog); return { f, prog, r }; });
  }
  const all = jobs.flatMap(j => j.todo);
  await Promise.all([1, 2, 3].map(async () => { for (let j; j = all.shift();) {
    const want = await original(j.r.lang, j.f); let got, why;
    try { got = play[j.r.lang](j.prog); } catch (e) { got = null; why = e.message; }
    if (want === null) j.r.skipped++; else if (got === null && /page/.test(why)) j.r.limit++; else if (got === null) { bad++; console.log('PAGE ERROR', j.r.lang, JSON.stringify(j.prog), why); } else if (want === got) j.r.same++; else { bad++; console.log('DIFFERS', j.r.lang, JSON.stringify(j.prog)); }
  } }));
  for (const j of jobs) console.log(`${j.lang}: ${j.same} random programs match${j.skipped ? `, ${j.skipped} skipped (the original stops with an error, or runs too long)` : ''}${j.limit ? `, ${j.limit} too big for the page` : ''}`);
  fs.rmSync(T, { recursive: true }); process.exit(bad ? 1 : 0);
})();
