// Настройки и выбор игрока
const settings = () =>
  show(
    `<h2>Настройки</h2>${[['mute', 'Звуки', !save.mute], ['music', 'Музыка', save.music && !save.mute], ...('vibrate' in navigator ? [['vib', 'Вибрация', save.vib]] : []), ...(window.speechSynthesis ? [['voice', 'Голос для малыша', save.voice && !save.mute]] : []), ['calm', 'Спокойный режим', save.calm], ['brief', 'Звёзды перед уровнем', save.brief]].map(([k, n, on]) => `<button class="tg${on ? ' on' : ''}" data-set="${k}" role="switch" aria-checked="${!!on}">${n}<b></b></button>`).join('')}<button class="tg" data-do="how">Как играть<span>›</span></button><button class="tg" data-do="carry">Перенести прогресс<span>›</span></button><button class="tg" data-do="bgs">Фон<span>${MOOD[look.m || 0]} ›</span></button><div class="gb"><button class="lk" data-do="bug">Что-то не так?</button><button class="lk" data-do="anew">Начать заново</button></div><button data-do="x">Готово</button>`,
    'wide',
  );
// Начать заново: только у текущего игрока. rs — когда сбросили, чтобы облако и другие устройства не вернули старое
function anew() {
  const d = n1(save.done.slice(0, DAILY)),
    k = n1(save.kd),
    got = [
      d && count(d, 'уровень', 'уровня', 'уровней'),
      k && count(k, 'детский уровень', 'детских уровня', 'детских уровней'),
      points() && count(points(), 'звезда', 'звезды', 'звёзд'),
    ]
      .filter(Boolean)
      .join(', ');
  show(
    `<h2>Начать заново?</h2><p><b>${esc(nameOf(me.cur))}</b>${got ? `: ${got}` : ''}</p><p>Уровни, звёзды, сад, друзья, наряды и медали исчезнут, вернуть их будет нельзя. Имя, настройки и праздники семьи останутся${me.list.length > 1 ? ', другие игроки тоже' : ''}.</p><button class="go" data-do="set">Оставить как есть</button><button data-do="wipe">Стереть и начать заново</button>`,
    'wide',
  );
}
function wipe(rs = Date.now()) {
  const keep = { ...part(save, 'keep'), rs };
  land();
  run++;
  hist = [];
  sel = tip = null;
  busy = mode = false;
  news = [];
  keepGame.k = '';
  try {
    localStorage.removeItem(GAME());
    localStorage.removeItem(GAME() + '-2');
    localStorage.setItem(keyOf('tasty-grill'), JSON.stringify(keep));
  } catch (_) {}
  load();
  Object.assign(save, keep);
  ready();
  log('начато заново', {});
  boot();
}
const setting = k => {
  if (k === 'mute') save.mute = !save.mute;
  else if (k === 'music') {
    save.music = !(save.music && !save.mute);
    if (save.music) save.mute = false;
  } else if (k === 'brief') save.brief = !save.brief;
  else if (k === 'calm') {
    save.calm = !save.calm;
    draw();
  } else if (k === 'voice') {
    save.voice = !(save.voice && !save.mute);
    if (save.voice) save.mute = false;
  } else {
    save.vib = !save.vib;
    buzz(40);
  }
  store();
  sound();
  music();
  chime([659]);
  settings();
};
// ---------- Кто играет
const other = n => {
  if (n === me.cur) return save;
  try {
    return JSON.parse(localStorage.getItem(keyOf('tasty-grill', n)) || '{}');
  } catch (_) {
    return {};
  }
};
function switchTo(n) {
  if (!me.list[n]) return;
  store();
  me.cur = n;
  keepWho();
  keepGame.k = '';
  load();
  save.nm = me.list[n].n;
  save.av = me.list[n].a;
  ready();
  rows = rows.slice();
  log('другой игрок', { n: n + 1 });
  cloudUse?.();
  sound();
  music();
  boot();
}
let cloudUse = null,
  form = null;
function players() {
  form = null;
  show(
    `<h2>Кто играет?</h2><div id="wh">${me.list
      .map((p, n) => {
        const o = other(n),
          d = n1((o.done || []).slice(0, DAILY)),
          k = n1(o.kd || []);
        return `<button data-hush data-pl="${n}" class="${n === me.cur ? 'now' : ''}"><i style="background-image:var(--${PIC[p.a]}1)"></i><b>${esc(nameOf(n))}</b><small>${d || !k ? `Уровней: ${d}` : ''}${d && k ? ', ' : ''}${k ? `детских: ${k}` : ''}</small></button>`;
      })
      .join(
        '',
      )}</div><p><small>У каждого свои уровни, звёзды и сад</small></p>${me.list.length < 4 ? '<button data-do="addpl">Новый игрок</button>' : ''}<button data-do="edpl">Изменить имя</button><button data-do="fam">Праздники семьи</button><button data-do="x">Закрыть</button>`,
    'wide',
  );
}
function playerForm(add) {
  form = { add, a: add ? me.list.length % 3 : me.list[me.cur].a };
  show(
    `<h2>${add ? 'Новый игрок' : 'Ваше имя'}</h2><input id="pn" maxlength="14" autocomplete="off" aria-label="Имя" placeholder="Имя" value="${add ? '' : esc(me.list[me.cur].n)}"><div id="pv">${PIC.map((p, i) => (open(i) || i === form.a ? `<button data-hush data-av="${i}" class="${i === form.a ? 'now' : ''}" aria-label="${WHO[i]}"><i style="background-image:var(--${p}1)"></i></button>` : `<button disabled aria-label="Ещё не пришёл">${QM}</button>`)).join('')}</div><button class="go" data-do="savepl">${add ? 'Играть' : 'Сохранить'}</button><button data-do="who">Назад</button>`,
    'wide',
  );
}
function savePlayer() {
  const n = $('pn').value.trim().slice(0, 14),
    f = form;
  if (!f) return;
  if (f.add) {
    if (!n) {
      $('pn').focus();
      $('pn').placeholder = 'Напишите имя';
      return;
    }
    const { mute, music: mu, vib, voice } = save;
    me.list.push({ n, a: f.a });
    $('dlg').close();
    switchTo(me.list.length - 1);
    Object.assign(save, { mute, music: mu, vib, voice });
    return store(1);
  }
  me.list[me.cur] = { n, a: f.a };
  save.nm = n;
  save.av = f.a;
  keepWho();
  store(1);
  home(isHome());
  players();
}
$('dlg').addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target.id === 'pn' || e.target.id === 'fn1')) {
    e.preventDefault();
    e.target.id === 'pn' ? savePlayer() : addFam();
  }
});
