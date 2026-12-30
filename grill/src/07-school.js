// Обучение
// Обучение: на самом первом уровне лапка показывает, что взять и куда переставить
const HAND =
  '<svg class="hand" viewBox="0 0 48 56" aria-hidden="true"><path d="M17 31V8q0-5 4.500-5T26 8v16l10 2.500q7 2 6 9l-2 10q-1.500 8-9 8h-7q-5 0-8-4.500L6 36q-2-3.500 1-5.500t6 .5Z" fill="#fffaf2" stroke="#a8443a" stroke-width="2.500" stroke-linejoin="round"/></svg>';
function coach() {
  document.querySelectorAll('.hand').forEach(e => e.remove());
  if (school) return guide();
  if (save.tut || (lv !== 0 && lv !== KID) || busy || mode || won(s) || save.done.some(Boolean) || save.kd.some(Boolean)) return;
  const c = enc(s);
  if (coach.c !== c) {
    coach.c = c;
    coach.m = solve(s, 300)?.[0];
  }
  const m = coach.m;
  if (!m) return;
  const on = sel && sel[0] === m[0] && sel[1] === m[1];
  slot(m[on ? 2 : 0], m[on ? 3 : 1]).insertAdjacentHTML('beforeend', HAND);
  if (on || !hist.length) say(on ? 'А теперь сюда!' : 'Возьмите шампур');
}
// Уроки: маленькие расклады с лапкой. m — ход, pick — продукт для приправы, tap — кнопка, at — что подсветить, late — лапка не сразу
const LES = [
  {
    h: 'Соберите тройку',
    s: [[[1, 1, 0]], [[3, 1, 0]], [[0, 3, 3]]],
    q: [
      {
        t: 'Соберите на одном гриле три одинаковых шампура. Возьмите помидор: потяните пальцем или просто коснитесь',
        u: 'Теперь сюда, к двум помидорам!',
        m: [1, 1, 0, 2],
      },
      { t: 'Готово! Тройка поджарилась и улетела к гостю. Теперь соберите грибы сами', m: [1, 0, 2, 0], late: 1 },
    ],
  },
  {
    h: 'Следующий ряд',
    s: [
      [
        [1, 0, 0],
        [3, 3, 0],
      ],
      [[1, 1, 0]],
      [[3, 0, 0]],
    ],
    q: [
      { t: 'Под грилем лежит следующий ряд. Он выедет, когда гриль опустеет', next: 1, at: '.tray' },
      { t: 'Уберите последний помидор, и гриль освободится', u: 'К двум помидорам!', m: [0, 0, 1, 2] },
      { t: 'Выехали грибы! Соберите и их', m: [2, 0, 0, 2], late: 1 },
    ],
  },
  {
    h: 'Заказы гостей',
    s: [[[13, 13, 0]], [[9, 13, 0]], [[0, 9, 9]]],
    hearts: 4,
    o: 13,
    q: [
      { t: 'Над гостем видно, чего он хочет. Кот ждёт клубнику!', next: 1, at: '.cat' },
      { t: 'Соберите клубнику для кота', u: 'Сюда!', m: [1, 1, 0, 2] },
      { t: 'За заказ дают сердечко, и гость становится другом. Пять сердечек — и у вас новая приправа!', next: 1, at: '#spice' },
      { t: 'Осталась кукуруза', m: [1, 0, 2, 0], late: 1 },
    ],
  },
  {
    h: 'Волшебная приправа',
    s: [[[6, 5, 6]], [[5, 6, 5]], [[0, 0, 0]]],
    spice: 1,
    q: [
      { t: 'Приправа сразу собирает целую тройку, где бы она ни лежала. Нажмите на неё', tap: '#spice' },
      { t: 'Теперь коснитесь любой колбаски', pick: [0, 0] },
      { t: 'Вот и всё! Осталась брокколи', m: [0, 1, 1, 1], late: 1 },
    ],
  },
  {
    h: 'Звёзды и ходы',
    s: [[[4, 4, 0]], [[2, 4, 0]], [[0, 2, 2]]],
    p: [4, 6],
    q: [
      { t: 'Чем меньше ходов, тем больше звёзд. Здесь видно, сколько ходов осталось до трёх звёзд', next: 1, at: '#sm' },
      { t: 'Сделаем лишний ход: положите креветку к перцу', u: 'Да-да, сюда', m: [1, 0, 0, 2] },
      { t: 'Ой, не туда! Нажмите «Отменить». Ход тоже вернётся', tap: '#undo' },
      { t: 'Не видно хода? «Подсказка» покажет его', next: 1, at: '#hint' },
      { t: 'Совсем тесно? Поставьте ещё один гриль', next: 1, at: '#extra' },
      { t: 'А теперь правильно: перец к перцу', m: [1, 1, 0, 2] },
      { t: 'И креветки!', m: [1, 0, 2, 0], late: 1 },
    ],
  },
  {
    h: 'Крышка и лёд',
    s: [[[1, 1, 0]], [[1, 103, 303]], [[3, 5, 0]], [[5, 5, 0]]],
    q: [
      {
        t: 'Продукт под крышкой или во льду взять нельзя. Крышка откроется после любой тройки, а цифра на льду показывает, сколько троек собрать',
        next: 1,
        at: '.lid',
      },
      { t: 'Соберите помидоры', m: [1, 0, 0, 2] },
      { t: 'Крышка открылась! А лёд подтаял: осталась одна тройка. Соберите брокколи', m: [2, 1, 3, 2] },
      { t: 'Лёд растаял! Теперь грибы', m: [2, 0, 1, 0], late: 1 },
    ],
  },
];
let school = null;
const cur = () => school && LES[school.i].q[school.n];
function lesson(i, all, then) {
  if (!school) school = { keep: JSON.stringify(save), then };
  Object.assign(school, { i, all, n: 0 });
  const L = LES[i];
  LEVELS[SCH + i] = clone(L.s);
  save.spice = L.spice || 0;
  save.hearts = L.hearts || 0;
  document.body.classList.add('teach');
  show1();
  start(SCH + i);
  seats = [0, 1, 2];
  look();
  order = L.o ? [{ g: 0, k: L.o }] : [];
  say(L.h);
  draw();
}
const nudge = () => {
  chime([392]);
  const e = $('tu');
  e.classList.remove('no');
  void e.offsetWidth;
  e.classList.add('no');
};
function next() {
  school.n++;
  if (cur()) return (show1(), draw());
  chime([523, 659, 784, 1047]);
  const L = school;
  if (L.all && L.i < LES.length - 2) return lesson(L.i + 1, true);
  const first = L.all && save.school < 2 && JSON.parse(L.keep).school < 2;
  $('tu').hidden = true;
  school.done = 1;
  show(
    `<div id="fr">${party()}</div><h2>${L.all ? 'Теперь вы всё умеете!' : 'Отлично!'}</h2>${first ? '<p>Приправа в подарок за учёбу</p>' : ''}<button class="go" data-ls="out">${L.then !== undefined ? 'Играть' : 'Готово'}</button>${L.all ? '' : '<button data-ls="list">К урокам</button>'}`,
    'wide',
  );
}
// Выход из обучения: прогресс и начатая партия такие же, как до него
function leave(done) {
  const L = school;
  if (!L) return;
  const k = JSON.parse(L.keep);
  school = null;
  for (const x in save) if (!(x in k)) delete save[x];
  Object.assign(save, k);
  document.body.classList.remove('teach');
  $('tu').hidden = true;
  document.querySelectorAll('.aim').forEach(e => e.classList.remove('aim'));
  if (L.all) {
    if (done && save.school < 2) {
      save.school = 2;
      save.spice = Math.min(9, save.spice + 1);
    } else save.school = Math.max(1, save.school | 0);
  }
  $('dlg').close();
  log('обучение', { урок: L.i + 1, до: done ? 'конца' : 'выхода' });
  store(1);
  boot();
  if (L.then !== undefined) {
    home(false);
    ask(L.then);
  } else home(true);
}
function show1() {
  const st = cur(),
    L = school,
    e = $('tu');
  e.hidden = false;
  L.t = performance.now();
  e.innerHTML = `<small>${L.all ? `Урок ${L.i + 1} из ${LES.length - 1}. ` : ''}${LES[L.i].h}</small><p>${st.t}</p><div><button data-ls="skip">${L.all ? 'Пропустить' : 'Выйти'}</button>${st.next ? '<button class="nx" data-ls="next">Дальше</button>' : ''}</div>`;
  speak(st.t, JSON.parse(L.keep).kid && save.voice && !save.mute);
}
function guide() {
  document.querySelectorAll('.aim').forEach(e => e.classList.remove('aim'));
  const st = cur();
  if (!st || school.done) return;
  const q = st.tap || st.at;
  if (q) {
    const e = document.querySelector(q);
    e?.classList.add('aim');
    if (st.tap && e)
      requestAnimationFrame(() => {
        if (cur() !== st) return;
        document.querySelectorAll('.hand').forEach(x => x.remove());
        const r = e.getBoundingClientRect();
        document.body.insertAdjacentHTML('beforeend', HAND);
        const h = document.body.lastElementChild;
        h.style.cssText = `position:fixed;z-index:9;left:${r.left + r.width * 0.45}px;top:${r.top + r.height * 0.4}px`;
      });
    return;
  }
  clearTimeout(guide.t);
  const w = 3500 - (performance.now() - school.t);
  if (st.late && w > 0) {
    guide.t = setTimeout(() => school && cur() === st && coach(), w + 30);
    return;
  }
  if (st.pick) return slot(...st.pick)?.insertAdjacentHTML('beforeend', HAND);
  if (!st.m) return;
  const m = st.m,
    on = sel && sel[0] === m[0];
  if (st.u) $('tu').querySelector('p').textContent = on ? st.u : st.t;
  slot(m[on ? 2 : 0], m[on ? 3 : 1])?.insertAdjacentHTML('beforeend', HAND);
}
document.addEventListener(
  'click',
  e => {
    if (!school || e.target.closest('#tu,#dlg')) return;
    const st = cur(),
      stop = () => {
        e.stopPropagation();
        e.preventDefault();
      };
    if (!st || school.done || $('dlg').open) return stop();
    if (st.tap) {
      if (!e.target.closest(st.tap)) {
        stop();
        return nudge();
      }
      const L = school,
        n = L.n;
      setTimeout(() => school === L && L.n === n && next(), 60);
      return;
    }
    if (!e.target.closest('#grid') || (!st.m && !st.pick)) {
      stop();
      if (e.target.closest('button')) nudge();
    }
  },
  true,
);
document.addEventListener('click', e => {
  const d = e.target.closest?.('[data-ls]')?.dataset.ls;
  if (d === undefined) return;
  if (d === 'next') return next();
  if (d === 'skip') return leave();
  if (d === 'out') return leave(true);
  if (d === 'list') {
    leave(true);
    return how();
  }
  $('dlg').close();
  d === 'all' ? lesson(0, true) : lesson(+d, false);
});
$('dlg').addEventListener('cancel', e => {
  if (school) e.preventDefault();
});
