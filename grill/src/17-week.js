// Задания недели
// ---------- Задания недели: три новых каждый понедельник, прогресс идёт сам
const KINDS = {
  fruit: ['фруктов и ягод', [11, 13, 17, 18, 21, 25, 30, 31, 32, 33]],
  veg: ['овощей', [1, 3, 4, 5, 7, 9, 10, 15, 16, 19, 22, 24, 28, 29]],
  meat: ['блюд с рыбой и мясом', [2, 6, 12, 14, 20, 26]],
};
const weekKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(d);
};
function week() {
  const k = weekKey();
  if (save.wk && save.wk.k === k && Array.isArray(save.wk.t)) return save.wk;
  const g = pick(ALL.filter(open)),
    c = pick(Object.keys(KINDS)),
    x = pick([
      ['lv', 7],
      ['ord', 15],
      ['day', 3],
      ['st', 4],
    ]);
  save.wk = { k, t: [['g', 8, g], ['k', c === 'meat' ? 8 : 12, c], x], p: [0, 0, 0] };
  store();
  return save.wk;
}
const task = ([y, n, x]) =>
  y === 'g'
    ? [
        `Накормить ${['кота', 'капибару', 'зайку', 'панду', 'ёжика', 'щенка', 'совёнка', 'пингвина', 'овечку'][x]}`,
        `var(--${PIC[x]}1)`,
      ]
    : y === 'k'
      ? [`Собрать тройки ${KINDS[x][0]}`, `var(--g${KINDS[x][1][1]})`]
      : y === 'lv'
        ? ['Пройти уровни', 'var(--b_levels)']
        : y === 'ord'
          ? ['Выполнить заказы', 'var(--cat2)']
          : y === 'day'
            ? ['Пройти уровень дня', 'var(--b_next)']
            : ['Получить три звезды', 'var(--b_levels)'];
function step(y, x) {
  const w = week();
  w.t.forEach((t, i) => {
    if (t[0] !== y || w.p[i] >= t[1] || (y === 'g' && t[2] !== x) || (y === 'k' && !KINDS[t[2]][1].includes(x))) return;
    if (++w.p[i] < t[1]) return;
    save.spice = Math.min(9, save.spice + 1);
    news.unshift('Задание недели выполнено! Приправа в подарок');
    if (w.p.every((p, j) => p >= w.t[j][1])) {
      save.wkn = (save.wkn | 0) + 1;
      save.spice = Math.min(9, save.spice + 2);
      news.unshift('Все задания недели! Ещё две приправы');
    }
  });
}
const weekDone = () => {
  const w = week();
  return w.t.filter((t, i) => w.p[i] >= t[1]).length;
};
function tasks() {
  const w = week(),
    left = 8 - (new Date().getDay() || 7);
  hub = 'today';
  show(
    `<h2>Сегодня</h2>${row('day', 'Уровень дня', save.dl.includes(today()) ? `Пройден${save.best && save.day === today() ? ', ходов: ' + save.best : '!'}` : 'Новый каждый день')}${newMail() ? row('mail', 'Вам письмо!', 'Откройте конверт', 'l_shut') : ''}${hasGift() ? row('garden', 'Подарок в саду', 'Заберите его') : ''}<h3>Задания недели</h3><div id="tk">${w.t
      .map((t, i) => {
        const [n, im] = task(t),
          p = Math.min(w.p[i], t[1]),
          d = p >= t[1];
        return `<div class="${d ? 'ok' : ''}"><i style="background-image:${im}"></i><b>${n}</b><small>${d ? 'Готово!' : `${p} из ${t[1]}`}</small><div class="pm"><i style="width:${(p / t[1]) * 100}%"></i></div></div>`;
      })
      .join(
        '',
      )}</div><p><small>За каждое — приправа, за все три — ещё две.<br>Новые через ${count(left, 'день', 'дня', 'дней')}</small></p><button data-do="x">Закрыть</button>`,
    'wide',
  );
}
const party = () =>
  ALL.filter(g => g < 6 || open(g))
    .map(g => `<i style="background-image:var(--f_${PIC[g]}1)">${wr(g, 1)}</i>`)
    .join('');
