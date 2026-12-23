import { Bank, Game, RULES, MAX_PLAYERS, ranking, cleanName } from './engine.js';
import { PREDMETY, ROCNIKY, predmety, vybrane, subor, vyber, popis } from './skola.js';
import { SFX, music, on } from './sound.js';
import { face, icon, HERO, UI, confetti, light, preload } from './art.js';

const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const eur = n => `${n < 0 ? '−' : ''}${Math.abs(n)}\u00a0€`;
const plural = (n, a, b, c) => `${n} ${n === 1 ? a : n > 1 && n < 5 ? b : c}`;
const store = (kind, k, v) => { try { const s = window[kind]; if (v === undefined) return s.getItem(k); v === null ? s.removeItem(k) : s.setItem(k, v); } catch { return null; } };
const params = new URLSearchParams(location.search);

let S = null;            // posledný stav hry
let end = 0;             // koniec odpočtu podľa hodín tohto zariadenia
let link = null;         // spojenie: online (Net) alebo lokálne (Local)
let online = null;       // je k dispozícii herný server?
let screen = 'home', sent = null, streak = 0, record = null;

on.fx = store('localStorage', 'duel-zvuk') !== '0'; on.music = store('localStorage', 'duel-hudba') !== '0';

// ── Displej ──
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
const banks = {}; const file = (f, p = null) => (banks[f] ??= fetch(f).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => new Bank(d, p, p ? f : '')).catch(e => { delete banks[f]; throw e; }));
const loadBank = src => src ? Promise.all(vybrane(src).map(p => file(subor(src.r, p), p))).then(b => Bank.join(b)) : file('questions.json');
class Local {
  constructor(bank, src, names, bots, level, length) {
    const g = this.g = new Game(bank, { src, sequential: names.length > 1, solo: true });
    names.forEach((n, i) => g.addPlayer({ id: 'p' + i, name: n }));
    g.length = length;
    for (let i = 0; i < bots; i++) g.act('p0', { k: 'bot', v: level });
    this.err = g.act('p0', { k: 'start' });
    this.timer = setInterval(() => { g.tick(); if (g.rev !== this.rev) this.push(); }, 100); this.push();
  }
  who() { const a = this.g.player(this.g.actor()); return a && !a.bot ? a.id : this.g.players.find(p => !p.bot).id; }
  push() { this.rev = this.g.rev; receive(this.g.view(this.who())); }
  act(a) { if (a.k === 'again') { this.g.act(this.g.hostId, a); this.g.act(this.g.hostId, { k: 'start' }); } else { const e = this.g.act(this.who(), a) || (a.k === 'next' && this.g.act(this.g.hostId, a)); if (e) toast(e); } this.push(); }
  wake() {}
  leave() { this.stop(); } stop() { clearInterval(this.timer); }
}

function receive(s) {
  const old = S; S = s; end = performance.now() + s.left; screen = 'game';
  const key = s => s && [s.phase, s.round, s.turn, s.n].join();
  if (key(old) !== key(s)) sent = null;
  const seat = id => { const n = s.players.length, i = s.players.findIndex(p => p.id === id); return n < 2 || i < 0 ? 0 : i / (n - 1) * 1.4 - .7; }; // strana, z ktorej zvuk zaznie
  if (s.phase === 'lobby' && old?.phase === 'lobby' && s.players.length > old.players.length) SFX.join();
  if (old?.phase !== s.phase || (s.phase === 'ready' && old.cur !== s.cur)) {
    if (s.phase === 'intro') { SFX.round(s.round); if (s.round === 1) streak = 0; }
    if (s.phase === 'ready') SFX.turn(seat(s.cur));
    if (s.phase === 'topic') SFX.turn(seat(s.chooser));
    if (s.phase === 'stake') SFX.pick();
    if (s.phase === 'question') SFX.chip(Math.max(0, s.stakes.indexOf(s.stake)));
    if (s.phase === 'blitzEnd') SFX.recap();
    if (s.phase === 'reveal') {
      if (s.q.right) { streak++; SFX.ok(streak - 1); if (s.cur === s.me) confetti(20 + s.stake / 2); } else { streak = 0; SFX.no(); }
      if (s.cur === s.me) navigator.vibrate?.(s.q.right ? 40 : [60, 50, 60]);
    }
    if (s.phase === 'final') {
      SFX.win(); confetti(140, true); record = null;
      if (s.players.length === 1) { const k = `duel-rekord-${s.length}${s.src ? `-${s.src.r}-${s.src.p.join('.')}` : ''}`, had = store('localStorage', k), now = s.players[0].score; record = { had: had === null ? null : +had, fresh: had === null || now > +had }; if (record.fresh) store('localStorage', k, String(now)); }
    }
    if (s.phase !== 'lobby') window.scrollTo(0, 0);
  }
  if (s.phase === 'blitz' && old?.phase === 'blitz' && s.n > old.n && s.last) { if (s.last.ok) SFX.ok(streak++); else { streak = 0; SFX.no(); } }
  music(s.phase === 'blitz' && s.q ? 'blitz' : s.phase === 'question' ? 'think' : null);
  render(key(old) !== key(s)); awake();
}
function quit(msg) { music(null); shown = {}; link?.stop(); link = null; S = null; screen = 'home'; $('#net').hidden = true; if (location.search) history.replaceState(null, '', location.pathname); home(); if (msg) toast(msg); }

// ── Obrazovky ──
const draft = { name: store('localStorage', 'duel-meno') || '', code: (params.get('hra') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), names: null, bots: 0, level: 'stredny', length: 'klasik', src: null };
const seg = (k, val, opts) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-seg="${k}" data-v="${v}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;
const LEN = [['klasik', 'Klasická'], ['kratka', 'Krátka']], LEVEL = [['lahky', 'Ľahký'], ['stredny', 'Stredný'], ['tazky', 'Ťažký']];

// Výber otázok: všeobecné, alebo ročník a predmety základnej školy.
const chip = (v, on, t, ic) => `<button type="button" data-src="predmet" data-v="${v}" aria-pressed="${on}">${ic ? icon(ic) : ''}<span>${t}</span></button>`;
const source = v => `<div class="src"><div><label>Otázky</label>${seg('src', v ? 'skola' : 'vseobecne', [['vseobecne', 'Všeobecné'], ['skola', 'Základná škola']]).replaceAll('data-seg="src"', 'data-src="druh"')}</div>
  ${v ? `<div><label>Ročník</label>${seg('src', v.r, ROCNIKY.map(r => [r, `${r}.`])).replaceAll('data-seg="src"', 'data-src="rocnik"')}</div>
  <div><label>Predmety</label><div class="chips" role="group">${chip('', !v.p.length, 'Všetky')}${predmety(v.r).map(p => chip(p, v.p.includes(p), PREDMETY[p].nazov, PREDMETY[p].ikona)).join('')}</div></div>` : ''}</div>`;
function change(v, k, x) {
  if (k === 'druh') return x === 'skola' ? v || { r: 5, p: [] } : null;
  if (k === 'rocnik') return vyber({ r: +x, p: v.p.filter(p => predmety(+x).includes(p)) });
  return vyber({ r: v.r, p: !x ? [] : v.p.includes(x) ? v.p.filter(p => p !== x) : [...v.p, x] });
}
const many = () => S.src && vybrane(S.src).length > 1;
const ico = t => icon(t.p ? PREDMETY[t.p].ikona : t.name);
const label = t => `${t.p && many() ? `<small>${PREDMETY[t.p].kratko || PREDMETY[t.p].nazov}</small>` : ''}${esc(t.name)}`;

function home() {
  screen = 'home'; light('var(--l)');
  const saved = JSON.parse(store('localStorage', 'duel-hra') || 'null');
  const panel = `<div class="wrap">
  <div><h1>Vedomostný duel</h1><p class="sub">Všeobecné otázky aj učivo základnej školy podľa ročníkov a predmetov. Hrajte sami alebo až piati.</p></div>
  ${online ? `<div><label for="name">Vaše meno</label><input id="name" maxlength="16" autocomplete="nickname" placeholder="Napríklad Jana" value="${esc(draft.name)}"></div>
  ${draft.code ? '' : '<button class="main" data-do="create">Založiť hru cez internet</button>'}
  <form class="join" data-form="join"><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Kód hry" placeholder="Kód od súpera" value="${esc(draft.code)}"><button class="${draft.code ? 'main' : ''}">Pridať sa</button></form>
  ${draft.code ? '<button data-do="create">Založiť vlastnú hru</button>' : ''}
  ${saved && saved.code !== draft.code ? `<button data-do="back">Vrátiť sa do hry ${esc(saved.code)}</button>` : ''}` : ''}
  <button class="${online ? 'line' : 'main'}" data-do="setup">Hrať na tomto zariadení</button>
  ${online === false ? '<p class="note">Táto ukážka beží bez herného servera. Hrať môžete sami, viacerí na jednom zariadení alebo proti počítaču.</p>' : ''}
  <button class="link" data-do="rules">Ako sa hrá</button></div>`;
  const old = app.querySelector('.home .panel'); // ilustráciu neprekresľujeme, aby sa jej nástup neopakoval
  if (old) old.innerHTML = panel; else app.innerHTML = `<div class="home"><div class="art">${HERO}</div><div class="panel">${panel}</div></div>`;
}
function setup() {
  screen = 'setup'; light('var(--l)'); draft.names ??= [draft.name || 'Hráč 1'];
  const n = draft.names.length, max = MAX_PLAYERS - n; draft.bots = Math.min(max, draft.bots);
  app.innerHTML = `<div class="panel"><div class="wrap"><h1>Kto hrá?</h1>
  <div class="names">${draft.names.map((name, i) => `<div>${face(i)}<input id="n${i}" data-name="${i}" maxlength="16" aria-label="Meno hráča ${i + 1}" value="${esc(name)}">${n > 1 ? `<button class="x" data-do="del" data-i="${i}" aria-label="Odobrať hráča ${i + 1}">×</button>` : ''}</div>`).join('')}
  ${max ? '<button class="line" data-do="addName">Pridať hráča</button>' : ''}</div>
  ${max ? `<div class="opt"><button class="switch" role="switch" aria-checked="${draft.bots > 0}" data-do="bots"><span>Hrať aj proti počítaču<small>Nepovinné</small></span><i></i></button>
  ${draft.bots ? `<div><label>Počet súperov</label>${seg('bots', draft.bots, Array.from({ length: max }, (_, i) => [i + 1, i + 1]))}</div><div><label>Úroveň</label>${seg('level', draft.level, LEVEL)}</div>` : ''}</div>` : ''}
  ${source(draft.src)}
  <div><label>Dĺžka hry</label>${seg('length', draft.length, LEN)}</div>
  <button class="main" data-do="local">${n + draft.bots === 1 ? 'Hrať sám na skóre' : 'Začať hru'}</button><button class="link" data-do="home">Späť</button></div></div>`;
}
const P = id => S.players.find(p => p.id === id) || {};
const mine = () => S.host === S.me || link instanceof Local;

const actor = () => ({ topic: S.chooser, stake: S.cur, question: S.cur, reveal: S.cur, ready: S.cur })[S.phase] || (S.phase === 'blitz' ? (S.running.includes(S.me) ? S.me : S.running.length === 1 ? S.running[0] : null) : null);
function table() {
  const act = actor(), pips = ['blitz', 'blitzEnd', 'ready'].includes(S.phase), n = S.players.length;
  return `<div class="table n${n} ${act ? 'has' : ''}">${S.players.map((p, i) => `<div class="pl ${act === p.id ? 'on' : ''} ${p.gone || !p.online ? 'off' : ''} ${n > 1 && i >= n / 2 ? 'flip' : ''}" style="--c:var(--c${p.color});--on:var(--on${p.color})">${face(p.color, p.bot)}<div><span class="n">${esc(p.name)}</span><span class="s" data-p="${p.id}">${eur(p.score)}</span></div>${pips ? `<span class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${p.res?.[i] === undefined ? '' : p.res[i] ? 'y' : 'z'}"></i>`).join('')}</span>` : ''}</div>`).join('')}</div>`;
}
const timer = () => '<div class="time" role="timer" aria-label="Zostávajúci čas"><i></i></div>';
const question = q => `<div class="q"><span>${ico(q.cat)}<b>${label(q.cat)}</b></span><h2>${esc(q.text)}</h2></div>`;
const snd = () => `<button class="ib" data-do="music" aria-pressed="${on.music}" aria-label="Hudba" title="Hudba">${UI.music(on.music)}</button><button class="ib" data-do="sound" aria-pressed="${on.fx}" aria-label="Zvuky" title="Zvuky">${UI.sound(on.fx)}</button>`;
const foot = () => `<div class="foot">${snd()}<button data-do="rules">Pravidlá</button><button data-do="leave">Odísť z hry</button></div>`;
const stage = html => `${table()}<div class="stage" style="--c:var(--glow)"><div class="wrap">${html}</div></div>${foot()}`;
const big = html => `${S.phase === 'final' ? '' : table()}<div class="big"><div class="wrap">${html}</div></div>${foot()}`;

const VIEW = {
  lobby() {
    const url = `${location.origin}${location.pathname}?hra=${S.code}`, free = MAX_PLAYERS - S.players.length, h = mine();
    return `<div class="wrap lobby"><div class="ticket"><div>Kód hry<b>${[...S.code].map(x => `<i>${x}</i>`).join('')}</b></div><img src="qr.svg?c=${S.code}" alt="QR kód na pripojenie do hry"><div class="row"><button data-do="share" data-url="${esc(url)}">Poslať pozvánku</button></div></div>
    <ul class="seats">${S.players.map(p => `<li class="${p.online ? '' : 'off'}">${face(p.color, p.bot)}<strong>${esc(p.name)}</strong><small>${p.bot ? 'počítač' : !p.online ? 'odpojený' : p.id === S.host ? 'zakladateľ' : p.id === S.me ? 'to ste vy' : 'pripravený'}</small>${h && p.id !== S.me ? `<button class="x" data-do="kick" data-i="${p.id}" aria-label="Odobrať hráča ${esc(p.name)}">×</button>` : ''}</li>`).join('')}${free ? `<li class="free">${plural(free, 'voľné miesto', 'voľné miesta', 'voľných miest')}</li>` : ''}</ul>
    ${h ? `${free ? `<button class="line" data-do="bot">Pridať počítačového súpera (nepovinné)</button>` : ''}${source(S.src)}<div><label>Dĺžka hry</label>${seg('len', S.length, LEN)}</div>
    <button class="main" data-do="start" ${S.players.length < 2 ? 'disabled' : ''}>${S.players.length < 2 ? 'Čaká sa na súpera' : 'Začať hru'}</button>` : `<p class="chosen"><small>Otázky</small>${esc(popis(S.src))}</p><p class="ask">Čaká sa, kým ${esc(P(S.host).name)} spustí hru</p>`}</div>${foot()}`;
  },
  intro: () => { const solo = S.players.length === 1; return big(`<b class="num">${S.round}</b><div><h1>${['', 'Minútovka', 'Vlastná téma', solo ? 'Téma zo žrebu' : 'Tému vyberá súper'][S.round]}</h1><p>${['', 'Desať otázok, 60 sekúnd, 30 € za každú správnu odpoveď.', 'Vyberiete si tému a vklad. Chyba vklad odpočíta.', `${solo ? 'Tému určí žreb' : 'Tému vám určí súper'}, vklad až do 200 € je na vás.`][S.round]}</p></div>`); },
  ready: () => big(`<div><p>Na rade je</p><h1>${esc(P(S.cur).name)}</h1><p>Máte 60 sekúnd na desať otázok.</p></div><button class="main" data-do="go">Môžeme začať</button>`),
  blitz() {
    if (!S.running.includes(S.me)) return stage(`<div class="meta"><span>Hrá ${S.running.map(i => esc(P(i).name)).join(', ')}</span><span class="sec"></span></div>${timer()}<p class="ask">Čakajte na svoj rad</p>`);
    const last = S.last ? `<p class="last ${S.last.ok ? 'y' : 'z'}">${S.last.ok ? `${UI.yes}Správne` : `${UI.no}Správne bolo: ${esc(S.last.text)}`}</p>` : '';
    return stage(`<div class="meta"><span>${S.q ? `Otázka ${S.n + 1} z 10` : 'Hotovo'}</span><span class="sec"></span></div>${timer()}${S.q ? question(S.q) + opts(true) : '<p class="ask">Máte hotovo. Čakáme na ostatných.</p>'}${last}`);
  },
  blitzEnd() {
    return stage(`<h2 class="ask">Po 1. kole</h2><ol class="rank">${S.players.map(p => `<li>${face(p.color, p.bot)}<span>${esc(p.name)}<small>${plural((p.res || []).filter(Boolean).length, 'správna odpoveď', 'správne odpovede', 'správnych odpovedí')}${p.bonus ? ', prémia 100 €' : ''}</small></span><b>${eur(p.score)}</b></li>`).join('')}</ol>`);
  },
  topic() {
    const my = S.chooser === S.me, other = S.chooser !== S.cur;
    const ask = my ? other ? `Vyberte tému pre hráča ${esc(P(S.cur).name)}` : `${S.seq ? esc(P(S.cur).name) + ', vyberte' : 'Vyberte'} si tému` : other ? `${esc(P(S.chooser).name)} vyberá tému pre ${S.cur === S.me ? 'vás' : esc(P(S.cur).name)}` : `${esc(P(S.cur).name)} si vyberá tému`;
    return stage(`${meta()}${timer()}<h2 class="ask">${ask}</h2><div class="topics" style="--k:${S.topics.length > 5 ? Math.ceil(S.topics.length / 2) : S.topics.length}">${S.topics.map((t, i) => `<button data-do="topic" data-i="${i}" class="${t.left ? '' : 'gone'}" ${my && t.left ? '' : 'disabled'}>${ico(t)}<span>${label(t)}</span><em aria-label="zostáva otázok: ${t.left}">${t.left > 4 ? t.left : '<i></i>'.repeat(t.left)}</em></button>`).join('')}</div>`);
  },
  stake() {
    const my = S.cur === S.me;
    return stage(`${meta()}${timer()}<div class="pick">${ico(S.topic)}<h2 class="ask">${label(S.topic)}</h2></div><p class="how">${my ? `${S.seq ? esc(P(S.cur).name) + ', koľko' : 'Koľko'} vsadíte?` : `${esc(P(S.cur).name)} volí vklad`}</p><div class="stakes" style="--c:var(--c${P(S.cur).color});--on:var(--on${P(S.cur).color})">${S.stakes.map(v => `<button data-do="stake" data-i="${v}" ${my ? '' : 'disabled'}>${v}<small>€</small></button>`).join('')}</div>`);
  },
  question: () => stage(`${meta(`Vklad ${eur(S.stake)}`)}${timer()}${question(S.q)}${opts(S.cur === S.me)}${S.cur === S.me ? '' : `<p class="last">Odpovedá ${esc(P(S.cur).name)}</p>`}`),
  reveal: () => stage(`${meta(`Vklad ${eur(S.stake)}`)}${question(S.q)}${opts(false)}<div class="out"><p class="gain ${S.q.right ? 'y pop' : 'z shake'}">${S.q.right ? '+' : '−'}${S.stake} €</p>${S.cur === S.me || mine() ? '<button data-do="next">Ďalej</button>' : ''}</div>${S.q.pick === null ? '<p class="last">Čas vypršal bez odpovede</p>' : ''}`),
  final() {
    const r = ranking(S.players), a = r[0], tie = r.filter(p => !p.gone && p.score === a.score && p.correct === a.correct);
    const solo = S.players.length === 1;
    return big(`<div class="champ">${tie.map(p => face(p.color, p.bot)).join('')}${icon('pohár')}</div><h1>${solo ? eur(a.score) : tie.length > 1 ? 'Nerozhodne' : `Vyhráva ${esc(a.name)}`}</h1>${solo ? `<p>${record?.fresh ? record.had === null ? 'Váš prvý rekord je zapísaný' : `Nový osobný rekord, predtým ${eur(record.had)}` : `Váš rekord je ${eur(record?.had ?? a.score)}`}</p>` : ''}<ol class="rank">${r.map(p => `<li>${face(p.color, p.bot)}<span>${esc(p.name)}<small>${p.gone ? 'odišiel z hry' : `správne ${p.correct} z ${p.asked}`}</small></span><b>${eur(p.score)}</b></li>`).join('')}</ol>${mine() ? '<button class="main" data-do="again">Hrať znova</button>' : `<p>Novú hru môže spustiť ${esc(P(S.host).name)}.</p>`}`);
  },
};
const meta = x => `<div class="meta"><span>${S.round}. kolo, otázka ${S.turn} z ${S.turns}${x ? ` · ${x}` : ''}</span><span class="sec"></span></div>`;
function opts(on) { // on: hráč smie odpovedať
  return `<div class="opts">${S.q.opts.map((o, i) => { let c = ''; let m = ''; if (S.q.ok !== undefined) { c = i === S.q.ok ? 'ok' : i === S.q.pick ? 'no' : 'rest'; m = c === 'ok' ? UI.yes : c === 'no' ? UI.no : ''; } else if (sent === i) c = 'sel'; return `<button data-do="answer" data-i="${i}" data-l="${'ABCD'[i]}" class="${c}" ${on && sent === null ? '' : 'disabled'}><span>${esc(o)}</span>${m}</button>`; }).join('')}</div>`;
}
let lastHtml = '', shown = {};
function render(fresh) {
  if (!S) return;
  const html = VIEW[S.phase](), a = P(S.phase === 'final' ? ranking(S.players)[0].id : actor()), i = S.players.indexOf(a);
  light(i >= 0 ? `var(--l${a.color})` : 'var(--l)', i >= 0 && S.phase !== 'final' ? (i + .5) / S.players.length * 100 : 50);
  if (html !== lastHtml || !app.querySelector('.foot')) {
    const f = document.activeElement?.dataset?.do, fi = document.activeElement?.dataset?.i;
    app.innerHTML = lastHtml = html; app.classList.toggle('fresh', !!fresh);
    if (!fresh && f) app.querySelector(`[data-do="${f}"]${fi ? `[data-i="${CSS.escape(fi)}"]` : ''}`)?.focus({ preventScroll: true });
    for (const p of S.players) { const from = shown[p.id] ?? p.score; shown[p.id] = p.score; if (from !== p.score) roll(p.id, from, p.score); }
  }
  clock();
}
function roll(id, from, to) { // konto sa dopočíta k novej sume
  const t0 = performance.now(), step = now => {
    const el = app.querySelector(`.s[data-p="${CSS.escape(id)}"]`), k = Math.min(1, Math.max(0, now - t0) / 600); if (!el || shown[id] !== to) return;
    el.textContent = eur(k === 1 ? to : Math.round((from + (to - from) * (1 - (1 - k) ** 3)) / 5) * 5); if (k < 1) requestAnimationFrame(step);
  }; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) step(t0);
}
let lastSec;
function clock() {
  if (!S?.total) return;
  const left = Math.max(0, end - performance.now()), s = Math.ceil(left / 1000), bar = app.querySelector('.time');
  if (bar) { bar.firstElementChild.style.transform = `scaleX(${left / S.total})`; bar.parentElement.classList.toggle('low', s <= 5); }
  const sec = app.querySelector('.sec'); if (sec) sec.textContent = s;
  if (s !== lastSec) { lastSec = s; if (bar && s <= 5 && s > 0 && ((S.phase === 'question' && S.cur === S.me) || (S.phase === 'blitz' && S.q))) SFX.tick(s); }
}
setInterval(clock, 100);

// ── Ovládanie ──
const token = () => { const b = new Uint8Array(18); crypto.getRandomValues(b); return [...b].map(x => x.toString(16).padStart(2, '0')).join(''); };
function connect(hello, tok = token()) { link?.stop(); lastHtml = ''; link = new Net(hello, tok); }
function named() { const n = cleanName($('#name')?.value); if (!n) { toast('Najprv zadajte svoje meno.'); $('#name')?.focus(); return null; } draft.name = n; store('localStorage', 'duel-meno', n); return n; }
function answer(i) { if (sent !== null || !S?.q || S.q.ok !== undefined) return; if (S.phase === 'question' && S.cur !== S.me) return; if (!['question', 'blitz'].includes(S.phase) || !(i < S.q.opts.length)) return; sent = i; if (S.phase === 'question') SFX.lock(); const n = S.n; render(); link.act({ k: 'answer', n, v: i }); }
const DO = {
  create() { const name = named(); if (name) connect({ t: 'create', name }); },
  back() { const s = JSON.parse(store('localStorage', 'duel-hra') || 'null'); if (s) connect({ t: 'join', code: s.code, resume: true }, s.token); },
  setup, home, rules: () => $('#rules').showModal(),
  addName() { draft.names.push(`Hráč ${draft.names.length + 1}`); setup(); const i = $(`#n${draft.names.length - 1}`); i.focus(); i.select(); },
  bots() { draft.bots = draft.bots ? 0 : 1; setup(); $('.switch').focus(); },
  del(i) { draft.names.splice(i, 1); setup(); },
  async local(_, b) {
    const names = draft.names.map((n, i) => cleanName(n) || `Hráč ${i + 1}`); b.disabled = true; b.textContent = 'Načítavam otázky…';
    try { const src = draft.src, bank = await loadBank(src); if (screen !== 'setup') return; lastHtml = ''; link = new Local(bank, src, names, draft.bots, draft.level, draft.length); }
    catch { setup(); toast('Otázky sa nepodarilo načítať. Skúste to znova.'); }
  },
  async share(_, b) {
    const url = b.dataset.url;
    try { if (navigator.share) return await navigator.share({ title: 'Vedomostný duel', text: `Poď si zahrať vedomostný duel. Kód hry: ${S.code}`, url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Odkaz je skopírovaný, pošlite ho súperom.'); } catch { toast(url); }
  },
  bot: () => link.act({ k: 'bot', v: 'stredny' }), kick: i => link.act({ k: 'kick', id: i }), start: () => link.act({ k: 'start' }), again: () => link.act({ k: 'again' }), go: () => link.act({ k: 'go' }), next: () => link.act({ k: 'next' }),
  topic: i => link.act({ k: 'topic', v: +i }), stake: i => link.act({ k: 'stake', v: +i }), answer: i => answer(+i),
  sound() { on.fx = !on.fx; store('localStorage', 'duel-zvuk', on.fx ? '1' : '0'); render(); SFX.join(); },
  music() { on.music = !on.music; store('localStorage', 'duel-hudba', on.music ? '1' : '0'); render(); music(S?.phase === 'blitz' && S.q ? 'blitz' : S?.phase === 'question' ? 'think' : null); },
  leave(_, b) { if (b.dataset.sure || S.phase === 'final' || S.phase === 'lobby') { link.leave(); quit(); } else { b.dataset.sure = 1; b.textContent = 'Naozaj odísť?'; b.classList.add('sure'); } },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (!['answer', 'topic', 'stake', 'sound', 'local', 'start', 'next', 'go'].includes(b.dataset.do)) SFX.tap();
  if (b.dataset.seg) { const { seg: k, v } = b.dataset; if (k === 'len') return link.act({ k: 'length', v }); draft[k] = k === 'bots' ? +v : v; return setup(); }
  if (b.dataset.src) { const { src: k, v } = b.dataset, next = change(S ? S.src : draft.src, k, v); if (S) return link.act({ k: 'otazky', v: next }); draft.src = next; setup(); return $(`[data-src="${k}"][data-v="${v}"]`)?.focus({ preventScroll: true }); }
  DO[b.dataset.do]?.(b.dataset.i, b);
});
document.addEventListener('submit', e => { if (e.target.dataset.form !== 'join') return; e.preventDefault(); const name = named(), code = $('#code').value.trim().toUpperCase(); if (!name) return; if (!/^[A-Z]{4}$/.test(code)) return toast('Kód hry má štyri písmená.'); connect({ t: 'join', code, name }); });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.name) draft.names[t.dataset.name] = t.value; if (t.id === 'name') draft.name = t.value; if (t.id === 'code') draft.code = '', t.value = t.value.replace(/[^a-z]/gi, ''); });
document.addEventListener('keydown', e => { if (!S || e.ctrlKey || e.metaKey || e.altKey || $('#rules').open) return; const i = 'abcd'.indexOf(e.key.toLowerCase()), j = '1234'.indexOf(e.key); if (e.key.length === 1 && (i >= 0 || j >= 0)) answer(Math.max(i, j)); });
for (const ev of ['visibilitychange', 'online', 'pageshow']) (ev === 'visibilitychange' ? document : window).addEventListener(ev, () => { if (document.visibilityState === 'visible') { link?.wake(); awake(); } });

// ── Štart ──
home(); preload();
(async () => {
  try { const c = new AbortController(); setTimeout(() => c.abort(), 70000); const r = await fetch('health', { cache: 'no-store', signal: c.signal }); online = r.ok && (await r.json()).app === 'duel'; } catch { online = false; }
  const s = JSON.parse(store('sessionStorage', 'duel-hra') || 'null');
  if (online && s && (!draft.code || draft.code === s.code)) return connect({ t: 'join', code: s.code, resume: true }, s.token);
  if (screen === 'home' && !link) home();
})();
