import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { Bank, Game } from '../public/engine.js'; import { ROCNIKY, predmety, subor, vyber, vybrane, popis } from '../public/skola.js';
const json = (r, p) => JSON.parse(readFileSync(new URL('../public/' + subor(r, p), import.meta.url)));
const part = (r, p) => new Bank(json(r, p), p, subor(r, p)), load = v => v ? Bank.join(vybrane(v).map(p => part(v.r, p))) : general;
const general = new Bank(JSON.parse(readFileSync(new URL('../public/questions.json', import.meta.url))));

test('každý predmet v každom ročníku má viac ako 1000 platných otázok', () => {
  let n = 0;
  for (const r of ROCNIKY) for (const p of predmety(r)) {
    n++; const { cats, q } = json(r, p), id = `${r}-${p}`; assert.ok(new Set(q.map(x => x[3] + '|' + x.slice(4).join('|'))).size > 1000, id);
    for (const x of q) { assert.equal(x.length, 8, id); assert.ok(cats[x[0]], id); assert.equal(new Set(x.slice(4)).size, 4, id + ': ' + x[3]); for (const t of x.slice(3)) assert.ok(typeof t === 'string' && t.trim() && !/undefined|NaN|\{\}|null/.test(t), id + ': ' + x[3]); }
    cats.forEach((c, i) => assert.ok(q.filter(x => x[0] === i).length >= 20, `${id}: ${c}`));
  }
  assert.equal(n, 114); assert.equal(readdirSync(new URL('../public/skola', import.meta.url)).length, 114);
});
test('výber ročníka a predmetov sa overuje', () => {
  assert.equal(vyber(null), null); assert.deepEqual(vyber({ r: 7, p: ['dej', 'bio', 'bio'] }), { r: 7, p: ['bio', 'dej'] });
  assert.deepEqual(vyber({ r: 1, p: predmety(1) }), { r: 1, p: [] });
  for (const z of [undefined, 1, 'x', {}, { r: 0, p: [] }, { r: '5', p: [] }, { r: 1, p: ['che'] }, { r: 5, p: ['../x'] }, { r: 5, p: 'bio' }, { r: 5, p: ['__proto__'] }]) assert.equal(vyber(z), undefined);
  assert.equal(popis({ r: 7, p: ['bio'] }), '7. ročník, Biológia');
});
function hra(src, n, opt = {}) {
  let t = 0; const g = new Game(general, { load, now: () => t, solo: n === 1, ...opt });
  for (let i = 0; i < n; i++) g.addPlayer({ id: 'p' + i, name: 'H' + i });
  assert.equal(g.act(g.hostId, { k: 'otazky', v: src }), undefined); if (n > 1) { g.act('p1', { k: 'otazky', v: null }); assert.deepEqual(g.src, vyber(src), 'mení len zakladateľ'); }
  g.act(g.hostId, { k: 'start' }); const seen = []; let steps = 0;
  while (g.phase !== 'final' && steps++ < 5000) {
    t += 200; const a = g.actor();
    if (g.phase === 'ready') g.act(a, { k: 'go' });
    if (g.phase === 'blitz') for (const id of [...g.running]) { const v = g.view(id); if (v.q) { assert.equal(v.q.ok, undefined); seen.push(v.q); g.act(id, { k: 'answer', n: v.n, v: 0 }); } }
    if (g.phase === 'topic') { const v = g.view(a), free = v.topics.findIndex(x => x.left); assert.ok(free >= 0, 'témy sa nesmú minúť'); assert.ok(v.topics.length <= 10); g.act(a, { k: 'topic', v: free }); }
    if (g.phase === 'stake') g.act(a, { k: 'stake', v: g.view(a).stakes[0] });
    if (g.phase === 'question') { const v = g.view(a); assert.equal(v.q.ok, undefined); assert.equal(v.q.cat.name, v.topic.name); seen.push(v.q); g.act(a, { k: 'answer', v: 1 }); }
    if (g.phase === 'reveal') g.act(a, { k: 'next' });
    g.tick();
  }
  assert.equal(g.phase, 'final'); return { g, seen };
}
for (const n of [1, 2, 3, 4, 5]) test(`celá školská hra, hráčov: ${n}`, () => {
  for (const src of [{ r: 7, p: ['geo'] }, { r: 9, p: ['bio', 'che', 'fyz'] }, { r: 1, p: [] }, { r: 4, p: ['etv', 'hud', 'pvc', 'tev'] }]) for (const sequential of [false, true]) {
    const { seen } = hra(src, n, { sequential }), subj = new Set(seen.map(q => q.cat.p)); assert.deepEqual([...subj].sort(), [...vybrane(src)].sort());
  }
});
test('v jednej hre sa tá istá otázka nezopakuje', () => { const { seen } = hra({ r: 7, p: ['geo'] }, 1); assert.equal(new Set(seen.map(q => q.text + q.opts.slice().sort())).size, seen.length); });
test('žiaci 1. až 4. ročníka majú na otázku viac času', () => {
  const ms = src => { const g = new Game(general, { load, solo: true }); g.addPlayer({ id: 'a', name: 'A' }); g.act('a', { k: 'otazky', v: src }); return g.questionMs; };
  assert.equal(ms({ r: 2, p: [] }), 30000); assert.equal(ms({ r: 6, p: [] }), 20000); assert.equal(ms(null), 20000);
});
