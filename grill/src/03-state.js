// Загрузка и запись прогресса, звёзды, общее состояние партии
const list = (a, n) => Array.from({ length: n }, (_, i) => +a?.[i] || 0),
  tidy = () => {
    save.st = list(save.st, DAILY).map((n, i) => Math.max(n, save.done[i] ? 1 : 0));
    save.kd = list(save.kd, KIDS.length);
    save.eat = list(save.eat, NAMES.length);
    save.dl = [...new Set(Array.isArray(save.dl) ? save.dl : [])].map(String).sort().slice(-120);
  };
function load() {
  save = newSave();
  try {
    Object.assign(save, JSON.parse(localStorage.getItem(keyOf('tasty-grill')) || '{}'));
  } catch (e) {}
  save.fr = ALL.map(i => +save.fr?.[i] || 0);
  save.tl = ALL.map(i => (save.tl?.[i] ? 1 : 0));
  if (!Array.isArray(save.done)) save.done = [];
  save.wear = ALL.map(i => +save.wear?.[i] || 0);
  if (!save.pos || typeof save.pos !== 'object') save.pos = {};
  tidy();
  if (!Array.isArray(save.stk)) save.stk = [];
  if (!Array.isArray(save.pl)) save.pl = [];
  if (!Array.isArray(save.plx)) save.plx = [];
  if (!Array.isArray(save.ml)) save.ml = [];
  // Зима (15 декабря — 14 января), лето и осень включаются сами, один раз за сезон. Чужой выбор не трогаем
  const d = new Date(),
    k = (d.getMonth() + 1) * 100 + d.getDate(),
    y = d.getFullYear() - (k <= 114 ? 1 : 0),
    q = k >= 1215 || k <= 114 ? 4 : k >= 901 && k <= 1130 ? 5 : k >= 601 && k <= 831 ? 6 : 0,
    key = q + '-' + y;
  if (q) {
    if (save.sea !== key) {
      if (!(q === 4 && save.win === y && !save.sea)) {
        save.mood = q;
        save.winOwn = 0;
      }
      save.sea = key;
      if (q === 4) save.win = y;
    }
  } else if (save.mood > 3 && !save.winOwn) save.mood = 0;
  if (save.done[save.lv] && !save.done[save.lv + 1] && save.lv === 49) save.lv = 50;
}
load();
// Раньше уровней было 50, поэтому «день» и детские стояли с номера 50: переводим старые записи на новые места
const moved = d => {
  const n = d?.n || 50;
  if (d && n !== DAILY && d.lv >= n) d.lv += DAILY - n;
  return d;
};
const fest = n => n < DAILY && n % 25 === 24,
  isKid = n => n > DAILY && n < SCH,
  titleOf = n =>
    n === FEAST
      ? 'Пир горой'
      : n === DUO
        ? 'Вдвоём'
        : n >= SCH
          ? 'Обучение'
          : n === DAILY
            ? 'Уровень дня'
            : isKid(n)
              ? 'Детский ' + (n - DAILY)
              : 'Уровень ' + (n + 1),
  base = () => (save.kid ? KID + Math.min(save.kl | 0, KIDS.length - 1) : Math.min(save.lv | 0, DAILY - 1)),
  nextOf = n => (n === DAILY ? base() : Math.min(n + 1, isKid(n) ? KID + KIDS.length - 1 : DAILY - 1));
const count = (n, a, b, c) =>
  n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 11 || n % 100 > 14) ? b : c);
const STAR =
    '<svg viewBox="0 0 24 23"><path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.200L12 18l-6.500 3.500 1.300-7.200L1.500 9.200l7.300-1Z"/></svg>',
  stars = n => [0, 1, 2].map(i => STAR.replace('<svg', `<svg class="${i < n ? 'f' : ''}"`)).join('');
// Сколько звёзд ещё можно получить и сколько ходов до потери звезды
const clock = () => {
  const n = Math.max(0, Math.ceil(F.left / 1000));
  return ((n / 60) | 0) + ':' + ('' + (n % 60)).padStart(2, '0');
};
const lim = () => (school ? LES[school.i].p || null : lv < DAILY ? PAR[lv] : null);
function tally() {
  if (lv === FEAST || lv === DUO) {
    const e = $('sm');
    e.hidden = false;
    e.className = lv === FEAST && F.left < 10000 ? 'low' : '';
    e.innerHTML =
      lv === FEAST
        ? `<span>${clock()}</span><span class="gn">${F.n}</span>`
        : `<span class="p1">${D2[0]}</span><span class="p2">${D2[1]}</span>`;
    return;
  }
  const e = $('sm'),
    p = lim(),
    m = hist.length,
    day = lv === DAILY;
  e.hidden = !p && !day;
  if (e.hidden) return;
  if (day) {
    e.className = '';
    e.innerHTML = `<span>${count(m, 'ход', 'хода', 'ходов')}</span>`;
    e.setAttribute('aria-label', `Ходов сделано: ${m}`);
    return;
  }
  const w = won(s),
    n = (w ? m <= p[0] : m < p[0]) ? 3 : (w ? m <= p[1] : m < p[1]) ? 2 : 1,
    left = p[3 - n] - m;
  e.className = n > 1 && left < 4 && !w ? 'low' : '';
  e.innerHTML =
    stars(n) +
    (w
      ? ''
      : `<span>${n > 1 ? `<em>ещё </em>${left}<em> ${count(left, 'ход', 'хода', 'ходов').split(' ')[1]}</em>` : '<em>играем </em>спокойно'}</span>`);
  e.setAttribute(
    'aria-label',
    n > 1 ? `Осталось ходов до ${n === 3 ? 'трёх' : 'двух'} звёзд: ${left}` : 'Одна звезда, ходов сколько угодно',
  );
  if (tally.r === run && tally.n > n) due(1, () => say(n === 2 ? 'Теперь играем на две звезды' : 'Одна звезда точно ваша!'));
  tally.r = run;
  tally.n = n;
}
// Перед уровнем и после него: ★★★ — 34 хода, крупно
const goals = (n, a, b) =>
  `<div id="go3">${[3, 2, 1]
    .filter(k => k <= a && k >= b)
    .map(
      k =>
        `<div${k === 3 ? ' class="top"' : ''}><span class="st" role="img" aria-label="${count(k, 'звезда', 'звезды', 'звёзд')}">${stars(k)}</span><em>—</em><b>${k === 1 ? 'больше' : count(PAR[n][3 - k], 'ход', 'хода', 'ходов')}</b></div>`,
    )
    .join('')}</div>`;
const NOASK = false,
  brief = q => {
    if (school || lv >= DAILY || $('dlg').open || (!q && (NOASK || hist.length || !save.brief))) return;
    const p = PAR[lv],
      b = save.st[lv] | 0;
    show(
      `<h2>${titleOf(lv)}</h2>${fest(lv) ? '<p>Праздничный уровень!</p>' : ''}${lv === 100 ? '<p><b>Новое: шампур-сюрприз.</b> Что под обёрткой, узнаете, когда возьмёте его</p>' : lv === 120 ? '<p><b>Новое: заказ по порядку.</b> Гость ждёт сначала первое блюдо, потом второе. За это два сердечка</p>' : lv === 14 ? '<p><b>Новое: большой заказ.</b> Гость просит сразу три блюда. Подайте все в любом порядке и получите приправу</p>' : '<p>Чем меньше ходов, тем больше звёзд</p>'}${q ? `<p><b>Сделано ходов: ${hist.length}</b></p>` : ''}${goals(lv, 3, 1)}${b ? `<p><small>Ваш лучший результат: ${count(b, 'звезда', 'звезды', 'звёзд')}</small></p>` : ''}<button class="go" data-do="ok">${q ? 'Играть дальше' : 'Начать'}</button>`,
      'wide',
    );
  };
const ask = n => {
  if (!NOASK && n < DAILY) {
    if (!save.school && !save.kid && !save.tut && !save.done.some(Boolean) && !save.kd.some(Boolean)) return lesson(0, true, n);
    if (!save.lid && LEVELS[n].flat(2).some(v => v > 99)) {
      save.lid = 1;
      return lesson(LES.length - 1, false, n);
    }
  }
  start(n);
  brief();
};
const starsFor = (n, m) => (m <= PAR[n][0] ? 3 : m <= PAR[n][1] ? 2 : 1);
let cloudSave = null;
const store = p => {
  if (school) return;
  if (p) save.t = Date.now();
  cloudSave?.();
  const put = () => localStorage.setItem(keyOf('tasty-grill'), JSON.stringify(save));
  try {
    put();
    store.bad = 0;
  } catch (_) {
    try {
      putArch.off = 1;
      localStorage.removeItem(ARCH);
      put();
      store.bad = 0;
    } catch (_) {
      if (!store.bad) {
        store.bad = 1;
        $('say').textContent = NOROOM;
      }
    }
  }
};
const NOROOM = 'Прогресс не сохраняется: на телефоне нет места';
let lv = 0,
  s = [],
  hist = [],
  sel = null,
  tip = null,
  busy = false,
  extra = false,
  run = 0,
  last3 = [],
  order = [],
  gap = [0, 0, 0],
  got = 0,
  mode = false,
  news = [],
  seats = [0, 1, 2],
  big = false;
const wait = ms => new Promise(r => setTimeout(r, ms));
$('cats').innerHTML = [0, 1, 2]
  .map(
    () =>
      '<div class="cat"><i></i><i></i><i></i><i></i><b class="rose"></b><b class="bb"><u></u></b><b class="wr"></b><b class="hat"></b></div>',
  )
  .join('');
const cats = [...$('cats').children];
setInterval(() => {
  const c = pick(cats);
  if (/wait|chew|joy|hope/.test(c.className)) return;
  c.classList.add('smile');
  setTimeout(() => c.classList.remove('smile'), 1100);
}, 5200);
