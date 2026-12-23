// Základná škola: predmety, ročníky, v ktorých sa vyučujú, a ikona. Zdieľa server, prehliadač aj nástroj na tvorbu otázok.
// Výber otázok: null = všeobecné otázky, { r: ročník, p: [predmety] } = škola; prázdne p znamená všetky predmety ročníka.
export const PREDMETY = {
  sjl: { nazov: 'Slovenský jazyk', kratko: 'Slovenčina', od: 1, do: 9, ikona: 'Slová a jazyk' },
  mat: { nazov: 'Matematika', od: 1, do: 9, ikona: 'Matematika a logika' },
  anj: { nazov: 'Anglický jazyk', kratko: 'Angličtina', od: 3, do: 9, ikona: 'Slová a jazyk' },
  pvo: { nazov: 'Prvouka', od: 1, do: 2, ikona: 'Príroda' },
  pda: { nazov: 'Prírodoveda', od: 3, do: 4, ikona: 'Príroda' },
  vla: { nazov: 'Vlastiveda', od: 3, do: 4, ikona: 'Slovensko' },
  bio: { nazov: 'Biológia', od: 5, do: 9, ikona: 'Príroda' },
  geo: { nazov: 'Geografia', od: 5, do: 9, ikona: 'Zemepis' },
  dej: { nazov: 'Dejepis', od: 5, do: 9, ikona: 'Dejiny' },
  fyz: { nazov: 'Fyzika', od: 6, do: 9, ikona: 'Vesmír' },
  che: { nazov: 'Chémia', od: 7, do: 9, ikona: 'Veda a technika' },
  obn: { nazov: 'Občianska náuka', kratko: 'Občianska', od: 6, do: 9, ikona: 'Osobnosti' },
  inf: { nazov: 'Informatika', od: 3, do: 8, ikona: 'Veda a technika' },
  etv: { nazov: 'Etická výchova', kratko: 'Etická', od: 1, do: 9, ikona: 'Osobnosti', vychova: true },
  nab: { nazov: 'Náboženská výchova', kratko: 'Náboženská', od: 1, do: 9, ikona: 'Literatúra', vychova: true },
  hud: { nazov: 'Hudobná výchova', kratko: 'Hudobná', od: 1, do: 8, ikona: 'Hudba', vychova: true },
  vyt: { nazov: 'Výtvarná výchova', kratko: 'Výtvarná', od: 1, do: 9, ikona: 'Umenie a architektúra', vychova: true },
  tev: { nazov: 'Telesná výchova', kratko: 'Telesná', od: 1, do: 9, ikona: 'Šport', vychova: true },
  pvc: { nazov: 'Pracovné vyučovanie', kratko: 'Pracovné', od: 3, do: 4, ikona: 'Veda a technika', vychova: true },
  thd: { nazov: 'Technika', od: 5, do: 9, ikona: 'Veda a technika', vychova: true },
};
export const ROCNIKY = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const predmety = r => Object.keys(PREDMETY).filter(p => PREDMETY[p].od <= r && r <= PREDMETY[p].do);
export const vybrane = v => v.p.length ? v.p : predmety(v.r);
export const subor = (r, p) => `skola/${r}-${p}.json`;

// Overí a zjednotí výber. Neplatný výber vráti undefined.
export function vyber(v) {
  if (v === null) return null;
  if (!v || !ROCNIKY.includes(v.r) || !Array.isArray(v.p) || v.p.length > 20) return;
  const all = predmety(v.r); if (v.p.some(p => !all.includes(p))) return;
  const p = all.filter(x => v.p.includes(x));
  return { r: v.r, p: p.length === all.length ? [] : p };
}
export const popis = v => !v ? 'Všeobecné otázky' : `${v.r}. ročník, ${v.p.length ? v.p.map(p => PREDMETY[p].nazov).join(', ') : 'všetky predmety'}`;
