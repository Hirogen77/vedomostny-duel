// Hudobná výchova: rytmické počty, rady tónov, intervaly a stupnice.
const T = ['c', 'd', 'e', 'f', 'g', 'a', 'h'], N = [['celá nota', 4, 'celé noty'], ['polová nota', 2, 'polové noty'], ['štvrťová nota', 1, 'štvrťové noty'], ['osminová nota', .5, 'osminové noty']];
const INT = ['príma', 'sekunda', 'tercia', 'kvarta', 'kvinta', 'sexta', 'septima', 'oktáva'];
const ST = { 'C dur': 0, 'G dur': 1, 'D dur': 2, 'A dur': 3, 'E dur': 4, 'F dur': -1, 'B dur': -2, 'Es dur': -3, 'a mol': 0, 'e mol': 1, 'h mol': 2, 'd mol': -1, 'g mol': -2, 'c mol': -3 };
export default function hud(S, r) {
  const R = (a, b) => S.int(a, b), x = (n, f) => { let k = 0; for (let i = 0; i < n * 12 && k < n; i++) if (f()) k++; }, d = y => String(y).replace('.', ',');
  const T4 = (g, f, q, ok, w) => S.add(g, f, q, ok, S.shuffle([...new Set(w)].filter(y => y !== ok)));
  S.celok(r === 1 ? 'Zvuky a tóny' : r === 2 ? 'Noty a rytmus' : r === 3 ? 'Hudobný zápis' : r === 7 ? 'Stupnice a akordy' : 'Rytmus a tóny');
  if (r === 1) x(150, () => { const a = Array.from({ length: R(3, 7) }, () => R(0, 1)), n = a.length + a.filter(Boolean).length; return S.num('tl', `Koľkokrát tlieskneme pri rytme: ${a.map(z => z ? 'ti-ti' : 'ta').join(' ')}?`, n, [1, 2, a.length > 3 ? 3 : 1], String, 1); });
  if (r === 1) {
    const ry = n => { const a = []; while (n > 0) { const z = n > 1 && R(0, 1); a.push(z ? 'ti-ti' : 'ta'); n -= z ? 2 : 1; } return a.join(' '); };
    x(150, () => { const n = R(3, 8), ok = ry(n); return T4('tl2', ok, `Pri ktorom rytme tlieskneme presne ${n}-krát?`, ok, [ry(n + 1), ry(n - 1), ry(n + 2), ry(n + 1)]); });
    x(40, () => { const v = [['ta', 'ti-ti'], ['ta', 'ta', 'ti-ti'], ['ti-ti', 'ti-ti', 'ta'], ['ta', 'ti-ti', 'ti-ti'], ['ta', 'pauza'], ['ta', 'ti-ti', 'pauza']][R(0, 5)], k = R(0, 2), l = R(5, 8), a = Array.from({ length: l + 1 }, (_, i) => v[(i + k) % v.length]); return T4('vz', a.join(), `Rytmus sa pravidelne opakuje: ${a.slice(0, l).join(' ')} … Čo nasleduje?`, a[l], ['ta', 'ti-ti', 'pauza', 'nič']); });
  }
  if (r >= 2 && r <= 5) x(r === 5 ? 90 : 110, () => { const mk = () => Array.from({ length: R(2, 4) }, () => N[R(0, r === 2 ? 2 : 3)]), sm = L => L.reduce((q, z) => q + z[1], 0), n = L => L.map(z => z[0].split(' ')[0]).join(', '), ok = mk(), s = sm(ok); return s >= 2 && T4('sum2', n(ok), `Ktoré noty znejú spolu ${d(s)} ${s % 1 ? 'doby' : s < 5 ? 'doby' : 'dôb'}?`, n(ok), Array.from({ length: 12 }, mk).filter(L => sm(L) !== s).map(n)); });
  if (r >= 2) {
    x(r < 5 ? 130 : 60, () => { const L = Array.from({ length: R(2, r > 3 ? 5 : 4) }, () => N[R(0, r === 2 ? 2 : 3)]), s = L.reduce((q, z) => q + z[1], 0); return S.num('sum', `Koľko dôb znejú spolu: ${L.map(z => z[0]).join(', ')}?`, s, [1, 2, .5], d, .5); });
    x(r < 5 ? 60 : 30, () => { const m = R(2, 4), t = R(2, 12); return S.num('tak', `Koľko štvrťových nôt sa zmestí do ${t} taktov ${m}/4?`, m * t, [m, 1, t], String, 1); });
    for (const [a, va, , ] of N) for (const [b, vb, mn] of N) if (va > vb) S.num('por', `Koľko nôt typu „${b}“ trvá tak dlho ako jedna ${a}?`, va / vb, [1, 2, 3, 4], String, 1);
  }
  if (r >= 3) {
    x(r < 5 ? 40 : 25, () => { const i = R(0, 6), k = R(1, 3), h = R(0, 1), j = ((h ? i + k : i - k) % 7 + 7) % 7; return T4('rad', 'r' + i + h + k, `Ktorý tón je v rade c d e f g a h o ${k} ${k === 1 ? 'stupeň' : 'stupne'} ${h ? 'vyššie' : 'nižšie'} ako ${T[i]}?`, T[j], T.filter((_, z) => z !== i)); });
    x(r < 5 ? 60 : 40, () => { const i = R(0, 6), dn = R(0, 1), a = Array.from({ length: 4 }, (_, k) => T[((dn ? i - k : i + k) % 7 + 7) % 7]); return T4('dop', 'd' + i + dn + a, `Ktorý tón nasleduje v rade ${a.slice(0, 3).join(', ')}, …?`, a[3], T); });
  }
  if (r >= 5) x(56, () => { const i = R(0, 6), k = R(1, 7); return T4('int', 'i' + i + k, `Aký interval je od tónu ${T[i]} nahor k ${k === 7 ? 'rovnakému tónu o osem stupňov vyššie' : 'najbližšiemu tónu ' + T[(i + k) % 7]}?`, INT[k], INT); });
  if (r >= 6) for (const [s, n] of Object.entries(ST)) { const w = y => !y ? 'žiadne predznamenanie' : y > 0 ? `${y} ${y === 1 ? 'krížik' : y < 5 ? 'krížiky' : 'krížikov'}` : `${-y} ${y === -1 ? 'béčko' : 'béčka'}`; T4('pre', 's' + s, `Aké predznamenanie má stupnica ${s}?`, w(n), [0, 1, 2, 3, 4, -1, -2, -3].map(w)); if (n) T4('prer', 's' + s, `Ktorá stupnica má ${w(n)}?`, s, Object.keys(ST).filter(z => ST[z] !== n)); }
  if (r >= 7) for (let i = 0; i < 7; i++) { const a = [0, 2, 4].map(k => T[(i + k) % 7]); T4('kv', 'k' + i, `Ktoré tóny tvoria kvintakord postavený na tóne ${T[i]} (bez predznamenaní)?`, a.join(', '), [[0, 1, 2], [0, 3, 4], [0, 2, 5], [0, 1, 4]].map(z => z.map(k => T[(i + k) % 7]).join(', '))); }
  if (r === 8) x(80, () => { const b = [60, 80, 90, 100, 120, 140, 160][R(0, 6)], m = R(1, 6), t = [2, 3, 4][R(0, 2)]; return b * m % t === 0 && S.num('bpm', `Skladba má tempo ${b} úderov za minútu a takt ${t}/4. Koľko taktov zaznie za ${m} min?`, b * m / t, [10, 20, 5], String, 1); });
}
