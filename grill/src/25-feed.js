// «Накорми друга»: игра для самых маленьких
// Друг просит одно блюдо, его нужно найти и дать. Ошибиться нельзя, пять угощений — праздник
const FD = { g: 0, k: 0, l: [], n: 0, r: 0, busy: false, last: 0 },
  FDN = 5,
  tell = x => save.voice && !save.mute && speak(x, 1);
function feed(first) {
  if (first) Object.assign(FD, { n: 0, r: first === 1 ? 0 : FD.r + 1, busy: false });
  if (first || FD.n % FDN === 0) FD.g = pick(ALL.filter(g => open(g) && g !== FD.g));
  const size = [3, 4, 6][Math.min(2, FD.r)],
    near = (a, b) => ALIKE.some(p => p.includes(a) && p.includes(b)),
    L = [];
  // похожие продукты вместе не показываем
  for (const k of shuffled(NAMES.map((_, i) => i + 1)))
    if (L.length < size && k !== FD.last && !L.some(x => near(x, k))) L.push(k);
  FD.l = L;
  FD.k = pick(L);
  FD.last = FD.k;
  feedDraw();
  setTimeout(() => $('fdg') && tell(`Хочу ${ACC[FD.k - 1]}!`), first ? 500 : 150);
}
function feedDraw() {
  show(
    `<h2>Накорми друга</h2><div id="fdg"><div class="cat${worn(FD.g)}"><i style="background-image:var(--${PIC[FD.g]}0)"></i>${wr(FD.g)}</div><button id="fdb" data-do="fdsay" aria-label="Хочу ${ACC[FD.k - 1]}"><i style="background-image:var(--f${FD.k})"></i></button></div><p id="fdt" aria-live="polite">Хочу ${ACC[FD.k - 1]}!</p><div id="fdl" class="n${FD.l.length}">${FD.l.map(k => `<button data-fd2="${k}" aria-label="${NAMES[k - 1]}"><i style="background-image:var(--f${k})"></i></button>`).join('')}</div><div id="fdp" role="img" aria-label="Угощений: ${FD.n} из ${FDN}">${[...Array(FDN)].map((_, i) => `<svg viewBox="-1 0 26 23"${i < FD.n ? ' class="f"' : ''}>${HEART}</svg>`).join('')}</div><button data-do="fdx">Закончить</button>`,
    'wide feed',
  );
}
async function feedTap(b) {
  const k = +b.dataset.fd2;
  if (FD.busy) return;
  if (k !== FD.k) {
    log('накорми', { дали: NAMES[k - 1], ждали: NAMES[FD.k - 1] });
    b.animate([{ transform: 'none' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], 350);
    $('fdt').textContent = `Это ${NAMES[k - 1]}. А я хочу ${ACC[FD.k - 1]}!`;
    chime([392]);
    // второй раз подскажем
    if (b.dataset.no) $('fdl').querySelector(`[data-fd2="${FD.k}"]`).classList.add('hnt');
    b.dataset.no = 1;
    $('fdl')
      .querySelectorAll('button')
      .forEach(x => (x.dataset.no = 1));
    return tell(`Это ${NAMES[k - 1]}. А я хочу ${ACC[FD.k - 1]}!`);
  }
  FD.busy = true;
  const c = $('fdg').firstChild,
    i = b.firstChild,
    r = i.getBoundingClientRect(),
    q = c.getBoundingClientRect(),
    face = n => (c.firstChild.style.backgroundImage = `var(--${PIC[FD.g]}${n})`),
    here = () => c.isConnected && $('dlg').open,
    v = (FD.v = {});
  const ok = () => here() && FD.v === v;
  face(2);
  chime([587, 784]);
  const drag = i.style.transform;
  await i
    .animate(
      [
        { transform: drag || 'none' },
        {
          transform: `translate(${q.left + q.width / 2 - r.left - r.width / 2 + (FD.dx || 0)}px,${q.top + q.height * 0.62 - r.top - r.height / 2 + (FD.dy || 0)}px) scale(.25)`,
          opacity: 0.7,
        },
      ],
      { duration: 480, easing: 'ease-in', fill: 'both' },
    )
    .finished.catch(() => {});
  if (!ok()) return (FD.busy = false);
  i.style.visibility = 'hidden';
  face(3);
  sizzle();
  buzz(30);
  $('fdt').textContent = pick(['Ням-ням!', 'Как вкусно!', 'Спасибо!', 'Объедение!']);
  tell($('fdt').textContent);
  await wait(900);
  if (!ok()) return (FD.busy = false);
  face(1);
  c.classList.add('joy');
  hearts(q);
  chime([659, 784, 1047]);
  FD.n++;
  $('fdp').children[FD.n - 1].classList.add('f');
  log('накорми', { g: WHO[FD.g], k: NAMES[k - 1], n: FD.n });
  await wait(1000);
  if (!ok()) return (FD.busy = false);
  FD.busy = false;
  if (FD.n < FDN) return feed();
  feedEnd();
}
function feedEnd() {
  save.fdn = (save.fdn | 0) + 1;
  const gift = save.fdd !== today();
  if (gift) {
    save.fdd = today();
    const add = o => (o.spice = Math.min(9, o.spice + 1));
    add(save);
    hist.forEach(add);
    meters();
  }
  store(1);
  salute();
  tell('Спасибо! Как вкусно!');
  show(
    `<div id="fr">${party()}</div><h2>Спасибо!</h2><p>Как вкусно вы меня накормили!</p>${gift ? '<p>Приправа в подарок!</p>' : ''}<button class="go" data-do="fdmore">Накормить ещё</button><button data-do="x">Закончить</button>`,
    'wide',
  );
}
// Продукт можно и коснуться, и отнести пальцем
{
  const D = $('dlg');
  let m = null;
  D.addEventListener('pointerdown', e => {
    const b = e.target.closest?.('#fdl button');
    if (!b || m || FD.busy) return;
    m = { id: e.pointerId, b, i: b.firstChild, x: e.clientX, y: e.clientY };
  });
  D.addEventListener('pointermove', e => {
    if (!m || e.pointerId !== m.id) return;
    const x = e.clientX - m.x,
      y = e.clientY - m.y;
    if (!m.go && Math.hypot(x, y) < 9) return;
    if (!m.go) {
      m.go = 1;
      m.b.classList.add('mv');
      try {
        m.b.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
    m.i.style.transform = `translate(${x}px,${y}px) scale(1.15)`;
    m.at = [x, y];
  });
  const end = e => {
    if (!m || e.pointerId !== m.id) return;
    const q = m;
    m = null;
    if (!q.go) return;
    q.b.classList.remove('mv');
    feedEnd.skip = performance.now();
    const c = $('fdg')?.getBoundingClientRect(),
      hit = c && e.type === 'pointerup' && e.clientY < c.bottom + 10 && e.clientX > c.left && e.clientX < c.right;
    if (hit && +q.b.dataset.fd2 === FD.k) {
      [FD.dx, FD.dy] = q.at;
      feedTap(q.b).finally(() => (FD.dx = FD.dy = 0));
    } else {
      q.i.style.transform = '';
      if (hit) feedTap(q.b);
    }
  };
  D.addEventListener('pointerup', end);
  D.addEventListener('pointercancel', end);
}
