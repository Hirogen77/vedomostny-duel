import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Bank, Game, RULES } from '../public/engine.js';
const bank = new Bank(JSON.parse(readFileSync(new URL('../public/questions.json', import.meta.url))));
function make(humans, bots = 0, o = {}) { const c = { t: 1000 }, g = new Game(bank, { now: () => c.t, ...o }); for (let i = 0; i < humans; i++) assert.equal(g.addPlayer({ id: 'p' + i, name: 'Hráč' }), undefined); for (let i = 0; i < bots; i++) g.act('p0', { k: 'bot', v: 'tazky' }); return { g, c }; }
const run = (g, c, until, step = 200, max = 1e5) => { while (!until() && max--) { c.t += step; g.tick(); } assert.ok(until(), 'hra sa zasekla vo fáze ' + g.phase); };

for (const len of ['klasik', 'kratka']) for (const [h, b] of [[2, 0], [1, 1], [3, 0], [2, 2], [5, 0], [1, 4]]) for (const sequential of [false, true])
  test(`${len}: ${h} ľudí + ${b} botov, postupne=${sequential} dohrá do konca`, () => {
    const { g, c } = make(h, b, { sequential }); g.act('p0', { k: 'length', v: len }); assert.equal(g.act('p0', { k: 'start' }), undefined);
    const turns = {}; let last;
    run(g, c, () => { if (g.phase === 'ready') g.act(g.cur, { k: 'go' }); if (g.phase === 'reveal' && last !== g.round + '/' + g.turn) { last = g.round + '/' + g.turn; (turns[g.round] ??= {})[g.cur] = (turns[g.round][g.cur] || 0) + 1; } return g.phase === 'final'; });
    for (const r of [2, 3]) { const n = Object.values(turns[r]); assert.equal(n.length, h + b); assert.equal(new Set(n).size, 1, 'každý má rovnaký počet otázok'); assert.equal(n[0] * n.length, RULES.turns[len][r][h + b]); }
  });

test('bodovanie: minútovka, prémia, vklad plus a mínus', () => {
  const { g, c } = make(2); g.act('p0', { k: 'start' }); run(g, c, () => g.phase === 'blitz');
  const a = g.player('p0'), b = g.player('p1');
  for (let i = 0; i < 10; i++) { g.act('p0', { k: 'answer', n: i, v: a.blitz.qs[i].ok }); g.act('p0', { k: 'answer', n: i, v: 0 }); }
  assert.equal(a.score, 400); assert.equal(a.blitz.i, 10);
  g.act('p1', { k: 'answer', n: 0, v: (b.blitz.qs[0].ok + 1) % 4 }); assert.equal(b.score, 0);
  run(g, c, () => g.phase === 'topic'); const cur = g.cur, other = cur === 'p0' ? 'p1' : 'p0', s0 = g.player(cur).score;
  g.act(other, { k: 'topic', v: 0 }); assert.equal(g.phase, 'topic', 'súper v 2. kole tému nevyberá');
  g.act(cur, { k: 'topic', v: 0 }); assert.ok(g.act(cur, { k: 'stake', v: 200 }), 'vklad mimo ponuky sa odmietne'); g.act(cur, { k: 'stake', v: 100 });
  g.act(other, { k: 'answer', v: g.q.ok }); assert.equal(g.phase, 'question', 'súper odpovedať nemôže');
  g.act(cur, { k: 'answer', v: (g.q.ok + 1) % 4 }); assert.equal(g.player(cur).score, s0 - 100);
  g.act(cur, { k: 'next' }); g.act(g.cur, { k: 'topic', v: 1 }); g.act(g.cur, { k: 'stake', v: 50 }); const s1 = g.player(g.cur).score; g.act(g.cur, { k: 'answer', v: g.q.ok }); assert.equal(g.player(g.cur).score, s1 + 50);
});
test('v 3. kole tému vyberá súper', () => { const { g, c } = make(3); g.act('p0', { k: 'start' }); run(g, c, () => g.round === 3 && g.phase === 'topic'); assert.notEqual(g.chooser, g.cur); const cur = g.cur; g.act(cur, { k: 'topic', v: 0 }); assert.equal(g.phase, 'topic'); g.act(g.chooser, { k: 'topic', v: 0 }); assert.equal(g.phase, 'stake'); });
test('najviac 5 hráčov, sám hrať nemôže', () => { const { g } = make(5); assert.match(g.addPlayer({ id: 'x', name: 'X' }), /plná/); const s = make(1); assert.match(s.g.act('p0', { k: 'start' }), /dvoch/); });
test('pohľad neprezradí správnu odpoveď pred odpoveďou', () => {
  const { g, c } = make(2); g.act('p0', { k: 'start' });
  run(g, c, () => { for (const p of ['p0', 'p1']) { const v = g.view(p); if (['blitz', 'question'].includes(g.phase) && v.q) { assert.equal(v.q.ok, undefined); assert.deepEqual(Object.keys(v.q).sort(), ['cat', 'opts', 'text']); } } return g.phase === 'final'; });
});
test('odchod a výpadok hráča hru nezablokuje', () => {
  const { g, c } = make(3); g.act('p0', { k: 'start' }); run(g, c, () => g.phase === 'topic');
  g.leave(g.cur); run(g, c, () => g.phase === 'question' || g.phase === 'final'); g.setOnline(g.cur, false); run(g, c, () => g.phase === 'final');
  assert.ok(g.player(g.hostId).online); g.act(g.hostId, { k: 'again' }); assert.equal(g.phase, 'lobby');
});
for (const len of ['klasik', 'kratka']) test(`sólo hra bez počítača, ${len}`, () => {
  const { g, c } = make(1, 0, { solo: true }); g.act('p0', { k: 'length', v: len }); assert.equal(g.act('p0', { k: 'start' }), undefined);
  const seen = { 2: new Set(), 3: new Set() }; let topicIn3 = false;
  run(g, c, () => { if (g.phase === 'topic' && g.round === 3) topicIn3 = true; if (g.phase === 'reveal') seen[g.round].add(g.turn); return g.phase === 'final'; });
  assert.equal(topicIn3, false, 'v 3. kole určí tému žreb'); for (const r of [2, 3]) assert.equal(seen[r].size, RULES.turns[len][r][1]);
  assert.equal(g.players.length, 1); g.act('p0', { k: 'again' }); assert.equal(g.act('p0', { k: 'start' }), undefined);
});
