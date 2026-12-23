// Pracovné vyučovanie: meranie, nákup, recepty, spotreba.
export default function pvc(S, r) {
  const R = (a, b) => S.int(a, b), x = (n, f) => { let k = 0; for (let i = 0; i < n * 10 && k < n; i++) if (f()) k++; };
  S.celok('Meriame a počítame');
  const J = [['múky', 'g', 50], ['cukru', 'g', 10], ['mlieka', 'ml', 50], ['masla', 'g', 10], ['strúhanky', 'g', 20]], V = [['rožok', 2], ['jogurt', 6], ['jablko', 3], ['chlieb', 20], ['mlieko', 11], ['maslo', 24], ['syr', 19]].map(([a, b]) => [a, b]);
  x(50, () => { const [a, u, k] = J[R(0, 4)], n = R(2, 6), m = k * R(1, 6); return S.num('rec', `Na jednu porciu treba ${m} ${u} ${a}. Koľko ${u} treba na ${n} ${n < 5 ? 'porcie' : 'porcií'}?`, m * n, [m, k, 10], y => `${y} ${u}`, 1); });
  x(50, () => { const [a, c] = V[R(0, 6)], [b, e] = V[R(0, 6)], p = [5, 10][R(0, 1)] * 10, s = c + e, F = y => `${Math.floor(y / 10)},${y % 10}0 €`; return a !== b && s < p && S.num('nak', `Kúpime: ${a} za ${F(c)} a ${b} za ${F(e)}. Koľko nám vydajú z ${p / 10} €?`, p - s, [1, 10, 2, 5], F, 1); });
  x(r === 3 ? 40 : 60, () => { const n = R(2, 9), k = R(3, 12); return S.num('str', `Stuhu dlhú ${n * k} cm rozstriháme na ${n} rovnakých častí. Aká dlhá bude jedna?`, k, [1, 2, 3], y => `${y} cm`, 1); });
  if (r === 4) x(50, () => { const n = R(4, 12), m = R(5, 25); return S.num('sad', `Sadíme ${n} priesad v rade, medzi susednými je ${m} cm. Aká je vzdialenosť prvej od poslednej?`, (n - 1) * m, [m, 5, 10], y => `${y} cm`, 1); });
}
