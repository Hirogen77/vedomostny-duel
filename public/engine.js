// Herné jadro. Beží na serveri (online hra) aj v prehliadači (hra na jednom zariadení).
// Nepozná sieť ani obrazovku: dostáva akcie hráčov a čas, vracia pohľad na stav pre daného hráča.

import { vyber } from './skola.js';

export const MAX_PLAYERS = 5;
export const RULES = {
  blitz: { questions: 10, ms: 60000, reward: 30, bonus: 100 },
  stakes: { 2: [10, 25, 50, 75, 100], 3: [20, 50, 100, 150, 200] },
  turns: { // počet otázok v kole podľa počtu hráčov
    klasik: { 2: { 1: 10, 2: 20, 3: 18, 4: 20, 5: 20 }, 3: { 1: 5, 2: 10, 3: 9, 4: 12, 5: 10 } },
    kratka: { 2: { 1: 5, 2: 10, 3: 9, 4: 8, 5: 10 }, 3: { 1: 3, 2: 6, 3: 6, 4: 8, 5: 5 } },
  },
  ms: { intro: 5000, blitzEnd: 7000, topic: 20000, stake: 15000, question: 20000, reveal: 4500 },
  offlineMs: 6000,
};
const BOTS = { lahky: .45, stredny: .65, tazky: .85 };
const BOT_NAMES = ['Vševed', 'Encyklopédia', 'Profesor', 'Knihomoľka', 'Rozumbrada'];

const rand = n => Math.floor(Math.random() * n);
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class Bank {
  constructor({ cats, q }, subject = null, key = '') {
    const by = cats.map(() => new Map()); this.size = q.length;
    for (const r of q) { const m = by[r[0]]; m.has(r[1]) ? m.get(r[1]).push(r) : m.set(r[1], [r]); }
    // Veľké skupiny podobných otázok tlmíme odmocninou, aby hra zostala pestrá.
    this.cats = cats.map((name, i) => { let sum = 0; return { name, subject, key, groups: [...by[i].values()].map(rows => ({ rows, to: sum += Math.sqrt(rows.length) })) }; });
  }
  // Spojí viac bánk (predmetov) do jednej. Otázky sa nekopírujú.
  static join(banks) { return Object.assign(Object.create(Bank.prototype), { cats: banks.flatMap(b => b.cats), size: banks.reduce((n, b) => n + b.size, 0) }); }
  // Náhodné témy, striedavo zo všetkých predmetov.
  pick(n) {
    const by = new Map(); shuffle(this.cats.map((c, i) => [c.subject, i])).forEach(([s, i]) => by.has(s) ? by.get(s).push(i) : by.set(s, [i]));
    const out = [], rows = [...by.values()];
    for (let k = 0; out.length < Math.min(n, this.cats.length); k++) for (const r of rows) if (k < r.length && out.length < n) out.push(r[k]);
    return shuffle(out);
  }
  draw(cat, used) {
    const { groups: g, key } = this.cats[cat], total = g[g.length - 1].to;
    let r, spare; // spare: fakt už zaznel, ale táto otázka nie
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * total, { rows } = g.find(e => x < e.to);
      r = rows[rand(rows.length)];
      if (!used.has(key + r[2])) { spare = r; break; }
      if (!used.has(key + r[3])) spare ??= r;
    }
    r = spare || r; used.add(key + r[2]).add(key + r[3]);
    const opts = shuffle(r.slice(4));
    return { cat, text: r[3], opts, ok: opts.indexOf(r[4]) };
  }
}

export class Game {
  constructor(bank, { code = '', sequential = false, solo = false, now = Date.now, load = null, src = null } = {}) {
    Object.assign(this, { bank, load, src, code, sequential, solo, now, phase: 'lobby', players: [], hostId: null, length: 'klasik', round: 0, deadline: 0, total: 0, used: new Set(), rev: 0 });
  }

  // ── Hráči ──
  player(id) { return this.players.find(p => p.id === id); }
  get active() { return this.players.filter(p => !p.left); }
  addPlayer({ id, name, bot = null }) {
    if (this.phase !== 'lobby') return 'Hra už beží. Počkajte, kým sa skončí.';
    if (this.players.length >= MAX_PLAYERS) return `Hra je plná, maximum je ${MAX_PLAYERS} hráčov.`;
    let n = cleanName(name) || 'Hráč', base = n, k = 2;
    while (this.players.some(p => p.name === n)) n = `${base.slice(0, 13)} ${k++}`;
    const color = [0, 1, 2, 3, 4].find(c => !this.players.some(p => p.color === c));
    this.players.push({ id, name: n, color, bot, online: true, left: false, score: 0, correct: 0, asked: 0 });
    if (!this.hostId && !bot) this.hostId = id;
    this.rev++;
  }
  setOnline(id, on) { const p = this.player(id); if (!p) return; p.online = on; if (on) p.left = false; this.fixHost(); this.rev++; }
  leave(id) {
    const p = this.player(id); if (!p) return;
    if (this.phase === 'lobby') this.players = this.players.filter(x => x !== p);
    else { p.left = true; p.online = false; if (this.active.length < 2 && this.phase !== 'final') this.finish(); }
    this.fixHost(); this.rev++;
  }
  fixHost() {
    const h = this.player(this.hostId);
    if (h && h.online && !h.left) return;
    const next = this.players.find(p => !p.bot && p.online && !p.left);
    if (next) this.hostId = next.id;
  }

  // ── Akcie. Vracajú text chyby alebo nič. ──
  act(id, a) {
    const p = this.player(id); if (!p || !a || typeof a !== 'object') return 'Neznámy hráč.';
    const host = id === this.hostId;
    switch (a.k) {
      case 'bot': if (host && this.phase === 'lobby') {
        const name = BOT_NAMES.find(n => !this.players.some(x => x.name === n));
        return this.addPlayer({ id: 'bot' + Math.random().toString(36).slice(2, 9), name, bot: BOTS[a.v] ? a.v : 'stredny' });
      } break;
      case 'kick': if (host && this.phase === 'lobby' && a.id !== id) this.leave(a.id); break;
      case 'length': if (host && this.phase === 'lobby' && RULES.turns[a.v]) { this.length = a.v; this.rev++; } break;
      case 'otazky': if (host && this.phase === 'lobby' && this.load) {
        const src = vyber(a.v); if (src === undefined) return 'Taký výber otázok neexistuje.';
        this.bank = this.load(src); this.src = src; this.rev++;
      } break;
      case 'start': if (host && this.phase === 'lobby') {
        if (this.players.length < 2 && !this.solo) return 'Na hru treba aspoň dvoch hráčov.';
        this.start();
      } break;
      case 'again': if (host && this.phase === 'final') this.toLobby(); break;
      case 'go': if (this.phase === 'ready' && id === this.cur) this.startBlitz([p]); break;
      case 'next': if (this.phase === 'reveal' && (id === this.cur || host)) this.nextTurn(); break;
      case 'topic': if (this.phase === 'topic' && id === this.chooser) return this.chooseTopic(a.v); break;
      case 'stake': if (this.phase === 'stake' && id === this.cur) return this.chooseStake(a.v); break;
      case 'answer':
        if (this.phase === 'blitz') return this.blitzAnswer(p, a.n, a.v);
        if (this.phase === 'question' && id === this.cur) this.answer(a.v);
    }
  }

  // ── Priebeh ──
  set(phase, ms = 0) { this.phase = phase; this.total = ms; this.deadline = ms ? this.now() + ms : 0; this.botAt = 0; this.rev++; }
  toLobby() {
    this.players = this.players.filter(p => !p.left && (p.bot || p.online));
    this.players.forEach(p => { p.score = p.correct = p.asked = 0; p.blitz = null; });
    if (this.used.size > 8000) this.used.clear();
    this.round = 0; this.fixHost(); this.set('lobby');
  }
  start() {
    this.players = shuffle(this.players); // žrebovanie poradia
    this.players.forEach(p => { p.score = p.correct = p.asked = 0; p.blitz = null; });
    this.round = 1; this.set('intro', RULES.ms.intro);
  }
  // Najmladší žiaci čítajú pomalšie, preto majú na otázku viac času.
  get questionMs() { return RULES.ms.question * (this.src?.r <= 4 ? 1.5 : 1); }
  draw(cat) { return this.bank.draw(cat, this.used); }

  // 1. kolo
  beginBlitz() {
    this.waiting = [...this.active];
    if (this.sequential) return this.nextBlitz();
    this.startBlitz(this.waiting, this.blitzSet()); this.waiting = [];
  }
  nextBlitz() {
    const p = this.waiting.shift();
    if (!p) return this.set('blitzEnd', RULES.ms.blitzEnd);
    this.cur = p.id;
    if (p.bot) return this.startBlitz([p]);
    this.set('ready');
  }
  blitzSet() { const cats = this.bank.pick(RULES.blitz.questions); return Array.from({ length: RULES.blitz.questions }, (_, i) => this.draw(cats[i % cats.length])); }
  startBlitz(list, qs) {
    this.running = list.map(p => p.id);
    for (const p of list) {
      p.blitz = { qs: qs || this.blitzSet(), i: 0, ok: 0, res: [], bonus: false, botAt: 0 };
    }
    this.set('blitz', RULES.blitz.ms);
  }
  blitzAnswer(p, n, v) {
    const b = p.blitz;
    if (!this.running.includes(p.id) || !b || b.i >= b.qs.length || n !== b.i) return;
    const ok = v === b.qs[b.i].ok;
    b.res.push(ok); b.last = { ok, text: b.qs[b.i].opts[b.qs[b.i].ok] }; b.i++; p.asked++;
    if (ok) { b.ok++; p.correct++; p.score += RULES.blitz.reward; }
    if (b.ok === b.qs.length) { b.bonus = true; p.score += RULES.blitz.bonus; }
    this.rev++; this.checkBlitz();
  }
  checkBlitz() {
    if (this.running.map(id => this.player(id)).every(p => p.left || !p.online || p.blitz.i >= p.blitz.qs.length)) this.endBlitz();
  }
  endBlitz() { this.running = []; this.sequential ? this.nextBlitz() : this.set('blitzEnd', RULES.ms.blitzEnd); }

  // 2. a 3. kolo
  beginTurns() {
    const n = Math.max(this.solo ? 1 : 2, this.active.length);
    this.turns = RULES.turns[this.length][this.round][n];
    const per = this.round === 2 || this.turns > 10 ? 2 : 1;
    const cats = this.bank.pick(10), left = Math.max(per, Math.ceil(this.turns / cats.length)); // pri malom počte tém má každá viac otázok
    this.topics = cats.map(cat => ({ cat, left }));
    this.order = this.active.map(p => p.id); this.turn = -1; this.nextTurn();
  }
  nextTurn() {
    this.q = null;
    for (;;) {
      this.turn++;
      if (this.turn >= this.turns) return this.endRound();
      this.cur = this.order[this.turn % this.order.length];
      if (!this.player(this.cur).left) break;
    }
    const others = this.active.map(p => p.id).filter(id => id !== this.cur);
    const lap = Math.floor(this.turn / this.order.length);
    this.chooser = this.round === 3 ? others[lap % others.length] ?? null : this.cur;
    this.topic = null; this.stake = 0;
    if (!this.chooser) { // sólo hra: v 3. kole určí tému žreb
      const free = this.topics.map((x, i) => x.left ? i : -1).filter(i => i >= 0);
      return this.chooseTopic(free[rand(free.length)]);
    }
    this.set('topic', RULES.ms.topic);
  }
  chooseTopic(i) {
    const t = this.topics[i]; if (!t || !t.left) return 'Táto téma je už vyčerpaná.';
    t.left--; this.topic = t.cat; this.set('stake', RULES.ms.stake);
  }
  chooseStake(v) {
    if (!RULES.stakes[this.round].includes(v)) return 'Neplatný vklad.';
    this.stake = v; this.q = this.draw(this.topic); this.set('question', this.questionMs);
  }
  answer(v) {
    const p = this.player(this.cur), ok = v === this.q.ok;
    this.q.pick = Number.isInteger(v) && v >= 0 && v < 4 ? v : null;
    this.q.right = ok; p.asked++; if (ok) p.correct++;
    p.score += ok ? this.stake : -this.stake;
    this.set('reveal', RULES.ms.reveal);
  }
  endRound() { if (this.round >= 3) return this.finish(); this.round++; this.set('intro', RULES.ms.intro); }
  finish() { this.set('final'); }

  // ── Čas a boti; volať približne 5× za sekundu. Vráti true, ak sa stav zmenil. ──
  tick() {
    const before = this.rev, t = this.now();
    if (!['lobby', 'ready', 'final'].includes(this.phase)) {
      this.bots(t);
      const actor = this.player({ topic: this.chooser, stake: this.cur, question: this.cur }[this.phase]);
      if (actor && !actor.bot && !actor.online && this.deadline - t > RULES.offlineMs) { this.deadline = t + RULES.offlineMs; this.rev++; }
      if (actor?.left) this.deadline = t;
      if (t >= this.deadline) this.timeout();
    }
    return this.rev !== before;
  }
  timeout() {
    switch (this.phase) {
      case 'intro': return this.round === 1 ? this.beginBlitz() : this.beginTurns();
      case 'blitz': return this.endBlitz();
      case 'blitzEnd': return this.endRound();
      case 'topic': { const free = this.topics.map((x, i) => x.left ? i : -1).filter(i => i >= 0); return this.chooseTopic(free[rand(free.length)]); }
      case 'stake': return this.chooseStake(RULES.stakes[this.round][0]);
      case 'question': return this.answer(null);
      case 'reveal': return this.nextTurn();
    }
  }
  bots(t) {
    const guess = (p, q) => Math.random() < BOTS[p.bot] ? q.ok : (q.ok + 1 + rand(3)) % 4;
    if (this.phase === 'blitz') {
      for (const id of [...this.running]) {
        const p = this.player(id), b = p?.blitz;
        if (!p?.bot || !b || b.i >= b.qs.length) continue;
        if (!b.botAt) b.botAt = t + 2500 + rand(3500);
        else if (t >= b.botAt) { b.botAt = 0; this.blitzAnswer(p, b.i, guess(p, b.qs[b.i])); if (this.phase !== 'blitz') return; }
      }
      return;
    }
    const p = this.player({ topic: this.chooser, stake: this.cur, question: this.cur }[this.phase]);
    if (!p?.bot) return;
    if (!this.botAt) { this.botAt = t + (this.phase === 'question' ? 2500 + rand(4000) : 1400 + rand(1200)); return; }
    if (t < this.botAt) return;
    if (this.phase === 'topic') return this.timeout();
    if (this.phase === 'stake') { const s = RULES.stakes[this.round], d = Math.round(BOTS[p.bot] * 4) - 1 + rand(2); return this.chooseStake(s[Math.min(s.length - 1, d)]); }
    this.answer(guess(p, this.q));
  }

  // Kto má práve ovládanie (na hru na jednom zariadení)
  actor() { return { ready: this.cur, blitz: this.running?.[0], topic: this.chooser, stake: this.cur, question: this.cur, reveal: this.cur }[this.phase] || this.hostId; }

  // ── Pohľad pre hráča. Správnu odpoveď prezradí až po zodpovedaní. ──
  view(id) {
    const me = this.player(id), T = c => { const { name, subject } = this.bank.cats[c]; return subject ? { name, p: subject } : { name }; }, v = {
      code: this.code, phase: this.phase, round: this.round, length: this.length, src: this.src, host: this.hostId, me: id, seq: this.sequential,
      left: this.deadline ? Math.max(0, this.deadline - this.now()) : 0, total: this.total,
      players: this.players.map(p => ({ id: p.id, name: p.name, color: p.color, bot: p.bot, online: p.online, gone: p.left, score: p.score, correct: p.correct, asked: p.asked,
        res: p.blitz && this.round === 1 ? p.blitz.res : undefined, bonus: p.blitz?.bonus })),
    };
    if (['ready', 'topic', 'stake', 'question', 'reveal'].includes(this.phase)) v.cur = this.cur;
    if (this.phase === 'blitz') {
      v.running = this.running;
      const b = this.running.includes(id) && me?.blitz;
      if (b) { v.n = b.i; v.last = b.last; if (b.i < b.qs.length) { const { cat, text, opts } = b.qs[b.i]; v.q = { cat: T(cat), text, opts }; } }
    }
    if (['topic', 'stake', 'question', 'reveal'].includes(this.phase)) {
      Object.assign(v, { chooser: this.chooser, turn: this.turn + 1, turns: this.turns, stakes: RULES.stakes[this.round], stake: this.stake,
        topics: this.topics.map(t => ({ ...T(t.cat), left: t.left })), topic: this.topic === null ? null : T(this.topic) });
      if (this.q) {
        v.q = { cat: T(this.q.cat), text: this.q.text, opts: this.q.opts };
        if (this.phase === 'reveal') Object.assign(v.q, { ok: this.q.ok, pick: this.q.pick, right: this.q.right });
      }
    }
    return v;
  }
}

export const cleanName = s => String(s ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
export const ranking = players => [...players].sort((a, b) => a.gone - b.gone || b.score - a.score || b.correct - a.correct);
