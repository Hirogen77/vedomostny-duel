// Náboženská výchova (katolícka): Desatoro a poradie kníh Svätého písma.
const D = ['Ja som Pán, Boh tvoj! Nebudeš mať iných bohov okrem mňa', 'Nevezmeš Božie meno nadarmo', 'Spomni si, že máš svätiť sviatočné dni', 'Cti otca svojho i matku svoju', 'Nezabiješ', 'Nezosmilníš', 'Nepokradneš', 'Nebudeš krivo svedčiť proti svojmu blížnemu', 'Nebudeš žiadostivo túžiť po manželke svojho blížneho', 'Nebudeš túžiť po majetku svojho blížneho'];
const SZ = ['Genezis', 'Exodus', 'Levitikus', 'Numeri', 'Deuteronómium', 'Kniha Jozue', 'Kniha Sudcov', 'Kniha Rút', 'Prvá kniha Samuelova', 'Druhá kniha Samuelova', 'Prvá kniha Kráľov', 'Druhá kniha Kráľov'], NZ = ['Evanjelium podľa Matúša', 'Evanjelium podľa Marka', 'Evanjelium podľa Lukáša', 'Evanjelium podľa Jána', 'Skutky apoštolov', 'List Rimanom', 'Prvý list Korinťanom', 'Druhý list Korinťanom', 'List Galaťanom', 'List Efezanom', 'List Filipanom', 'List Kolosanom'];
export default function nab(S, r) {
  const A = (g, f, q, ok, w) => S.add(g, f, q, ok, S.shuffle(w.filter(x => x !== ok)));
  if (r >= 2 && r <= 7) { S.celok(r === 7 ? 'Sloboda a Exodus' : 'Desatoro'); D.forEach((p, i) => {
    A('des', 'd' + i, `Ako znie ${i + 1}. Božie prikázanie?`, p, D); A('desr', 'd' + i, `Koľké Božie prikázanie znie: ${p}?`, `${i + 1}.`, D.map((_, k) => `${k + 1}.`));
    if (i < 9) A('desn', 'd' + i, `Ktoré prikázanie nasleduje hneď po prikázaní: ${p}?`, D[i + 1], D.filter(x => x !== p)); if (i) A('desp', 'd' + i, `Ktoré prikázanie je hneď pred prikázaním: ${p}?`, D[i - 1], D.filter(x => x !== p)); }); }
  if (r >= 5) { S.celok(r === 5 ? 'Sväté písmo' : 'Knihy Biblie'); for (const [L, z, n] of [[SZ, 'Starého zákona', 'Nového zákona'], [NZ, 'Nového zákona', 'Starého zákona']]) L.forEach((k, i) => {
    A('kn', 'k' + k, `Do ktorej časti Biblie patrí: ${k}?`, 'do ' + z, ['do ' + n, 'do oboch zákonov', 'do Biblie nepatrí']); A('kz', 'k' + k, `Ktorá z týchto kníh patrí do ${z}?`, k, L === SZ ? NZ : SZ);
    if (i < L.length - 1) A('kp', 'k' + k, `Ktorá kniha nasleduje v Biblii hneď po knihe: ${k}?`, L[i + 1], L.filter(x => x !== k)); if (i) A('kq', 'k' + k, `Ktorá kniha je v Biblii hneď pred knihou: ${k}?`, L[i - 1], L.filter(x => x !== k)); }); }
}
