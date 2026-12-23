// Vlastiveda: orientácia na pláne a mierka mapy.
export default function vla(S, r) {
  const R = (a, b) => S.int(a, b), T = (g, q, ok, w) => S.add(g, q, q, ok, S.shuffle([...new Set(w)].filter(x => x !== ok))), x = (n, f) => { let k = 0; for (let i = 0; i < n * 8 && k < n; i++) if (f()) k++; };
  const SM = ['sever', 'severovýchod', 'východ', 'juhovýchod', 'juh', 'juhozápad', 'západ', 'severozápad'], smer = (dx, dy) => SM[[[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]].findIndex(([a, b]) => a === Math.sign(dx) && b === Math.sign(dy))];
  const kr = n => `${n} ${n === 1 ? 'krok' : n < 5 ? 'kroky' : 'krokov'}`;
  if (r === 3) { S.celok('Cesta na pláne');
    x(150, () => { const a = R(1, 9), b = R(1, 9), v = R(0, 1), h = R(0, 1), q = `Eva prešla ${kr(a)} na ${h ? 'sever' : 'juh'} a potom ${kr(b)} na ${v ? 'východ' : 'západ'}. Ktorým smerom od začiatku stojí?`; return T('smer', q, 'na ' + smer(v ? 1 : -1, h ? 1 : -1), ['na severovýchod', 'na severozápad', 'na juhovýchod', 'na juhozápad']); });
    x(100, () => { const a = R(2, 12), b = R(1, a - 1), h = R(0, 3), [s, z] = [['sever', 'juh'], ['juh', 'sever'], ['východ', 'západ'], ['západ', 'východ']][h]; return T('spat', `Peter prešiel ${kr(a)} na ${s} a vrátil sa ${kr(b)} na ${z}. Kde stojí od začiatku?`, `${kr(a - b)} na ${s}`, [`${kr(a - b)} na ${z}`, `${kr(a + b)} na ${s}`, `${kr(a + b)} na ${z}`, `${kr(a - b + 1)} na ${s}`]); }); }
  if (r === 4) { S.celok('Mierka mapy'); x(130, () => { const k = [1, 2, 5, 10, 20][R(0, 4)], c = R(2, 15); return S.num('mier', `Na mape 1 cm zodpovedá ${k} km. Koľko kilometrov je v skutočnosti ${c} cm?`, k * c, [k, c, 1, 10], y => `${y} km`, 1); }); x(80, () => { const k = [2, 5, 10, 20][R(0, 3)], c = R(2, 15); return S.num('miero', `Na mape 1 cm zodpovedá ${k} km. Koľko centimetrov na mape meria vzdialenosť ${k * c} km?`, c, [1, 2, 3], y => `${y} cm`, 1); }); }
}
