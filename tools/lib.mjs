// Spoločné nástroje na tvorbu otázok.
export function rng(seed) { const f = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); f(); return f; }
export const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const uniq = a => [...new Set(a)];
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const seedOf = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export class Sada { // otázky jedného predmetu v jednom ročníku
  constructor(id) { this.id = id; this.rnd = rng(seedOf(id)); this.cats = []; this.out = []; this.seen = new Set(); this.rep = { prezradené: 0, málo: 0, dvojité: 0 }; this.kinds = {}; }
  shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  int(a, b) { return a + Math.floor(this.rnd() * (b - a + 1)); }
  one(a) { return a[Math.floor(this.rnd() * a.length)]; }
  celok(name) { let i = this.cats.indexOf(name); if (i < 0) i = this.cats.push(name) - 1; this.cat = i; }
  giveaway(q, a) {
    const nq = norm(q), na = norm(a); if (na.length > 3 && nq.includes(na)) return true;
    return na.split(/[^a-z0-9]+/).some(w => w.length >= 5 && nq.split(/[^a-z0-9]+/).some(x => x.startsWith(w.slice(0, 5))));
  }
  add(group, fact, q, ok, wrong, { strict = false } = {}) {
    ok = String(ok); q = cap(q.trim()).replace(/([?!])\?$/, '$1');
    // Pri písmenách a pravopise sa veľkosť a diakritika líšia zámerne, preto porovnávame presné znenie.
    wrong = uniq(wrong.map(String)).filter(w => w !== ok).slice(0, 3);
    if (wrong.length < 3) return void this.rep.málo++;
    if (strict && this.giveaway(q, ok)) return void this.rep.prezradené++;
    const key = q + '|' + ok; if (this.seen.has(key)) return void this.rep.dvojité++;
    this.seen.add(key); this.out.push([this.cat, `${this.cat}/${group}`, `${this.cat}/${fact}`, q, ok, ...wrong]); this.kinds[group] = (this.kinds[group] || 0) + 1; return true;
  }
  num(group, q, ok, near, f = String, min = 0) { // číselná odpoveď s blízkymi chybami
    const w = this.shuffle(uniq(near)).flatMap(d => this.rnd() < .5 ? [ok + d, ok - d] : [ok - d, ok + d]).filter(x => x >= min && x !== ok).map(f);
    return this.add(group, q, q, f(ok), w);
  }
  pairs(id, label, fwd, rev, rows) {
    const A = {}, B = {}; rows.forEach(r => { (B[r.a] ??= new Set()).add(r.b); (A[r.b] ??= new Set()).add(r.a); });
    const as = uniq(rows.map(r => r.a)), bs = uniq(rows.map(r => r.b));
    rows.forEach((r, i) => {
      const f = id + ':' + norm(r.a), near = (all, bad) => this.shuffle(all).filter(x => !bad.has(x));
      if (fwd !== '-') this.add(id, f, fwd.replace('{}', r.a), r.b, near(bs, B[r.a]), { strict: true });
      if (rev && rev !== '-') this.add(id + 'r', f, rev.replace('{}', r.b), r.a, near(as, A[r.b]), { strict: true });
      if (label && label !== '-' && bs.length >= 4) {
        const o = this.shuffle(rows.filter(x => x !== r && !B[x.a].has(r.b) && !B[r.a].has(x.b))), zle = (x, y) => `${x.a} – ${y.b}`;
        const w = o.slice(0, 3).map((x, k) => zle(x, [o[(k + 1) % 3], o[(k + 2) % 3], r].find(y => y && !B[x.a].has(y.b)) || r)).filter(t => t !== `${r.a} – ${r.b}`);
        this.add(id + 'd', f, `Ktorá dvojica je správna? (${label})`, `${r.a} – ${r.b}`, w);
        for (const zla of [...new Set([o[3] || o[0], o[4]])]) if (zla) this.add(id + 'n', f, `Ktorá dvojica je NEsprávna? (${label})`, zle(r, zla), this.shuffle(rows.filter(x => x !== r && x !== zla)).slice(0, 3).map(x => `${x.a} – ${x.b}`));
      }
    });
  }
  sets(id, fwd, kam, nie, rows) {
    const of = {}; rows.forEach(r => r.items.forEach(x => (of[x] ??= new Set()).add(r.name)));
    const names = rows.map(r => r.name), all = Object.keys(of);
    rows.forEach(r => r.items.forEach(x => {
      const f = id + ':' + norm(x);
      if (fwd && fwd !== '-') this.add(id, f, fwd.replace('{}', r.name), x, this.shuffle(all.filter(y => !of[y].has(r.name))), { strict: true });
      if (kam && kam !== '-' && of[x].size === 1) this.add(id + 'k', f, kam.replace('{}', x), r.name, [...this.shuffle(names.filter(n => n !== r.name)), 'ani jedno z uvedeného', 'oboje naraz', 'nedá sa určiť'], { strict: true });
      if (nie && nie !== '-') for (const t of this.shuffle(rows.filter(y => !of[x].has(y.name) && y.items.length >= 3)).slice(0, 3)) this.add(id + 'x', f, nie.replace('{}', t.name), x, this.shuffle(t.items));
      if (r.items.length >= 3 && names.length >= 2) { // celá trojica patrí do skupiny; ostatné obsahujú niečo cudzie
        const own = this.shuffle(r.items.filter(y => y !== x)), cudzie = this.shuffle(all.filter(y => !of[y].has(r.name)));
        const zle = [0, 1, 2].map(k => this.shuffle([own[k % own.length], own[(k + 1) % own.length], cudzie[k]]).join('; ')).filter((_, k) => cudzie[k]);
        const ok = [x, own[0], own[1]].join('; ');
        if (ok.length <= 105) this.add(id + 't', f, fwd && fwd !== '-' ? `${fwd.replace('{}', r.name)} Vyberte trojicu, ktorá je celá správna.` : `Ktorá trojica patrí celá do skupiny „${r.name}“?`, ok, zle);
      }
      if (this.viac && fwd && fwd !== '-' && r.items.length >= 4 && names.length >= 2) { // koľko zo štyroch položiek patrí do skupiny
        const n = 1 + Math.floor(this.rnd() * 4), own = this.shuffle(r.items.filter(y => y !== x)).slice(0, n - 1), cudzie = this.shuffle(all.filter(y => !of[y].has(r.name))).slice(0, 4 - n), t = this.shuffle([x, ...own, ...cudzie]);
        if (t.length === 4 && t.join('').length <= 150) this.add(id + 'n', f, `${fwd.replace('{}', r.name)} Koľko z týchto možností je správnych: ${t.join('; ')}?`, String(n), this.shuffle(['0', '1', '2', '3', '4'].filter(y => y !== String(n))));
      }
      const inde = this.shuffle(rows.filter(y => !of[x].has(y.name) && y.items.length >= 3))[0];
      if (inde) this.add(id + 'o', f, `Čo medzi ostatné nepatrí?`, x, this.shuffle(inde.items));
    }));
  }
  roky(id, fwd, rows) { // udalosť = rok; záporný rok je pred naším letopočtom
    const F = y => y < 0 ? `${-y} pred n. l.` : String(y), st = y => y < 0 ? `${Math.ceil(-y / 100)}. storočia pred n. l.` : `${Math.ceil(y / 100)}. storočia`;
    rows = rows.map(r => ({ a: r.a.replace(/^s([ai]) (\S+)/, '$2 s$1'), y: +r.b })); if (rows.some(r => !Number.isInteger(r.y))) throw new Error('rok nie je číslo');
    for (const r of rows) {
      const f = id + ':' + norm(r.a), o = this.shuffle(rows.filter(x => x.y !== r.y)), sp = r.y > 1850 ? [1, 2, 3, 4, 5, 6] : r.y > 1500 ? [3, 5, 8, 11, 14, 20] : [12, 21, 34, 47, 60];
      this.add(id, f, fwd.replace('{}', r.a.replace(/^(\S+) s([ai])(?= )/, 's$2 $1')), F(r.y), this.shuffle(sp.flatMap(d => [r.y - d, r.y + d])).filter(y => y && (r.y < 0) === (y < 0) && y <= 2026).map(F));
      this.add(id + 'r', f, `Čo sa stalo v roku ${F(r.y)}?`, r.a, o.map(x => x.a));
      if (r.y > 0) this.add(id + 's', f, `Do ktorého storočia patrí rok ${r.y}?`, `do ${st(r.y)}`, this.shuffle([100, -100, 200, -200, 300]).map(d => r.y + d).filter(y => y > 0 && y < 2100).map(y => `do ${st(y)}`));
      const po = rows.filter(x => x.y > r.y), pr = rows.filter(x => x.y < r.y);
      if (po.length >= 3) this.add(id + 'p', f, 'Ktorá z udalostí sa stala ako prvá?', r.a, this.shuffle(po).map(x => x.a));
      if (pr.length >= 3) this.add(id + 'q', f, 'Ktorá z udalostí sa stala ako posledná?', r.a, this.shuffle(pr).map(x => x.a));
      if (po.length >= 3) for (const x of this.shuffle(pr).slice(0, 3)) this.add(id + 'j', f, `Čo sa stalo skôr než udalosť „${r.a}“?`, x.a, this.shuffle(po).map(z => z.a));
      if (pr.length >= 3) for (const x of this.shuffle(po).slice(0, 3)) this.add(id + 'l', f, `Čo sa stalo neskôr než udalosť „${r.a}“?`, x.a, this.shuffle(pr).map(z => z.a));
      this.add(id + 'h', f, `V ktorom storočí sa to stalo: ${r.a}?`, `v ${st(r.y).replace('storočia', 'storočí')}`, this.shuffle([1, -1, 2, -2, 3]).map(d => r.y + d * 100).filter(y => y && (y < 0) === (r.y < 0) && y < 2100).map(y => `v ${st(y).replace('storočia', 'storočí')}`));
      for (let k = 0, m = 0; k < 14 && m < 2; k++) { const t = [r, ...this.shuffle(o)].filter((x, i, a) => a.findIndex(z => z.y === x.y) === i).slice(0, 3).sort((a, b) => a.y - b.y), J = t.map(x => x.a); if (t.length === 3 && J.join('').length < 100) m++, this.add(id + 'z', f, 'Ktoré poradie udalostí je správne (od najstaršej)?', J.join(' → '), [[1, 0, 2], [0, 2, 1], [2, 1, 0]].map(q => q.map(i => J[i]).join(' → '))); }
      const b = o.find(x => (x.y > 0) === (r.y > 0)); if (b && r.y > 0) this.num(id + 'k', `Koľko rokov uplynulo medzi rokmi ${Math.min(r.y, b.y)} a ${Math.max(r.y, b.y)}?`, Math.abs(r.y - b.y), [1, 10, 100, 9], String, 1);
    }
  }
  read(text, file) {
    let mode, id = 0, h = [], rows = [];
    const flush = () => { if (mode === 'v') { this.pairs('v' + id, 'slovo a jeho preklad', 'Čo znamená anglické slovo „{}“?', 'Ako sa po anglicky povie „{}“?', rows); (this.slova ??= []).push(...rows.map(r => [r.a, r.b])); } if (mode === 'y') this.roky('y' + id, h[0], rows); if (mode === 't') this.pairs('t' + id, h[0], h[1], h[2], rows); if (mode === 's') this.sets('s' + id, h[0], h[1], h[2], rows); rows = []; };
    text.split('\n').map(x => x.trim()).filter(Boolean).forEach((l, n) => {
      const bad = m => { throw new Error(`${file}, riadok „${l.slice(0, 80)}“: ${m}`); };
      if (l[0] === '#') { flush(); mode = null; return this.celok(l.slice(1).trim()); }
      if (l[0] === '@') { flush(); mode = l[1]; id++; h = l.slice(2).split('|').map(x => x.trim()); if ((mode === 's' || mode === 'y') && h[0] === '') h.shift(); return; }
      if (mode === 'q') { const p = l.split('|').map(x => x.trim()); if (p.length !== 5 || uniq(p.slice(1)).length !== 4) bad('otázka musí mať 4 rôzne odpovede'); this.add('q', 'q:' + p[0], p[0], p[1], p.slice(2)); }
      else if (mode === 's') { const i = l.indexOf(':'); if (i < 1) bad('chýba dvojbodka'); rows.push({ name: l.slice(0, i).trim(), items: l.slice(i + 1).split(';').map(x => x.trim()).filter(Boolean) }); }
      else if (mode === 't' || mode === 'v' || mode === 'y') for (const p of l.split(';').filter(x => x.trim())) { const i = p.lastIndexOf('='); if (i < 1 || !p.slice(i + 1).trim()) bad(`„${p}“ nemá obe strany`); rows.push({ a: p.slice(0, i).trim(), b: p.slice(i + 1).trim() }); }
      else bad('mimo sekcie');
    }); flush();
  }
  json() { const gi = {}, fi = {}; let g = 0, f = 0; const nb = s => s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0'); return { cats: this.cats.map(nb), q: this.out.map(q => [q[0], gi[q[1]] ??= g++, fi[q[2]] ??= f++, ...q.slice(3).map(nb)]) }; }
}
