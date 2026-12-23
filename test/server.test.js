import test from 'node:test'; import assert from 'node:assert/strict'; import { spawn } from 'node:child_process'; import WebSocket from 'ws';
const PORT = 20000 + process.pid % 10000, base = `http://localhost:${PORT}`; let proc;
test.before(async () => { proc = spawn('node', ['server.js'], { env: { ...process.env, PORT }, stdio: 'pipe' }); proc.stderr.pipe(process.stderr); await new Promise(r => proc.stdout.once('data', r)); });
test.after(() => proc.kill());
class C { constructor() { this.msgs = []; this.w = new WebSocket(`ws://localhost:${PORT}/ws`); this.w.on('message', d => { const m = JSON.parse(d); this.last = m; if (m.t === 'state') this.s = m.s; this.msgs.push(m); }); this.ready = new Promise(r => this.w.on('open', r)); }
  send(m) { this.w.send(JSON.stringify(m)); } act(a) { this.send({ t: 'act', a }); }
  async until(f) { for (let i = 0; i < 400; i++) { if (f(this)) return; await new Promise(r => setTimeout(r, 25)); } assert.fail('čakanie vypršalo: ' + JSON.stringify(this.last).slice(0, 300)); } }
const tok = n => 'token-'.padEnd(20, String(n));
test('piati sa pripoja, šiesty nie, výpadok a návrat', async () => {
  const cs = []; for (let i = 0; i < 6; i++) { const c = new C(); await c.ready; cs.push(c); }
  cs[0].send({ t: 'create', name: 'Jana', token: tok(0) }); await cs[0].until(c => c.s); const code = cs[0].s.code; assert.match(code, /^[A-Z]{4}$/);
  for (let i = 1; i < 6; i++) cs[i].send({ t: 'join', code: code.toLowerCase(), name: '<b>Hráč</b>', token: tok(i) });
  await cs[0].until(c => c.s.players.length === 5); await Promise.any(cs.slice(1).map(c => c.until(x => x.last.t === 'err' && /plná/.test(x.last.m))));
  assert.ok(cs[0].s.players.every(p => !/[<>]/.test(p.name)));
  cs[1].act({ k: 'start' }); cs[0].act({ k: 'start' }); await cs[0].until(c => c.s.phase === 'blitz');
  const p = cs.slice(1).find(c => c.s), i = cs.indexOf(p), me = p.s.me; p.w.close(); await cs[0].until(c => !c.s.players.find(x => x.id === me).online);
  const back = new C(); await back.ready; back.send({ t: 'join', code, resume: true, token: tok(i) }); await back.until(c => c.s); assert.equal(back.s.me, me); assert.ok(back.s.q.text);
  const late = new C(); await late.ready; late.send({ t: 'join', code, name: 'Neskorý', token: tok(9) }); await late.until(c => c.last?.t === 'err');
  for (const bad of ['{', 'null', '[]', '{"t":"act"}', '{"t":"act","a":{"k":"answer","v":{}}}', '{"t":"act","a":{"k":"topic","v":"__proto__"}}']) cs[0].w.send(bad);
  await new Promise(r => setTimeout(r, 200)); assert.equal((await fetch(base + '/health').then(r => r.json())).rooms, 1); [...cs, back, late].forEach(c => c.w.close());
});
test('statické súbory a ochrana pred únikom z priečinka', async () => {
  for (const f of ['/', '/app.js', '/questions.json', '/qr.svg?c=ABCD', '/icon-512.png', '/img/hero.webp']) assert.equal((await fetch(base + f)).status, 200, f);
  for (const f of ['/..%2fserver.js', '/%2e%2e/package.json', '/nic', '/%E0%A4%A', '/qr.svg?c=x']) assert.ok((await fetch(base + f)).status >= 400, f);
});
