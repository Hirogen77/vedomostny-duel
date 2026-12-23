// Webový a WebSocket server. Stav hier drží v pamäti; po reštarte servera sa rozohraté hry stratia.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { randomInt, randomUUID } from 'node:crypto';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';
import { Bank, Game } from './public/engine.js';
import { ROCNIKY, predmety, subor, vybrane } from './public/skola.js';

const PUB = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const PORT = process.env.PORT || 3000;
const bank = new Bank(JSON.parse(readFileSync(join(PUB, 'questions.json'))));
// Otázky pre školu sa načítajú, až keď si ich niekto vyberie.
const parts = new Map();
const part = (r, p) => { const f = subor(r, p); if (!parts.has(f)) parts.set(f, new Bank(JSON.parse(readFileSync(join(PUB, f))), p, f)); return parts.get(f); };
const load = v => v ? Bank.join(vybrane(v).map(p => part(v.r, p))) : bank;
const SKOLA = ROCNIKY.reduce((n, r) => n + predmety(r).length, 0);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const cache = new Map();

const http = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const head = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
  if (url.pathname === '/health') { res.writeHead(200, { ...head, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify({ ok: true, app: 'duel', rooms: rooms.size, questions: bank.size, school: SKOLA })); }
  if (url.pathname === '/qr.svg') {
    const code = (url.searchParams.get('c') || '').toUpperCase();
    if (!/^[A-Z]{4}$/.test(code)) { res.writeHead(400); return res.end(); }
    const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0];
    const svg = await QRCode.toString(`${proto}://${req.headers.host}/?hra=${code}`, { type: 'svg', margin: 2 });
    res.writeHead(200, { ...head, 'Content-Type': 'image/svg+xml' }); return res.end(svg);
  }
  let file;
  try { file = normalize(join(PUB, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname))); } catch { file = ''; }
  if (!file.startsWith(PUB + sep)) { res.writeHead(404); return res.end(); }
  try {
    if (!cache.has(file)) { const raw = await readFile(file); cache.set(file, { raw, gz: /\.(png|webp)$/.test(file) ? null : gzipSync(raw) }); }
    const { raw, gz } = cache.get(file), zip = gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    res.writeHead(200, { ...head, 'Content-Type': MIME[extname(file)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=300', Vary: 'Accept-Encoding', ...(zip && { 'Content-Encoding': 'gzip' }) });
    res.end(zip ? gz : raw);
  } catch { res.writeHead(404, head); res.end('Nenájdené'); }
});

// ── Miestnosti ──
const rooms = new Map(); // kód → { game, conns: Map(playerId → ws), tokens: Map(token → playerId), idle }
const LETTERS = 'ABCDEFHJKLMNPRSTUVXYZ', MAX_ROOMS = 3000;
function newCode() { let c; do c = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(c)); return c; }
const send = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
function broadcast(room) { room.sent = room.game.rev; for (const [id, ws] of room.conns) send(ws, { t: 'state', s: room.game.view(id) }); }

setInterval(() => {
  for (const [code, room] of rooms) {
    try { room.game.tick(); if (room.game.rev !== room.sent) broadcast(room); }
    catch (e) { console.error('Chyba v hre', code, e); room.conns.forEach(ws => ws.close(1011)); rooms.delete(code); continue; }
    if (room.conns.size) room.idle = Date.now();
    else if (Date.now() - room.idle > 10 * 60e3) rooms.delete(code);
  }
}, 200);

const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 4096 });
wss.on('connection', ws => {
  let room = null, id = null, budget = 40;
  const refill = setInterval(() => (budget = Math.min(40, budget + 20)), 1000);
  ws.alive = true; ws.on('pong', () => (ws.alive = true)); ws.on('error', () => {});
  const detach = () => { if (room && room.conns.get(id) === ws) { room.conns.delete(id); room.game.setOnline(id, false); } room = null; };
  const enter = (r, pid) => {
    detach(); room = r; id = pid;
    const old = r.conns.get(pid); r.conns.set(pid, ws); if (old && old !== ws) old.close(4000, 'nahradené');
    r.game.setOnline(pid, true); r.idle = Date.now(); broadcast(r);
  };
  ws.on('message', data => {
    if (--budget < 0) return ws.close(1008);
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return send(ws, { t: 'pong' });
    if (m.t === 'act') { if (!room) return; const e = room.game.act(id, m.a); if (e) send(ws, { t: 'err', m: e }); if (room.game.rev !== room.sent) broadcast(room); return; }
    if (m.t === 'leave') { if (!room) return; const r = room; r.conns.delete(id); for (const [t, p] of r.tokens) if (p === id) r.tokens.delete(t); r.game.leave(id); room = null; if (!r.conns.size && !r.game.active.some(p => !p.bot)) rooms.delete(r.game.code); return; }
    const token = typeof m.token === 'string' && /^[\w-]{16,64}$/.test(m.token) ? m.token : null;
    if (!token) return;
    if (m.t === 'create') {
      if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'err', m: 'Server je plný, skúste to o chvíľu.' });
      const code = newCode(), r = { game: new Game(bank, { code, load }), conns: new Map(), tokens: new Map(), idle: Date.now(), sent: -1 };
      rooms.set(code, r); const pid = randomUUID().slice(0, 8);
      r.game.addPlayer({ id: pid, name: m.name }); r.tokens.set(token, pid); return enter(r, pid);
    }
    if (m.t === 'join') {
      const r = rooms.get(String(m.code || '').toUpperCase());
      if (!r) return send(ws, { t: 'err', m: 'Hra s týmto kódom neexistuje.', gone: true });
      const known = r.tokens.get(token);
      if (known && r.game.player(known)) return enter(r, known);
      if (m.resume) return send(ws, { t: 'err', m: 'Z tejto hry ste už odišli.', gone: true });
      const pid = randomUUID().slice(0, 8), e = r.game.addPlayer({ id: pid, name: m.name });
      if (e) return send(ws, { t: 'err', m: e, gone: true });
      r.tokens.set(token, pid); enter(r, pid);
    }
  });
  ws.on('close', () => { clearInterval(refill); detach(); });
});
setInterval(() => wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping(); }), 20000);

http.listen(PORT, () => console.log(`Vedomostný duel beží na http://localhost:${PORT} (otázok: ${bank.size})`));
