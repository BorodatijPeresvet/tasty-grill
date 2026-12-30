// Ход, готовка, приправа, отмена, начало уровня
async function doMove(a, i, b, j, at) {
  if (busy) return;
  if (school) {
    const m = cur()?.m;
    if (!m || a !== m[0] || b !== m[2]) {
      sel = null;
      draw();
      return nudge();
    }
    [a, i, b, j] = m;
  }
  bare(a, i);
  const me = run,
    from = at || slot(a, i).getBoundingClientRect(),
    to = slot(b, j).getBoundingClientRect(),
    k = s[a][0][i];
  fx = fx.filter(f => f.a !== a && (f.a !== b || f.i !== j));
  hist.push(snap());
  move(s, a, i, b, j);
  sel = tip = null;
  log('ход', { a: a + 1, i: i + 1, b: b + 1, j: j + 1, k: NAMES[k - 1] });
  chime([587]);
  const X = from.left - to.left,
    Y = from.top - to.top;
  await after(me, MOVE, {
    b,
    j,
    k: [
      { transform: `translate(${X}px,${Y - 7}px)` },
      { transform: `translate(${X / 2}px,${Y / 2 - 30}px) rotate(${X > 0 ? -10 : 10}deg)` },
      { transform: 'none' },
    ],
  });
}
// Тройка отрывается от гриля: жарится и летит к гостю отдельными картинками, гриль под ней уже свободен
function serve(k, g, R, t, mv, hi = 1) {
  const E = R.map((q, n) => {
      const e = document.createElement('div');
      e.className = 's k gh g' + n;
      e.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px`;
      e.innerHTML = `<i style="${bg(k)}"></i>`.repeat(isKid(lv) ? 1 : 2);
      document.body.append(e);
      if (mv && mv.j === n) {
        e.style.zIndex = 9;
        e.animate(mv.k, { duration: MOVE, easing: 'ease-in-out', fill: 'backwards' });
      }
      return e;
    }),
    c = cats[g % 3];
  due(t, () => {
    let fr = 0,
      ft = performance.now(),
      on = true;
    const tick = () => {
      fr++;
      if (on) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => {
      on = false;
      const f = Math.round((fr * 1000) / (performance.now() - ft));
      if (f < 40) log('рывки', { fps: f });
    }, 900);
    E.forEach(e => e.classList.add('cook'));
    sizzle();
    buzz(30);
    puff({ left: R[0].left, top: R[0].top, width: R[2].left + R[2].width - R[0].left, height: R[0].height }, 7);
    chime([523, 659, 784].map(f => f * hi));
    speak(NAMES[k - 1] + '!');
  });
  due(t + COOK, () => {
    const q = c.getBoundingClientRect();
    if (!/chew/.test(c.className)) c.classList.add('wait');
    E.forEach((e, n) => {
      const z = R[n],
        d = n === 0 ? 0.38 : n === 2 ? -0.38 : 0,
        w = d * z.width;
      e.animate(
        [
          { transform: `translateX(${w}px) rotate(${n === 0 ? -12 : n === 2 ? 12 : 0}deg)` },
          {
            transform: `translate(${q.left + q.width / 2 - z.left - z.width / 2}px,${q.top + q.height * 0.55 - z.top - z.height / 2}px) scale(.15)`,
            opacity: 0.6,
          },
        ],
        { duration: SOAR - 60, delay: n * 30, easing: 'ease-in', fill: 'both' },
      );
    });
  });
  due(t + COOK + SOAR, () => E.forEach(e => e.remove()));
}
// Открывшиеся крышки и подтаявший лёд
function melt(o) {
  if (!o.length) return;
  log('открылось', { n: o.length });
  chime([1047, 1319, 1568]);
  for (const [a, i] of o) {
    const e = slot(a, i);
    if (e)
      (e.animate(
        [{ transform: 'scale(.6)', filter: 'brightness(1.6)' }, { transform: 'scale(1.15)', offset: 0.6 }, { transform: 'none' }],
        { duration: 520, easing: 'ease-out' },
      ),
        puff(e.getBoundingClientRect(), 2));
  }
}
async function after(me, t0 = 0, mv, quiet) {
  busy = false;
  const ris = new Set(),
    adv = () => {
      const l = s.map(g => g.length);
      strip(s);
      s.forEach((g, a) => g.length < l[a] && ris.add(a));
      if (lv === FEAST) fill();
    },
    R = [],
    op = [];
  let t = t0,
    end = t0,
    first = mv;
  for (;;) {
    adv();
    const b = s.findIndex(g => triple(g[0]));
    if (b < 0) break;
    const k = s[b][0][0],
      g = guest(k),
      q = [0, 1, 2].map(n => slot(b, n).getBoundingClientRect());
    for (const n of [0, 1, 2]) mys.delete(mk(b, 0, n));
    s[b][0] = [0, 0, 0];
    if (lv === FEAST) F.n++;
    if (lv === DUO) D2[b % 2]++;
    fx = fx.filter(f => f.a !== b);
    serve(k, g, q, t, first?.b === b ? first : 0, school ? 1 : combo(q, t + COOK * 0.6));
    if (first?.b === b) first = 0;
    fed(g, k, t + COOK + SOAR);
    op.push(...thaw(s));
    R[b] = t + COOK;
    end = t + COOK + SOAR;
    t += 350;
  }
  if (first) play(first.b, first.j, first.k, { duration: MOVE, easing: 'ease-in-out' }, 1);
  newOrder();
  if (lv === FEAST && stuck(s)) {
    s = Array.from({ length: 5 }, () => [layer(), layer(), layer()]);
    sel = null;
    s.forEach((_, a) => ris.add(a));
    due(t0, () => say('Ветерок всё перемешал!'));
  }
  const up = [...ris];
  for (const a of up) {
    const d = R[a] ? Math.max(0, R[a] - 90) : t0;
    fx = fx.filter(f => f.a !== a);
    for (const i of [0, 1, 2])
      if (s[a][0][i])
        play(
          a,
          i,
          [
            { transform: `translate(${(1 - i) * 45}%,95%) scale(.35)`, opacity: 0 },
            { transform: 'translateY(-8%) scale(1.08)', opacity: 1, offset: 0.7 },
            { transform: 'none' },
          ],
          { duration: 320, delay: d + i * 30, easing: 'ease-out' },
        );
    end = Math.max(end, d + 500);
  }
  draw();
  if (op.length) due(R.find(Boolean) || t0, () => melt(op));
  if (up.length) {
    log('новый ряд', { на: up.map(a => a + 1).join(',') });
    due(R[up[0]] || t0, () => {
      if (!quiet && !R.length && !school) say('Выехал следующий ряд!');
      chime([440, 554]);
    });
  }
  const ep = epoch,
    rest = async () => {
      air++;
      await wait(end);
      air--;
      return me === run && ep === epoch;
    };
  if (school) {
    if (await rest()) next();
    return;
  }
  if (lv === FEAST) {
    drain();
    await rest();
    return;
  }
  if (lv === DUO && won(s)) return duoEnd(me, rest);
  if (won(s)) {
    busy = true;
    save.fl = null;
    pts0 = points();
    const day = lv === DAILY,
      kid = isKid(lv),
      m = hist.length,
      was = hist[0]?.eat,
      fresh = was ? save.eat.filter((n, i) => n && !was[i]).length : 0,
      st = day || kid ? 0 : starsFor(lv, m),
      had = opened();
    save.tut = 1;
    if (day) {
      if (save.day !== daily.d || !save.best || m < save.best) {
        save.day = daily.d;
        save.best = m;
      }
      if (!save.dl.includes(daily.d)) {
        save.dl.push(daily.d);
        save.dl = cleanDays(save.dl);
        step('day');
        const n = streak(),
          k = n % 7 === 0 ? 2 : n % 3 === 0 ? 1 : 0;
        if (k) {
          save.spice = Math.min(9, save.spice + k);
          news.unshift(`${count(n, 'день', 'дня', 'дней')} подряд! ${k > 1 ? 'Две приправы' : 'Приправа'} в подарок`);
        }
      }
      share();
    } else if (kid) {
      const k0 = stkN();
      save.kd[lv - KID] = 1;
      if (stkN() > k0) news.unshift('Новая наклейка!');
      save.kl = nextOf(lv) - KID;
    } else {
      save.done[lv] = 1;
      save.st[lv] = Math.max(save.st[lv] || 0, st);
      if (!duel) save.lv = nextOf(lv);
      if (st > 2) step('st');
    }
    if (!day) step('lv');
    home(false);
    const gifts = gained(had, fresh);
    store(1);
    if (!(await rest())) return;
    chime([523, 659, 784, 1047, 1319]);
    buzz([40, 60, 40]);
    cats.forEach(c => {
      c.classList.add('joy');
      setTimeout(() => c.classList.remove('joy'), 950);
    });
    if (fest(lv)) {
      salute();
      await wait(1500);
    }
    await wait(500);
    if (me !== run) return;
    busy = false;
    if (day) {
      show(
        `<h2>Уровень дня пройден!</h2><p>Ходов: ${m}${save.best < m ? `, лучший результат: ${save.best}` : ''}<br>Дней подряд: ${streak()}</p>${gifts}<ol id="dr"></ol><button class="go" data-go="${base()}">К уровням</button><div class="ibs">${ib('again', 'Ещё раз', `data-go="${DAILY}"`)}</div>`,
        'wide',
      );
      return results();
    }
    const nx = onward(),
      end = nx === lv && !duel,
      zen = kid || (save.calm && !duel),
      dt = duel ? duelText(m) : '';
    dared = kid ? null : [lv, m];
    if (duel && m < duel.m) salute();
    const fs = fest(lv);
    show(
      `${fs ? `<div id="fr">${party()}</div>` : `<div class="pic">${last3.map(f => `<i style="background-image:var(--g${f})"></i>`).join('')}</div>`}<h2>${kid ? 'Молодец!' : fs ? 'С праздником!' : 'Все сыты!'}</h2>${fs ? `<p>Глава «${CHAP[(lv / 25) | 0]}» пройдена, все сыты!</p>` : ''}${zen ? '' : `<div class="st" role="img" aria-label="Звёзд: ${st} из 3">${stars(st)}</div>`}${dt}${zen ? `<p>${titleOf(lv)}</p>` : `<p>${titleOf(lv)}</p><p class="mv">${count(m, 'ход', 'хода', 'ходов')}</p>${st < 3 ? goals(lv, 3, st + 1) : ''}`}${gifts}<button class="go" data-go="${end ? (kid ? KID : 0) : nx}">${end ? 'Играть сначала' : 'Следующий уровень'}</button><div class="ibs">${ib('again', 'Заново', `data-go="${lv}"`)}${ib('levels', 'Уровни', 'data-do="levels"')}${kid ? '' : ib('next', duel ? 'Ответить' : 'Вызов', 'data-do="dare"')}</div>`,
      'wide',
    );
  } else if (stuck(s)) {
    busy = true;
    if (!(await rest())) return;
    home(false);
    say('Ой, места не осталось!');
    chime([392, 330]);
    await wait(900);
    if (me !== run) return;
    busy = false;
    if (lv !== DAILY && lv < SCH) {
      const w = enc(s);
      if (save.fl?.v !== lv) save.fl = { v: lv, n: 1, w };
      else if (save.fl.w !== w) save.fl = { v: lv, n: save.fl.n + 1, w };
      store();
    }
    if (save.fl?.v === lv && save.fl.n > 1 && !extra && lv < DAILY + 99 && lv !== DAILY)
      return show(
        `<h2>Держите подарок!</h2><p>Уровень непростой. Вот запасной гриль, ход за него не считается</p><button class="go" data-do="free">Спасибо!</button><div class="ibs">${ib('undo', 'Вернуть', 'data-do="undo"')}${ib('again', 'Заново', `data-go="${lv}"`)}</div>`,
        'top',
      );
    show(
      `<h2>Нет места</h2><p>Вернёмся туда, где ещё можно пройти?</p><div class="ibs">${ib('undo', 'Вернуть', 'data-do="undo"')}${extra || lv === DAILY ? '' : ib('more', 'Ещё гриль', 'data-do="more"')}${save.spice && lv !== DAILY ? ib('spice', 'Приправа', 'data-do="spice"') : ''}${save.spice && !extra && lv !== DAILY ? '' : ib('again', 'Заново', `data-go="${lv}"`)}</div>`,
      'top',
    );
  } else {
    drain();
    await rest();
  }
}
function show(h, c = '') {
  log('окно', { h: (h.match(/<h2>(.*?)<\/h2>/) || [])[1], lv: lv + 1, n: hist.length });
  requestAnimationFrame(() => check());
  $('dlg').className = c;
  $('dlg').innerHTML = h;
  if (!$('dlg').open) $('dlg').showModal();
}
// Отматывает ходы до положения, из которого уровень точно проходится
function rewind() {
  do undo();
  while (hist.length && !solve(s, 400));
  say('Отсюда можно пройти!');
}
const setSpice = on => {
  if (busy) return;
  if (on && lv === DAILY) return say('Сегодня без приправы');
  if (on && !save.spice) return say('Нужно 5 сердечек');
  mode = on;
  sel = tip = null;
  say(on ? 'Коснитесь продукта' : '');
  if (on) chime([988, 1319]);
  draw();
};
// Приправа собирает три одинаковых продукта, даже из следующих рядов: сначала те, что ближе
async function season(k) {
  busy = true;
  mode = false;
  const me = run,
    src = [];
  hist.push(snap());
  save.spice--;
  store(1);
  for (let d = 0; d < 9; d++)
    s.forEach((x, a) =>
      (x[d] || []).forEach((q, i) => {
        if (q % 100 === k && src.length < 3) src.push([a, d, i]);
      }),
    );
  const from = src.map(([a, d, i]) => (d ? $('grid').children[a].lastChild : slot(a, i)).getBoundingClientRect());
  src.forEach(([a, d, i]) => (s[a][d][i] = 0));
  const op = thaw(s);
  draw();
  melt(op);
  chime([988, 1175, 1319, 1568]);
  const g = guest(k),
    q = cats[g % 3].getBoundingClientRect(),
    W = cats[g % 3].classList.add('wait'),
    mx = innerWidth / 2,
    my = innerHeight * 0.42;
  await Promise.all(
    from.map((r, n) => {
      const e = document.createElement('div');
      e.className = 'fly';
      e.innerHTML = `<i style="${bg(k)}"></i><i style="${bg(k)}"></i>`;
      document.body.append(e);
      const w = e.offsetWidth,
        h = e.offsetHeight,
        at = (x, y, z) => ({ transform: `translate(${x - w / 2}px,${y - h / 2}px) scale(${z})` });
      e.style.left = e.style.top = 0;
      puff(r, 3);
      return e
        .animate(
          [
            at(r.left + r.width / 2, r.top + r.height / 2, 1),
            { ...at(mx + (n - 1) * w, my, 1.25), offset: 0.4 },
            { ...at(mx + (n - 1) * w, my, 1.25), offset: 0.62 },
            { ...at(q.left + q.width / 2, q.top + q.height * 0.55, 0.15), opacity: 0.6 },
          ],
          { duration: 1250, easing: 'ease-in-out', fill: 'both' },
        )
        .finished.catch(() => {})
        .then(() => e.remove());
    }),
  );
  if (me !== run) return;
  fed(g, k);
  await after(me, 0, 0, true);
}
function undo() {
  if (lv === FEAST) return;
  const h = hist.pop();
  if (h) {
    COMBO.n = 0;
    land();
    s = h.s;
    extra = h.extra;
    ({ order, gap, got } = h);
    backUndo(h);
    if (h.news) news = h.news;
    big = !!h.big;
    if (h.d2) [D2[0], D2[1]] = h.d2;
    look();
    store(1);
    mode = false;
    sel = tip = null;
    draw();
    chime([494]);
  }
}
function more() {
  if (busy || extra || lv === DAILY || lv === FEAST) return;
  hist.push(snap());
  extra = true;
  mode = false;
  s.push([[0, 0, 0]]);
  sel = tip = null;
  draw();
  say('Ещё один гриль!');
}
function start(n) {
  if (duel?.l !== n) duel = null;
  if (n >= FEAST) prep(n);
  home(false);
  if (n === DAILY) daily();
  later = [];
  land();
  run++;
  lv = n;
  news = [];
  log('уровень', { lv: n === DAILY ? 'дня ' + daily.d : n + 1 });
  document.body.classList.toggle('fest', fest(n));
  s = clone(LEVELS[n]);
  hide(n);
  COMBO.n = COMBO.t = 0;
  F.over = false;
  document.body.classList.toggle('quick', n === FEAST);
  document.body.classList.toggle('duo', n === DUO);
  deco();
  hist = [];
  last3 = [];
  sel = tip = null;
  order = [];
  gap = [0, 0, 0];
  got = 0;
  big = mode = extra = busy = false;
  if (n < DAILY) {
    // чужой вызов не сдвигает место, где остановились
    if (!duel) save.lv = n;
    save.kid = 0;
  } else if (isKid(n)) {
    save.kl = n - KID;
    save.kid = 1;
  }
  store();
  seat();
  look();
  newOrder();
  draw();
  say(
    n === FEAST
      ? 'Время пойдёт с первого хода'
      : n === DUO
        ? 'Передавайте шампуры!'
        : fest(n)
          ? 'Праздничный уровень!'
          : order[0]
            ? `Хочу ${ACC[pick(order.filter(Boolean)).k - 1]}!`
            : 'Соберите три в ряд',
  );
  coach();
}
let later = [],
  dared = null;
// Пальцы и мышь обрабатываются ниже, здесь только клавиатура и программы чтения с экрана
$('grid').onclick = e => {
  if (e.detail) return;
  const el = e.target.closest('.s');
  if (!el) return;
  touch(+el.dataset.a, +el.dataset.i);
};
const touch = (a, i) => {
  if (busy) {
    if (later.length < 2) later.push([a, i, s[a][0][i]]);
    return;
  }
  tap(a, i);
};
// Касания, сделанные во время анимации, выполняются сразу после неё, если на этом месте ничего не изменилось
const drain = () => {
  while (later.length && !busy && !$('dlg').open) {
    const [a, i, k] = later.shift();
    if (s[a] && s[a][0][i] === k && (k || sel)) tap(a, i);
    else later = [];
  }
};
const tap = (a, i) => {
  if (lv === DUO) return say('Тяните шампур пальцем');
  bare(a, i);
  const k = s[a][0][i];
  if (k > 99) {
    sel = null;
    mode = false;
    draw();
    chime([392]);
    return say(
      k < 200 ? 'Соберите тройку, крышка откроется' : `Растает: ещё ${count(k > 299 ? 2 : 1, 'тройка', 'тройки', 'троек')}`,
    );
  }
  if (school && mode && k !== s[cur().pick[0]][0][cur().pick[1]]) return nudge();
  if (mode) return k ? season(k) : setSpice(false);
  if (sel) {
    const [c, d] = sel,
      hole = s[a][0].indexOf(0);
    if (c === a && d === i) {
      sel = null;
      return draw();
    }
    if (!k && c !== a) return doMove(c, d, a, i);
    if (k && c !== a && hole >= 0 && k === s[c][0][d]) return doMove(c, d, a, hole);
  }
  if (k) {
    fx = fx.filter(f => f.a !== a);
    sel = [a, i];
    tip = null;
    chime([698]);
    speak(NAMES[k - 1]);
    draw();
    if (
      s[a].length > 1 &&
      s[a][0].filter(Boolean).length === 1 &&
      s.every((x, b) => {
        const j = x[0].indexOf(0);
        if (b === a || j < 0) return true;
        const c = clone(s);
        move(c, a, i, b, j);
        settle(c);
        return stuck(c);
      })
    )
      say('Осторожно: выедет новый ряд!');
    else if (s[a].length > 1 && s[a][0].filter(Boolean).length === 1) say('Потом здесь выедет новый ряд');
  }
};
