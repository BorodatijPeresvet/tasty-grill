// Гости, заказы, дружба
const HEART = '<path d="M12 21C-6 9 2 -3 12 5C22 -3 30 9 12 21Z"/>';
function meters() {
  if ($('hs').dataset.n !== '' + save.hearts) {
    $('hs').dataset.n = save.hearts;
    log('счёт', { hearts: save.hearts, spice: save.spice });
    $('hs').innerHTML = [0, 1, 2, 3, 4]
      .map(i => `<svg viewBox="-1 0 26 23"${i < save.hearts ? ' class="f"' : ''}>${HEART}</svg>`)
      .join('');
    $('hs').setAttribute('aria-label', `Сердечки: ${save.hearts} из 5`);
  }
  const b = $('spice');
  b.lastChild.textContent = save.spice;
  b.className = mode ? 'on' : save.spice ? '' : 'no';
  b.setAttribute('aria-label', `Приправа: ${save.spice}`);
  b.setAttribute('aria-pressed', mode);
  const held = sel && s[sel[0]][0][sel[1]];
  cats.forEach((c, i) => {
    const o = hold[i] || order[i],
      w = !!o,
      b = c.querySelector('.bb');
    c.classList.toggle('hope', w && !!held && has(o, held));
    c.classList.toggle('want', w);
    if (w) {
      const K = (o.all || [o.k]).join();
      b.classList.toggle('big', !!o.all && !o.sq);
      b.classList.toggle('sq', !!o.sq);
      if (b.dataset.k !== K + o.q) {
        b.dataset.k = K + o.q;
        b.innerHTML = (o.all || [o.k])
          .map(k => `<u style="background-image:var(--f${k})"${has(o, k) ? '' : ' class="ok"'}></u>`)
          .join('');
      }
    }
  });
}
// Большой заказ: сразу три разных блюда (all), q — что ещё не подано
const has = (o, k) => !!o && (o.sq ? o.q[0] === k : o.q ? o.q.includes(k) : o.k === k);
const snap = () => ({
  ...keepUndo(),
  s: clone(s),
  extra,
  order: order.slice(),
  gap: gap.slice(),
  got,
  news: news.slice(),
  big,
  d2: D2.slice(),
});
const rank = g => STEP.filter(n => save.fr[g] >= n).length;
// Места за стойкой: на месте i сидит гость i или его друг i+3, который приходит, когда гость i становится близким другом
const open = g => g < 3 || rank(g - 3) > 1,
  seat = () => {
    seats = [0, 1, 2].map(i => {
      const c = [i, i + 3, i + 6].filter(open),
        n = c.filter(g => g > 2 && !save.fr[g]);
      return n.length ? n[0] : pick(c);
    });
  };
const RANK = ['Знакомый гость', 'Друг', 'Близкий друг', 'Лучший друг'];
// Фоны леса и моря: в своей главе видны всегда, а выбрать их можно, когда глава открылась
const SCENE = { 7: 200, 8: 225 },
  sceneOf = n => (n >= 225 && n < 250 ? 8 : n >= 200 && n < 225 ? 7 : 0),
  sceneOpen = i => save.lv >= SCENE[i] || !!save.done[SCENE[i] - 1],
  mood = () =>
    save.mood > 6 ? (sceneOpen(save.mood) ? save.mood : 0) : save.mood > 3 || (save.mood && rank(save.mood - 1)) ? save.mood : 0;
function look() {
  deco();
  cats.forEach((c, i) => {
    const g = seats[i],
      r = c.children[4];
    c.classList.toggle('dressed', rank(g) > 1);
    const w = wearOf(g),
      e = c.querySelector('.wr');
    e.hidden = !w;
    if (w) e.style.cssText = wearCss(g, w);
    c.classList.toggle('worn', worn(g) === ' worn');
    for (let n = 0; n < 4; n++) c.children[n].style.backgroundImage = `var(--${PIC[g]}${n})`;
    r.style.cssText = ROSE[g];
    c.lastChild.style.cssText = `${HAT[g]};background-image:var(--h_${PIC[g]})`;
  });
  document.body.classList.toggle('hats', seats.some(wearOf));
  const m = sceneOf(lv) || mood();
  if (look.m === m) return;
  look.m = m;
  for (let i = 1; i < 9; i++) document.body.classList.toggle('m' + i, i === m);
  $('fx').innerHTML = m
    ? [...Array([0, 14, 7, 20, 26, 13, 8, 14, 12][m])]
        .map((_, i) => {
          const x = (i * 37 + 11) % 100,
            y = (i * 53 + 17) % 88,
            d = [1, 4, 5].includes(m) ? 9 + (i % 5) * 1.7 : 2 + (i % 5) * 0.6;
          return `<u style="left:${x}%;${[1, 4, 5].includes(m) ? '' : `top:${y}%;`}animation-duration:${d}s;animation-delay:-${i * 1.3}s"></u>`;
        })
        .join('')
    : '';
}
function befriend(g, n) {
  const a = rank(g);
  save.fr[g] += n;
  const b = rank(g);
  if (b <= a) return;
  if (b === 1 && g < 3) {
    news.push(`${WHO[g]}: теперь вы друзья! Открыта обстановка «${MOOD[g + 1]}»`);
    if (!(save.mood > 3)) save.mood = g + 1;
  }
  if (b === 1 && g > 2) {
    news.push(`${WHO[g]}: теперь вы друзья! Приправа в подарок`);
    save.spice = Math.min(9, save.spice + 1);
  }
  if (b === 2) {
    news.push(
      `${WHO[g]}: близкий друг! Розочка и приправа в подарок${g < 6 ? `. А ещё к вам теперь приходит ${WHO[g + 3].toLowerCase()}!` : ''}`,
    );
    news.push(`Новая история в альбоме: «${TALE[g][0]}»!`);
    save.spice = Math.min(9, save.spice + 1);
  }
  if (b === 3) {
    news.push(`${WHO[g]}: лучший друг! Две приправы в подарок`);
    save.spice = Math.min(9, save.spice + 2);
  }
  look();
  return b;
}
// Новый заказ: продукт, который ещё есть на грилях; лучше тот, что уже хотя бы дважды на виду
function newOrder() {
  if (!lv || school) return;
  const left = [...new Set(s.flat(2))].filter(k => k && k < 100),
    v = visible(s);
  for (const i of shuffled([0, 1, 2])) {
    if (order[i] || gap[i] > 0) continue;
    const free = left.filter(k => !order.some(o => o && (o.all || [o.k]).includes(k))),
      near = free.filter(k => v[k] >= 2),
      seen = free.filter(k => v[k]);
    if (!free.length) return;
    const g = seats[i],
      f = FAV[g];
    if (!big && lv >= 14 && lv < DAILY && free.length > 4 && (got > 0 || lv % 5 === 4) && Math.random() < 0.4) {
      big = true;
      const all = [...new Set([pick(near.length ? near : free), ...shuffled(free)])].slice(0, 3);
      order[i] = { g, k: all[0], all, q: all };
      log('большой заказ', { g: WHO[g], k: all.map(k => NAMES[k - 1]).join(', ') });
      say(`${WHO[g]}: большой заказ!`);
      continue;
    }
    if (lv >= 120 && lv < DAILY && free.length > 3 && !order.some(o => o?.sq) && Math.random() < 0.3) {
      const k1 = pick(near.length ? near : free),
        k2 = pick(free.filter(k => k !== k1));
      order[i] = { g, k: k1, all: [k1, k2], q: [k1, k2], sq: 1 };
      log('заказ по порядку', { g: WHO[g], k: NAMES[k1 - 1] + ', ' + NAMES[k2 - 1] });
      say(`Сначала ${ACC[k1 - 1]}, потом ${ACC[k2 - 1]}!`);
      continue;
    }
    order[i] = { g, k: seen.includes(f) && Math.random() < 0.4 ? f : pick(near.length ? near : seen.length ? seen : free) };
    log('заказ', { g: WHO[g], k: NAMES[order[i].k - 1] });
  }
}
const guest = k => (order.find(o => has(o, k)) || { g: pick(seats) }).g;
const calm = c => {
  clearTimeout(c.tm);
  c.classList.remove('wait', 'chew', 'joy', 'smile');
};
const eat = c => {
  calm(c);
  c.classList.add('chew');
  c.tm = setTimeout(() => {
    calm(c);
    c.classList.add('joy');
    c.tm = setTimeout(() => calm(c), 850);
  }, 900);
};
function fed(g, k, d = 0) {
  const c = cats[g % 3],
    q = c.getBoundingClientRect(),
    at = order.findIndex(o => has(o, k)),
    hit = at >= 0;
  gap = gap.map(n => Math.max(0, n - 1));
  log('подали', { g: WHO[g], k: NAMES[k - 1], hit });
  due(d, () => {
    c.classList.remove('wait');
    eat(c);
  });
  due(d + 600, () => hearts(q));
  step('g', g);
  step('k', k);
  last3 = [k, ...last3].slice(0, 3);
  if (!save.eat[k - 1]++) {
    const n = save.eat.filter(Boolean).length;
    if (n % 6 === 0) {
      save.spice = Math.min(9, save.spice + 1);
      news.push(`В книге уже ${count(n, 'рецепт', 'рецепта', 'рецептов')}! Приправа в подарок`);
    }
  }
  if (!hit) {
    store(1);
    return due(d, () => {
      chime([784, 1047]);
      say(pick(['Ням!', 'Вкуснятина!', 'Ещё, ещё!', 'Объедение!', 'Обожаю!']));
    });
  }
  const o = order[at];
  if (d) {
    const h = (hold[at] = { ...o });
    due(d, () => {
      if (hold[at] === h) hold[at] = null;
      meters();
    });
  }
  const rest = o.q ? o.q.filter(x => x !== k) : [],
    full = o.q && !rest.length && !o.sq;
  if (o.sq && !rest.length) save.hearts++;
  if (rest.length) order[at] = { ...o, k: rest[0], q: rest };
  else {
    order[at] = null;
    gap[at] = 2;
  }
  got++;
  step('ord');
  save.hearts++;
  if (full) {
    save.spice = Math.min(9, save.spice + 1);
    save.big = (save.big | 0) + 1;
    news.push(`${WHO[g]}: большой заказ готов! Приправа в подарок`);
  }
  const up = befriend(g, k === FAV[g] ? 2 : 1);
  due(d + 900, () => hearts(q));
  const full5 = save.hearts >= 5;
  if (full5) {
    save.hearts -= 5;
    save.spice = Math.min(9, save.spice + 1);
  }
  store(1);
  due(d, () => {
    if (full5) {
      chime([784, 988, 1175, 1568]);
      say('Приправа готова!');
    } else if (full) {
      chime([784, 988, 1319, 1568]);
      say('Большой заказ! Держите приправу');
    } else if (rest.length) {
      chime([784, 988, 1319]);
      say(`Ещё ${ACC[rest[0] - 1]}${rest[1] ? ` и ${ACC[rest[1] - 1]}` : ''}!`);
    } else {
      chime([784, 988, 1319]);
      say(pick(['Мой заказ! Спасибо!', 'Как раз этого хотелось!', 'Как я люблю!']));
    }
    if (up) say(['', 'Мы теперь друзья!', 'Мы близкие друзья!', 'Лучшие друзья!'][up]);
  });
}
const sound = () => {
  $('mute').firstChild.style.backgroundImage = `var(--b_${save.mute ? 'mute' : 'sound'})`;
  $('mute').lastChild.textContent = save.mute ? 'Без звука' : 'Звук';
};
const ICON = {
  paint:
    '<svg viewBox="0 0 48 48"><g stroke="#a8443a" stroke-width="1.800" stroke-linejoin="round"><path d="M24 8C13 8 6 15 6 24s7 16 15 16c4 0 4-3 3-5-1-3 1-5 4-5h6c5 0 8-3 8-8 0-8-8-14-18-14Z" fill="#fdeedd"/><circle cx="15" cy="21" r="3.400" fill="#ee6a5f"/><circle cx="22" cy="14.500" r="3.400" fill="#fbd65f"/><circle cx="31" cy="15.500" r="3.400" fill="#9ed4f2"/><circle cx="15" cy="30" r="3.400" fill="#8fc97a"/></g></svg>',
  tales:
    '<svg viewBox="0 0 48 48"><g stroke="#a8443a" stroke-width="1.800" stroke-linejoin="round"><rect x="9" y="10" width="30" height="28" rx="4" fill="#f7b7a3"/><rect x="13" y="14" width="22" height="17" rx="2" fill="#fff3e2"/><path d="M14 30l7-8 5 5 3-3 5 6Z" fill="#8fd3b6"/><circle cx="29" cy="19" r="2.500" fill="#ffce5c"/></g></svg>',
  tasks:
    '<svg viewBox="0 0 48 48"><g stroke="#a8443a" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"><rect x="11" y="11" width="26" height="29" rx="4" fill="#fff3e2"/><rect x="18" y="7" width="12" height="7" rx="3" fill="#f58a6d"/><path d="M16 21l2 2 3-4M16 30l2 2 3-4" fill="none" stroke="#4d9d78" stroke-width="2.400"/><path d="M25 22h7M25 31h7" fill="none"/></g></svg>',
  feats:
    '<svg viewBox="0 0 40 44"><path d="M11 25 7 42l7-3 5 4 2-12 2 12 5-4 6 3-4-17Z" fill="#e9715c"/><circle cx="20" cy="17" r="15" fill="#ffce5c" stroke="#d08a2c" stroke-width="2"/><path transform="translate(9.500 5.800) scale(.88)" d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.200L12 18l-6.500 3.500 1.300-7.200L1.500 9.200l7.300-1Z" fill="#fff6da"/></svg>',
  garden:
    '<svg viewBox="0 0 48 48"><g stroke="#a8443a" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"><path d="M24 40V25" fill="none"/><path d="M24 37c-8 1-12-3-12-8 7-1 11 2 12 8ZM24 34c1-6 5-9 12-8 0 5-4 9-12 8Z" fill="#9fd0a8"/><path d="M24 25c-7 0-10-5-9-14l5 4 4-6 4 6 5-4c1 9-2 14-9 14Z" fill="#f58a6d"/></g></svg>',
  book: '<svg viewBox="0 0 48 48"><g stroke="#a8443a" stroke-width="1.800" stroke-linejoin="round"><path d="M24 15C19 11 13 11 9 12v23c5-1 10-1 15 3 5-4 10-4 15-3V12c-4-1-10-1-15 3Z" fill="#fff3e2"/><path d="M24 15v23" fill="none"/><path d="M31.500 29C25.500 25 27.500 19 31.500 22C35.500 19 37.500 25 31.500 29Z" fill="#ef6f5c"/><path d="M13 19h7M13 24h7M13 29h5" fill="none" stroke-linecap="round"/></g></svg>',
  kid: '<svg viewBox="0 0 48 48"><g stroke="#a8443a" stroke-width="1.800" stroke-linejoin="round"><circle cx="14" cy="16" r="5" fill="#e9a878"/><circle cx="34" cy="16" r="5" fill="#e9a878"/><circle cx="24" cy="25" r="13.500" fill="#f3bd8e"/><ellipse cx="24" cy="30" rx="6" ry="4.500" fill="#fff3e2"/></g><g fill="#7a3a30"><circle cx="19" cy="22.500" r="1.700"/><circle cx="29" cy="22.500" r="1.700"/><ellipse cx="24" cy="28.500" rx="2" ry="1.500"/></g></svg>',
  day: '<svg viewBox="0 0 48 48"><g stroke="#a8443a" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"><rect x="10" y="12" width="28" height="26" rx="5" fill="#fff3e2"/><path d="M10 20v-3q0-5 5-5h18q5 0 5 5v3Z" fill="#f58a6d"/><path d="M17 9v6M31 9v6" fill="none"/><path d="M24 35C16 30 18 23 24 27C30 23 32 30 24 35Z" fill="#ef6f5c"/></g></svg>',
  pals: '<svg viewBox="0 0 48 48"><g stroke="#a8443a" stroke-width="1.800" stroke-linejoin="round"><path d="M20 38C2 25 8 11 20 18C32 11 38 25 20 38Z" fill="#f58a6d"/><path d="M33 24C24 17 28 9 33 13C38 9 42 17 33 24Z" fill="#ffd0c0"/></g></svg>',
};
const ib = (k, label, attr) =>
  `<button class="ib" ${attr}><i style="background-image:var(--b_${k})"></i><span>${label}</span></button>`.replace(
    /<i style="background-image:var\(--b_(spice|day|pals)\)"><\/i>/,
    (_, n) => `<i class="si">${ICON[n] || $('spice').firstChild.outerHTML}</i>`,
  );
const kind = v => (v < 100 ? '' : v < 200 ? ' lid' : v < 300 ? ' ice i1' : ' ice'),
  LID =
    '<svg class="lidc" viewBox="0 0 60 60" aria-hidden="true"><path d="M7 45Q7 17 30 17T53 45Z" fill="#fff4e2" stroke="#b9774a" stroke-width="2.500"/><path d="M14 41Q15 25 27 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="12.500" r="4.500" fill="#f58a6d" stroke="#a8443a" stroke-width="2"/><rect x="3" y="44" width="54" height="7" rx="3.500" fill="#f3c98f" stroke="#b9774a" stroke-width="2"/><path d="M30 39C21 33 24 25.500 30 30C36 25.500 39 33 30 39Z" fill="#f58a6d"/></svg>';
