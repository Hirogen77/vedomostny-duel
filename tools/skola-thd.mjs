// Technika: mierka výkresu, prevody, spotreba elektriny, náklady, meranie.
export default function thd(S, r) {
  const R = (a, b) => S.int(a, b), x = (n, f) => { let k = 0; for (let i = 0; i < n * 10 && k < n; i++) if (f()) k++; }, d = y => String(Math.round(y * 100) / 100).replace('.', ','), one = a => a[R(0, a.length - 1)];
  S.celok(r === 6 || r === 7 ? 'Meranie a mierka' : 'Technické výpočty');
  if (r <= 7) {
    x(50, () => { const a = R(2, 95), b = R(0, 9); return S.num('mm', `Koľko milimetrov je ${a},${b} cm?`, a * 10 + b, [1, 10, 9, 100], y => `${y} mm`, 1); });
    x(40, () => { const n = R(2, 8), k = R(5, 40) * 10, z = R(1, 9) * 10; return S.num('lat', `Z laty dlhej ${n * k + z} mm odrežeme ${n} kusov po ${k} mm. Koľko milimetrov ostane (bez hrúbky rezu)?`, z, [10, 20, 5], y => `${y} mm`, 1); });
  }
  if (r === 6 || r === 7) { x(40, () => { const m = one([2, 5, 10, 20]), v = R(3, 25) * 10; return S.num('mi', `Súčiastka je na výkrese v mierke 1 : ${m} dlhá ${v} mm. Aká dlhá je v skutočnosti?`, v * m, [v, 10, m * 10], y => `${y} mm`, 1); }); x(30, () => { const m = one([2, 5, 10]), v = R(3, 25) * 2; return S.num('mz', `Súčiastka má skutočnú dĺžku ${v} mm. Akú dĺžku má na výkrese v mierke ${m} : 1?`, v * m, [v, 10, m], y => `${y} mm`, 1); }); }
  if (r === 6) { x(50, () => { const a = R(1, 9) * 4, k = R(2, 5), n = R(2, 12); return S.num('ozu', `Koleso s ${a * k} zubmi poháňa koleso s ${a} zubmi. Koľkokrát sa malé otočí, keď sa veľké otočí ${n}×?`, k * n, [1, 2, n, k], y => `${y}×`, 1); }); }
  if (r === 5) x(50, () => { const n = R(2, 9), c = R(2, 30) * 5; return S.num('cen', `Jeden diel stojí ${d(c / 100)} €. Koľko zaplatíme za ${n} ${n < 5 ? 'diely' : 'dielov'}?`, n * c / 100, [.5, .1, 1, c / 100], y => `${d(y)} €`, .05); });
  if (r >= 8) {
    x(90, () => { const p = one([10, 20, 40, 60, 100, 150, 500, 800, 1000, 1500, 2000]), h = R(1, 20), k = p * h / 1000; return S.num('kwh', `Spotrebič s príkonom ${p} W pracuje ${h} h. Koľko kWh spotrebuje?`, k, [k, k / 2, 1, .1].filter(y => y > .001), y => `${d(y)} kWh`, .01); });
    x(60, () => { const k = R(2, 90) * 10, c = one([.15, .2, .25]); return S.num('ce', `Domácnosť spotrebovala ${k} kWh. Koľko zaplatí pri cene ${d(c)} € za 1 kWh?`, k * c, [5, 10, 1, 2], y => `${d(y)} €`, .5); });
  }
  if (r === 8) x(60, () => { const m = R(5, 40), p = R(5, 40), z = R(2, 25); return S.num('zis', `Materiál stál ${m} €, práca ${p} € a výrobok sme predali za ${m + p + z} €. Aký je zisk?`, z, [1, 5, 2, 10], y => `${y} €`, 0); });
  if (r === 9) { x(60, () => { const a = R(1000, 1900), v = R(3, 19); return S.num('vod', `Vodomer ukazoval ${a} m³, o mesiac ${a + v} m³. Koľko litrov vody domácnosť spotrebovala?`, v * 1000, [100, 1000, 500], y => `${y} l`, 1); }); x(60, () => { const p = R(2, 20) * 50, o = one([10, 20, 25, 50]); return S.num('usp', `Účet za kúrenie je ${p} € ročne. Zateplenie ho zníži o ${o} %. Koľko eur ročne ušetríme?`, p * o / 100, [5, 10, 25], y => `${d(y)} €`, 1); }); }
}
