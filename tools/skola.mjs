// Zostaví otázky pre základnú školu: bank/skola/*.txt + generátory skola-*.mjs → public/skola/{ročník}-{predmet}.json
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { zostav } from './zostav.mjs';
import { PREDMETY, ROCNIKY, predmety, subor } from '../public/skola.js';

const root = new URL('..', import.meta.url), MIN = 1000, pocty = {}; let spolu = 0, zle = 0;
rmSync(new URL('public/skola', root), { recursive: true, force: true }); mkdirSync(new URL('public/skola', root));
for (const r of ROCNIKY) for (const p of predmety(r)) {
  const { cats, q } = (await zostav(p, r)).json();
  const vady = q.filter(x => x.length !== 8 || new Set(x.slice(4)).size !== 4).length;
  if (q.length <= MIN || vady || cats.some((_, i) => q.filter(x => x[0] === i).length < 20)) { zle++; console.error(`CHYBA ${p}${r}: otázok ${q.length}, chybných ${vady}`, cats.map((c, i) => `${c}: ${q.filter(x => x[0] === i).length}`).join(', ')); }
  writeFileSync(new URL('public/' + subor(r, p), root), `{"cats":${JSON.stringify(cats)},\n"q":[\n${q.map(x => JSON.stringify(x)).join(',\n')}\n]}\n`);
  (pocty[PREDMETY[p].nazov] ??= Array(10).fill('–'))[r] = q.length; spolu += q.length;
}
console.table(Object.fromEntries(Object.entries(pocty).map(([k, v]) => [k, Object.fromEntries(ROCNIKY.map(r => [r + '.', v[r]]))])));
console.log('Školských otázok spolu:', spolu);
if (zle) process.exit(1);
