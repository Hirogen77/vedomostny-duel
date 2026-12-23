import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const { cats, q } = JSON.parse(readFileSync(new URL('../public/questions.json', import.meta.url)));
test('databáza má aspoň 10 000 otázok s rôznym znením a dosť tém', () => {
  assert.ok(new Set(q.map(r => r[3])).size >= 10000); assert.ok(cats.length >= 10);
  cats.forEach((c, i) => assert.ok(q.filter(r => r[0] === i).length >= 200, c));
});
test('každá otázka má štyri rôzne neprázdne možnosti', () => {
  for (const r of q) { const o = r.slice(4).map(x => x.trim().toLowerCase()); assert.equal(o.length, 4, r[3]); assert.equal(new Set(o).size, 4, r.join('|')); assert.ok(o.every(Boolean) && r[3].length > 8 && !/undefined|NaN|\{\}|\.\.\. ?=|=x/.test(r.join(' ')), r.join('|')); }
});
test('všeobecná hra má 27 tém, desať pridaných má aspoň 1000 otázok a vlastnú ikonu', () => {
  const art = readFileSync(new URL('../public/art.js', import.meta.url), 'utf8'); assert.equal(cats.length, 27);
  cats.forEach((c, i) => { assert.ok(art.includes(`'${c}'`), 'ikona: ' + c); if (i >= 17) assert.ok(new Set(q.filter(r => r[0] === i).map(r => r[3] + r[4])).size >= 1000, c); });
});
