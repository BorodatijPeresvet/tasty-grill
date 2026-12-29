// Правила игры. Состояние: гриль = список слоёв, слой = 3 места, 0 = пусто.
const clone = s => s.map(g => g.map(l => l.slice()));
const triple = l => l[0] && l[0] === l[1] && l[1] === l[2];
const front = g => g[0];
// Убирает собранные тройки и открывает следующий слой. Возвращает число тройек.
function settle(s) {
  let n = 0;
  for (const g of s) for (;;) {
    const t = triple(g[0]);
    if (t) n++;
    if (!t && g[0].some(Boolean)) break;
    if (g.length > 1) g.shift();
    else { g[0] = [0, 0, 0]; break; }
  }
  return n;
}
const move = (s, a, i, b, j) => { s[b][0][j] = s[a][0][i]; s[a][0][i] = 0; };
const won = s => s.every(g => g.length === 1 && !g[0].some(Boolean));
function visible(s) {
  const c = {};
  s.forEach(g => g[0].forEach(k => { if (k) c[k] = (c[k] || 0) + 1; }));
  return c;
}
const empties = s => s.reduce((n, g) => n + g[0].filter(k => !k).length, 0);
// Тупик: нет места, либо не видно тройки и нельзя освободить гриль со скрытым слоем.
function stuck(s) {
  if (won(s)) return false;
  const e = empties(s);
  if (!e) return true;
  return !Object.values(visible(s)).some(n => n >= 3) && (e < 3 || !s.some(g => g.length > 1));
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
      const best = Math.max(...s.map(cnt)), g = pick(s.map((_, i) => i).filter(i => cnt(s[i]) === best));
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
      const g = pick(s.map((_, i) => i).filter(i => s[i].length > 1)), depth = s[g].length;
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
