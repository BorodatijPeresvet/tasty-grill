// Правила сохранения: одна таблица на все случаи — загрузку, облако, перенос по коду, отмену хода и «Начать заново»
// Каждое поле: [значение по умолчанию, чистка, слияние, где участвует].
//   чистка   — приводит любое чужое или испорченное значение к правильному виду
//   слияние  — (моё, чужое, how, r, o) → новое; how: cloud — из облака, newer — там запись свежее; r — всё чужое, o — всё моё до слияния
//   участвует — code: едет в коде переноса; undo: возвращается отменой хода; keep: остаётся после «Начать заново»
// Новое поле добавляется только сюда.
const lim9 = (x, m) => Math.min(m, Math.max(0, +x || 0)) | 0,
  num = m => x => lim9(x, m),
  nums = (n, m) => a => Array.from({ length: n }, (_, i) => lim9(a?.[i], m)),
  time = x => (+x > 0 && +x < 1e15 ? +x : 0),
  text = n => x => (typeof x === 'string' || typeof x === 'number' ? ('' + x).slice(0, n) : ''),
  arr = a => (Array.isArray(a) ? a : []),
  obj = o => (o && typeof o === 'object' ? o : {});
const cleanDays = a =>
    [...new Set(arr(a).map(String))]
      .filter(x => /^\d{4}-\d\d-\d\d$/.test(x))
      .sort()
      .slice(-120),
  cleanPos = o =>
    Object.fromEntries(
      Object.entries(obj(o))
        .filter(
          ([k, v]) =>
            (Object.hasOwn(SPOT, k) || /^p[0-8]$/.test(k)) &&
            Array.isArray(v) &&
            v.length > 1 &&
            v.slice(0, 2).every(Number.isFinite),
        )
        .map(([k, v]) => [k, [Math.min(130, Math.max(-60, v[0])), Math.min(46, Math.max(0, v[1]))]]),
    ),
  cleanStk = a =>
    arr(a)
      .filter(Array.isArray)
      .map(([k, x, y, z]) => [lim9(k, 99), +x || 0, +y || 0, Math.max(10, lim9(z, 60))])
      .filter(q => q[0] < STK.length)
      .slice(0, 60),
  cleanPl = a =>
    arr(a)
      .filter(m => m && typeof m.t === 'string' && typeof m.f === 'string')
      .slice(0, 20)
      .map(m => ({ t: m.t.slice(0, 300), f: m.f.slice(0, 20), r: m.r ? 1 : 0, a: time(m.a) })),
  cleanPlx = a =>
    arr(a)
      .filter(x => Array.isArray(x) && typeof x[0] === 'string' && x[1] > 0)
      .map(x => [x[0].slice(0, 330), time(x[1])])
      .slice(-60),
  // раскраска: у каждого листа список «точка и цвет»
  cleanClr = a =>
    PAGES.map((_, i) =>
      arr(a?.[i])
        .filter(f => Number.isInteger(f) && f >= 0 && f < SEED * WHITE)
        .slice(0, 600),
    ),
  cleanCafe = c => (c && typeof c === 'object' ? { g: lim9(c.g, 4), c: lim9(c.c, 3), r: lim9(c.r, 3), p: lim9(c.p, 3) } : null),
  cleanWk = w => {
    if (!w || typeof w.k !== 'string' || !Array.isArray(w.t) || w.t.length !== 3) return null;
    const good = t =>
      Array.isArray(t) &&
      t[1] > 0 &&
      (t[0] === 'g'
        ? ALL.includes(t[2])
        : t[0] === 'k'
          ? ['fruit', 'veg', 'meat'].includes(t[2])
          : ['lv', 'ord', 'day', 'st'].includes(t[0]));
    return w.t.every(good) ? { k: w.k.slice(0, 10), t: w.t.map(t => t.slice(0, 3)), p: nums(3, 999)(w.p) } : null;
  };
// Удалённое письмо помнится отметкой со временем: из облака оно не вернётся, но прислать его заново можно
const idOf = m => m.t + '\n' + m.f,
  joinPlx = (a, b) => {
    const X = new Map();
    for (const [k, v] of [...a, ...arr(b)]) X.set(k, Math.max(v, X.get(k) || 0));
    return [...X].slice(-60);
  },
  joinPl = (a, b, how, r, o) => {
    const X = new Map(joinPlx(o.plx, r.plx)),
      L = a.map(m => ({ ...m }));
    for (const m of b) {
      const was = L.find(q => idOf(q) === idOf(m));
      if (was) {
        was.r = was.r || m.r;
        was.a = Math.max(was.a || 0, m.a);
      } else if (L.length < 20) L.push(m);
    }
    return L.filter(m => !(X.get(idOf(m)) >= (m.a || 0)));
  };
// Правила слияния
const mine = a => a,
  best = (a, b) => (a > b ? a : b),
  each = (a, b) => a.map((x, i) => Math.max(x, b[i])),
  // где остановились: облако место не сдвигает, код переноса продвигает вперёд
  ahead = (a, b, how) => (how.cloud ? a : best(a, b)),
  // из облака — свежее, по коду — лучшее
  fresher = (a, b, how) => (how.cloud ? (how.newer ? b : a) : best(a, b)),
  empty = v => !v || !Object.keys(v).length,
  // из облака — свежее, по коду — только на пустое место
  filling = (a, b, how) => (how.newer || (!how.cloud && empty(a)) ? b : a),
  // наклейки: в облаке побеждает последняя правка, даже если ею всё убрали
  lastStk = (a, b, how, r, o) => {
    const mineT = o.stkT,
      hisT = r.stkT || 0;
    return r.stk && ((how.cloud && hisT > mineT) || (!mineT && !o.stk.length)) ? b : a;
  },
  week2 = (a, b) => (b && (!a || b.k > a.k || (b.k === a.k && sum(b.p) > sum(a.p))) ? b : a);
const FIELDS = {
  // уровни и звёзды
  lv: [0, num(DAILY - 1), ahead, 'code'],
  kl: [0, num(KIDS.length - 1), ahead, 'code'],
  kid: [0, num(1), mine, 'keep'],
  done: [[], nums(DAILY, 1), each, 'code'],
  st: [[], nums(DAILY, 3), each, 'code'],
  kd: [[], nums(KIDS.length, 1), each, 'code'],
  fst: [0, num(999), best, 'code'],
  fsd: ['', text(10), best, ''],
  fl: [null, x => (x && typeof x === 'object' ? { v: x.v | 0, n: x.n | 0, w: text(4000)(x.w) } : null), mine, ''],
  school: [0, num(2), best, 'code'],
  lid: [0, num(1), best, 'code'],
  tut: [0, num(1), best, ''],
  // приправа, дружба, рецепты
  hearts: [0, num(4), fresher, 'code undo'],
  spice: [1, num(9), fresher, 'code undo'],
  fr: [[], nums(9, 9999), each, 'code undo'],
  eat: [[], nums(NAMES.length, 9999), each, 'code undo'],
  big: [0, num(9999), best, 'code undo'],
  // «Накорми друга»: сколько раз накормили досыта и когда был подарок
  fdn: [0, num(9999), best, ''],
  fdd: ['', text(10), best, ''],
  // уровень дня, задания недели, подарки
  day: ['', text(10), best, ''],
  best: [0, num(9999), (a, b, how, r, o) => (!r.day || r.day < o.day || !b ? a : r.day > o.day || !a ? b : Math.min(a, b)), ''],
  dl: [[], cleanDays, (a, b) => cleanDays([...a, ...b]), 'code'],
  wk: [null, cleanWk, week2, 'undo'],
  wkn: [0, num(999), best, 'code undo'],
  gift: ['', text(10), best, ''],
  hol: ['', text(10), best, ''],
  // сад, кафе, наряды, наклейки, истории, письма
  gd: [0, num(99), best, ''],
  pos: [{}, cleanPos, filling, 'code'],
  photo: [0, num(1), best, ''],
  wear: [[], nums(9, WEAR.length), (a, b, how) => (how.cloud ? (how.newer ? b : a) : a.map((x, i) => x || b[i])), 'code'],
  cafe: [null, cleanCafe, (a, b, how) => (b && (how.newer || !a) ? b : a), 'code'],
  cfn: [0, num(99), best, ''],
  stk: [[], cleanStk, lastStk, 'code'],
  stkT: [0, time, lastStk, 'code'],
  skn: [0, num(99), best, ''],
  // раскраска: в код переноса не входит, чтобы ссылка осталась короткой
  clr: [[], cleanClr, (a, b, how, r, o) => a.map((x, i) => (b[i]?.length && (!x.length || (r.clt || 0) > o.clt) ? b[i] : x)), ''],
  clt: [0, time, best, ''],
  clo: [0, num(1e6), (a, b) => a | b, ''],
  clg: [0, num(1e6), (a, b) => a | b, ''],
  tl: [[], nums(9, 1), each, 'code'],
  ml: [[], nums(LET.length, 1), each, 'code'],
  mu: [0, num(LET.length), mine, ''],
  md: ['', text(10), best, ''],
  pl: [[], cleanPl, joinPl, ''],
  plx: [[], cleanPlx, joinPlx, ''],
  // медали считаются из прогресса, fresh — список новостей для окна «Медали»
  med: [null, a => (Array.isArray(a) ? a.map(num(99)) : null), mine, ''],
  fresh: [
    [],
    a =>
      arr(a)
        .filter(x => typeof x === 'string')
        .slice(0, 12),
    mine,
    '',
  ],
  // фон и сезон
  mood: [0, num(8), (a, b, how, r, o) => (how.newer && (r.sea === o.sea || !o.sea) ? b : a), 'undo'],
  sea: ['', text(10), mine, ''],
  win: [0, num(9999), mine, ''],
  winOwn: [0, num(1), mine, ''],
  // настройки телефона
  mute: [false, x => !!x, mine, 'keep'],
  music: [true, x => !!x, mine, 'keep'],
  vib: [true, x => !!x, mine, 'keep'],
  voice: [true, x => !!x, mine, 'keep'],
  brief: [true, x => !!x, mine, 'keep'],
  calm: [false, x => !!x, mine, 'keep'],
  // имя, семья: сливаются вместе со списком игроков (adopt)
  nm: ['', text(14), mine, 'code keep'],
  av: [0, num(8), mine, 'code keep'],
  fam: [null, a => (Array.isArray(a) ? famOk(a) : null), mine, 'keep'],
  ft: [0, time, mine, 'keep'],
  // t — время последней записи, rs — когда начали заново
  t: [0, time, (a, b, how) => (how.newer ? b : a), ''],
  rs: [0, time, mine, ''],
};
const copy = v => (v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v),
  withFlag = f => Object.keys(FIELDS).filter(k => FIELDS[k][3].split(' ').includes(f)),
  UNDO = withFlag('undo'),
  // Чистые значения только тех полей, которые в записи есть
  cleanSave = raw => {
    const r = {};
    for (const k in FIELDS) if (Object.hasOwn(obj(raw), k) && raw[k] !== undefined) r[k] = FIELDS[k][1](copy(raw[k]));
    return r;
  },
  newSave = () => cleanSave(Object.fromEntries(Object.entries(FIELDS).map(([k, f]) => [k, f[0]]))),
  part = (o, flag) => Object.fromEntries(withFlag(flag).map(k => [k, copy(o[k])]));
// Связи между полями
const settleSave = () => {
  save.st = save.st.map((n, i) => Math.max(n, save.done[i]));
  if (save.mu && save.ml[save.mu - 1]) save.mu = 0;
};
// Снимок для отмены хода. big занято признаком большого заказа, поэтому счётчик зовётся bn
const snapKey = k => (k === 'big' ? 'bn' : k),
  keepUndo = () => Object.fromEntries(UNDO.map(k => [snapKey(k), copy(save[k])])),
  backUndo = h => {
    // в партиях, начатых на старой версии, неделя лежит строкой
    const wk = typeof h.wk === 'string' ? JSON.parse(h.wk) : h.wk,
      r = cleanSave(Object.fromEntries(UNDO.map(k => [k, k === 'wk' ? wk : h[snapKey(k)]])));
    // посреди партии началась новая неделя: её задания не откатываем
    if (r.wk?.k !== save.wk?.k || !r.wk) {
      delete r.wk;
      delete r.wkn;
    }
    Object.assign(save, r);
  };
// Слияние с чужой записью. Снимки ходов поднимаются вместе с ней, иначе отмена вернула бы старые значения
function mergeSave(raw, how) {
  const r = cleanSave(raw),
    o = { ...save };
  for (const k in r) save[k] = FIELDS[k][2](o[k], r[k], how, r, o);
  settleSave();
  save.med = medals();
  const up = (a, b) => (Array.isArray(a) ? a.map((x, i) => Math.max(x || 0, b[i] || 0)) : Math.max(a || 0, b));
  for (const h of hist)
    for (const k of UNDO) {
      const n = snapKey(k),
        rule = FIELDS[k][2];
      if (!(k in r) || h[n] === undefined) continue;
      if (rule === each || rule === best || (rule === fresher && (how.newer || !how.cloud))) h[n] = up(h[n], r[k]);
      else if (rule !== fresher && save[k] !== o[k]) h[n] = copy(save[k]);
    }
  keepGame.k = '';
  if (hist.length) keepGame();
  deco();
}
