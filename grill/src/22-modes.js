// Серии, «Пир горой», «Вдвоём», сюрпризы
// ---------- Серия: несколько троек подряд. Ничего не отнимает, только радует
const COMBO = { n: 0, t: 0, best: 0 },
  HOP = ['', '', 'Хоп-хоп!', 'Ловко!', 'Огонь!', 'Вихрь!', 'Фантастика!'];
function combo(r, t) {
  const now = performance.now();
  COMBO.n = now - COMBO.t < 3500 ? COMBO.n + 1 : 1;
  COMBO.t = now;
  COMBO.best = Math.max(COMBO.best, COMBO.n);
  const n = COMBO.n;
  if (n > 1)
    due(t, () => {
      const e = document.createElement('div');
      e.className = 'hop' + (n > 4 ? ' hot' : '');
      e.innerHTML = `${HOP[Math.min(6, n)]}<b>×${n}</b>`;
      e.style.left = Math.min(innerWidth - 80, Math.max(80, r[1].left + r[1].width / 2)) + 'px';
      e.style.top = r[1].top + 'px';
      document.body.append(e);
      setTimeout(() => e.remove(), 950);
      for (let i = 0; i < Math.min(12, n * 2); i++) {
        const k = document.createElement('u');
        k.className = 'zp';
        k.style.cssText = `left:${r[1].left + r[1].width / 2}px;top:${r[1].top + 20}px;--x:${(Math.random() - 0.5) * 190}px;--y:${-30 - Math.random() * 110}px;background:${pick(['#ffd15c', '#f58a6d', '#8fd3b6', '#c9a4ee', '#fff'])}`;
        document.body.append(k);
        setTimeout(() => k.remove(), 750);
      }
    });
  return 2 ** (Math.min(n - 1, 9) / 7);
}
// ---------- «Пир горой»: минута, еда не кончается, проиграть нельзя. «Вдвоём»: общий уровень, каждый берёт со своей стороны
const F = { left: 0, n: 0, over: false, deck: [], kinds: [], t: 0 },
  D2 = [0, 0];
const shuffled = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function take1() {
  if (F.deck.length < 9) for (const k of shuffled(F.kinds)) F.deck.push(k, k, k);
  return F.deck.splice((Math.random() * Math.min(9, F.deck.length)) | 0, 1)[0];
}
const layer = () => {
  const l = [0, 0, 0];
  for (const i of shuffled([0, 1, 2]).slice(0, 2)) l[i] = take1();
  if (l[0] && l[0] === l[1] && l[1] === l[2]) l[0] = 0;
  return l;
};
const fill = () => {
  for (const g of s) while (g.length < 3) g.push(layer());
};
function prep(n) {
  if (n === FEAST) {
    Object.assign(F, {
      left: 60000,
      n: 0,
      over: false,
      deck: [],
      kinds: shuffled([1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 13, 14]).slice(0, 5),
    });
    COMBO.best = 0;
    LEVELS[n] = Array.from({ length: 5 }, () => [layer(), layer(), layer()]);
  } else {
    D2[0] = D2[1] = 0;
    const ok = LEVELS.slice(8, 50).filter(l => l.length === 4 || l.length === 6);
    LEVELS[n] = clone(pick(ok));
  }
}
let beat = 0;
setInterval(() => {
  const now = performance.now(),
    d = Math.min(300, now - beat);
  beat = now;
  if (lv !== FEAST || F.over || !hist.length || isHome() || $('dlg').open || document.hidden) return;
  F.left -= d;
  tally();
  $('bar').firstChild.style.width = Math.max(0, F.left / 600) + '%';
  if (F.left <= 0) feastEnd();
}, 100);
async function feastEnd() {
  F.over = true;
  busy = true;
  const me = run;
  hist = [];
  document.querySelectorAll('.dr').forEach(e => e.remove());
  sel = null;
  await wait(1100);
  if (me !== run) return;
  const old = save.fst | 0,
    rec = F.n > old;
  let gift = '';
  if (rec) {
    save.fst = F.n;
    if (save.fsd !== today()) {
      save.fsd = today();
      save.spice = Math.min(9, save.spice + 1);
      gift = '<p>Приправа в подарок!</p>';
    }
  }
  store(1);
  log('пир', { n: F.n, серия: COMBO.best });
  chime([523, 659, 784, 1047, 1319]);
  cats.forEach(c => c.classList.add('joy'));
  if (rec) salute();
  show(
    `<div id="fr">${party()}</div><h2>Вот это пир!</h2><p class="fn">${F.n}</p><p>${count(F.n, 'гость сыт', 'гостя сыты', 'гостей сыты')}${COMBO.best > 1 ? `<br>Лучшая серия: ×${COMBO.best}` : ''}<br><b>${rec ? 'Новый рекорд!' : `Рекорд: ${old}`}</b></p>${gift}<button class="go" data-go="${FEAST}">Ещё раз</button><button data-do="out">В меню</button>`,
    'wide',
  );
}
async function duoEnd(me, rest) {
  busy = true;
  const [a, b] = D2;
  store(1);
  if (!(await rest())) return;
  chime([523, 659, 784, 1047, 1319]);
  salute();
  await wait(900);
  if (me !== run) return;
  log('вдвоём', { a, b });
  F.over = true;
  hist = [];
  show(
    `<div id="fr">${party()}</div><h2>Вы отличная команда!</h2><div id="d2"><b class="p1">${a}<small>слева</small></b><b class="p2">${b}<small>справа</small></b></div><p>Вместе накормили: ${a + b}</p><button class="go" data-go="${DUO}">Ещё раз</button><button data-do="out">В меню</button>`,
    'wide',
  );
}
const modeInfo = n =>
  show(
    n === FEAST
      ? `<h2>Пир горой</h2><div class="pic">${[1, 13, 9].map(f => `<i style="background-image:var(--g${f})"></i>`).join('')}</div><p>Одна минута, а еда не кончается. Сколько гостей вы накормите?</p><p>${save.fst ? `<b>Рекорд: ${save.fst}</b><br>` : ''}Время пойдёт с первого хода. Проиграть нельзя</p><button class="go" data-go="${n}">Поехали!</button><button data-do="levels">Назад</button>`
      : `<h2>Вдвоём</h2><div id="d2"><b class="p1">1<small>левые грили</small></b><b class="p2">2<small>правые грили</small></b></div><p>Сядьте рядом. Каждый берёт еду со своей стороны, а положить можно куда угодно. Передавайте шампуры друг другу!</p><p><small>Тяните пальцем, можно одновременно</small></p><button class="go" data-go="${n}">Играть вместе</button><button data-do="levels">Назад</button>`,
    'wide',
  );
$('dlg').addEventListener('cancel', e => {
  if (F.over && lv >= FEAST && !isHome()) e.preventDefault();
});
// ---------- Шампур-сюрприз: правила те же, просто не видно, что под обёрткой, пока не возьмёшь
let mys = new Set();
const SUR = '<i class="sur"><b>?</b></i>';
const mk = (a, l, i) => a + '.' + (s[a].length - 1 - l) + '.' + i,
  isSur = n => n >= 100 && n < DAILY && n % 3 === 1 && !fest(n);
function hide(n) {
  mys = new Set();
  if (!isSur(n)) return;
  let r = n * 7919 + 11;
  const R = m => (r = (r * 16807) % 2147483647) % m,
    c = [[], []];
  LEVELS[n].forEach((g, a) =>
    g.forEach((l, d) => l.forEach((k, i) => k && k < 100 && c[d ? 1 : 0].push(a + '.' + (g.length - 1 - d) + '.' + i))),
  );
  for (const [q, m] of [
    [c[0], 1],
    [c[1], 3],
  ])
    for (let x = 0; x < m && q.length; x++) mys.add(q.splice(R(q.length), 1)[0]);
}
const bare = (a, i) => {
  if (!mys.delete(mk(a, 0, i))) return;
  const k = s[a][0][i];
  if (k) {
    say(`Сюрприз: ${NAMES[k - 1]}!`);
    chime([988, 1319]);
  }
};
