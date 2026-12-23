import { Bank, Game, RULES, MAX_PLAYERS, ranking, cleanName } from './engine.js';

const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const eur = n => `${n < 0 ? '−' : ''}${Math.abs(n)} €`;
const plural = (n, a, b, c) => `${n} ${n === 1 ? a : n > 1 && n < 5 ? b : c}`;
const store = (kind, k, v) => { try { const s = window[kind]; if (v === undefined) return s.getItem(k); v === null ? s.removeItem(k) : s.setItem(k, v); } catch { return null; } };
const params = new URLSearchParams(location.search);

let S = null;            // posledný stav hry
let end = 0;             // koniec odpočtu podľa hodín tohto zariadenia
let link = null;         // spojenie: online (Net) alebo lokálne (Local)
let online = null;       // je k dispozícii herný server?
let screen = 'home', sent = null, sound = store('localStorage', 'duel-zvuk') !== '0';

// ── Postavičky ──
const SKIN = ['#f3c7a5', '#d99b6c', '#f7d6bd', '#8f5a3c', '#ecb48c'], HAIR = ['#3a1a12', '#1d1412', '#c4622d', '#17100e', '#e2b857'];
function face(i, bot) {
  const c = `var(--c${i})`, s = SKIN[i], h = HAIR[i];
  if (bot) return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 100c2-20 16-27 38-27s36 7 38 27z" fill="${c}"/><path d="M50 14V6" stroke="#fff" stroke-width="4"/><circle cx="50" cy="6" r="5" fill="${c}"/><rect x="22" y="14" width="56" height="52" rx="14" fill="#e9e3e5"/><rect x="29" y="26" width="42" height="20" rx="10" fill="#25060f"/><circle cx="43" cy="36" r="5" fill="${c}"/><circle cx="61" cy="36" r="5" fill="${c}"/><path d="M40 56h22" stroke="#25060f" stroke-width="4" stroke-linecap="round"/><path d="M42 66h16v9H42z" fill="#b9aeb2"/></svg>`;
  const back = [``, `<path d="M20 44c-6 40 4 42 10 44h40c8-4 16-6 10-46z" fill="${h}"/>`, ``, `<circle cx="50" cy="30" r="31" fill="${h}"/>`, `<path d="M22 40c-6 22-4 34 2 38h52c8-6 6-20 2-38z" fill="${h}"/>`][i];
  const hair = [
    `<path d="M25 42c-4-26 14-35 30-33 18 1 24 14 20 32-5-10-10-14-17-16-10 6-24 5-33 17z" fill="${h}"/>`,
    `<path d="M24 46C20 18 36 8 52 9c20 1 28 16 24 37-4-12-12-18-26-20-12 1-22 8-26 20z" fill="${h}"/>`,
    `<path d="M26 38c0-6 1-14 6-19l4 5 5-10 6 8 7-10 5 10 8-5 1 9c5 3 6 8 6 13-14-9-34-9-48-1z" fill="${h}"/>`,
    `<path d="M27 38c4-14 40-16 46 0 2-12-6-22-23-22S25 26 27 38z" fill="${h}"/>`,
    `<path d="M24 44c-2-26 14-34 28-34s26 10 24 34c-3-9-6-13-10-16-12 3-22 1-30-3-6 4-10 10-12 19z" fill="${h}"/>`][i];
  const extra = [``, `<path d="M33 47h15v9H36zM55 47h15l-3 9H55zM48 50h7" fill="none" stroke="#25060f" stroke-width="2.6"/>`, `<path d="M36 62c8-6 22-6 29 0-2 12-8 17-14 17s-13-5-15-17z" fill="${h}"/>`, ``, `<circle cx="27" cy="60" r="3.4" fill="#ffd23f"/>`][i];
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${back}<path d="M10 100c2-19 17-25 40-25s38 6 40 25z" fill="${c}"/><path d="M42 66h17v11c-3 6-14 6-17 0z" fill="${s}" /><path d="M27 42c0-18 10-26 24-26s23 9 23 27c0 18-10 31-23 31S27 60 27 42z" fill="${s}"/>${extra}${hair}<circle cx="43" cy="50" r="3" fill="#25060f"/><circle cx="62" cy="50" r="3" fill="#25060f"/><path d="M54 52l4 7h-5" fill="none" stroke="#25060f" stroke-opacity=".45" stroke-width="2"/><path d="M45 66c4 3 9 3 13-1" fill="none" stroke="#25060f" stroke-width="2.8" stroke-linecap="round"/></svg>`;
}
const HERO = `<svg class="hero" viewBox="0 0 640 380" role="img" aria-label="Dvaja súťažiaci sedia oproti sebe pri stole">
<path d="M0 0h640v380H0z" fill="#a30f37"/><path d="M320-900 40 330h560z" fill="#c21f4b"/><path d="M320-900 190 330h260z" fill="#d93a63"/>
<svg x="26" y="66" width="230" height="230">${inner(face(0))}</svg>
<g transform="translate(614 66) scale(-1 1)"><svg width="230" height="230">${inner(face(1))}</svg></g>
<path d="M0 292h640v88H0z" fill="#5c0820"/><path d="M40 268h560l40 34H0z" fill="#ffd23f"/><path d="M0 302h640v12H0z" fill="#d9a514"/>
<g transform="translate(320 176)"><path d="M-62-78H62a14 14 0 0 1 14 14V42a14 14 0 0 1-14 14H18L0 82-18 56h-44a14 14 0 0 1-14-14V-64a14 14 0 0 1 14-14z" fill="#fff"/><text y="38" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="136" fill="#a30f37">?</text></g>
<g font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="25" text-anchor="middle" fill="#25060f"><g transform="translate(142 288)"><ellipse rx="42" ry="13" fill="#fff"/><text y="8">100 €</text></g><g transform="translate(498 288)"><ellipse rx="42" ry="13" fill="#fff"/><text y="8">200 €</text></g></g></svg>`;
function inner(svg) { return svg.replace('<svg viewBox="0 0 100 100" aria-hidden="true">', '<svg viewBox="0 0 100 100">'); }

// ── Zvuk, displej ──
let ac;
function tone(...notes) {
  if (!sound) return;
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    notes.forEach(([f, at, len, type = 'triangle']) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); });
  } catch {}
}
const SFX = { ok: () => tone([660, 0, .14], [990, .1, .22]), no: () => tone([220, 0, .2, 'square'], [165, .14, .3, 'square']), tick: () => tone([880, 0, .05]), go: () => tone([440, 0, .12], [554, .12, .12], [660, .24, .28]), win: () => tone([523, 0, .15], [659, .15, .15], [784, .3, .15], [1047, .45, .5]) };
let lock; async function awake() { try { if (S && S.phase !== 'lobby' && !lock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => (lock = null)); } } catch {} }

let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }

// ── Spojenie so serverom ──
class Net {
  constructor(hello, token) { this.hello = hello; this.token = token; this.tries = 0; this.open(); this.beat = setInterval(() => this.raw({ t: 'ping' }), 15000); }
  open() {
    clearTimeout(this.timer);
    const ws = this.ws = new WebSocket(new URL('ws', location.href.split(/[?#]/)[0]).href.replace(/^http/, 'ws'));
    const slow = setTimeout(() => ws.readyState !== 1 && ws.close(), 10000);
    ws.onopen = () => { clearTimeout(slow); this.raw({ ...this.hello, token: this.token }); };
    ws.onmessage = e => {
      const m = JSON.parse(e.data); this.seen = Date.now();
      if (m.t === 'state') {
        this.tries = 0; $('#net').hidden = true;
        this.hello = { t: 'join', code: m.s.code, resume: true };
        const save = JSON.stringify({ code: m.s.code, token: this.token }); store('sessionStorage', 'duel-hra', save); store('localStorage', 'duel-hra', save);
        if (!m.s.players.some(p => p.id === m.s.me)) { forget(); return quit('Zakladateľ vás z hry odobral.'); }
        receive(m.s);
      } else if (m.t === 'err') { if (m.gone) { forget(); quit(m.m); } else { sent = null; toast(m.m); if (S) render(); } }
    };
    ws.onclose = e => {
      clearTimeout(slow); if (this.dead || ws !== this.ws) return;
      if (e.code === 4000) return quit('Hra je otvorená v inom okne.');
      $('#net').hidden = false; this.timer = setTimeout(() => this.open(), Math.min(8000, 500 * 2 ** this.tries++));
    };
  }
  raw(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  act(a) { this.raw({ t: 'act', a }); }
  wake() { if (this.ws.readyState > 1) { this.tries = 0; this.open(); } else if (Date.now() - (this.seen || 0) > 40000) this.ws.close(); }
  leave() { this.raw({ t: 'leave' }); forget(); this.stop(); }
  stop() { this.dead = true; clearInterval(this.beat); clearTimeout(this.timer); this.ws.close(); $('#net').hidden = true; }
}
const forget = () => { store('sessionStorage', 'duel-hra', null); store('localStorage', 'duel-hra', null); };

// ── Hra na jednom zariadení: jadro beží priamo v prehliadači ──
let bankP; const loadBank = () => (bankP ??= fetch('questions.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => new Bank(d)).catch(e => { bankP = null; throw e; }));
class Local {
  constructor(bank, names, bots, level, length) {
    const g = this.g = new Game(bank, { sequential: names.length > 1 });
    names.forEach((n, i) => g.addPlayer({ id: 'p' + i, name: n }));
    g.length = length;
    for (let i = 0; i < bots; i++) g.act('p0', { k: 'bot', v: level });
    this.err = g.act('p0', { k: 'start' });
    this.timer = setInterval(() => { g.tick(); if (g.rev !== this.rev) this.push(); }, 100); this.push();
  }
  who() { const a = this.g.player(this.g.actor()); return a && !a.bot ? a.id : this.g.players.find(p => !p.bot).id; }
  push() { this.rev = this.g.rev; receive(this.g.view(this.who())); }
  act(a) { if (a.k === 'again') { this.g.act(this.g.hostId, a); this.g.act(this.g.hostId, { k: 'start' }); } else { const e = this.g.act(this.who(), a) || (a.k === 'next' && this.g.act(this.g.hostId, a)); if (e) toast(e); } this.push(); }
  wake() {} leave() { this.stop(); } stop() { clearInterval(this.timer); }
}

function receive(s) {
  const old = S; S = s; end = performance.now() + s.left; screen = 'game';
  const key = s => s && [s.phase, s.round, s.turn, s.n].join();
  if (key(old) !== key(s)) sent = null;
  if (old?.phase !== s.phase) {
    if (s.phase === 'intro') SFX.go();
    if (s.phase === 'reveal') { s.q.right ? SFX.ok() : SFX.no(); if (s.cur === s.me) navigator.vibrate?.(s.q.right ? 40 : [60, 50, 60]); }
    if (s.phase === 'final') SFX.win();
    if (s.phase !== 'lobby') window.scrollTo(0, 0);
  }
  if (s.phase === 'blitz' && old?.phase === 'blitz' && s.n > old.n && s.last) s.last.ok ? SFX.ok() : SFX.no();
  render(key(old) !== key(s)); awake();
}
function quit(msg) { link?.stop(); link = null; S = null; screen = 'home'; $('#net').hidden = true; if (location.search) history.replaceState(null, '', location.pathname); home(); if (msg) toast(msg); }

// ── Obrazovky ──
const draft = { name: store('localStorage', 'duel-meno') || '', code: (params.get('hra') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), names: null, bots: 1, level: 'stredny', length: 'klasik' };
const seg = (k, val, opts) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-seg="${k}" data-v="${v}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;
const LEN = [['klasik', 'Klasická'], ['kratka', 'Krátka']], LEVEL = [['lahky', 'Ľahký'], ['stredny', 'Stredný'], ['tazky', 'Ťažký']];

function home() {
  screen = 'home';
  const saved = JSON.parse(store('localStorage', 'duel-hra') || 'null');
  app.innerHTML = `<div class="home"><div class="art">${HERO}</div><div class="panel"><div class="wrap">
  <div><h1>Vedomostný duel</h1><p class="sub">Kvíz pre 2 až 5 hráčov, 17 tém, takmer 13 000 otázok</p></div>
  ${online ? `<div><label for="name">Vaše meno</label><input id="name" maxlength="16" autocomplete="nickname" placeholder="Napríklad Jana" value="${esc(draft.name)}"></div>
  ${draft.code ? '' : '<button class="main" data-do="create">Založiť hru cez internet</button>'}
  <form class="join" data-form="join"><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Kód hry" placeholder="Kód od súpera" value="${esc(draft.code)}"><button class="${draft.code ? 'main' : ''}">Pridať sa</button></form>
  ${draft.code ? '<button data-do="create">Založiť vlastnú hru</button>' : ''}
  ${saved && saved.code !== draft.code ? `<button data-do="back">Vrátiť sa do hry ${esc(saved.code)}</button>` : ''}<hr class="or">` : ''}
  <button class="${online ? '' : 'main'}" data-do="setup">Hrať na tomto zariadení</button>
  ${online === false ? '<p class="note">Táto ukážka beží bez herného servera. Hrať môžete proti počítaču alebo viacerí na jednom zariadení. Hra cez internet sa zapne po nasadení servera.</p>' : ''}
  <button class="link" data-do="rules">Ako sa hrá</button></div></div></div>`;
}
function setup() {
  screen = 'setup'; draft.names ??= [draft.name || 'Hráč 1'];
  const max = MAX_PLAYERS - draft.names.length, min = draft.names.length > 1 ? 0 : 1; draft.bots = Math.max(min, Math.min(max, draft.bots));
  app.innerHTML = `<div class="panel"><div class="wrap"><h1 style="font-size:40px">Hra na tomto zariadení</h1>
  <div class="names"><label>Hráči</label>${draft.names.map((n, i) => `<div><input id="n${i}" data-name="${i}" maxlength="16" aria-label="Meno hráča ${i + 1}" value="${esc(n)}">${draft.names.length > 1 ? `<button data-do="del" data-i="${i}" aria-label="Odobrať hráča ${i + 1}">Odobrať</button>` : ''}</div>`).join('')}
  ${draft.names.length < MAX_PLAYERS ? '<button data-do="addName">Pridať hráča</button>' : ''}</div>
  ${max ? `<div><label>Súperi riadení počítačom</label>${seg('bots', draft.bots, Array.from({ length: max - min + 1 }, (_, i) => [i + min, i + min]))}</div>` : ''}
  ${draft.bots ? `<div><label>Úroveň počítača</label>${seg('level', draft.level, LEVEL)}</div>` : ''}
  <div><label>Dĺžka hry</label>${seg('length', draft.length, LEN)}</div>
  <button class="main" data-do="local">Začať hru</button><button class="link" data-do="home">Späť</button></div></div>`;
}
const P = id => S.players.find(p => p.id === id) || {};
const mine = () => S.host === S.me || link instanceof Local;

function table() {
  const act = { topic: S.chooser, stake: S.cur, question: S.cur, reveal: S.cur, ready: S.cur }[S.phase], pips = S.phase === 'blitz' || S.phase === 'blitzEnd' || S.phase === 'ready';
  return `<div class="table ${S.players.length === 2 ? 'duo' : ''}">${S.players.map(p => `<div class="pl ${act === p.id ? 'on' : ''} ${p.gone || !p.online ? 'off' : act && act !== p.id ? 'dim' : ''}">${face(p.color, p.bot)}<span class="n">${esc(p.name)}</span><span class="s">${eur(p.score)}</span>${pips ? `<span class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${p.res?.[i] === undefined ? '' : p.res[i] ? 'y' : 'z'}"></i>`).join('')}</span>` : ''}</div>`).join('')}</div>`;
}
const timer = () => '<div class="time" role="timer" aria-label="Zostávajúci čas"><i></i></div>';
const question = q => `<div class="q"><span>${esc(q.cat)}</span><h2>${esc(q.text)}</h2></div>`;
const foot = () => `<div class="foot"><button data-do="sound">${sound ? 'Vypnúť zvuk' : 'Zapnúť zvuk'}</button><button data-do="rules">Pravidlá</button><button data-do="leave">Odísť z hry</button></div>`;
const stage = html => `${table()}<div class="stage"><div class="wrap">${html}</div></div>${foot()}`;
const big = html => `${S.phase === 'final' ? '' : table()}<div class="big"><div class="wrap">${html}</div></div>${foot()}`;

const VIEW = {
  lobby() {
    const url = `${location.origin}${location.pathname}?hra=${S.code}`, free = MAX_PLAYERS - S.players.length, h = mine();
    return `<div class="wrap lobby"><div class="ticket"><div>Kód hry<b>${S.code}</b></div><img src="qr.svg?c=${S.code}" alt="QR kód na pripojenie do hry"><div class="row"><button data-do="share" data-url="${esc(url)}">Poslať pozvánku</button></div></div>
    <ul class="seats">${S.players.map(p => `<li class="${p.online ? '' : 'off'}">${face(p.color, p.bot)}<strong>${esc(p.name)}</strong><small>${p.bot ? 'počítač' : !p.online ? 'odpojený' : p.id === S.host ? 'zakladateľ' : p.id === S.me ? 'to ste vy' : 'pripravený'}</small>${h && p.id !== S.me ? `<button class="x" data-do="kick" data-i="${p.id}" aria-label="Odobrať hráča ${esc(p.name)}">×</button>` : ''}</li>`).join('')}${free ? `<li class="free">${plural(free, 'voľné miesto', 'voľné miesta', 'voľných miest')}</li>` : ''}</ul>
    ${h ? `${free ? `<div class="row"><button data-do="bot">Pridať počítač</button></div>` : ''}<div><label>Dĺžka hry</label>${seg('len', S.length, LEN)}</div>
    <button class="main" data-do="start" ${S.players.length < 2 ? 'disabled style="opacity:.5"' : ''}>${S.players.length < 2 ? 'Čaká sa na súpera' : 'Začať hru'}</button>` : `<p class="ask">Čaká sa, kým ${esc(P(S.host).name)} spustí hru</p>`}</div><div class="foot"><button data-do="rules">Pravidlá</button><button data-do="leave">Odísť z hry</button></div>`;
  },
  intro: () => big([, ['Minútovka', `Desať otázok, 60 sekúnd, 30 € za každú správnu odpoveď.`], ['Vlastná téma', 'Vyberiete si tému a vklad. Chyba vklad odpočíta.'], ['Tému vyberá súper', 'Súper vám určí tému, vklad až do 200 € je na vás.']].at(S.round).map((t, i) => i ? `<p>${t}</p>` : `<p>${S.round}. kolo</p><h1>${t}</h1>`).join('')),
  ready: () => big(`<p>Na rade je</p><h1>${esc(P(S.cur).name)}</h1><p>Máte 60 sekúnd na desať otázok.</p><button class="main" data-do="go">Môžeme začať</button>`),
  blitz() {
    if (!S.running.includes(S.me)) return stage(`<div class="meta"><span>Hrá ${S.running.map(i => esc(P(i).name)).join(', ')}</span><span class="sec"></span></div>${timer()}<p class="ask">Čakajte na svoj rad</p>`);
    const last = S.last ? `<p class="last ${S.last.ok ? 'y' : 'z'}">${S.last.ok ? 'Správne!' : `Správne bolo: ${esc(S.last.text)}`}</p>` : '<p class="last"></p>';
    return stage(`<div class="meta"><span>${S.q ? `Otázka ${S.n + 1} z 10` : 'Hotovo'}</span><span class="sec"></span></div>${timer()}${S.q ? question(S.q) + opts(true) : '<p class="ask">Máte hotovo. Čakáme na ostatných.</p>'}${last}`);
  },
  blitzEnd() {
    return stage(`<h2 class="ask">Po 1. kole</h2><ol class="rank">${S.players.map(p => `<li>${face(p.color, p.bot)}<span>${esc(p.name)}<small>${plural((p.res || []).filter(Boolean).length, 'správna odpoveď', 'správne odpovede', 'správnych odpovedí')}${p.bonus ? ', prémia 100 €' : ''}</small></span><b>${eur(p.score)}</b></li>`).join('')}</ol>`);
  },
  topic() {
    const my = S.chooser === S.me, other = S.chooser !== S.cur;
    const ask = my ? other ? `Vyberte tému pre hráča ${esc(P(S.cur).name)}` : `${S.seq ? esc(P(S.cur).name) + ', vyberte' : 'Vyberte'} si tému` : other ? `${esc(P(S.chooser).name)} vyberá tému pre ${S.cur === S.me ? 'vás' : esc(P(S.cur).name)}` : `${esc(P(S.cur).name)} si vyberá tému`;
    return stage(`${meta()}${timer()}<h2 class="ask">${ask}</h2><div class="topics">${S.topics.map((t, i) => `<button data-do="topic" data-i="${i}" class="${t.left ? '' : 'gone'}" ${my && t.left ? '' : 'disabled'}>${esc(t.name)}<em aria-label="zostáva otázok: ${t.left}">${'<i></i>'.repeat(t.left)}</em></button>`).join('')}</div>`);
  },
  stake() {
    const my = S.cur === S.me;
    return stage(`${meta()}${timer()}<h2 class="ask">${esc(S.topic)}</h2><p style="text-align:center">${my ? `${S.seq ? esc(P(S.cur).name) + ', koľko' : 'Koľko'} vsadíte?` : `${esc(P(S.cur).name)} volí vklad`}</p><div class="stakes">${S.stakes.map(v => `<button data-do="stake" data-i="${v}" ${my ? '' : 'disabled'}><span>${v}<small>€</small></span></button>`).join('')}</div>`);
  },
  question: () => stage(`${meta(`Vklad ${eur(S.stake)}`)}${timer()}${question(S.q)}${opts(S.cur === S.me)}${S.cur === S.me ? '' : `<p class="last">Odpovedá ${esc(P(S.cur).name)}</p>`}`),
  reveal: () => stage(`${meta(`Vklad ${eur(S.stake)}`)}${question(S.q)}${opts(false)}<p class="gain ${S.q.right ? 'y pop' : 'z shake'}">${S.q.right ? '+' : '−'}${S.stake} €</p>${S.q.pick === null ? '<p class="last">Čas vypršal bez odpovede</p>' : ''}${S.cur === S.me || mine() ? '<button data-do="next">Ďalej</button>' : ''}`),
  final() {
    const r = ranking(S.players), a = r[0], tie = r.filter(p => !p.gone && p.score === a.score && p.correct === a.correct);
    return big(`<h1>${tie.length > 1 ? 'Nerozhodne' : `Vyhráva ${esc(a.name)}`}</h1><ol class="rank">${r.map(p => `<li>${face(p.color, p.bot)}<span>${esc(p.name)}<small>${p.gone ? 'odišiel z hry' : `správne ${p.correct} z ${p.asked}`}</small></span><b>${eur(p.score)}</b></li>`).join('')}</ol>${mine() ? '<button class="main" data-do="again">Hrať znova</button>' : `<p>Novú hru môže spustiť ${esc(P(S.host).name)}.</p>`}`);
  },
};
const meta = x => `<div class="meta"><span>${S.round}. kolo, otázka ${S.turn} z ${S.turns}${x ? ` · ${x}` : ''}</span><span class="sec"></span></div>`;
function opts(on) {
  return `<div class="opts">${S.q.opts.map((o, i) => { let c = ''; if (S.q.ok !== undefined) c = i === S.q.ok ? 'ok' : i === S.q.pick ? 'no' : 'rest'; else if (sent === i) c = 'sel'; return `<button data-do="answer" data-i="${i}" data-l="${'ABCD'[i]}" class="${c}" ${on && sent === null ? '' : 'disabled'}>${esc(o)}</button>`; }).join('')}</div>`;
}
let lastHtml = '';
function render(fresh) {
  if (!S) return;
  const html = VIEW[S.phase]();
  if (html !== lastHtml || !app.querySelector('.foot')) {
    const f = document.activeElement?.dataset?.do, fi = document.activeElement?.dataset?.i;
    app.innerHTML = lastHtml = html;
    if (!fresh && f) app.querySelector(`[data-do="${f}"]${fi ? `[data-i="${CSS.escape(fi)}"]` : ''}`)?.focus({ preventScroll: true });
  }
  clock();
}
let lastSec;
function clock() {
  if (!S?.total) return;
  const left = Math.max(0, end - performance.now()), s = Math.ceil(left / 1000), bar = app.querySelector('.time');
  if (bar) { bar.firstElementChild.style.transform = `scaleX(${left / S.total})`; bar.classList.toggle('low', s <= 5); }
  const sec = app.querySelector('.sec'); if (sec) sec.textContent = s;
  if (s !== lastSec) { lastSec = s; if (bar && s <= 5 && s > 0 && ((S.phase === 'question' && S.cur === S.me) || (S.phase === 'blitz' && S.q))) SFX.tick(); }
}
setInterval(clock, 100);

// ── Ovládanie ──
const token = () => { const b = new Uint8Array(18); crypto.getRandomValues(b); return [...b].map(x => x.toString(16).padStart(2, '0')).join(''); };
function connect(hello, tok = token()) { link?.stop(); lastHtml = ''; link = new Net(hello, tok); }
function named() { const n = cleanName($('#name')?.value); if (!n) { toast('Najprv zadajte svoje meno.'); $('#name')?.focus(); return null; } draft.name = n; store('localStorage', 'duel-meno', n); return n; }
function answer(i) { if (sent !== null || !S?.q || S.q.ok !== undefined) return; if (S.phase === 'question' && S.cur !== S.me) return; if (!['question', 'blitz'].includes(S.phase) || !(i < S.q.opts.length)) return; sent = i; const n = S.n; render(); link.act({ k: 'answer', n, v: i }); }
const DO = {
  create() { const name = named(); if (name) connect({ t: 'create', name }); },
  back() { const s = JSON.parse(store('localStorage', 'duel-hra') || 'null'); if (s) connect({ t: 'join', code: s.code, resume: true }, s.token); },
  setup, home, rules: () => $('#rules').showModal(),
  addName() { draft.names.push(`Hráč ${draft.names.length + 1}`); setup(); const i = $(`#n${draft.names.length - 1}`); i.focus(); i.select(); },
  del(i) { draft.names.splice(i, 1); setup(); },
  async local(_, b) {
    const names = draft.names.map((n, i) => cleanName(n) || `Hráč ${i + 1}`); b.disabled = true; b.textContent = 'Načítavam otázky…';
    try { const bank = await loadBank(); if (screen !== 'setup') return; lastHtml = ''; link = new Local(bank, names, draft.bots, draft.level, draft.length); }
    catch { b.disabled = false; b.textContent = 'Začať hru'; toast('Otázky sa nepodarilo načítať. Skúste to znova.'); }
  },
  async share(_, b) {
    const url = b.dataset.url;
    try { if (navigator.share) return await navigator.share({ title: 'Vedomostný duel', text: `Poď si zahrať vedomostný duel. Kód hry: ${S.code}`, url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Odkaz je skopírovaný, pošlite ho súperom.'); } catch { toast(url); }
  },
  bot: () => link.act({ k: 'bot', v: 'stredny' }), kick: i => link.act({ k: 'kick', id: i }), start: () => link.act({ k: 'start' }), again: () => link.act({ k: 'again' }), go: () => link.act({ k: 'go' }), next: () => link.act({ k: 'next' }),
  topic: i => link.act({ k: 'topic', v: +i }), stake: i => link.act({ k: 'stake', v: +i }), answer: i => answer(+i),
  sound() { sound = !sound; store('localStorage', 'duel-zvuk', sound ? '1' : '0'); render(); if (sound) SFX.ok(); },
  leave(_, b) { if (b.dataset.sure || S.phase === 'final' || S.phase === 'lobby') { link.leave(); quit(); } else { b.dataset.sure = 1; b.textContent = 'Naozaj odísť?'; b.style.color = '#fff'; } },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.seg) { const { seg: k, v } = b.dataset; if (k === 'len') return link.act({ k: 'length', v }); draft[k] = k === 'bots' ? +v : v; return setup(); }
  DO[b.dataset.do]?.(b.dataset.i, b);
});
document.addEventListener('submit', e => { if (e.target.dataset.form !== 'join') return; e.preventDefault(); const name = named(), code = $('#code').value.trim().toUpperCase(); if (!name) return; if (!/^[A-Z]{4}$/.test(code)) return toast('Kód hry má štyri písmená.'); connect({ t: 'join', code, name }); });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.name) draft.names[t.dataset.name] = t.value; if (t.id === 'name') draft.name = t.value; if (t.id === 'code') draft.code = '', t.value = t.value.replace(/[^a-z]/gi, ''); });
document.addEventListener('keydown', e => { if (!S || e.ctrlKey || e.metaKey || e.altKey || $('#rules').open) return; const i = 'abcd'.indexOf(e.key.toLowerCase()), j = '1234'.indexOf(e.key); if (e.key.length === 1 && (i >= 0 || j >= 0)) answer(Math.max(i, j)); });
for (const ev of ['visibilitychange', 'online', 'pageshow']) (ev === 'visibilitychange' ? document : window).addEventListener(ev, () => { if (document.visibilityState === 'visible') { link?.wake(); awake(); } });

// ── Štart ──
home();
(async () => {
  try { const c = new AbortController(); setTimeout(() => c.abort(), 70000); const r = await fetch('health', { cache: 'no-store', signal: c.signal }); online = r.ok && (await r.json()).app === 'duel'; } catch { online = false; }
  const s = JSON.parse(store('sessionStorage', 'duel-hra') || 'null');
  if (online && s && (!draft.code || draft.code === s.code)) return connect({ t: 'join', code: s.code, resume: true }, s.token);
  if (screen === 'home' && !link) home();
})();
