// Письма, коды, слияние прогресса
// ---------- Письма от друзей: раз в два дня, и личные письма по коду
const LET = [
  [0, 'Привет! Сегодня поймал солнечного зайчика. Он тёплый и пахнет лососем. Приходи, покажу!'],
  [1, 'Я сижу в тёплой воде и думаю о хорошем. О тебе, например. Не спеши сегодня никуда.'],
  [2, 'Я посадила морковку, а выросла ромашка. Так даже красивее! Собрала для тебя букет.'],
  [0, 'Мурр. Проверил: на твоём стуле спать удобнее всего. Возвращайся скорее, я его согрел.'],
  [3, 'Нашёл в лесу самый рыжий листик на свете. Почти как мой хвост. Дарю!'],
  [1, 'Кукуруза сегодня вышла золотая. Без тебя бы так не получилось. Спасибо, что ты есть.'],
  [4, 'Пф-пф! Это я не сержусь, это я радуюсь. Клубника удалась!'],
  [2, 'Если вдруг грустно, представь, что я держу тебя за руку. Лапки у меня мягкие.'],
  [5, 'Гав! Я выучил новое слово: «друг». Сразу подумал о тебе!'],
  [3, 'Устроил вечером чай с малиной. Одну чашку поставил для тебя, она ещё тёплая.'],
  [6, 'Ночью было так тихо, что я услышал, как растут звёзды. Угу, честно. Одна точно твоя.'],
  [0, 'Сегодня день ничегонеделания. Я его только что придумал. Присоединяйся!'],
  [7, 'У нас на льдине ветрено, зато весело! Прокатился на животе и помахал тебе крылом.'],
  [4, 'Я связал шарфик. Вышел коротковат, зато с любовью. Носи на здоровье!'],
  [8, 'Облака сегодня похожи на меня. Бе-е-е! Посмотри в окошко и улыбнись.'],
  [1, 'Всё получится. А если не сразу, то сначала перекус, потом ещё раз.'],
  [5, 'Закопал косточку на счастье. Забыл где. Значит, счастье теперь везде!'],
  [2, 'Утром на арке расцвела новая роза. Мы решили назвать её в твою честь.'],
];
const FROM = ['Кот', 'Капибара', 'Зайка', 'Панда', 'Ёжик', 'Щенок', 'Совёнок', 'Пингвин', 'Овечка'],
  newMail = () => save.pl.filter(m => !m.r).length + (save.mu ? 1 : 0);
function post() {
  if (save.mu || school || n1(save.done) + n1(save.kd) < 3) return;
  const d = today();
  if (save.md && (new Date(d) - new Date(save.md)) / 864e5 < 2) return;
  const i = LET.findIndex(([g], i) => !save.ml[i] && open(g));
  if (i < 0) return;
  save.mu = i + 1;
  save.md = d;
  store(1);
  log('письмо', { от: WHO[LET[i][0]] });
}
function mail() {
  const own = save.pl,
    got = LET.map((l, i) => [l, i])
      .filter(([, i]) => save.ml[i])
      .reverse();
  show(
    `<h2>Письма</h2><div id="ma" tabindex="0">${save.mu ? `<button class="ar" data-ml="${save.mu - 1}"><i style="background-image:var(--${PIC[LET[save.mu - 1][0]]}1)"></i><span><b>${FROM[LET[save.mu - 1][0]]}</b><small><u>Новое письмо!</u></small></span></button>` : ''}${own
      .map((m, i) => [m, i])
      .reverse()
      .map(
        ([m, i]) =>
          `<button class="ar" data-hush="письмо" data-pm="${i}"><i style="background-image:var(--l_${m.r ? 'open' : 'shut'})"></i><span><b>${esc(m.f)}</b><small>${m.r ? esc(m.t.slice(0, 26)) + (m.t.length > 26 ? '…' : '') : '<u>Новое письмо!</u>'}</small></span></button>`,
      )
      .join(
        '',
      )}${got.map(([l, i]) => `<button class="ar" data-ml="${i}"><i style="background-image:var(--${PIC[l[0]]}1)"></i><span><b>${FROM[l[0]]}</b><small>${l[1].slice(0, 26)}…</small></span></button>`).join('') || (save.mu || own.length ? '' : '<p>Друзья напишут, когда вы немного поиграете</p>')}</div><button data-do="write">Написать письмо</button><button data-do="code">У меня есть код</button>${bk()}`,
    'wide',
  );
}
function letter(i, own) {
  const m = own ? save.pl[i] : null;
  if ((own && !m) || (!own && !LET[i])) return mail();
  const fresh = own ? !m.r : save.mu === i + 1,
    g = own ? 0 : LET[i][0];
  if (fresh) {
    if (own) m.r = 1;
    else {
      save.ml[i] = 1;
      save.mu = 0;
      const add = o => (o.spice = Math.min(9, o.spice + 1));
      add(save);
      hist.forEach(add);
    }
    store(1);
    meters();
    chime([659, 784, 988, 1319]);
  }
  show(
    `${own ? `<div class="env"></div>` : `<div id="fr" class="one"><i style="background-image:var(--f_${PIC[g]}1)"></i></div>`}<div id="le"><p>${esc(own ? m.t : LET[i][1])}</p><b>${esc(own ? m.f : FROM[g])}</b></div>${fresh && !own ? '<p>В конверте приправа!</p>' : ''}<div class="gb"><button data-do="mail">К письмам</button>${own ? `<button data-pdel="${i}">Удалить</button>` : ''}</div>`,
    'wide',
  );
}
const write = () =>
  show(
    `<div class="env"></div><h2>Письмо</h2><p>Напишите тёплые слова тому, кто играет на другом телефоне</p><textarea id="wt1" maxlength="300" rows="4" aria-label="Текст письма" placeholder="Текст письма"></textarea><input id="wt2" maxlength="20" autocomplete="off" aria-label="От кого" placeholder="От кого" value="${esc(save.nm || '')}"><p id="fe"></p><button class="go" data-do="seal">Запечатать</button><button data-do="mail">Назад</button>`,
    'wide',
  );
// Коды: письмо или прогресс целиком внутри строки, никуда не отправляются, пока человек сам не перешлёт
const b64 = u => {
    let x = '';
    for (const c of u) x += String.fromCharCode(c);
    return btoa(x).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  un64 = x => Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const flow = async (u, T) => {
  const R = new Blob([u]).stream().pipeThrough(T).getReader(),
    a = [];
  let n = 0;
  for (;;) {
    const { done, value } = await R.read();
    if (done) break;
    n += value.length;
    if (n > 2e5) {
      R.cancel();
      throw Error('слишком большой код');
    }
    a.push(value);
  }
  const o = new Uint8Array(n);
  let p = 0;
  for (const c of a) {
    o.set(c, p);
    p += c.length;
  }
  return o;
};
const pack = async (o, plain) => {
  const u = new TextEncoder().encode(JSON.stringify(o));
  return window.CompressionStream && !plain ? 'VG1.' + b64(await flow(u, new CompressionStream('deflate'))) : 'VG0.' + b64(u);
};
const unpack = async x => {
  const m = /VG([01])\.([\w-]{4,60000})/.exec(x);
  if (!m) return;
  try {
    const u = un64(m[2]);
    return JSON.parse(new TextDecoder().decode(m[1] === '1' ? await flow(u, new DecompressionStream('deflate')) : u));
  } catch (_) {}
};
const SITE = !window.claude && /^https?:/.test(location.protocol);
let parcel = '';
function sealed(code, h, p) {
  parcel = SITE ? location.origin + location.pathname + '#' + code : code;
  show(
    `<h2>${h}</h2><p>${p}</p><textarea id="cd" readonly rows="3" aria-label="Код">${parcel}</textarea><p id="fe"></p><button class="go" data-do="pshare">${navigator.share ? 'Отправить' : 'Скопировать'}</button><button data-do="x">Закрыть</button>`,
    'wide',
  );
}
async function pshare() {
  if (navigator.share)
    try {
      return await navigator.share({ text: parcel });
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  try {
    await navigator.clipboard.writeText(parcel);
    $('fe').textContent = 'Скопировано!';
  } catch (_) {
    $('cd')?.select();
    $('fe').textContent = 'Выделите и скопируйте текст';
  }
}
async function seal() {
  const t = $('wt1').value.trim().slice(0, 300),
    f = $('wt2').value.trim().slice(0, 20);
  if (!t || !f) {
    $(t ? 'wt2' : 'wt1').focus();
    $('fe').textContent = t ? 'Подпишитесь' : 'Напишите пару слов';
    return;
  }
  sealed(
    await pack({ k: 'l', t, f }, true),
    'Письмо готово',
    'Отправьте его в любом мессенджере. Прочитать сможет тот, у кого есть этот код',
  );
}
const moveOut = async () => {
  const v = {};
  for (const k of [
    'done',
    'st',
    'kd',
    'fr',
    'eat',
    'tl',
    'dl',
    'spice',
    'hearts',
    'wkn',
    'big',
    'fst',
    'stk',
    'cafe',
    'ml',
    'wear',
    'pos',
    'lv',
    'kl',
    'win',
    'school',
    'lid',
    'nm',
    'av',
  ])
    v[k] = save[k];
  sealed(
    await pack({ k: 'p', s: v }),
    'Код прогресса',
    'Откройте на другом телефоне или вставьте в «Настройки → Перенести прогресс». Здесь всё останется как есть',
  );
};
const carry = () =>
  show(
    `<h2>Перенести прогресс</h2><p>Продолжайте на другом телефоне с того же места</p><button class="go" data-do="mout">Получить код</button><h3>Или вставьте код сюда</h3><textarea id="ci" rows="3" aria-label="Код" placeholder="Код или ссылка"></textarea><p id="fe"></p><button data-do="min">Принять код</button><button data-do="set">Назад</button>`,
    'wide',
  );
const enterCode = () =>
  show(
    `<h2>Код письма</h2><textarea id="ci" rows="3" aria-label="Код" placeholder="Код или ссылка"></textarea><p id="fe"></p><button class="go" data-do="min">Открыть</button><button data-do="mail">Назад</button>`,
    'wide',
  );
let guestSave = null;
async function takeCode(x) {
  const o = await unpack('' + x);
  if (o && school) leave();
  if (o?.k === 'l' && typeof o.t === 'string' && typeof o.f === 'string') {
    const t = o.t.slice(0, 300),
      f = o.f.slice(0, 20);
    let i = save.pl.findIndex(m => m.t === t && m.f === f);
    if (i < 0) {
      save.pl = save.pl.concat({ t, f, r: 0, a: Date.now() }).slice(-20);
      i = save.pl.length - 1;
    }
    letter(i, true);
    return true;
  }
  if (o?.k === 'p' && o.s && typeof o.s === 'object') {
    guestSave = o.s;
    const d = list(o.s.done, DAILY).filter(Boolean).length,
      z = sum(list(o.s.st, DAILY)) + list(o.s.kd, KIDS.length).filter(Boolean).length;
    show(
      `<h2>Нашёлся прогресс!</h2><p><b>${esc(('' + (o.s.nm || 'Игрок')).slice(0, 14))}</b>: ${count(d, 'уровень', 'уровня', 'уровней')}, ${count(z, 'звезда', 'звезды', 'звёзд')}</p><p>Добавить его к игроку <b>${esc(nameOf(me.cur))}</b>? Ничего не пропадёт, останется лучшее из двух</p><button class="go" data-do="mmerge">Добавить</button><button data-do="x">Не надо</button>`,
      'wide',
    );
    return true;
  }
  const e = $('fe');
  if (e)
    e.textContent =
      /VG1\./.test(x) && !window.DecompressionStream
        ? 'Этот телефон не умеет читать такой код: обновите систему или браузер'
        : 'Не получилось прочитать код. Скопируйте его целиком';
  return false;
}
// Лучшее из двух: числа чистятся, чужой текст внутрь не попадает
const lim9 = (x, m) => Math.min(m, Math.max(0, +x || 0)) | 0,
  pairs = a =>
    (Array.isArray(a) ? a : [])
      .filter(Array.isArray)
      .map(([k, x, y, z]) => [lim9(k, 99), +x || 0, +y || 0, Math.max(10, lim9(z, 60))])
      .filter(q => q[0] < STK.length)
      .slice(0, 60);
// Удалённое письмо помнится отметкой со временем: из облака оно не вернётся, но прислать его заново можно
const idOf = m => m.t + '\n' + m.f,
  gone = () => {
    const X = new Map(save.plx);
    save.pl = save.pl.filter(m => !(X.get(idOf(m)) >= (m.a || 0)));
  },
  cleanX = a =>
    (Array.isArray(a) ? a : [])
      .filter(x => Array.isArray(x) && typeof x[0] === 'string' && x[1] > 0)
      .map(x => [x[0].slice(0, 330), +x[1]]);
const cleanPos = o =>
  Object.fromEntries(
    Object.entries(o && typeof o === 'object' ? o : {})
      .filter(
        ([k, v]) => (k in SPOT || /^p[0-8]$/.test(k)) && Array.isArray(v) && v.slice(0, 2).every(Number.isFinite) && v.length > 1,
      )
      .map(([k, v]) => [k, [Math.min(130, Math.max(-60, v[0])), Math.min(46, Math.max(0, v[1]))]]),
  );
// Пришедший прогресс поднимает и снимки ходов, иначе отмена вернула бы старые значения
const lift = (R, sp) => {
  const up = (a, b) => a.map((x, i) => Math.max(x, lim9(b?.[i], 9999)));
  for (const h of hist) {
    if (h.fr) h.fr = up(h.fr, R.fr);
    if (h.eat) h.eat = up(h.eat, R.eat);
    h.spice = Math.max(h.spice, sp);
    h.bn = Math.max(h.bn | 0, lim9(R.big, 9999));
    h.wkn = Math.max(h.wkn | 0, lim9(R.wkn, 999));
  }
  keepGame.k = '';
  if (hist.length) keepGame();
};
function mergeNew(R, newer, cloud) {
  save.fst = Math.max(save.fst | 0, lim9(R.fst, 999));
  save.big = Math.max(save.big | 0, lim9(R.big, 9999));
  save.ml = LET.map((_, i) => (save.ml[i] || R.ml?.[i] ? 1 : 0));
  if (save.mu && save.ml[save.mu - 1]) save.mu = 0;
  if (R.md > save.md && /^[\d-]{8,10}$/.test(R.md)) save.md = R.md;
  if (Array.isArray(R.pl))
    for (const m of R.pl.slice(0, 20))
      if (m && typeof m.t === 'string' && typeof m.f === 'string') {
        const o = save.pl.find(q => q.t === m.t && q.f === m.f);
        if (o) {
          o.r = o.r || m.r ? 1 : 0;
          o.a = Math.max(o.a || 0, +m.a || 0);
        } else if (save.pl.length < 20) save.pl.push({ t: m.t.slice(0, 300), f: m.f.slice(0, 20), r: m.r ? 1 : 0, a: +m.a || 0 });
      }
  {
    const X = new Map();
    for (const [k, v] of cleanX(save.plx).concat(cleanX(R.plx))) X.set(k, Math.max(v, X.get(k) || 0));
    save.plx = [...X].slice(-60);
    gone();
  }
  if (Array.isArray(R.stk) && ((cloud && (+R.stkT || 0) > (+save.stkT || 0)) || (!save.stk.length && !save.stkT))) {
    save.stk = pairs(R.stk);
    save.stkT = +R.stkT || 0;
  }
  if ((newer || !save.cafe) && R.cafe && typeof R.cafe === 'object')
    save.cafe = { g: lim9(R.cafe.g, 4), c: lim9(R.cafe.c, 3), r: lim9(R.cafe.r, 3), p: lim9(R.cafe.p, 3) };
  deco();
}
function mergeIn() {
  const R = guestSave;
  guestSave = null;
  if (!R) return;
  const d = list(R.done, DAILY);
  for (let i = 0; i < DAILY; i++) if (d[i]) save.done[i] = 1;
  for (const [k, n, m] of [
    ['st', DAILY, 3],
    ['kd', KIDS.length, 1],
    ['eat', NAMES.length, 9999],
    ['fr', 9, 9999],
    ['tl', 9, 1],
  ]) {
    const r = list(R[k], n);
    save[k] = list(save[k], n).map((x, i) => Math.max(x, lim9(r[i], m)));
  }
  if (Array.isArray(R.dl)) save.dl = save.dl.concat(R.dl.filter(x => /^\d{4}-\d\d?-\d\d?$/.test(x)));
  tidy();
  save.spice = Math.max(save.spice, lim9(R.spice, 9));
  save.wkn = Math.max(save.wkn | 0, lim9(R.wkn, 999));
  save.lv = Math.max(save.lv | 0, lim9(R.lv, DAILY - 1));
  save.kl = Math.max(save.kl | 0, lim9(R.kl, KIDS.length - 1));
  save.school = Math.max(save.school | 0, lim9(R.school, 2));
  save.lid = save.lid || lim9(R.lid, 1);
  save.wear = ALL.map(i => save.wear[i] || lim9(R.wear?.[i], WEAR.length));
  mergeNew(R, false);
  if (!Object.keys(save.pos).length) save.pos = cleanPos(R.pos);
  save.med = medals();
  lift(R, save.spice);
  log('прогресс перенесён', {});
  store(1);
  look();
  $('dlg').close();
  home(true);
  greetNew('Готово! Прогресс на месте');
}
const greetNew = t =>
  show(
    `<div id="fr">${party()}</div><h2>${t.split('! ')[0]}!</h2><p>${t.split('! ')[1]}</p><button data-do="x">Ура!</button>`,
    'wide',
  );
const fromLink = () => {
  const h = location.hash;
  if (!/VG[01]\./.test(h)) return;
  history.replaceState(null, '', location.pathname + location.search);
  setTimeout(() => takeCode(h), 500);
};
addEventListener('hashchange', fromLink);
