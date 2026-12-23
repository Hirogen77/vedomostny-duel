// Geografia: štáty z otvorených dát (mledoze/countries) a hlavné mestá z tabuľky v 01-zemepis.txt.
import { readFileSync } from 'node:fs';
const root = new URL('..', import.meta.url), ST = JSON.parse(readFileSync(new URL('bank/staty.json', root)));
const HM = {}; { const L = readFileSync(new URL('bank/01-zemepis.txt', root), 'utf8').split('\n'), i = L.findIndex(l => l.startsWith('@t capital')); for (let k = i + 1; L[k] && !/^@[tqy]|^@set/.test(L[k]); k++) for (const p of L[k].split(';')) { const [a, b] = p.split('='); if (b) HM[a.trim()] = b.trim(); } }
const BY = Object.fromEntries(ST.map(s => [s.id, s]));
export default function geo(S, r) {
  const T = (g, f, q, ok, w) => S.add(g, f, q, ok, S.shuffle([...new Set(w)].filter(x => x !== ok))), R = (a, b) => S.int(a, b), x = (n, f) => { let k = 0; for (let i = 0; i < n * 8 && k < n; i++) if (f()) k++; };
  const staty = (celok, F, kde) => {
    S.celok(celok); const L = ST.filter(F);
    for (const s of L) {
      const f = 's:' + s.id, h = HM[s.n], o = L.filter(y => y !== s), far = o.filter(y => !s.b.includes(y.id)), nb = s.b.map(b => BY[b]).filter(Boolean);
      if (h) { T('hm', f, `Ktoré je hlavné mesto štátu ${s.n}?`, h, S.shuffle(o.map(y => HM[y.n]).filter(Boolean)).slice(0, 5)); T('hmr', f, `Ktorého štátu je hlavným mestom ${h}?`, s.n, S.shuffle(o).slice(0, 5).map(y => y.n)); }
      for (const n of S.shuffle(nb).slice(0, 3)) T('sus', f, `Ktorý štát susedí so štátom ${s.n}?`, n.n, S.shuffle(far).slice(0, 5).map(y => y.n));
      if (nb.length >= 3) for (const n of S.shuffle(far).slice(0, 2)) T('nesus', f, `Ktorý štát NESUSEDÍ so štátom ${s.n}?`, n.n, S.shuffle(nb).slice(0, 4).map(y => y.n));
      if (nb.length && nb.length === s.b.length) S.num('pocsus', `Koľko suchozemských susedov má ${s.n}?`, nb.length, [1, 2, 3], String, 0);
      const m = S.shuffle(o.filter(y => y.a * 1.3 < s.a)), v = S.shuffle(o.filter(y => y.a > s.a * 1.3)); if (m.length > 5) T('vac', f, `Ktorý z týchto štátov ${kde} má najväčšiu rozlohu?`, s.n, m.slice(0, 5).map(y => y.n)); if (v.length > 5) T('men', f, `Ktorý z týchto štátov ${kde} má najmenšiu rozlohu?`, s.n, v.slice(0, 5).map(y => y.n));
      if (s.l) T('more', f, `Ktorý z týchto štátov ${kde} nemá prístup k moru?`, s.n, S.shuffle(L.filter(y => !y.l)).slice(0, 5).map(y => y.n));
    }
  };
  if (r === 5) {
    S.celok('Mapa, mierka a súradnice');
    x(120, () => { const k = [10, 25, 50, 100, 200, 500][R(0, 5)], c = R(2, 15), m = k * 1000; return S.num('mier', `Mapa má mierku 1 : ${String(m).replace(/\B(?=(\d{3})+$)/g, ' ')}. Koľko metrov v skutočnosti je 1 cm až ${c} cm na mape spolu ${c} cm?`.replace(/je 1 cm až .* spolu/, 'zodpovedá dĺžke'), k * 10 * c, [k * 10, 100, c * 10, 1000], y => `${String(y).replace(/\B(?=(\d{3})+$)/g, ' ')} m`, 1); });
    x(90, () => { const a = R(1, 89), b = R(1, 179), s = R(0, 1), v = R(0, 1), P = (p, q) => `na ${p ? 'severnej' : 'južnej'} a ${q ? 'východnej' : 'západnej'} pologuli`; return T('sur', 'su' + a + b, `Na ktorých pologuliach leží miesto so súradnicami ${a}° ${s ? 's.' : 'j.'} g. š. a ${b}° ${v ? 'v.' : 'z.'} g. d.?`, P(s, v), [P(1, 1), P(1, 0), P(0, 1), P(0, 0)]); });
    x(90, () => { const p = R(-10, 10), h = R(1, 22); if (!p || h + p < 0 || h + p > 23) return; return T('pas', 'pa' + p + h, `V Londýne (nulté pásmo) je ${h}:00. Koľko je hodín v časovom pásme ${p > 0 ? '+' : '−'}${Math.abs(p)}?`, `${h + p}:00`, [h - p, h + p + 1, h + p - 1, h].filter(y => y >= 0 && y < 24).map(y => `${y}:00`)); });
    x(60, () => { const a = R(2, 26) * 100, b = R(1, 25) * 10 + R(1, 9) * 100; return a !== b && S.num('prev', `Aký výškový rozdiel je medzi miestami v nadmorskej výške ${a} m a ${b} m?`, Math.abs(a - b), [100, 10, 50], y => `${y} m`, 1); });
  }
  if (r === 6) { staty('Štáty Afriky', s => s.r === 'Africa', 'Afriky'); staty('Štáty Ázie', s => s.r === 'Asia', 'Ázie'); }
  if (r === 7) staty('Štáty Európy', s => s.r === 'Europe', 'Európy');
  if (r === 9) { staty('Štáty Ameriky', s => s.r === 'Americas', 'Ameriky'); staty('Štáty Austrálie a Oceánie', s => s.r === 'Oceania', 'Oceánie'); }
}
