// Kresby: postavy z profilu, úvodná ilustrácia, ikony tém a konfety.
const INK = '#241032', C = 'var(--c)';
const HEAD = 'M26 100V82C15 76 12 62 12 47 12 25 27 11 47 11c17 0 25 9 26.500 21 .5 4-.7 6 .5 9l8.500 12.500c1.500 2.500 0 4.500-4 5l.8 4.500-3 2.800 2.200 3-2.600 3.700C77 79 74 84 66 84h-7v5c13 2 21 5 25 11z';
const HAIR = [
  'M12 48C6 20 26 5 49 6c17 1 27 9 26 26-9 1-15-3-21-5-1 9-5 13-11 15-2-6-9-5-9 3 1 9-3 15-7 20-9-2-14-9-15-17z',
  'M8 90C2 50 4 5 46 4c21 0 31 12 30 32-10 2-18 2-27 1 1 20-1 38-3 53z',
  'M13 50C7 40 8 30 14 26 12 16 21 8 29 11 33 2 45 1 50 7c7-5 18-1 19 6 8 1 10 11 5 17-8 3-14 0-19-1-2 9-6 12-11 13-3-6-9-4-9 3 0 8-3 13-7 17-8 0-13-6-15-12z',
  'M12 48C7 22 26 6 48 7c16 0 26 9 26 24-14 1-24-3-29-8-3 14-15 27-28 36-3-3-5-7-5-11zM4 22a13 13 0 1 1 22-9A13 13 0 0 1 4 22z',
  'M13 46c1 8-1 14 3 20 8 0 13-6 14-13V40zM10 40C9 17 26 4 46 4c17 0 27 10 28 24l19 3c3 5-1 8-7 8H48z'];
const EXTRA = [``,
  `<circle cx="63" cy="43" r="8.500" fill="none" stroke="${INK}" stroke-width="3"/><path d="M54 42H34" stroke="#fff" stroke-width="3"/>`,
  `<path d="M36 62c4 9 12 12 22 10l13-6 3 8c1 8-6 12-15 11-14-1-22-10-23-23z" fill="${INK}"/>`,
  `<circle cx="40" cy="68" r="4.500" fill="${C}"/>`,
  `<path d="M46 4c17 0 27 10 28 24H45z" fill="${C}" opacity=".55"/>`];
export function face(i, bot) {
  const body = bot
    ? `<path d="M50 16V6" stroke="${INK}" stroke-width="5"/><circle cx="50" cy="7" r="6" fill="${INK}"/><rect x="16" y="17" width="66" height="58" rx="16" fill="#fff"/><path d="M42 75h22v12H42z" fill="${INK}"/><path d="M16 100c2-10 14-14 36-14s33 4 35 14z" fill="#fff"/><path d="M38 30h48v22H38a11 11 0 0 1 0-22z" fill="${INK}"/><circle cx="54" cy="41" r="5" fill="${C}"/><circle cx="72" cy="41" r="5" fill="${C}"/><path d="M52 64h22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
    : `<path d="${HEAD}" fill="#fff"/><path d="${HAIR[i]}" fill="${INK}"/>${EXTRA[i]}<circle cx="64" cy="43" r="3.200" fill="${INK}"/><path d="M69 71h7" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>`;
  return `<span class="av" style="--c:var(--c${i})"><svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg></span>`;
}

// Dva profily proti sebe; priestor medzi nimi tvorí pohár.
const PROFILE = 'V96C70 60 178 62 204 124c8 20 4 42-2 62-4 14-2 24 6 38l54 84c8 14 2 24-22 28 6 12 6 20-4 28 10 8 10 18-2 28 12 12 14 34-2 48-14 12-40 12-66 16-10 40-22 84-66 124H0z';
const CUP = 'M190 120H450L474 400 560 582H80L166 400z';
export const HERO = `<svg class="hero" viewBox="0 0 640 640" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Dva profily oproti sebe, priestor medzi nimi tvorí pohár">
<path d="M-600-600h1840v1840H-600z" fill="${INK}"/>
<g class="cup"><path d="${CUP}" fill="#ffc93c"/><path d="M180 104h280v26H180z" fill="#fff"/><path d="M40 556h560v26H40z" fill="#fff"/>
<path d="M285 214c0-50 72-50 72 0 0 32-37 32-37 62" fill="none" stroke="${INK}" stroke-width="23" stroke-linecap="round"/><circle cx="320" cy="316" r="15" fill="${INK}"/></g>
<g class="fl"><path d="M-600 60H0${PROFILE}" fill="var(--c0)"/><path d="M-600 579H320.500V1240h-920z M-600 60H1V580h-601z" fill="var(--c0)"/><path d="M-600 30h600C80 6 196 30 206 126 150 146 120 120 96 116c-4 60-40 104-96 130h-600z" fill="${INK}"/><path d="M136 214a30 30 0 0 0 60 0z" fill="#fff"/><circle cx="176" cy="223" r="11" fill="${INK}"/></g>
<g transform="translate(640) scale(-1 1)"><g class="fl"><path d="M-600 60H0${PROFILE}" fill="var(--c1)"/><path d="M-600 579H320.500V1240h-920z M-600 60H1V580h-601z" fill="var(--c1)"/><path d="M-600 30h600C90 0 206 40 206 150 170 152 140 150 112 148c4 130-20 260-60 350H-600z" fill="${INK}"/><path d="M136 214a30 30 0 0 0 60 0z" fill="#fff"/><circle cx="176" cy="223" r="11" fill="${INK}"/></g></g></svg>`;

const ICON = {
  'Zemepis': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z"/>',
  'Slovensko': '<path d="M12 3v18M8 7h8M6 12h12"/><path d="M5 21c1-3 4-3 7-1 3-2 6-2 7 1"/>',
  'Dejiny': '<path d="M4 21h16M5 9h14L12 3zM7 9v9M12 9v9M17 9v9"/>',
  'Literatúra': '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  'Film a seriály': '<rect x="3" y="9" width="18" height="11" rx="1"/><path d="M3 9l1-5 16-1 1 4M9 4l2 5M15 3.500l2 5.500"/>',
  'Hudba': '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
  'Šport': '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 15v5M8 21h8"/>',
  'Veda a technika': '<path d="M9 3h6M10 3v7L4 20c0 1 1 1 1 1h14s1 0 1-1l-6-10V3M7 16h10"/>',
  'Príroda': '<path d="M5 19C3 9 10 4 20 4c1 11-5 17-13 15M4 21c2-6 6-9 10-11"/>',
  'Ľudské telo a zdravie': '<path d="M12 20C4 14 3 10 4 7c2-4 6-3 8 0 2-3 6-4 8 0 1 3 0 7-8 13zM7 12h3l1.500-3 2 5 1-2H17"/>',
  'Slová a jazyk': '<path d="M3 4h18v13h-9l-5 4v-4H3z"/><path d="M8.500 14 12 7l3.500 7M10 12h4"/>',
  'Umenie a architektúra': '<path d="M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3-1-2 0-3 2-3h3c5-1 3-12-6-12z"/><path d="M8 9v.01M12.500 7v.01M7 14v.01M16.500 10v.01" stroke-width="3"/>',
  'Mytológia a náboženstvo': '<path d="M13 2 5 13h6l-1 9 9-12h-6z"/>',
  'Jedlo a nápoje': '<path d="M7 3v18M4 3v5c0 4 6 4 6 0V3M17 21V3c-4 2-4 9-3 11h3"/>',
  'Vesmír': '<circle cx="12" cy="12" r="5"/><path d="M8 15c-4 3-6 4-6 3-1-2 18-14 20-12 1 1-2 4-6 7"/>',
  'Osobnosti': '<circle cx="12" cy="8" r="4.500"/><path d="M4 21c0-9 16-9 16 0"/>',
  'Matematika a logika': '<path d="M4 7h6M7 4v6M14 7h6M5 15l5 5M10 15l-5 5M14 16h6M14 19.500h6"/>',
};
const svg = (d, c = 'ic') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icon = name => svg(ICON[name] || '<circle cx="12" cy="12" r="8"/>');
export const UI = {
  yes: svg('<path d="M4 13l5 5L20 6"/>', 'mark'), no: svg('<path d="M6 6l12 12M18 6 6 18"/>', 'mark'),
  sound: on => svg(`<path d="M4 9v6h4l5 5V4L8 9z"/>${on ? '<path d="M16.500 9c1.500 2 1.500 4 0 6M19 6c3.500 4 3.500 8 0 12"/>' : '<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}`),
  music: on => svg(`<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>${on ? '' : '<path d="M3 3l18 18"/>'}`),
};

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export function confetti(n, rain) {
  if (calm()) return;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), W = innerWidth, H = innerHeight, k = Math.min(2, devicePixelRatio || 1);
  cv.className = 'confetti'; cv.width = W * k; cv.height = H * k; g.scale(k, k); document.body.append(cv);
  const cols = ['#6aa8ff', '#ff7659', '#ffc93c', '#45cfa0', '#f39ad6', '#fff', INK];
  const bits = Array.from({ length: n }, (_, i) => { const a = Math.random() * 6.28, v = 200 + Math.random() * 520; return { x: rain ? Math.random() * W : W / 2, y: rain ? -20 - Math.random() * H * .8 : H * .55, vx: rain ? Math.random() * 80 - 40 : Math.cos(a) * v, vy: rain ? 160 + Math.random() * 160 : Math.sin(a) * v - 260, s: 7 + Math.random() * 12, r: a, w: Math.random() * 8 - 4, c: cols[i % 7], t: i % 3 }; });
  const life = rain ? 5200 : 1500, t0 = performance.now(); let last = t0;
  (function draw(now) {
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000)), left = 1 - (now - t0) / life; last = now; g.clearRect(0, 0, W, H);
    if (left <= 0) return cv.remove();
    g.globalAlpha = Math.min(1, left * 3);
    for (const b of bits) { b.vy += (rain ? 40 : 900) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.beginPath(); b.t === 0 ? g.rect(-b.s / 2, -b.s / 2, b.s, b.s) : b.t === 1 ? g.arc(0, 0, b.s / 2, 0, 6.3) : g.arc(0, 0, b.s * .8, 0, 3.15); g.fill(); g.restore(); }
    requestAnimationFrame(draw);
  })(t0);
}
// Farba hráča na ťahu sa rozleje po celej obrazovke.
let ground = '';
export function flood(color, x = 50) {
  if (color === ground) return; const first = !ground; ground = color;
  const root = document.documentElement, el = document.getElementById('flood');
  const hex = getComputedStyle(root).getPropertyValue(color.slice(4, -1)).trim(); document.querySelector('meta[name=theme-color]')?.setAttribute('content', hex);
  el.getAnimations().forEach(a => a.finish());
  if (first || calm() || !el.animate) { root.style.background = color; return; }
  el.style.background = color;
  const a = el.animate({ clipPath: [`circle(0 at ${x}% 0)`, `circle(150vmax at ${x}% 0)`] }, { duration: 420, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
  a.onfinish = () => { root.style.background = color; a.cancel(); };
}
