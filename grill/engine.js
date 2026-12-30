// Правила игры. Состояние: гриль = список слоёв, слой = 3 места, 0 = пусто.
// Особые места: 100+k — продукт k под крышкой (откроется после любой тройки), 300+k и 200+k — во льду (растает после двух троек, осталась одна).
const locked = v => v > 99, hasLock = l => l.some(locked);
const clone = s => s.map(g => g.map(l => l.slice()));
const triple = l => l[0] && l[0] < 100 && l[0] === l[1] && l[1] === l[2];
const front = g => g[0];
// Убирает пустые верхние слои
const strip = s => { for (const g of s) while (g.length > 1 && !g[0].some(Boolean)) g.shift(); };
// После собранной тройки крышки открываются, лёд тает на шаг. Возвращает изменившиеся места.
function thaw(s) {
  const out = [];
  s.forEach((g, a) => g[0].forEach((v, i) => { if (locked(v)) { g[0][i] = v > 299 ? v - 100 : v % 100; out.push([a, i]); } }));
  return out;
}
// Убирает собранные тройки и открывает следующий слой. Возвращает число троек.
function settle(s) {
  for (let n = 0; ; n++) {
    strip(s);
    const g = s.find(g => triple(g[0]));
    if (!g) return n;
    g[0] = [0, 0, 0];
    thaw(s);
  }
}
const move = (s, a, i, b, j) => { s[b][0][j] = s[a][0][i]; s[a][0][i] = 0; };
const won = s => s.every(g => g.length === 1 && !g[0].some(Boolean));
function visible(s) {
  const c = {};
  s.forEach(g => g[0].forEach(k => { if (k && k < 100) c[k] = (c[k] || 0) + 1; }));
  return c;
}
const empties = s => s.reduce((n, g) => n + g[0].filter(k => !k).length, 0);
// Тупик: нет места, либо не видно тройки и нельзя освободить гриль со скрытым слоем.
function stuck(s) {
  if (won(s)) return false;
  const e = empties(s);
  if (!e || s.every(g => hasLock(g[0]))) return true;
  return !Object.values(visible(s)).some(n => n >= 3) && (e < 3 || !s.some(g => g.length > 1 && !hasLock(g[0])));
}
const pick = a => a[Math.floor(Math.random() * a.length)];
// Одна случайная попытка пройти уровень. Возвращает список ходов или null.
function playout(s0) {
  const s = clone(s0), out = [];
  const go = (a, i, b, j) => { out.push([a, i, b, j]); move(s, a, i, b, j); return settle(s); };
  for (let step = 0; step < 80; step++) {
    if (won(s)) return out;
    if (stuck(s)) return null;
    const c = visible(s), ts = Object.keys(c).map(Number).filter(k => c[k] >= 3);
    if (ts.length) {
      const t = pick(ts), cnt = g => g[0].filter(k => k === t).length;
      const free = s.map((_, i) => i).filter(i => !hasLock(s[i][0])), best = Math.max(...free.map(i => cnt(s[i]))), g = pick(free.filter(i => cnt(s[i]) === best));
      for (let n = 0; n < 12; n++) {
        const hole = s[g][0].indexOf(0);
        if (hole >= 0) {
          const src = [];
          s.forEach((x, a) => { if (a !== g) x[0].forEach((k, i) => { if (k === t) src.push([a, i]); }); });
          if (!src.length) break;
          if (go(...pick(src), g, hole)) break;
        } else {
          const bad = s[g][0].findIndex(k => k !== t), holes = [];
          s.forEach((x, a) => { if (a !== g) x[0].forEach((k, i) => { if (!k) holes.push([a, i]); }); });
          if (!holes.length) return null;
          go(g, bad, ...pick(holes));
        }
      }
    } else {
      const g = pick(s.map((_, i) => i).filter(i => s[i].length > 1 && !hasLock(s[i][0]))), depth = s[g].length;
      while (s[g].length === depth) {
        const i = s[g][0].findIndex(Boolean), holes = [];
        s.forEach((x, a) => { if (a !== g) x[0].forEach((k, j) => { if (!k) holes.push([a, j]); }); });
        if (!holes.length) return null;
        go(g, i, ...pick(holes));
      }
    }
  }
  return null;
}
function solve(s, tries) {
  let best = null;
  for (let i = 0; i < tries; i++) {
    const r = playout(s);
    if (r && (!best || r.length < best.length)) best = r;
  }
  return best;
}
