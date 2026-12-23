// Otázky jedného predmetu v jednom ročníku: tabuľky z bank/skola + generátor, pri výchovách aj krátke opakovanie z nižšieho ročníka.
import { readFileSync, existsSync } from 'node:fs';
import { Sada } from './lib.mjs';
import { PREDMETY } from '../public/skola.js';

const root = new URL('..', import.meta.url), CIEL = 1040, MAX = 250;
async function vlastne(p, r) {
  const S = new Sada(p + r), txt = new URL(`bank/skola/${p}${r}.txt`, root), gen = new URL(`skola-${p}.mjs`, import.meta.url);
  S.viac = !!PREDMETY[p].vychova;
  if (existsSync(txt)) S.read(readFileSync(txt, 'utf8'), p + r);
  if (existsSync(gen)) (await import(gen)).default(S, r, S.slova);
  return S;
}
export async function zostav(p, r) {
  const S = await vlastne(p, r); S.vlastne = S.out.length;
  if (PREDMETY[p].vychova && r > PREDMETY[p].od) {
    const n = Math.min(MAX, Math.max(100, CIEL - S.out.length)), znenia = new Set(S.out.map(q => q[3])), stare = (await vlastne(p, r - 1)).out.filter(q => !znenia.has(q[3]));
    S.celok('Opakovanie'); for (const q of S.shuffle(stare).slice(0, n)) S.out.push([S.cat ?? S.cats.length - 1, 'o' + q[1], 'o' + q[2], ...q.slice(3)]);
  }
  return S;
}
