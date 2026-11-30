// Fêtes chinoises : décor, défi et récompense exclusive pendant chaque fête.
// Dates du calendrier lunaire converties en dates grégoriennes.
const DATES = {
  nouvelan: { 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13' },
  bateaux: { 2026: '2026-06-19', 2027: '2027-06-09', 2028: '2028-05-28', 2029: '2029-06-16' },
  lune: { 2026: '2026-09-25', 2027: '2027-09-15', 2028: '2028-10-03', 2029: '2029-09-22' },
};

export const FETES = [
  { id: 'nouvelan', hz: '春节', py: 'Chun1 jie2', fr: 'Nouvel An chinois', avatar: 'petards', before: 3, after: 15,
    wish: '新年快乐', wishPy: 'xin1 nian2|kuai4 le4', wishFr: 'Bonne année !',
    text: 'La plus grande fête de Chine : on colle des sentences rouges sur les portes, on allume des pétards et on offre des enveloppes rouges (红包).' },
  { id: 'bateaux', hz: '端午节', py: 'Duan1 wu3 jie2', fr: 'Fête des Bateaux-dragons', avatar: 'bateau', before: 3, after: 4,
    wish: '端午安康', wishPy: 'Duan1 wu3|an1 kang1', wishFr: 'Bonne fête des Bateaux-dragons !',
    text: 'Des courses de longs bateaux à tête de dragon et des zongzi (粽子), des boulettes de riz gluant enveloppées dans des feuilles de bambou.' },
  { id: 'lune', hz: '中秋节', py: 'Zhong1 qiu1 jie2', fr: 'Fête de la Lune', avatar: 'lanternes', before: 3, after: 4,
    wish: '中秋快乐', wishPy: 'Zhong1 qiu1|kuai4 le4', wishFr: 'Bonne fête de la Lune !',
    text: 'Les familles se réunissent pour admirer la pleine lune en partageant des gâteaux de lune (月饼).' },
];

const DAY = 86400000;
const dayOf = s => Math.floor(Date.parse(s + 'T00:00:00Z') / DAY);

// Fête en cours (ou null). « now » permet de tester une date précise.
export function currentFete(now = new Date()) {
  const t = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / DAY);
  const forced = (() => { try { return new URLSearchParams(location.search).get('fete'); } catch { return null; } })();
  for (const f of FETES) {
    if (forced === f.id) return { ...f, year: 'test' };
    for (const [year, date] of Object.entries(DATES[f.id])) {
      const d = dayOf(date);
      if (t >= d - f.before && t <= d + f.after) return { ...f, year };
    }
  }
  return null;
}

// Prochaine fête (pour l'annoncer)
export function nextFete(now = new Date()) {
  const t = Math.floor(now.getTime() / DAY);
  let best = null;
  for (const f of FETES) {
    for (const [year, date] of Object.entries(DATES[f.id])) {
      const d = dayOf(date);
      if (d > t && (!best || d < best.day)) best = { ...f, year, day: d, date };
    }
  }
  return best ? { ...best, inDays: best.day - t } : null;
}
