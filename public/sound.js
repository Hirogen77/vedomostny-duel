// Zvuky a hudba. Všetko sa syntetizuje v prehliadači, žiadne nahrávky.
let ac, bus, wet, band, tune = null;
const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);
export const on = { fx: true, music: true };

export function boot(ctx) { // vlastný kontext sa hodí na testovanie
  ac = ctx || new AC(); tune = null;
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.connect(ac.destination);
  bus = ac.createGain(); bus.gain.value = .85; bus.connect(lim);
  const len = ac.sampleRate * 1.3 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
  const hall = ac.createConvolver(); hall.buffer = ir; wet = ac.createGain(); wet.gain.value = .22; wet.connect(hall).connect(bus);
}
const ready = () => { if (!AC && !ac) return false; if (!ac) boot(); if (ac.state === 'suspended') ac.resume?.().catch(() => {}); return ac.state !== 'suspended' && ac.state !== 'closed'; };
// Prehliadače povolia zvuk až po prvom dotyku.
for (const ev of ['pointerdown', 'keydown']) globalThis.addEventListener?.(ev, () => { try { if (on.fx || on.music) { if (!ac) boot(); if (ac.state !== 'running') ac.resume(); } } catch {} }, { capture: true, passive: true });

function chain(t, d, g, { a = .004, pan = 0, dest = bus, rev = 1 }) {
  const e = ac.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + a + d);
  let o = e; if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; e.connect(p); o = p; }
  o.connect(dest); if (rev) { const s = ac.createGain(); s.gain.value = rev; o.connect(s).connect(wet); }
  return e;
}
function osc(f, at, d, g, x = {}) {
  const t = ac.currentTime + at, o = ac.createOscillator(), e = chain(t, d, g, x), stop = t + d + (x.a || 0) + .05;
  o.type = x.type || 'sine'; o.frequency.setValueAtTime(f, t); if (x.to) o.frequency.exponentialRampToValueAtTime(x.to, t + (x.glide || d)); if (x.det) o.detune.value = x.det;
  if (x.fm) { const m = ac.createOscillator(), k = ac.createGain(); m.frequency.value = f * x.fm[0]; k.gain.setValueAtTime(f * x.fm[1], t); k.gain.exponentialRampToValueAtTime(.01, t + d * .6); m.connect(k).connect(o.frequency); m.start(t); m.stop(stop); }
  if (x.lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = x.q || 2; l.frequency.setValueAtTime(x.lp[0], t); l.frequency.exponentialRampToValueAtTime(x.lp[1], t + d); o.connect(l).connect(e); } else o.connect(e);
  o.start(t); o.stop(stop);
}
let hiss;
function noise(at, d, g, from, to, x = {}) {
  if (hiss?.sampleRate !== ac.sampleRate) { hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const b = hiss.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = hiss; s.loop = true;
  f.type = x.type || 'bandpass'; f.Q.value = x.q || 1; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + d + (x.a || 0));
  s.connect(f).connect(chain(t, d, g, x)); s.start(t, rnd(0, 1)); s.stop(t + d + (x.a || 0) + .05);
}
// Nástroje
const mallet = (m, at = 0, g = .3, x) => { osc(hz(m), at, .42, g, x); osc(hz(m) * 4, at, .09, g * .35, x); };
const bell = (m, at = 0, g = .12, x) => osc(hz(m), at, 1.1, g, { fm: [3.5, 1.6], ...x });
const brass = (m, at, d, g = .09, x) => { for (const det of [-9, 9]) osc(hz(m), at, d, g, { type: 'sawtooth', det, a: .03, lp: [2600, 700], ...x }); };
const kick = (at = 0, g = .6, x) => osc(150, at, .24, g, { to: 44, glide: .11, rev: 0, ...x });
const hat = (at, g = .05, x) => noise(at, .04, g, 9000, 9000, { type: 'highpass', rev: 0, ...x });
const clap = (at, g = .22, x) => [0, .012, .026].forEach(k => noise(at + k, .1, g, 1700, 1300, x));

const play = f => (...a) => { if (!on.fx) return; try { if (ready()) f(...a); } catch {} };
export const SFX = {
  tap: play(() => { osc(520, 0, .07, .4, { to: 780, rev: .2 }); hat(0, .06); }),
  lock: play(() => { kick(0, .7); mallet(67, 0, .32); mallet(74, .05, .26); }),
  pick: play(() => { mallet(64, 0, .24); mallet(71, .07, .24); mallet(76, .14, .2); }),
  chip: play(n => { for (let i = 0; i <= n; i++) bell(86 + i * 2, i * .055, .07); kick(0, .3); }),
  join: play(() => { osc(300, 0, .16, .3, { to: 900 }); mallet(79, .1, .2); bell(91, .16, .05); }),
  turn: play(pan => { noise(0, .3, .28, 350, 3200, { pan, a: .12, q: 1.4 }); mallet(57, .2, .2, { pan }); mallet(64, .27, .2, { pan }); }),
  ok: play((streak = 0) => { const k = Math.min(streak, 6); [72, 76, 79, 84].forEach((m, i) => mallet(m + k, i * .065, .3)); bell(96 + k, .2, .08); noise(.18, .5, .05, 6000, 11000, { type: 'highpass' }); }),
  no: play(() => { kick(0, .5); for (const det of [-22, 18]) osc(208, 0, .5, .34, { type: 'sawtooth', to: 92, det, lp: [1100, 160], q: 6 }); osc(104, .02, .5, .4, { to: 46 }); }),
  tick: play(s => { mallet(74 + (5 - s) * 2, 0, .2); osc(1900, 0, .02, .07, { type: 'square', rev: 0 }); if (s < 4) kick(0, .3 + (3 - s) * .1); }),
  round: play(r => {
    const root = [60, 62, 65][r - 1] || 60;
    noise(0, .1, .16, 500, 6000, { a: .5, q: .8 });
    [0, .16, .32].forEach((t, i) => { kick(t, .4 + i * .1); mallet(root - 12 + i * 5, t, .24); });
    kick(.56, .8); clap(.56); [0, 4, 7, 12].forEach(n => brass(root + n - 12, .56, .85, .06));
    [12, 16, 19, 24].forEach((n, i) => bell(root + n, .62 + i * .08, .07)); noise(.56, 1, .08, 9000, 4000, { type: 'highpass' });
  }),
  recap: play(() => { [67, 71, 74, 79].forEach((m, i) => { mallet(m, i * .09, .22); }); clap(.36, .14); kick(.36, .5); }),
  win: play(() => {
    for (let i = 0; i < 16; i++) noise(i * .055, .06, .02 + i * .008, 1900, 1500); // vírenie bubna
    const go = .95; kick(go, .5); noise(go, 1.6, .07, 10000, 3500, { type: 'highpass' });
    [[0, .3, [60, 64, 67]], [.34, .3, [65, 69, 72]], [.68, .3, [67, 71, 74]], [1.02, 1.6, [60, 67, 72, 76, 84]]].forEach(([t, d, ch]) => { ch.forEach(m => brass(m, go + t, d, .038)); osc(hz(ch[0] - 24), go + t, d, .2, { type: 'triangle' }); kick(go + t, .35); clap(go + t, .08); });
    for (let i = 0; i < 14; i++) bell([84, 88, 91, 96, 100][i % 5], go + 1.1 + i * .085, .05, { pan: Math.sin(i) * .7 });
  }),
};

// ── Hudba pod otázkami: jednoduchý sekvencer v šestnástinách ──
const TUNES = {
  blitz: { bpm: 126, step(i, t, d) {
    const bar = (i >> 4) % 4, root = [45, 41, 48, 43][bar], s = i % 16;
    if (s % 4 === 0) kick(t, .34, d); if (s % 4 === 2) hat(t, .035, d); if (s % 8 === 4) clap(t, .05, d);
    if ([0, 3, 6, 8, 11, 14].includes(s)) osc(hz(root - 12 + (s === 6 || s === 14 ? 12 : 0)), t, .17, .2, { type: 'sawtooth', lp: [900, 180], q: 5, rev: 0, ...d });
    if (s % 2 === 0) osc(hz(root + 24 + [0, 7, 12, 15, 12, 7, 3, 7][s >> 1]), t, .13, .045, { type: 'triangle', pan: s % 4 ? .4 : -.4, ...d });
  } },
  think: { bpm: 92, step(i, t, d) {
    const s = i % 16, bar = (i >> 4) % 2, root = [45, 43][bar];
    if (s === 0 || s === 3 || s === 8 || s === 11) kick(t, s % 8 ? .16 : .26, d);
    if (s % 4 === 2) hat(t, .018, d);
    if (s === 0) osc(hz(root), t, 2.2, .1, { type: 'triangle', a: .2, ...d });
    const m = { 0: 0, 4: 7, 6: 12, 10: 15, 14: 14 }[s]; if (m !== undefined) mallet(root + 24 + m, t, .075, { pan: s % 4 ? .35 : -.35, ...d });
  } },
};
export function music(name) {
  if (!on.music) name = null;
  if ((tune?.name || null) === (name || null)) return;
  if (tune) { clearInterval(tune.timer); const g = tune.bus.gain; try { g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(0, ac.currentTime, .08); } catch {} const b = tune.bus; setTimeout(() => b.disconnect(), 900); tune = null; }
  if (!name || !TUNES[name]) return;
  try {
    ready(); if (!ac) return;
    band = ac.createGain(); band.gain.value = .8; band.connect(bus);
    const me = tune = { name, bus: band, i: 0, at: 0 }, T = TUNES[name], len = 60 / T.bpm / 4, d = { dest: band };
    const pump = () => {
      if (ac.state !== 'running') return;
      if (me.at < ac.currentTime) me.at = ac.currentTime + .06;
      while (me.at < ac.currentTime + .25) { T.step(me.i++, me.at - ac.currentTime, d); me.at += len; }
    };
    me.timer = setInterval(() => { try { pump(); } catch {} }, 70); pump();
  } catch {}
}
export const _test = { TUNES, bus: () => bus };
