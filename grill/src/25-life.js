// Жизнь в саду, подаренный гриль
// ---------- Жизнь в саду: друзья меняются местами и переговариваются, поздно вечером спят
const TALK = ['Привет!', 'Как хорошо!', 'Чаю?', 'Ля-ля-ля', 'Обнимаю!', 'Красота!', 'Пойдём гулять?', 'Вкусно пахнет'],
  asleep = () => {
    const h = new Date().getHours();
    return h >= 21 || h < 6;
  };
const live = () => {
  const G = $('gs');
  if (!G || garden.edit || document.hidden || !$('dlg').open) return;
  const P = [...G.querySelectorAll('.gp')];
  if (!P.length) return;
  if (asleep()) {
    G.classList.add('slp');
    P.forEach(b => {
      if (!b.querySelector('.zz')) {
        const i = document.createElement('em');
        i.style.backgroundImage = `var(--z_${PIC[b.dataset.pal]})`;
        b.classList.add('zs');
        b.append(i);
        b.insertAdjacentHTML('beforeend', '<b class="zz">z<u>z</u><s>z</s></b>');
      }
    });
    return;
  }
  const b = pick(P);
  if (P.length > 1 && Math.random() < 0.45) {
    const c = pick(P.filter(x => x !== b));
    for (const x of [b, c])
      x.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateY(-14%) scale(.96)', opacity: 0, offset: 0.45 },
          { transform: 'translateY(-14%) scale(.96)', opacity: 0, offset: 0.55 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 900, easing: 'ease-in-out' },
      );
    setTimeout(() => {
      if (!b.isConnected || !c.isConnected) return;
      const h = b.innerHTML,
        k = b.className;
      b.innerHTML = c.innerHTML;
      b.className = c.className;
      c.innerHTML = h;
      c.className = k;
      for (const a of ['data-pal', 'aria-label']) {
        const v = b.getAttribute(a);
        b.setAttribute(a, c.getAttribute(a));
        c.setAttribute(a, v);
      }
    }, 450);
    return;
  }
  G.querySelectorAll('.tk').forEach(e => e.remove());
  const g = G.getBoundingClientRect(),
    r = b.getBoundingClientRect(),
    e = document.createElement('b');
  e.className = 'tk';
  e.textContent = pick(TALK);
  e.style.left = Math.min(84, Math.max(16, ((r.left + r.width / 2 - g.left) / g.width) * 100)) + '%';
  e.style.bottom = ((g.bottom - r.top) / g.height) * 100 + '%';
  G.append(e);
  setTimeout(() => e.remove(), 2600);
};
setInterval(live, 4000);
// ---------- Два раза не вышло: запасной гриль в подарок, ход не тратится
function free() {
  extra = true;
  mode = false;
  s.push([[0, 0, 0]]);
  for (const h of hist) {
    h.s.push([[0, 0, 0]]);
    h.extra = true;
  }
  sel = tip = null;
  save.fl = null;
  store();
  draw();
  say('Держите ещё один гриль!');
  chime([659, 880, 1175]);
}
