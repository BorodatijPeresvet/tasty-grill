// Пальцы и кнопки под полем
// Управление пальцем. Каждый палец живёт сам по себе: можно взять следующий шампур, пока другой палец ещё не отпустил прежний.
// Короткое или чуть смазанное касание — выбор, движение — перетаскивание, свободный гриль под шампуром подсвечивается
const drags = new Map();
{
  const G = $('grid'),
    live = () => [...drags.values()].filter(d => d.el),
    find = d => {
      const V = [...G.children];
      let b = -1,
        near = 45;
      V.forEach((v, n) => {
        const q = v.getBoundingClientRect(),
          z = Math.hypot(Math.max(q.left - d.px, 0, d.px - q.right), Math.max(q.top - d.py, 0, d.py - q.bottom));
        if (z < near) {
          near = z;
          b = n;
        }
      });
      if (b < 0 || b === d.a || !s[b]) return;
      let best = -1,
        far = 1e9;
      s[b][0].forEach((k, j) => {
        if (k) return;
        const q = slot(b, j).getBoundingClientRect(),
          z = Math.abs(q.left + q.width / 2 - d.px);
        if (z < far) {
          far = z;
          best = j;
        }
      });
      return best < 0 ? undefined : [b, best];
    };
  // Место под пальцем считается по грилю, а не по шампуру: тот может ещё ехать или подпрыгивать
  const cell = e => {
      const el = e.target.closest('.s.k'),
        q = spot(e);
      return el && !(q && (sel || s[q[0]][0][q[1]])) ? [+el.dataset.a, +el.dataset.i] : q;
    },
    spot = e => {
      const V = [...G.children];
      for (let a = 0; a < V.length; a++) {
        const q = V[a].firstChild.getBoundingClientRect();
        if (e.clientX >= q.left && e.clientX <= q.right && e.clientY >= q.top && e.clientY <= q.bottom)
          return [a, Math.min(2, (((e.clientX - q.left) / q.width) * 3) | 0)];
      }
    };
  const same = d => d.run === run && s[d.a]?.[0][d.i] === d.k,
    over = () => {
      G.querySelectorAll('.over').forEach(x => x.classList.remove('over'));
      for (const d of live()) {
        const to = find(d);
        if (to) slot(...to).classList.add('over');
      }
    };
  const end = (d, ok) => {
    drags.delete(d.id);
    if (!d.el) {
      if (ok && same(d) && !$('dlg').open) touch(d.a, d.i);
      return;
    }
    d.el.remove();
    const o = live()[0],
      to = ok && !busy && same(d) && find(d);
    sel = null;
    if (to) {
      const q = slot(d.a, d.i).getBoundingClientRect();
      log('перетащил', { a: d.a + 1, b: to[0] + 1 });
      doMove(d.a, d.i, ...to, { left: d.px - q.width / 2, top: d.py - d.up - q.height / 2 });
    } else if (ok && !busy && same(d) && Math.hypot(d.px - d.x, d.py - d.y) < 30) {
      sel = [d.a, d.i];
      draw();
    } else if (!busy) draw();
    if (o && !sel && same(o)) {
      sel = [o.a, o.i];
      G.className = 'pick';
      meters();
    }
    over();
  };
  regrab = () => live().forEach(d => same(d) && slot(d.a, d.i)?.classList.add('gone'));
  G.addEventListener('pointerdown', e => {
    const c = cell(e);
    if (!c || e.button > 0) return;
    if (school && (school.done || (!cur()?.m && !cur()?.pick))) {
      if (!school.done && !cur()?.tap) nudge();
      return;
    }
    const [a, i] = c;
    try {
      G.setPointerCapture(e.pointerId);
    } catch (_) {}
    drags.get(e.pointerId)?.el?.remove();
    drags.set(e.pointerId, {
      id: e.pointerId,
      a,
      i,
      k: s[a][0][i],
      x: e.clientX,
      y: e.clientY,
      px: e.clientX,
      py: e.clientY,
      up: e.pointerType === 'touch' ? 34 : 0,
      run,
    });
  });
  G.addEventListener('pointermove', e => {
    const d = drags.get(e.pointerId);
    if (!d) return;
    d.px = e.clientX;
    d.py = e.clientY;
    if (!d.el) {
      if (Math.hypot(d.px - d.x, d.py - d.y) < 9 || !d.k || d.k > 99 || mode || busy || !same(d)) return;
      bare(d.a, d.i);
      fx = fx.filter(f => f.a !== d.a);
      [0, 1, 2].forEach(n =>
        slot(d.a, n)
          .getAnimations()
          .forEach(x => x.cancel()),
      );
      sel = [d.a, d.i];
      tip = null;
      chime([698]);
      speak(NAMES[d.k - 1]);
      G.querySelectorAll('.on').forEach(x => x.classList.remove('on'));
      G.className = 'pick';
      regrab();
      slot(d.a, d.i).classList.add('gone');
      document.querySelectorAll('.hand').forEach(x => x.remove());
      meters();
      d.el = document.createElement('div');
      d.el.className = 'dr';
      d.el.innerHTML = `<i style="${bg(d.k)}"></i>`.repeat(isKid(lv) ? 1 : 2);
      document.body.append(d.el);
    }
    d.el.style.transform = `translate(${d.px}px,${d.py - d.up}px) translate(-50%,-50%) rotate(-5deg)`;
    over();
  });
  G.addEventListener('pointerup', e => {
    const d = drags.get(e.pointerId);
    if (d) {
      d.px = e.clientX;
      d.py = e.clientY;
      end(d, true);
    }
  });
  G.addEventListener('pointercancel', e => {
    const d = drags.get(e.pointerId);
    if (d) end(d, false);
  });
  G.addEventListener('contextmenu', e => e.preventDefault());
}
$('undo').onclick = () => {
  if (!busy) undo();
};
$('hint').onclick = () => {
  if (busy || lv === FEAST) return;
  const r = solve(s, 400);
  sel = null;
  mode = false;
  tip = r ? r[0] : null;
  say(r ? 'Переставьте сюда' : 'Лучше вернуть ход');
  draw();
};
$('extra').onclick = more;
