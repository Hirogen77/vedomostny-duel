// Biológia: úlohy na kríženie, krvné skupiny a tep.
export default function bio(S, r) {
  const T = (g, q, ok, w) => S.add(g, q, q, ok, S.shuffle([...new Set(w)].filter(x => x !== ok)));
  if (r === 7) { S.celok('Trávenie, dýchanie, krv');
    const KR = { 0: ['0'], A: ['0', 'A'], B: ['0', 'B'], AB: ['0', 'A', 'B', 'AB'] };
    for (const [p, d] of Object.entries(KR)) for (const x of ['0', 'A', 'B', 'AB']) { T('krv', `Môže darca s krvnou skupinou ${x} darovať krv príjemcovi so skupinou ${p}? (Rh faktor majú rovnaký)`, d.includes(x) ? 'áno' : 'nie', ['áno', 'nie', 'len muž žene', 'len raz za život']); }
    for (let n = 9; n <= 32; n++) S.num('tep', `Pri meraní pulzu si za 15 sekúnd napočítal ${n} úderov. Koľko je to za minútu?`, n * 4, [4, n, 10, 2]); for (let n = 3; n <= 16; n++) S.num('dych', `Žiak sa za 20 sekúnd nadýchne ${n}-krát. Koľko vdychov je to za minútu?`, n * 3, [3, n, 2, 1]); }
  if (r === 8) { S.celok('Kríženie');
    const Z = [['hrach', 'žltá farba semien', 'zelená farba semien', 'G'], ['papuľka', 'červená farba kvetu', 'biela farba kvetu', 'R'], ['myš', 'čierna srsť', 'biela srsť', 'B'], ['hrach', 'vysoký vzrast', 'nízky vzrast', 'T'], ['človek', 'hnedé oči', 'modré oči', 'H'], ['pes', 'krátka srsť', 'dlhá srsť', 'K'], ['rajčiak', 'hladká šupka', 'plstnatá šupka', 'P'], ['králik', 'sivá farba', 'biela farba', 'S'], ['mačka', 'čierna farba', 'modrá farba', 'D']];
    const PR = ['0 %', '25 %', '50 %', '75 %', '100 %'];
    for (const [d, dom, rec, l] of Z) { const m = l.toLowerCase(), g = [l + l, l + m, m + m]; for (const [a, b] of [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]]) { const al = i => i === 0 ? [1, 1] : i === 1 ? [1, 0] : [0, 0]; let D = 0, rr = 0, he = 0; for (const x of al(a)) for (const y of al(b)) { if (x || y) D++; else rr++; if (x !== y) he++; } const z = `${d}: ${l} = ${dom} (dominantná), ${m} = ${rec}. Krížime ${g[a]} × ${g[b]}.`; T('krd', `${z} Koľko potomkov bude mať dominantný znak?`, `${D * 25} %`, PR); T('krr', `${z} Koľko potomkov bude mať recesívny znak?`, `${rr * 25} %`, PR); T('krh', `${z} Koľko potomkov bude mať genotyp ${g[1]}?`, `${he * 25} %`, PR); } } }
}
