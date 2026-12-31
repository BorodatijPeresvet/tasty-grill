// Окна: друзья, фон, уровень дня, уровни, рецепты
function pals() {
  show(
    `<h2>Друзья</h2><div id="pl">${WHO.map((n, g) => {
      const p = save.fr[g],
        q = rank(g),
        to = STEP[q],
        is = open(g),
        gift =
          g < 3
            ? ['«' + MOOD[g + 1] + '»', 'новый друг и история', 'две приправы']
            : ['приправа', g < 6 ? 'новый друг и история' : 'розочка и история', 'две приправы'];
      return `<div class="pal${is ? '' : ' shut'}">${is ? `<div class="cat${q > 1 ? ' dressed' : ''}${worn(g)}"><i style="background-image:var(--${PIC[g]}${q ? 1 : 0})"></i><b class="rose" style="${ROSE[g]}"></b>${wr(g)}</div>` : `<div class="cat">${QM}</div>`}${is ? `<b>${n}<u style="${bg(FAV[g])}" role="img" aria-label="любимое блюдо: ${NAMES[FAV[g] - 1]}"></u></b><small>${to ? `${RANK[q]}, подарок: ${gift[q]}` : 'Лучший друг!'}</small><div class="pm" role="img" aria-label="Дружба: ${p}${to ? ' из ' + to : ''}"><i style="width:${to ? (p / to) * 100 : 100}%"></i></div>` : `<b>Кто это?</b><small>${open(g - 3) ? `Придёт, когда ${WHO[g - 3].toLowerCase()} станет вашим близким другом` : 'Пока сюрприз'}</small>`}</div>`;
    }).join(
      '',
    )}</div><p><small>Заказ +1 к дружбе, любимое блюдо +2</small></p><div class="gb"><button data-do="wear">Гардероб</button>${bk()}</div>`,
    'wide',
  );
}
// Фон переехал из «Друзей» в настройки
function bgs() {
  show(
    `<h2>Фон</h2><div id="moods">${MOOD.map((m, i) => `<button data-mood="${i}" class="${mood() === i ? 'now' : ''}"${(i && i < 4 && !rank(i - 1)) || (i > 6 && !sceneOpen(i)) ? ' disabled' : ''}>${m}</button>`).join('')}</div><p><small>Лепестки, закат и вечер дарят кот, капибара и зайка. Лес откроется с уровня 201, море с 226: в этих главах фон всегда свой</small></p><button data-do="set">Назад</button>`,
    'wide',
  );
}
$('scene').onclick = () => {
  if (!busy) pals();
};
let rows = [],
  names = {};
function results() {
  const el = $('dr');
  if (!el) return;
  const d = today(),
    L = me.list
      .map((_, n) => [n, other(n)])
      .filter(([, o]) => o.day === d && o.best > 0)
      .map(([n, o]) => ({ m: o.best, n: n === me.cur ? 'Вы' : nameOf(n) }));
  if (!me.cur && !L.some(x => x.n === 'Вы'))
    rows.filter(r => r.me && r.d === d && r.m > 0).forEach(r => L.push({ m: r.m, n: 'Вы' }));
  el.replaceChildren(
    ...L.concat(rows.filter(r => !r.me && r.d === d && r.m > 0).map(r => ({ m: r.m, n: names[r.id] || 'Гость' })))
      .sort((a, b) => a.m - b.m)
      .slice(0, 8)
      .map(r => {
        const li = document.createElement('li'),
          n = document.createElement('span'),
          m = document.createElement('b');
        n.textContent = r.n;
        m.textContent = r.m;
        li.append(n, m);
        return li;
      }),
  );
}
let share = () => {};
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const streak = () => {
  const d = new Date();
  if (!save.dl.includes(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (save.dl.includes(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
};
const cal = () => {
  const n = new Date(),
    y = n.getFullYear(),
    m = n.getMonth(),
    pad = (new Date(y, m, 1).getDay() + 6) % 7,
    len = new Date(y, m + 1, 0).getDate();
  return `<div id="cal">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(pad)}${[
    ...Array(len),
  ]
    .map((_, i) => {
      const ok = save.dl.includes(dayKey(new Date(y, m, i + 1)));
      return `<span class="${ok ? 'ok' : ''}${i + 1 === n.getDate() ? ' now' : ''}"${ok ? ` aria-label="${i + 1}, пройден"` : ''}>${i + 1}</span>`;
    })
    .join('')}</div>`;
};
function dayInfo() {
  const mine = save.day === today() && save.best;
  show(
    `<h2>Уровень дня</h2><p>${dayName()}. Расклад у всех одинаковый. Кто пройдёт за меньшее число ходов?</p>${cal()}<p><small>${streak() ? `Дней подряд: ${streak()}. ` : ''}Каждые 3 дня подряд дают приправу, 7 дней — две</small></p>${mine ? `<p>Ваш лучший результат: ${mine}</p>` : ''}<ol id="dr"></ol><button class="go" data-go="${DAILY}">Играть</button><p><small>Без приправы и запасного гриля. Результат и имя видят те, кому открыт доступ к игре.</small></p>${bk()}`,
    'wide',
  );
  results();
}
$('spice').onclick = () => lv === FEAST || setSpice(!mode);
$('mute').onclick = () => {
  save.mute = !save.mute;
  store();
  sound();
  music();
  chime([659]);
};
const CHAP = [
  'Утро в саду',
  'Завтрак с друзьями',
  'Полуденный гриль',
  'Пикник на лужайке',
  'Чай под навесом',
  'Вечер у огонька',
  'Большой праздник',
  'Мастера гриля',
  'Лесная поляна',
  'У моря',
];
const levels = (k = save.kid) => {
  const from = k ? KID : 0,
    n = k ? KIDS.length : DAILY;
  show(
    `<h2>Уровни</h2><div id="lk">${['Обычные', 'Для малышей'].map((x, i) => `<button data-lvk="${i}" class="${i === +k ? 'now' : ''}" aria-pressed="${i === +k}">${x}</button>`).join('')}</div><div id="md"><button data-md="${FEAST}">Пир горой</button><button data-md="${DUO}">Вдвоём</button><button data-md="-1">Накорми друга</button>${k ? '<button data-md="-3">Раскраска</button>' : '<button data-md="-2">Спокойный режим</button>'}</div><div id="lv">${[...Array(n)].map((_, i) => `${!k && i % 25 === 0 ? `<h3>${CHAP[i / 25]}</h3>` : ''}<button data-go="${from + i}" class="${(k ? save.kd : save.done)[i] ? 'done' : ''}${from + i === lv || (!k && isKid(lv) && i === save.lv) ? ' now' : ''}${!k && fest(i) ? ' ft' : ''}">${i + 1}${!k && save.done[i] ? `<span class="st" role="img" aria-label="звёзд: ${save.st[i] || 1}">${stars(save.st[i] || 1)}</span>` : ''}</button>`).join('')}</div><p><small>${k ? 'С голосом. За уровни дарят наклейки' : 'Меньше ходов — больше звёзд. Можно выбрать любой'}</small></p><button data-do="x">Закрыть</button>`,
    'wide',
  );
};
function book(k) {
  if (k)
    return show(
      `<h2>${DISH[k - 1][0]}</h2><div class="dish rc" style="background-image:var(--g${k})"></div><p>${DISH[k - 1][1]}</p>${recipe(k)}<p><small>В игре приготовлено: ${count(save.eat[k - 1], 'раз', 'раза', 'раз')}</small></p><button data-do="book">К рецептам</button>`,
      'wide',
    );
  const n = save.eat.filter(Boolean).length;
  show(
    `<h2>Книга рецептов</h2><p>Открыто ${n} из ${DISH.length}</p><div id="bk" tabindex="0">${DISH.map((d, i) => (save.eat[i] ? `<button data-dish="${i + 1}" aria-label="${d[0]}"><i style="background-image:var(--g${i + 1})"></i></button>` : `<button class="no" disabled aria-label="Пока закрыто"><i style="background-image:var(--f${i + 1})"></i></button>`)).join('')}</div><p><small>Соберите тройку, и рецепт откроется. Каждые 6 рецептов дают приправу</small></p>${bk()}`,
    'wide',
  );
}
