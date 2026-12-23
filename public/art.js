// Obrazy hry: busty hráčov, ikony tém, úvodný obraz, svetlá a konfety.
// Pôvodné rendery sú vo Figme, tu sú ich zmenšené výrezy (priečinok img).
export const face = (i, bot) => `<span class="av" style="--c:var(--c${i});--on:var(--on${i})"><img src="img/p${bot ? 5 : i}.webp" alt="" width="460" height="460" draggable="false"></span>`;
export const HERO = '<img class="hero" src="img/hero.webp" width="1536" height="1024" alt="Dve sochy hláv proti sebe, modrá a červená, medzi nimi svieti pohár" fetchpriority="high">';

const ORDER = ['Zemepis', 'Slovensko', 'Dejiny', 'Literatúra', 'Film a seriály', 'Hudba', 'Šport', 'Veda a technika', 'Príroda', 'Ľudské telo a zdravie', 'Slová a jazyk', 'Umenie a architektúra', 'Mytológia a náboženstvo', 'Jedlo a nápoje', 'Vesmír', 'Osobnosti', 'Matematika a logika', 'pohár'];
// Druhý hárok: kategórie 18 až 27 a dve rezervné ikony.
const ORDER2 = ['Zvieratá', 'Dom a záhrada', 'Doprava a autá', 'Počítače a internet', 'Hry a hračky', 'Rozprávky a komiksy', 'Značky a firmy', 'Sviatky a tradície', 'Cestovanie a pamiatky', 'Cudzie jazyky', 'Peniaze', 'Stroje'];
export const icon = name => {
  const k = ORDER2.indexOf(name), i = Math.max(0, k < 0 ? ORDER.indexOf(name) : k);
  return `<i class="ob${k < 0 ? '' : ' ob2'}" style="background-position:${i % 6 * 20}% ${Math.floor(i / 6) * (k < 0 ? 50 : 100)}%" aria-hidden="true"></i>`;
};
export const preload = () => ['ikony', 'ikony2', 'p0', 'p1', 'p2', 'p3', 'p4', 'p5'].forEach(n => { new Image().src = `img/${n}.webp`; });

const svg = (d, c = 'ic') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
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
  const cols = ['#ffc94d', '#ffe9b0', '#c98b1d', '#f7f1e4', getComputedStyle(document.documentElement).getPropertyValue('--glow').trim() || '#ffc94d'];
  const bits = Array.from({ length: n }, (_, i) => { const a = Math.random() * 6.28, v = 200 + Math.random() * 520; return { x: rain ? Math.random() * W : W / 2, y: rain ? -20 - Math.random() * H * .8 : H * .55, vx: rain ? Math.random() * 80 - 40 : Math.cos(a) * v, vy: rain ? 160 + Math.random() * 160 : Math.sin(a) * v - 260, s: 7 + Math.random() * 12, r: a, w: Math.random() * 8 - 4, c: cols[i % 5], t: i % 3 }; });
  const life = rain ? 5200 : 1500, t0 = performance.now(); let last = t0;
  (function draw(now) {
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000)), left = 1 - (now - t0) / life; last = now; g.clearRect(0, 0, W, H);
    if (left <= 0) return cv.remove();
    g.globalAlpha = Math.min(1, left * 3);
    for (const b of bits) { b.vy += (rain ? 40 : 900) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.beginPath(); b.t === 0 ? g.rect(-b.s / 2, -b.s / 2, b.s, b.s) : b.t === 1 ? g.arc(0, 0, b.s / 2, 0, 6.3) : g.arc(0, 0, b.s * .8, 0, 3.15); g.fill(); g.restore(); }
    requestAnimationFrame(draw);
  })(t0);
}
// Svetlo v štúdiu: prefarbí sa a presunie nad hráča na ťahu. Prechod rieši CSS.
export function light(color, x = 50) {
  const r = document.documentElement.style; r.setProperty('--glow', color); r.setProperty('--gx', `${x}%`);
}
