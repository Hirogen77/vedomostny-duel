// Dejepis: práca s letopočtom.
export default function dej(S, r) {
  if (r > 7) return; const R = (a, b) => S.int(a, b), T = (g, q, ok, w) => S.add(g, q, q, ok, S.shuffle([...new Set(w)].filter(x => x !== ok))), x = (n, f) => { let k = 0; for (let i = 0; i < n * 8 && k < n; i++) if (f()) k++; };
  S.celok(r === 5 ? 'Čas a jeho meranie' : 'Letopočet');
  const n = r === 5 ? 90 : 40, lo = r === 7 ? 600 : 1;
  x(n, () => { const y = R(lo, 2026), s = Math.ceil(y / 100); return T('st', `Do ktorého storočia patrí rok ${y}?`, `do ${s}. storočia`, [s + 1, s - 1, s + 2, s + 10].filter(q => q > 0).map(q => `do ${q}. storočia`)); });
  x(n, () => { const s = R(lo > 1 ? 7 : 2, 20), y = R(s * 100 - 99, s * 100); return T('rs', `Ktorý rok patrí do ${s}. storočia?`, String(y), [y + 100, y - 100, y + 200, s * 100 + 1, s * 100 - 100].filter(q => q > 0).map(String)); });
  if (r < 7) { x(n, () => { const a = R(1, 90) * 10, b = R(1, 200) * 10; return S.num('pnl', `Koľko rokov delí rok ${a} pred n. l. od roku ${b} n. l.? (stačí ich sčítať)`, a + b, [10, 100, a], String, 1); }); x(n, () => { const a = R(50, 900), b = R(10, a - 10); return T('skor', `Ktorý rok bol skôr?`, `${a} pred n. l.`, [`${b} pred n. l.`, `${b} n. l.`, `${a} n. l.`]); }); }
}
