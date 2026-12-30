// Открытка из фото сада
const CARD = { sc: null, f: 0, t: '', own: false },
  WISH = [
    'С Новым годом!',
    'С днём рождения!',
    'Люблю тебя!',
    'Скучаю!',
    'Спасибо!',
    'С праздником!',
    'Доброе утро!',
    'Спокойной ночи!',
  ],
  FRAME = ['Без рамки', 'Розочки', 'Сердечки', 'Снежинки', 'Золотая'];
const heartOn = (x, X, Y, z, c) => {
    x.save();
    x.translate(X, Y);
    x.scale(z / 24, z / 24);
    x.fillStyle = c;
    x.strokeStyle = '#fffaf0';
    x.lineWidth = 2;
    const p = new Path2D('M0 10C-18 -2 -10 -14 0 -6C10 -14 18 -2 0 10Z');
    x.stroke(p);
    x.fill(p);
    x.restore();
  },
  flakeOn = (x, X, Y, z) => {
    x.save();
    x.translate(X, Y);
    x.strokeStyle = '#fff';
    x.lineWidth = z / 9;
    x.lineCap = 'round';
    x.shadowColor = '#5a7fa8';
    x.shadowBlur = 8;
    for (let i = 0; i < 6; i++) {
      x.rotate(Math.PI / 3);
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(0, -z / 2);
      x.moveTo(-z / 7, -z / 2.6);
      x.lineTo(0, -z / 4);
      x.lineTo(z / 7, -z / 2.6);
      x.stroke();
    }
    x.restore();
  };
const loadPic = async n => {
  const i = new Image();
  i.src = pic(n);
  await i.decode();
  return i;
};
async function compose(title, fr) {
  const B = CARD.sc,
    W = B.width,
    H = B.height,
    c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = W;
  c.height = H;
  x.drawImage(B, 0, 0);
  if (fr) {
    const col = ['', '#fbd9d3', '#ffd0d8', '#dcecf8', '#f0c465'][fr];
    x.lineWidth = 44;
    x.strokeStyle = '#fffaf0';
    x.strokeRect(22, 22, W - 44, H - 44);
    x.lineWidth = fr === 4 ? 16 : 10;
    x.strokeStyle = col;
    x.strokeRect(50, 50, W - 100, H - 100);
    const around = (step, f) => {
      const nx = Math.round((W - 90) / step),
        ny = Math.round((H - 90) / step);
      let n = 0;
      for (let i = 0; i < nx; i++) (f(45 + ((W - 90) * i) / nx, 45, n++), f(W - 45 - ((W - 90) * i) / nx, H - 45, n++));
      for (let i = 0; i < ny; i++) (f(W - 45, 45 + ((H - 90) * i) / ny, n++), f(45, H - 45 - ((H - 90) * i) / ny, n++));
    };
    if (fr === 1) {
      const r = await loadPic('rose');
      around(118, (X, Y, n) => {
        const z = n % 4 < 2 ? 92 : 66;
        x.drawImage(r, X - z / 2, Y - z / 2, z, z);
      });
    }
    if (fr === 2) around(92, (X, Y, n) => heartOn(x, X, Y, n % 4 < 2 ? 62 : 42, n % 4 < 2 ? '#ef7f8d' : '#f7b3bd'));
    if (fr === 3) around(104, (X, Y, n) => flakeOn(x, X, Y, n % 4 < 2 ? 84 : 56));
    if (fr === 4)
      for (const [X, Y] of [
        [50, 50],
        [W - 50, 50],
        [50, H - 50],
        [W - 50, H - 50],
      ])
        heartOn(x, X, Y, 90, '#e2a93f');
  }
  x.textAlign = 'center';
  x.lineJoin = 'round';
  let z = 110;
  do x.font = `${z}px Script`;
  while (x.measureText(title).width > W - 190 && (z -= 4) > 40);
  x.lineWidth = 16;
  x.strokeStyle = '#fffaf0';
  x.fillStyle = '#d1523f';
  x.strokeText(title, W / 2, 190);
  x.fillText(title, W / 2, 190);
  shot = c.toDataURL('image/jpeg', 0.9);
  return shot;
}
const gardenName = () => (me.list[me.cur].n ? `Сад: ${me.list[me.cur].n}` : 'Наш сад');
function card() {
  if (!CARD.sc) return garden();
  show(
    `<h2>Открытка</h2><img id="ph" class="sm2" alt="Открытка" src="${shot}"><div class="chs" role="group" aria-label="Рамка">${FRAME.map((n, i) => `<button data-cfr="${i}" class="${i === CARD.f ? 'now' : ''}">${n}</button>`).join('')}</div><div class="chs" role="group" aria-label="Надпись">${WISH.map((n, i) => `<button data-cw="${i}" class="${n === CARD.t ? 'now' : ''}">${n}</button>`).join('')}</div><input id="cwt" maxlength="34" autocomplete="off" aria-label="Своя надпись" placeholder="Или напишите сами" value="${CARD.own ? esc(CARD.t) : ''}"><p id="pt"></p><button class="go" data-do="send">Отправить или сохранить</button><button data-do="garden">В сад</button>`,
    'wide card2',
  );
}
// Быстрый набор: рисуется только последняя надпись
async function recard() {
  const n = (recard.n = (recard.n | 0) + 1);
  await compose(CARD.t || gardenName(), CARD.f);
  if (n !== recard.n || !$('cwt')) return;
  $('ph').src = shot;
  $('dlg')
    .querySelectorAll('[data-cfr]')
    .forEach(b => b.classList.toggle('now', +b.dataset.cfr === CARD.f));
  $('dlg')
    .querySelectorAll('[data-cw]')
    .forEach(b => b.classList.toggle('now', !CARD.own && WISH[b.dataset.cw] === CARD.t));
}
$('dlg').addEventListener('input', e => {
  if (e.target.id !== 'cwt') return;
  CARD.t = e.target.value.trim();
  CARD.own = !!CARD.t;
  clearTimeout(recard.t);
  recard.t = setTimeout(recard, 300);
});
