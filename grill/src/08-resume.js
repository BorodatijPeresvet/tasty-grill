// Начатая партия
// Начатая партия хранится на устройстве. Если игру закрыли посреди анимации, сохраняется уже собранный расклад
const GAME = () => keyOf('tasty-grill-game');
function keepGame() {
  if (school || lv >= FEAST) return;
  const key = [lv, enc(s), hist.length, extra, got, mys.size, JSON.stringify(order)].join();
  if (key === keepGame.k) return;
  keepGame.k = key;
  try {
    const c = clone(s);
    settle(c);
    if (won(c) || !hist.length) return localStorage.removeItem(GAME());
    localStorage.setItem(
      GAME(),
      JSON.stringify({
        lv,
        n: DAILY,
        day: lv === DAILY ? daily.d : '',
        from: enc(LEVELS[lv]),
        s: c,
        hist: hist.slice(-150),
        extra,
        order,
        gap,
        got,
        news,
        seats,
        last3,
        big,
        duel,
        mys: [...mys],
      }),
    );
  } catch (_) {}
}
function savedGame() {
  try {
    const d = moved(JSON.parse(localStorage.getItem(GAME()) || 'null'));
    if (!d || !Array.isArray(d.s) || !Array.isArray(d.hist) || !d.hist.length) return;
    if (d.lv === DAILY) {
      if (d.day !== today()) return;
      daily();
    }
    if (!LEVELS[d.lv] || enc(LEVELS[d.lv]) !== d.from) return;
    const left = d.s.flat(2);
    d.order = (d.order || []).map(o => (o && (o.q || [o.k]).every(k => left.some(v => v % 100 === k)) ? o : null));
    return d;
  } catch (_) {}
}
// Обычные и детские уровни — два отдельных места: начатая партия одного режима ждёт, пока играют в другой
function setKid(k) {
  if (!!save.kid === k) return;
  const A = GAME(),
    B = A + '-2';
  keepGame.k = '';
  keepGame();
  try {
    const a = localStorage.getItem(A),
      b = localStorage.getItem(B);
    a ? localStorage.setItem(B, a) : localStorage.removeItem(B);
    b && isKid(JSON.parse(b).lv) === k ? localStorage.setItem(A, b) : localStorage.removeItem(A);
  } catch (_) {}
  log('режим', { kid: +k });
  save.kid = +k;
  keepGame.k = '';
  duel = null;
  boot();
}
