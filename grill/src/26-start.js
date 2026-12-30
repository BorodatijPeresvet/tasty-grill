// Запуск
const hot = window.claude?.hot;
hot?.snapshot(() => ({ lv, n: DAILY, s, hist, extra, order, gap, got, news, seats, big, duel, mys: [...mys] }));
const boot = d => {
  moved(d);
  const hot = !!(d && d.s && LEVELS[d.lv]),
    g = hot ? d : savedGame();
  start(base());
  if (g && g.lv === DAILY) daily();
  if (g) {
    duel = cleanDuel(g.duel);
    if (duel?.l !== g.lv) duel = null;
    lv = g.lv;
    s = g.s;
    hist = g.hist || [];
    extra = !!g.extra;
    mys = new Set(Array.isArray(g.mys) ? g.mys : []);
    order = Array.isArray(g.order) ? g.order : [];
    gap = Array.isArray(g.gap) ? g.gap : [0, 0, 0];
    got = g.got | 0;
    big = !!g.big;
    news = g.news || [];
    last3 = g.last3 || [];
    if (g.seats) seats = g.seats;
    if (!hot) {
      log('продолжение', { lv: lv + 1, n: hist.length });
      newOrder();
      say('');
    }
    look();
    draw();
  }
  if (!hot) home(true);
  if (!hot) setTimeout(greet, 600);
};
fromLink();
hot?.ready ? hot.ready(boot) : boot(hot?.data);
