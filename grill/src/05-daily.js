// Размер поля и уровень дня
function size() {
  const kid = isKid(lv),
    W = Math.min(innerWidth, 520) - 28,
    H = innerHeight - (innerHeight > 700 ? 333 : 273) - (school ? 68 : 0),
    n = s.length,
    two = Math.ceil(n / 2),
    root = document.documentElement;
  // В детском режиме картинка одна и крупная: выбираем раскладку в один или два столбца, где она больше
  const one = Math.min(W * 0.27, H / n - 84, 104),
    pair = Math.min(((W - 12) / 2) * 0.3, H / two - 84, 104),
    tall = one >= pair;
  root.classList.toggle('kid', kid);
  root.classList.toggle('tall', kid && tall);
  root.style.setProperty(
    '--f',
    (kid ? Math.max(32, one, pair) : Math.max(school ? 23 : 30, Math.min(((W - 12) / 2) * 0.306, (H / two - 70) / 2, 70))) + 'px',
  );
}
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dayName = () => new Date().toLocaleDateString('ru', { day: 'numeric', month: 'long' });
const ALIKE = __ALIKE__;
// Уровень дня: случайность зависит только от даты, поэтому расклад у всех одинаковый
function makeDaily(day) {
  let x = [...day].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const old = Math.random;
  Math.random = () => {
    x = (x + 0x6d2b79f5) | 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const shuf = a => {
    for (let i = a.length; i-- > 1;) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  try {
    let best = null,
      bw = 0;
    for (let n = 0; n < 400; n++) {
      const K = [],
        it = [];
      for (const k of shuf([...Array(day < '2026-12-31' ? 24 : NAMES.length).keys()]))
        if (K.length < 9 && !ALIKE.some(p => p.includes(k + 1) && p.some(x => K.includes(x)))) K.push(k + 1);
      for (let i = 0; i < 14; i++) it.push(K[i % 9], K[i % 9], K[i % 9]);
      shuf(it);
      const hole = shuf([...Array(18).keys()]).slice(0, 3),
        q = [...Array(6)].map((_, g) => [[0, 1, 2].map(i => (hole.includes(g * 3 + i) ? 0 : it.pop()))]),
        o = shuf([0, 1, 2, 3, 4, 5]);
      let g = 0;
      while (it.length) q[o[g++ % 6]].push([0, 0, 0].map(() => it.pop() || 0));
      if (q.some(x => x.some(triple) || !x[0].some(Boolean))) continue;
      let w = 0;
      for (let i = 0; i < 40; i++) if (playout(q)) w++;
      if (w > bw) {
        bw = w;
        best = q;
      }
      if (w >= 26) break;
    }
    return best;
  } finally {
    Math.random = old;
  }
}
function daily() {
  const d = today();
  if (daily.d !== d) {
    LEVELS[DAILY] = makeDaily(d);
    daily.d = d;
    daily.sent = 0;
  }
}
