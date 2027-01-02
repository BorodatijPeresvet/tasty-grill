// Сад, подарки, фото
// ---------- Сад: украшения открываются за звёзды (детский уровень тоже даёт одну), на них приходят отдыхать друзья
const DEC = [
    ['bench', 5, 'скамейка', 'скамейки'],
    ['lantern', 12, 'фонарь', 'фонаря'],
    ['birdhouse', 20, 'скворечник', 'скворечника'],
    ['table', 32, 'стол для пикника', 'стола для пикника'],
    ['cart', 46, 'тележка с цветами', 'тележки с цветами'],
    ['swing', 62, 'качели', 'качелей'],
    ['arch', 80, 'арка из роз', 'арки из роз'],
    ['fountain', 100, 'фонтан', 'фонтана'],
    ['fire', 125, 'костёр', 'костра'],
    ['hammock', 160, 'гамак', 'гамака'],
    ['pond', 200, 'пруд с уточками', 'пруда с уточками'],
    ['hive', 250, 'улей', 'улья'],
    ['tree', 310, 'домик на дереве', 'домика на дереве'],
    ['house', 380, 'теплица', 'теплицы'],
  ],
  NEAR = 8;
const points = () => save.st.reduce((a, b) => a + b, 0) + save.kd.reduce((a, b) => a + b, 0),
  opened = () => DEC.filter(d => points() >= d[1]).length;
// Подарок дня: раз в день в саду ждёт коробочка от кого-то из друзей
const WHOSE = ['кота', 'капибары', 'зайки', 'панды', 'ёжика', 'щенка', 'совёнка', 'пингвина', 'овечки'],
  hasGift = () => save.gift !== today() && save.done.concat(save.kd).some(Boolean);
const GIFT =
  '<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#a8443a" stroke-width="2" stroke-linejoin="round"><rect x="10" y="27" width="40" height="27" rx="4" fill="#fbd3c4"/><rect x="6" y="18" width="48" height="12" rx="4" fill="#f7b7a3"/><path d="M26 18h8v36h-8Z" fill="#ef6f5c"/><path d="M30 18C16 20 10 6 20 6q8 0 10 12C32 6 40 6 40 6c10 0 4 14-10 12Z" fill="#ef6f5c"/></g></svg>';
function openGift(b) {
  if (!hasGift()) return;
  const g = pick(ALL.filter(open)),
    two = Math.random() < 0.25,
    n = two ? 2 : 1,
    h = two ? 0 : pick([0, 1, 2]);
  save.gift = today();
  // подарок остаётся, даже если потом отменить ход
  const add = o => {
    o.hearts += h;
    if (o.hearts > 4) {
      o.hearts -= 5;
      o.spice++;
    }
    o.spice = Math.min(9, o.spice + n);
  };
  add(save);
  hist.forEach(add);
  store(1);
  meters();
  chime([659, 784, 988, 1319, 1568]);
  buzz([30, 40, 30]);
  const r = b.getBoundingClientRect();
  log('подарок', { g: WHO[g], n, h });
  b.remove();
  const p = $('gt');
  if (p)
    p.textContent = `От ${WHOSE[g]}: ${two ? 'две приправы' : 'приправа'}${h ? ` и ${count(h, 'сердечко', 'сердечка', 'сердечек')}` : ''}!`;
  hearts(r);
}
// Живность: птичка на скворечнике и бабочки летом, вечером зажигаются огоньки
const BIRD =
    '<svg viewBox="0 0 40 34" aria-hidden="true"><g stroke="#6b4a3a" stroke-width="1.500" stroke-linejoin="round"><path d="M4 20 13 17l3 7Z" fill="#7fa8c9"/><path d="M11 20Q12 8 24 7q9 0 9 9 0 13-13 13-9 0-9-9Z" fill="#9cc3df"/><path d="M19 28q10 0 13-9-9-3-13 9Z" fill="#fbe3c2"/><path d="M33 13l5 2-5 2Z" fill="#f5b04c"/><path d="M14 18q6-3 10 2-5 6-10-2Z" fill="#7fa8c9"/></g><circle cx="28" cy="13" r="1.600" fill="#3d2a22"/><path d="M20 29v4M24 29v4" stroke="#b9774a" stroke-width="1.500"/></svg>',
  FLY =
    '<svg viewBox="0 0 30 24" aria-hidden="true"><g stroke="#a8443a" stroke-width="1"><path class="fw" d="M15 12Q4-2 2 8t11 6q-9 3-5 7t7-8Z" fill="#ffc07a"/><path class="fw" d="M15 12Q26-2 28 8t-11 6q9 3 5 7t-7-8Z" fill="#ffc07a"/></g><path d="M15 7v11" stroke="#7a3a30" stroke-width="2" stroke-linecap="round"/></svg>';
// Украшения и друзья одной картинкой. Q — вторая страница, E — перестановка, M — главное меню
function plot(Q, E, M) {
  const n = opened(),
    pals = ALL.filter(open),
    P = save.pos,
    at = (k, x, y) => (Array.isArray(P[k]) ? P[k] : [x, y]),
    all = [];
  const pal = (g, st) =>
    `<button class="gp cat${rank(g) > 1 ? ' dressed' : ''}${worn(g)}" data-pal="${g}" data-k="p${g}" style="${st};animation-delay:-${g * 0.43}s" aria-label="${WHO[g]}"><i style="background-image:var(--f_${PIC[g]}0)"></i><i style="background-image:var(--f_${PIC[g]}1)"></i><b class="rose" style="left:${FR[g][0]}%;top:${FR[g][1]}%"></b><b class="hat" style="left:${FH[g][0]}%;bottom:${FH[g][1]}%;width:${FH[g][2]}%;aspect-ratio:${FH[g][3]};background-image:var(--h_${PIC[g]})"></b>${wr(g, 1)}</button>`;
  // кого переставили, тот стоит сам по себе, остальные сидят на своих местах
  const seat = k => {
    const q = SIT[k];
    if (!q) return '';
    const a = q.slice(0, 2).filter(g => pals.includes(g)),
      [, , y, w, x1, x2, mid] = q,
      W = (SPOT[k][2] * w) / 100;
    return a
      .map((g, i) => {
        if (P['p' + g]) {
          all.push([P['p' + g][1], pal(g, `position:absolute;left:${P['p' + g][0]}%;bottom:${P['p' + g][1]}%;width:${W}%`)]);
          return '';
        }
        return pal(g, `left:${a.length < 2 ? mid : i ? x2 : x1}%;bottom:${y}%;width:${w}%`);
      })
      .join('');
  };
  for (const k of Object.keys(SPOT)) {
    const i = DEC.findIndex(d => d[0] === k),
      on = i < n;
    if ((i >= NEAR ? 1 : 0) !== Q) continue;
    const w = SPOT[k][2],
      [x, y] = at(k, SPOT[k][0], SPOT[k][1]);
    if (!on && M) {
      // мебели ещё нет, поэтому друзья сидят прямо на полянке
      const g = seat(k);
      if (g) all.push([y, `<div class="gd lawn l_${k}" style="left:${x}%;bottom:${y}%;width:${w}%">${g}</div>`]);
      continue;
    }
    if (!on && (i !== n || E)) continue;
    const img = c => `<img alt="${c ? '' : DEC[i][2]}" draggable="false" data-d="${k}"${c ? ` class="${c}"` : ''}>`,
      sit = on ? seat(k) : '';
    all.push([
      y,
      `<div class="gd ${k}${on ? '' : ' soon'}" data-k="${k}" style="left:${x}%;bottom:${y}%;width:${w}%">${on && k === 'swing' ? img('sf') + `<div class="sw">${img('sb')}${sit}</div>` : img('') + sit}${on && k === 'fountain' ? '<b class="wt"><u></u><u></u><u></u><u></u><u></u><u></u></b>' : ''}${on && k === 'birdhouse' ? `<b class="bd">${BIRD}</b>` : ''}${on ? '' : `<b class="need">${STAR.replace('<svg', '<svg class="f"')}${DEC[i][1]}</b>`}</div>`,
    ]);
  }
  return all
    .sort((a, b) => b[0] - a[0])
    .map(x => x[1])
    .join('');
}
// Картинки украшений берутся из стилей, чтобы не хранить их дважды
const paint = el => el.querySelectorAll('img[data-d]').forEach(e => (e.src = pic('d_' + e.dataset.d)));
function garden(ed, pg) {
  if (pg !== undefined) garden.page = pg;
  garden.edit = ed === true;
  // пока открыт настоящий сад, сад в меню под ним не нужен
  $('ys')?.replaceChildren();
  const E = garden.edit,
    p = points(),
    n = opened(),
    nx = DEC[n],
    Q = n >= NEAR && garden.page ? 1 : 0;
  const life = E
    ? ''
    : look.m === 4 || look.m === 5 || evening() || weather() === 'rain'
      ? ''
      : [0, 1, 2].map(i => `<b class="fl f${i}">${FLY}</b>`).join('');
  save.gd = Math.max(save.gd | 0, n);
  store();
  show(
    `<div id="gs" class="${E ? 'ed' : ''}${evening() ? ' eve' : ''}">${sky()}${
      evening()
        ? `<b id="lts">${[
            [14, 14.4],
            [23.3, 13.3],
            [31.2, 11.2],
            [39.2, 12.6],
            [46.4, 13.4],
            [54.8, 13.3],
            [65.8, 11.3],
            [72.3, 9.7],
            [81, 13.2],
            [93, 14.5],
            [26.8, 23.9],
            [33.8, 23.7],
            [40.5, 22.6],
            [63.3, 23.3],
            [70.8, 24.2],
            [78, 24],
          ]
            .map(([x, y], i) => `<u style="left:${Q ? 100 - x : x}%;top:${y}%;animation-delay:-${(i * 0.7) % 3}s"></u>`)
            .join('')}</b>`
        : ''
    }${plot(Q, E)}${life}${E ? '' : drops()}${!E && !Q && holiday() ? `<b class="hb">${BALL}</b>${holiday().b ? `<b class="hc">${CAKE}</b>` : ''}` : ''}${hasGift() && !E && !Q ? `<button class="gf" data-do="gift" aria-label="Подарок">${GIFT}</button>` : ''}</div>
<div id="gc">${E ? '' : skyPick()}<div class="card"><h2>${E ? 'Расставьте сад' : Q ? 'Наша полянка' : 'Наш сад'}</h2><p id="gt">${E ? 'Двигайте украшения и друзей пальцем' : hasGift() && !Q ? 'Вас ждёт подарок!' : nx ? `Звёзд: ${p}. До ${nx[3]} ещё ${nx[1] - p}` : `Звёзд: ${p}. Сад расцвёл полностью!`}</p><div class="gb">${E ? `<button data-do="reset">По порядку</button><button data-do="garden">Готово</button>` : `${n ? '<button data-do="edit">Расставить</button><button data-do="photo">Фото</button>' : ''}${n >= NEAR ? `<button data-pg="${Q ? 0 : 1}">${Q ? 'Сад' : 'Полянка'}</button>` : ''}<button data-do="x">Закрыть</button>`}</div></div></div>`,
    Q ? 'garden p2' : 'garden',
  );
  paint($('gs'));
  if (asleep()) live();
}
const pic = n =>
    getComputedStyle(document.documentElement)
      .getPropertyValue('--' + n)
      .trim()
      .replace(/^url\(["']?|["']?\)$/g, ''),
  arrange = () => garden(true);
// Перестановка: украшение едет за пальцем и остаётся в пределах экрана
{
  let m = null;
  const D = $('dlg');
  D.addEventListener('pointerdown', e => {
    if (!garden.edit || m || !$('gs')) return;
    const el = e.target.closest('#gs [data-k]');
    if (!el) return;
    e.preventDefault();
    const G = $('gs').getBoundingClientRect(),
      r = el.getBoundingClientRect(),
      k = el.dataset.k;
    if (k[0] === 'p' && el.parentNode.id !== 'gs') {
      const w = (el.offsetWidth / $('gs').offsetWidth) * 100;
      $('gs').append(el);
      el.style.position = 'absolute';
      el.style.width = w + '%';
      el.style.left = ((r.left - G.left) / G.width) * 100 + '%';
      el.style.bottom = ((G.bottom - r.bottom) / G.height) * 100 + '%';
    }
    m = {
      id: e.pointerId,
      el,
      k,
      x: e.clientX,
      y: e.clientY,
      l: parseFloat(el.style.left),
      b: parseFloat(el.style.bottom),
      G,
      w: (el.offsetWidth / G.width) * 100,
    };
    el.classList.add('mv');
    try {
      el.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  D.addEventListener('pointermove', e => {
    if (!m || e.pointerId !== m.id) return;
    const V = D.getBoundingClientRect(),
      lo = ((Math.max(V.left, 0) - m.G.left) / m.G.width) * 100,
      hi = ((Math.min(V.right, innerWidth) - m.G.left) / m.G.width) * 100;
    const x = Math.min(hi - m.w * 0.75, Math.max(lo - m.w * 0.25, m.l + ((e.clientX - m.x) / m.G.width) * 100)),
      y = Math.min(46, Math.max(0, m.b - ((e.clientY - m.y) / m.G.height) * 100));
    m.el.style.left = x + '%';
    m.el.style.bottom = y + '%';
    m.p = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  });
  const end = e => {
    if (!m || e.pointerId !== m.id) return;
    const q = m;
    m = null;
    q.el.classList.remove('mv');
    if (!q.p) return garden(true);
    save.pos = { ...save.pos, [q.k]: q.p };
    store(1);
    chime([587, 784]);
    log('переставили', { k: q.k, x: q.p[0], y: q.p[1] });
    garden(true);
  };
  D.addEventListener('pointerup', end);
  D.addEventListener('pointercancel', end);
}
// Фото сада: та же сцена рисуется на холсте 1080 точек в ширину
let shot = '';
async function photo() {
  const gs = $('gs');
  if (!gs) return;
  gs.classList.add('still');
  const W = 1080,
    H = 1920,
    c = document.createElement('canvas'),
    x = c.getContext('2d'),
    G = gs.getBoundingClientRect(),
    K = W / G.width;
  c.width = W;
  c.height = H;
  const im = async u => {
      const i = new Image();
      i.src = u;
      await i.decode();
      return i;
    },
    css = v => v.replace(/^url\(["']?|["']?\)$/g, '');
  try {
    const B = await im(css(getComputedStyle(document.body).getPropertyValue('--bg').trim()) || pic('bg'));
    const k = Math.max(W / B.width, H / B.height);
    x.save();
    if ($('dlg').classList.contains('p2')) {
      x.translate(W, 0);
      x.scale(-1, 1);
    }
    x.drawImage(B, (W - B.width * k) / 2, H - B.height * k, B.width * k, B.height * k);
    x.restore();
    await skyOn(x, W, H, 0);
    // порядок как на экране: мебель, перед ней друзья, сверху шарики и торт
    const near = e => (e.closest('.gp') ? 1 : e.closest('.hb,.hc') ? 2 : 0),
      parts = [
        ...gs.querySelectorAll('.gd:not(.soon) img:not(.sb),.gp i:nth-child(2),.gp .rose,.gp .hat,.gp .wr,.gp em,.hb i,.hc i'),
      ];
    for (const e of parts.sort((p, q) => near(p) - near(q))) {
      const st = getComputedStyle(e);
      if (st.display === 'none') continue;
      const r = e.getBoundingClientRect(),
        i = await im(e.tagName === 'IMG' ? e.src : css(st.backgroundImage));
      const bow = e.className === 'wr' && /rotate/.test(e.getAttribute('style'));
      if (bow) {
        const w = e.offsetWidth * K,
          h = e.offsetHeight * K;
        x.save();
        x.translate((r.left + r.width / 2 - G.left) * K, (r.top + r.height / 2 - G.top) * K);
        x.rotate((14 * Math.PI) / 180);
        x.drawImage(i, -w / 2, -h / 2, w, h);
        x.restore();
      } else if (e.tagName === 'EM') {
        const w = r.width * K,
          h = (w * i.height) / i.width;
        x.drawImage(i, (r.left - G.left) * K, (r.bottom - G.top) * K - h, w, h);
      } else x.drawImage(i, (r.left - G.left) * K, (r.top - G.top) * K, r.width * K, r.height * K);
    }
    CARD.sc = c;
    CARD.f = 0;
    CARD.t = '';
    CARD.own = false;
    await skyOn(x, W, H, 1);
    await compose(gardenName(), 0);
    if (!save.photo) {
      save.photo = 1;
      store(1);
    }
    log('фото');
    show(
      `<h2>Фото сада</h2><img id="ph" alt="Фото сада" src="${shot}"><p id="pt"><small>Можно зажать картинку пальцем и сохранить</small></p><button class="go" data-do="send">Отправить или сохранить</button><button data-do="card">Сделать открытку</button><button data-do="garden">В сад</button>`,
      'wide',
    );
  } catch (e) {
    gs.classList.remove('still');
    log('ОШИБКА', { m: 'фото: ' + (e?.message || e) });
    const p = $('gt');
    if (p) p.textContent = 'Фото не получилось, попробуйте ещё раз';
  }
}
async function sendPhoto() {
  const b = (await (await fetch(shot)).blob().catch(() => null)) || null,
    f = b && new File([b], 'sad.jpg', { type: 'image/jpeg' });
  try {
    if (f && navigator.canShare?.({ files: [f] })) {
      await navigator.share({ files: [f] });
      return;
    }
  } catch (e) {
    if (e?.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = shot;
  a.download = 'sad.jpg';
  document.body.append(a);
  a.click();
  a.remove();
  const p = $('pt');
  if (p) p.textContent = 'Если фото не сохранилось само, зажмите картинку пальцем';
}
const petPal = b => {
  const g = +b.dataset.pal;
  b.classList.remove('joy');
  void b.offsetWidth;
  b.classList.add('joy');
  chime([784, 988, 1319]);
  hearts(b.getBoundingClientRect());
  clearTimeout(b.t);
  b.t = setTimeout(() => b.classList.remove('joy'), 1700);
  log('сад', { g: WHO[g] });
};
