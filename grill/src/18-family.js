// Праздники семьи
// ---------- Праздники семьи: дни рождения хранятся на устройстве и в аккаунте игрока
const MON = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ],
  mmdd = d => dayKey(d).slice(5);
const isDay = (d, x) => {
  const k = mmdd(d);
  return x === k || (x === '02-29' && k === '02-28' && new Date(d.getFullYear(), 1, 29).getMonth() !== 1);
};
const holiday = (d = new Date()) => {
  const b = me.fam.filter(f => isDay(d, f.d)).map(f => f.n);
  if (b.length) return { b: 1, h: 'С днём рождения!', t: b.join(' и ') };
  const k = mmdd(d);
  return k === '12-31' || k === '01-01'
    ? { h: 'С Новым годом!', t: 'Пусть год будет вкусным' }
    : k === '03-08'
      ? { h: 'С 8 Марта!', t: 'Весны и цветов' }
      : null;
};
const daysTo = x => {
  const d = new Date();
  for (let i = 0; i < 366; i++) {
    if (isDay(d, x)) return i;
    d.setDate(d.getDate() + 1);
  }
  return 366;
};
const CAKE = '<i style="background-image:var(--d_cake)"></i>',
  BALL = '<i style="background-image:var(--d_balloons)"></i>';
function greet() {
  const h = holiday(),
    d = today();
  if (!h || save.hol === d || $('dlg').open) return;
  save.hol = d;
  const add = o => (o.spice = Math.min(9, o.spice + 2));
  add(save);
  hist.forEach(add);
  store(1);
  meters();
  log('праздник');
  salute();
  show(
    `<div id="fr">${party()}</div><h2>${h.h}</h2><p class="big">${esc(h.t)}</p><div class="ck">${h.b ? CAKE : GIFT}</div><p>Подарок от друзей: две приправы!</p><button class="go" data-do="x">Ура!</button>`,
    'wide',
  );
}
function family() {
  const L = me.fam.map((f, i) => [daysTo(f.d), f, i]).sort((a, b) => a[0] - b[0]);
  show(
    `<h2>Праздники семьи</h2>${L.length ? `<div id="fm">${L.map(([n, f, i]) => `<div><b>${esc(f.n)}</b><small>${+f.d.slice(3)} ${MON[f.d.slice(0, 2) - 1]}, ${n ? `через ${count(n, 'день', 'дня', 'дней')}` : 'сегодня!'}</small><button data-hush data-fd="${i}" aria-label="Убрать">×</button></div>`).join('')}</div>` : '<p>Впишите дни рождения. В этот день друзья поздравят по имени, а в саду будут торт и шарики</p>'}
 ${me.fam.length < 10 ? `<input id="fn1" maxlength="14" autocomplete="off" aria-label="Имя" placeholder="Имя"><div class="fd"><select id="fd1" aria-label="День">${[...Array(31)].map((_, i) => `<option>${i + 1}</option>`).join('')}</select><select id="fd2" aria-label="Месяц">${MON.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select></div><p id="fe"></p><button data-do="addfam">Добавить</button>` : ''}<button data-do="who">Назад</button>`,
    'wide',
  );
}
const saveFam = () => {
  me.ft = save.ft = Date.now();
  save.fam = me.fam;
  keepWho();
  store(1);
  family();
};
function addFam() {
  const n = $('fn1').value.trim().slice(0, 14),
    d = +$('fd1').value,
    m = +$('fd2').value;
  if (!n) {
    $('fn1').focus();
    $('fe').textContent = 'Напишите имя';
    return;
  }
  if (d > new Date(2028, m, 0).getDate()) {
    $('fe').textContent = 'Такого дня нет, проверьте число';
    return;
  }
  me.fam.push({ n, d: `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` });
  saveFam();
}
