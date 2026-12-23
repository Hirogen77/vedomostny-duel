// Zostaví public/questions.json z faktických tabuliek v priečinku bank/.
// Formát banky: pozri README. Spustenie: npm run build
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { Sada } from './lib.mjs';
const root = new URL('..', import.meta.url);
let seed = 20261223;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => [...new Set(a)];
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const out = [], seen = new Set(), report = { giveaway: 0, few: 0, dup: 0 };

// Odpoveď nesmie byť prezradená v znení otázky.
function giveaway(q, a) {
  const nq = norm(q), na = norm(a);
  if (na.length > 3 && nq.includes(na)) return true;
  return na.split(/[^a-z0-9]+/).some(w => w.length >= 5 && nq.split(/[^a-z0-9]+/).some(x => x.startsWith(w.slice(0, 5))));
}
function add(cat, group, fact, q, correct, wrong, { strict = true } = {}) {
  correct = String(correct);
  wrong = uniq(wrong.map(String)).filter(w => norm(w) !== norm(correct));
  if (wrong.length < 3) { report.few++; return; }
  if (strict && giveaway(q, correct)) { report.giveaway++; return; }
  wrong = wrong.slice(0, 3);
  const key = norm(q) + '|' + norm(correct) + (group.startsWith('*') ? '|' + wrong.map(norm).sort().join() : '');
  if (seen.has(key)) { report.dup++; return; }
  seen.add(key);
  out.push({ cat, g: group.replace('*', ''), f: fact, q: q[0].toUpperCase() + q.slice(1), a: [correct, ...wrong] });
}
const fill = (t, x) => t.replace('{}', x);

function pairs(cat, id, fwd, rev, rows, years) {
  const n = 'f:' + id;
  const allB = {}, allA = {};
  rows.forEach(r => { (allB[r.a] ??= new Set()).add(r.b); (allA[r.b] ??= new Set()).add(r.a); });
  rows.forEach((r, i) => {
    const pool = (key) => {
      const same = rows.filter(x => x.s === r.s), src = uniq(same.map(x => x[key])).length >= 5 ? same : rows;
      return shuffle(uniq(src.map(x => x[key])));
    };
    if (fwd !== '-') {
      let w;
      if (years) {
        const y = +r.b, big = rows.length && Math.max(...rows.map(x => +x.b)) > 300;
        const span = !big ? [1, 2, 3] : y > 1900 ? [1, 2, 3, 4, 5, 6] : y > 1500 ? [3, 5, 8, 11, 14, 20] : [12, 21, 34, 47, 60];
        w = shuffle(span.flatMap(d => [y - d, y + d])).filter(x => x > 0 && (!big || x <= 2026));
      } else w = pool('b').filter(b => !allB[r.a].has(b));
      add(cat, id, n + i, fill(fwd, r.a), r.b, w);
    }
    if (rev !== '-') add(cat, id + '-r', n + i, fill(rev, r.b), r.a, pool('a').filter(a => !allA[r.b].has(a)));
  });
}
function sets(cat, id, q, rows) {
  rows.forEach(r => r.items.forEach((it, i) => {
    const w = shuffle(rows.filter(x => x !== r).flatMap(x => shuffle(x.items).slice(0, 2)).filter(x => !r.items.includes(x)));
    add(cat, id, `s:${id}:${r.name}:${i}`, fill(q, r.name), it, w);
  }));
}

const cats = [];
for (const file of readdirSync(new URL('bank/', root)).filter(f => f.endsWith('.txt')).sort()) {
  let cat, mode, id, fwd, rev, rows = [], sec = 0;
  const flush = () => {
    if (mode === 't' || mode === 'y') pairs(cat, id, fwd, rev, rows, mode === 'y');
    if (mode === 'set') sets(cat, id, fwd, rows);
    rows = []; sec = 0;
  };
  for (const line of readFileSync(new URL('bank/' + file, root), 'utf8').split('\n').map(x => x.trim()).filter(Boolean)) {
    if (line === '@s') { sec++; continue; }
    const m = line.match(/^@(\w+) (.*)$/);
    if (m) {
      flush();
      if (m[1] === 'kat') { cat = cats.push(m[2]) - 1; mode = null; continue; }
      mode = m[1]; [id, fwd, rev] = m[2].split(' | ').map(x => x.trim()); continue;
    }
    if (mode === 'q') {
      const p = line.split('|'); if (p.length !== 5) throw new Error(file + ': ' + line);
      add(cat, 'q' + (out.length % 4), 'q:' + p[0], p[0], p[1], p.slice(2), { strict: false });
    } else if (mode === 'set') {
      const i = line.indexOf(':'); rows.push({ name: line.slice(0, i), items: line.slice(i + 1).split(';').map(x => x.trim()) });
    } else for (const p of line.split(';')) {
      const i = p.lastIndexOf('='); if (i < 1) throw new Error(`${file}: „${p}“`);
      rows.push({ a: p.slice(0, i).trim(), b: p.slice(i + 1).trim(), s: sec });
    }
  }
  flush();
}

// ── Zemepis z otvorených dát o štátoch ──
{
  const cat = cats.indexOf('Zemepis'), S = JSON.parse(readFileSync(new URL('bank/staty.json', root))), by = Object.fromEntries(S.map(s => [s.id, s]));
  const reg = s => s.r === 'Americas' ? s.s : s.r;
  const cont = { Europe: 'v Európe', Asia: 'v Ázii', Africa: 'v Afrike', Oceania: 'v Austrálii a Oceánii' };
  for (const s of S) {
    const nb = s.b.map(x => by[x]).filter(Boolean), far = S.filter(x => x !== s && x.r === s.r && !s.b.includes(x.id));
    shuffle(nb).slice(0, 3).forEach(x => add(cat, 'susedia', 'n:' + s.id, `S ktorým z týchto štátov susedí ${s.n}?`, x.n, shuffle(far).map(y => y.n), { strict: false }));
    if (nb.length >= 3) add(cat, 'nesusedia', 'n:' + s.id, `S ktorým z týchto štátov NEsusedí ${s.n}?`, shuffle(far)[0].n, shuffle(nb).map(y => y.n), { strict: false });
    const c = cont[s.r] || (s.s === 'South America' ? 'v Južnej Amerike' : 'v Severnej a Strednej Amerike');
    if (!['TUR', 'RUS', 'KAZ', 'GEO', 'AZE', 'ARM', 'CYP', 'EGY'].includes(s.id))
      add(cat, 'svetadiel', 'c:' + s.id, `V ktorej časti sveta leží štát ${s.n}?`, c, shuffle([...Object.values(cont), 'v Južnej Amerike', 'v Severnej a Strednej Amerike']), { strict: false });
    if (/^\.[a-z]{2}$/.test(s.t)) add(cat, 'domena', 'd:' + s.id, `Ktorý štát používa internetovú doménu ${s.t}?`, s.n, shuffle(S.filter(x => x !== s && (x.n[0] === s.n[0] || x.r === s.r))).map(x => x.n), { strict: false });
    if (s.l) add(cat, 'more', 'l:' + s.id, `Ktorý z týchto štátov nemá prístup k moru? (${s.r === 'Europe' ? 'Európa' : s.r === 'Asia' ? 'Ázia' : s.r === 'Africa' ? 'Afrika' : 'Amerika'})`, s.n, shuffle(S.filter(x => !x.l && x.r === s.r)).map(x => x.n), { strict: false });
  }
  const lab = { Europe: 'európskych', Asia: 'ázijských', Africa: 'afrických', Americas: 'amerických' };
  for (const big of [true, false]) for (const s of S) {
    if (!lab[s.r]) continue;
    const w = shuffle(S.filter(x => x.r === s.r && (big ? x.a * 1.35 < s.a && x.a > s.a / 25 : x.a > s.a * 1.35 && x.a < s.a * 25)));
    add(cat, big ? '*najvacsi' : '*najmensi', 'a:' + s.id, `Ktorý z týchto ${lab[s.r]} štátov má ${big ? 'najväčšiu' : 'najmenšiu'} rozlohu?`, s.n, w.map(x => x.n), { strict: false });
  }
}

// ── Matematika a logika ──
{
  const cat = cats.push('Matematika a logika') - 1;
  const num = n => n.toLocaleString('sk-SK').replace(/\u00a0/g, ' ');
  const near = (n, ds) => shuffle(ds).flatMap(d => rnd() < .5 ? [n + d, n - d] : [n - d, n + d]).filter(x => x > 0 && x !== n).map(num);
  const M = (g, q, a, ds) => add(cat, g, 'm:' + q, q, num(a), near(a, ds), { strict: false });
  const pick = (n, f) => { for (let i = 0; i < n; i++) f(); };
  const r = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  pick(90, () => { const a = r(12, 29), b = r(6, 19); M('nasob', `Koľko je ${a} × ${b}?`, a * b, [a, b, 10, 2, 20]); });
  pick(60, () => { const b = r(6, 19), c = r(11, 29); M('delenie', `Koľko je ${b * c} : ${b}?`, c, [1, 2, 3, 4, 10]); });
  pick(60, () => { const a = r(125, 899), b = r(115, 799); M('sucet', `Koľko je ${a} + ${b}?`, a + b, [10, 100, 1, 9, 20]); });
  pick(60, () => { const b = r(115, 480), a = b + r(120, 510); M('rozdiel', `Koľko je ${a} − ${b}?`, a - b, [10, 100, 1, 9, 20]); });
  pick(80, () => { const p = [5, 10, 15, 20, 25, 30, 40, 60, 75, 80][r(0, 9)], n = r(2, 24) * 20; M('percenta', `Koľko je ${p} % z čísla ${n}?`, n * p / 100, [n / 20, n / 10, 2, 5, 10]); });
  for (let i = 11; i <= 30; i++) M('mocniny', `Koľko je ${i} na druhú?`, i * i, [i, 10, 2 * i + 1, 4]);
  for (let i = 11; i <= 30; i++) M('odmocniny', `Aká je druhá odmocnina z čísla ${i * i}?`, i, [1, 2, 3, 4]);
  for (let i = 3; i <= 10; i++) M('mocniny', `Koľko je ${i} na tretiu?`, i ** 3, [i, i * i, 10, 9]);
  for (let i = 5; i <= 12; i++) M('mocniny', `Koľko je 2 na ${i}.? (dva umocnené na ${i})`, 2 ** i, [2 ** (i - 1), 2 ** (i - 2), 8, 16]);
  const roman = n => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, t]) => { while (n >= v) { s += t; n -= v; } return s; }, '');
  pick(70, () => { const n = r(14, 2026); M('rimske', `Aké číslo je zapísané rímskymi číslicami ${roman(n)}?`, n, [10, 100, 1, 5, 50]); });
  pick(60, () => { const n = r(14, 2026); add(cat, 'rimske', 'rr' + n, `Ako sa rímskymi číslicami zapíše číslo ${n}?`, roman(n), near(n, [10, 100, 1, 5, 50]).map(x => roman(+x.replace(/\s/g, ''))), { strict: false }); });
  const isP = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };
  for (let n = 11; n < 200; n++) if (isP(n)) add(cat, 'prvocisla', 'p' + n, `Ktoré z týchto čísel je prvočíslo? (hľadáme číslo od ${Math.floor(n / 10) * 10 - 10} do ${Math.floor(n / 10) * 10 + 20})`, n, shuffle(Array.from({ length: 30 }, (_, i) => Math.floor(n / 10) * 10 - 10 + i).filter(x => x > 3 && x % 2 && !isP(x))), { strict: false });
  pick(70, () => { const a = r(1, 20), d = r(3, 13), s = [0, 1, 2, 3].map(i => a + i * d); M('postupnost', `Ktoré číslo nasleduje v rade ${s.join(', ')}, …?`, a + 4 * d, [1, 2, 3, d]); });
  pick(30, () => { const a = r(1, 7), k = r(2, 4), s = [0, 1, 2, 3].map(i => a * k ** i); M('postupnost', `Ktoré číslo nasleduje v rade ${s.join(', ')}, …?`, a * k ** 4, [a, k, a * k, a * k * k]); });
  pick(40, () => { const a = r(3, 20), b = r(3, 20); M('geometria', `Aký obsah má obdĺžnik so stranami ${a} cm a ${b} cm (v cm²)?`, a * b, [a, b, 2, 10]); });
  pick(30, () => { const a = r(5, 40), b = r(5, 40); M('geometria', `Aký obvod má obdĺžnik so stranami ${a} cm a ${b} cm (v cm)?`, 2 * (a + b), [a, b, 2, 10]); });
  pick(40, () => { const a = r(20, 90), b = r(20, 85); M('geometria', `Dva uhly trojuholníka majú ${a}° a ${b}°. Koľko stupňov má tretí?`, 180 - a - b, [5, 10, 15, 20]); });
  pick(40, () => { const h = r(2, 12), m = r(1, 5) * 10; M('jednotky', `Koľko minút je ${h} h a ${m} min?`, h * 60 + m, [10, 20, 40, 60]); });
  pick(30, () => { const v = [40, 50, 60, 80, 90, 100, 120][r(0, 6)], t = r(2, 6); M('slovne', `Auto ide stálou rýchlosťou ${v} km/h. Koľko kilometrov prejde za ${t} hodiny/hodín?`, v * t, [v, 10, 20, 40]); });
  pick(30, () => { const x = r(3, 15), a = r(2, 9), b = r(3, 30); M('rovnice', `Aké je x, ak platí ${a}x + ${b} = ${a * x + b}?`, x, [1, 2, 3, 4]); });
  const poly = { trojuholník: 3, štvoruholník: 4, päťuholník: 5, šesťuholník: 6, osemuholník: 8 };
  pairs(cat, 'telesa', 'Koľko stien má {}?', '-', [['kocka', 6], ['štvorsten', 4], ['osemsten', 8], ['dvanásťsten', 12], ['dvadsaťsten', 20], ['ihlan so štvorcovou podstavou', 5], ['trojboký hranol', 5]].map(([a, b]) => ({ a, b: '' + b, s: 0 })));
}

// Ďalšie kategórie: bank/dalsie/*.txt v rovnakom zápise ako školské otázky, každá musí mať aspoň 1000 otázok.
// Dvojice, trojice a poradia tvoria v každej kategórii jednu skupinu, aby v hre prevažovali priame otázky.
for (const f of readdirSync(new URL('bank/dalsie', root)).filter(f => f.endsWith('.txt')).sort()) {
  const S = new Sada(f), gen = new URL(`dalsie-${f.slice(3, -4)}.mjs`, import.meta.url); S.viac = true;
  S.read(readFileSync(new URL('bank/dalsie/' + f, root), 'utf8'), f);
  S.out = S.out.filter(q => !/^0\/y\d+z$/.test(q[1])); // poradie troch udalostí je na minútovku pridlhé
  if (existsSync(gen)) (await import(gen)).default(S);
  if (S.cats.length !== 1 || S.out.length < 1000) { console.error(`CHYBA ${f}: kategórií ${S.cats.length}, otázok ${S.out.length}, treba 1 a aspoň 1000`); process.exitCode = 1; }
  const cat = cats.push(S.cats[0]) - 1;
  for (const [, g, fact, q, ...a] of S.out) out.push({ cat, g: g.replace(/^0\/(?:t\d+[dn]|s\d+[tno]|y\d+[a-z])$/, 'zlozene'), f: '+' + fact, q, a });
}

out.forEach((q, i) => (q.i = i));
const groups = uniq(out.map(q => q.cat + '/' + q.g)), gi = Object.fromEntries(groups.map((g, i) => [g, i])), facts = uniq(out.map(q => q.cat + q.f)), fi = Object.fromEntries(facts.map((f, i) => [f, i]));
// Riadok: [kategória, skupina, fakt, otázka, správna, zlá, zlá, zlá]
writeFileSync(new URL('public/questions.json', root), '{"cats":' + JSON.stringify(cats) + ',\n"q":[\n' + out.map(q => JSON.stringify([q.cat, gi[q.cat + '/' + q.g], fi[q.cat + q.f], q.q, ...q.a])).join(',\n') + '\n]}\n');
console.log('Otázok spolu:', out.length, '| rôznych znení:', new Set(out.map(q => norm(q.q))).size, '| faktov:', facts.length, report);
cats.forEach((c, i) => console.log(String(out.filter(q => q.cat === i).length).padStart(6), c));
if (process.argv[2]) shuffle(out).slice(0, +process.argv[2]).forEach(q => console.log(`[${cats[q.cat]}/${q.g}] ${q.q} → ${q.a.join(' | ')}`));
