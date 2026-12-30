// Моё кафе и наклейки
// ---------- Моё кафе: украшения открываются за звёзды и видны во время игры
const CAFE = [
  [
    'g',
    'Грили',
    [
      ['Мятный', 0],
      ['Розочки', 30],
      ['Звёздочки', 90],
      ['Облака', 180],
      ['Клубничка', 300],
    ],
  ],
  [
    'c',
    'Скатерть',
    [
      ['Без скатерти', 0],
      ['В клетку', 15],
      ['В горошек', 70],
      ['Кружево', 150],
    ],
  ],
  [
    'r',
    'Гирлянда',
    [
      ['Без гирлянды', 0],
      ['Флажки', 25],
      ['Фонарики', 110],
      ['Сердечки', 240],
    ],
  ],
  [
    'p',
    'Тарелочки',
    [
      ['Простые', 0],
      ['С каёмкой', 55],
      ['В цветочек', 130],
      ['Золотые', 200],
    ],
  ],
];
const deco = () => {
    const c = save.cafe || {},
      p = points();
    for (const [k, , l] of CAFE) document.body.dataset['c' + k] = l[c[k] | 0] && p >= l[c[k] | 0][1] ? c[k] | 0 : 0;
  },
  cafeN = p => sum(CAFE.map(c => c[2].filter(x => x[1] && p >= x[1]).length)),
  CAFEALL = sum(CAFE.map(c => c[2].length - 1));
function cafe() {
  const p = points(),
    c = save.cafe || {};
  save.cfn = cafeN(p);
  store();
  show(
    `<h2>Моё кафе</h2><div id="cf" tabindex="0">${CAFE.map(([k, n, l]) => `<h3>${n}</h3><div>${l.map(([x, q], i) => `<button data-cf="${k}${i}" class="${(c[k] | 0) === i ? 'now' : ''}"${p < q ? ' disabled' : ''} aria-label="${x}${p < q ? `, нужно звёзд: ${q}` : ''}"><i class="cv ${k}${i}"></i><small>${p < q ? `${STAR.replace('<svg', '<svg class="f"')}${q}` : x}</small></button>`).join('')}</div>`).join('')}</div><p><small>Звёзд: ${p}. Украшения видно во время игры</small></p>${bk()}`,
    'wide',
  );
}
// ---------- Наклейки: 34 штуки на 50 детских уровней. stkT — когда меняли в последний раз, в облаке побеждает последняя правка
const STK = [
    'f_cat1',
    'f1',
    'd_balloons',
    'f_bunny1',
    'f13',
    'f_capy1',
    'd_cake',
    'f24',
    'f_panda1',
    'f32',
    'd_swing',
    'f_puppy1',
    'f11',
    'f_hedgehog1',
    'd_cart',
    'f_owl1',
    'f23',
    'f_penguin1',
    'd_pond',
    'f_lamb1',
    'f9',
    'd_tree',
    'f25',
    'd_house',
    'd_arch',
    'bbq1',
    'z_cat',
    'bbq3',
    'z_bunny',
    'bbq2',
    'z_panda',
    'bbq4',
    'z_lamb',
    'z_puppy',
  ],
  stkN = () => Math.min(STK.length, Math.ceil((n1(save.kd) * 17) / 25));
function stick() {
  const n = stkN(),
    L = save.stk;
  save.skn = n;
  store();
  show(
    `<h2>Наклейки</h2><div id="sb">${L.map(([k, x, y, z], i) => `<i data-st="${i}" style="left:${x}%;top:${y}%;width:${z}%;background-image:var(--${STK[k]})"></i>`).join('')}</div><div id="sk">${STK.map((k, i) => (i < n ? `<button data-sk="${i}" aria-label="Наклейка"><i style="background-image:var(--${k})"></i></button>` : i === n ? `<button disabled><small>ещё ${count(Math.floor((n * 25) / 17) + 1 - n1(save.kd), 'уровень', 'уровня', 'уровней')}</small></button>` : '')).join('')}</div><p><small>${n ? 'Коснитесь наклейки и двигайте её. Касание меняет размер, за край — убрать' : 'Наклейки дают за детские уровни'}</small></p>${L.length ? '<button data-do="skclr">Убрать все</button>' : ''}${bk()}`,
    'wide',
  );
}
{
  const D = $('dlg');
  let m = null;
  D.addEventListener('pointerdown', e => {
    const el = e.target.closest?.('#sb [data-st]');
    if (!el || m) return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    m = {
      id: e.pointerId,
      el,
      i: +el.dataset.st,
      x: e.clientX,
      y: e.clientY,
      dx: e.clientX - r.left - r.width / 2,
      dy: e.clientY - r.top - r.height / 2,
    };
    try {
      D.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  const pos = e => {
    const G = $('sb').getBoundingClientRect();
    return [((e.clientX - m.dx - G.left) / G.width) * 100, ((e.clientY - m.dy - G.top) / G.height) * 100];
  };
  D.addEventListener('pointermove', e => {
    if (!m || e.pointerId !== m.id || !$('sb')) return;
    if (Math.hypot(e.clientX - m.x, e.clientY - m.y) > 6) m.go = 1;
    if (!m.go) return;
    const [x, y] = pos(e);
    m.el.style.left = x + '%';
    m.el.style.top = y + '%';
  });
  const end = e => {
    if (!m || e.pointerId !== m.id) return;
    const o = save.stk[m.i];
    if (o && $('sb')) {
      const [x, y] = pos(e);
      if (m.go) {
        if (x < -4 || x > 104 || y < -4 || y > 104) save.stk.splice(m.i, 1);
        else {
          o[1] = Math.round(x * 10) / 10;
          o[2] = Math.round(y * 10) / 10;
          save.stk.push(save.stk.splice(m.i, 1)[0]);
        }
      } else o[3] = o[3] >= 44 ? 16 : o[3] + 7;
      save.stkT = Date.now();
      store(1);
      chime([784]);
    }
    m = null;
    stick();
  };
  D.addEventListener('pointerup', end);
  D.addEventListener('pointercancel', end);
}
