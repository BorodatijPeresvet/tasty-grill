// Раскраска
// ---------- Раскраска: коснулся — область закрасилась. Хранится точка и цвет каждой области, сам рисунок собирается заново
const wins = () => n1(save.done) + n1(save.kd),
  pageOpen = i => wins() >= PAGES[i][1] && PAGES[i][2].every(open),
  newPage = () => PAGES.some((_, i) => i && pageOpen(i) && !(save.clr[i] || []).length && !(save.clo & (1 << i)));
const PT = { i: 0, c: 0, back: [], z: 1, x: 0, y: 0, sheets: {} };
// Лист: линии, номер области для каждой точки; линии отданы ближайшей области, чтобы краска заходила под них
async function sheet(i) {
  if (PT.sheets[i]) return PT.sheets[i];
  const im = new Image();
  im.src = pic('c_' + i);
  await im.decode();
  const w = im.width,
    h = im.height,
    N = w * h,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, w, h).data,
    line = new Uint8Array(N),
    of = new Int32Array(N),
    Q = new Int32Array(N);
  for (let p = 0; p < N; p++) line[p] = d[p * 4];
  let n = 0;
  for (let s = 0; s < N; s++) {
    if (of[s] || line[s] < 150) continue;
    n++;
    let a = 0,
      b = 0;
    of[s] = n;
    Q[b++] = s;
    while (a < b) {
      const p = Q[a++],
        X = p % w;
      for (const q of [X ? p - 1 : -1, X < w - 1 ? p + 1 : -1, p - w, p + w])
        if (q >= 0 && q < N && !of[q] && line[q] >= 150) {
          of[q] = n;
          Q[b++] = q;
        }
    }
    // крошки между линиями сами по себе не красятся
    if (b < 40) {
      for (let k = 0; k < b; k++) of[Q[k]] = -1;
      n--;
    }
  }
  let a = 0,
    b = 0;
  for (let p = 0; p < N; p++) if (of[p] > 0) Q[b++] = p;
  while (a < b) {
    const p = Q[a++],
      X = p % w;
    for (const q of [X ? p - 1 : -1, X < w - 1 ? p + 1 : -1, p - w, p + w])
      if (q >= 0 && q < N && of[q] < 1) {
        of[q] = of[p];
        Q[b++] = q;
      }
  }
  // лёгкая неровность, как у акварели
  const wet = new Float32Array(N);
  for (let p = 0; p < N; p++) {
    const X = p % w,
      Y = (p / w) | 0;
    wet[p] = 0.965 + 0.035 * Math.sin(X * 0.021 + 2.1 * Math.sin(Y * 0.017)) * Math.sin(Y * 0.027 + 1.7 * Math.sin(X * 0.013));
  }
  return (PT.sheets[i] = { w, h, n, line, of, wet });
}
const RGB = INK.map(([, c]) => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)));
function tint(cv, S, fills) {
  const { w, h, line, of, wet } = S,
    col = new Int8Array(S.n + 1).fill(-1),
    x = cv.getContext('2d');
  for (const f of fills) if (of[f % SEED] > 0) col[of[f % SEED]] = Math.floor(f / SEED);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const o = x.createImageData(w, h),
    d = o.data;
  for (let p = 0, q = 0; p < w * h; p++, q += 4) {
    const c = col[of[p]],
      l = line[p] / 255;
    if (c < 0 || c === WHITE) d[q] = d[q + 1] = d[q + 2] = line[p];
    else {
      const r = RGB[c],
        k = l * wet[p];
      d[q] = r[0] * k;
      d[q + 1] = r[1] * k;
      d[q + 2] = r[2] * k;
    }
    d[q + 3] = 255;
  }
  x.putImageData(o, 0, 0);
}
function coloring() {
  show(
    `<h2>Раскраска</h2><div id="cg" tabindex="0">${PAGES.map(([t, need], i) => (pageOpen(i) ? `<button data-pt="${i}"><canvas data-cv="${i}"></canvas><b>${t}</b>${i && !(save.clr[i] || []).length && !(save.clo & (1 << i)) ? '<u>Новая!</u>' : ''}</button>` : `<button disabled>${QM}<b>${need > wins() ? `Ещё ${count(need - wins(), 'уровень', 'уровня', 'уровней')}` : 'Ждёт нового друга'}</b></button>`)).join('')}</div><p><small>Новые листы открываются за любые уровни</small></p>${bk()}`,
    'wide',
  );
  (async () => {
    for (const cv of $('dlg').querySelectorAll('[data-cv]')) {
      const S = await sheet(+cv.dataset.cv);
      if (!cv.isConnected) return;
      tint(cv, S, save.clr[cv.dataset.cv] || []);
    }
  })().catch(e => log('ОШИБКА', { m: 'раскраска: ' + (e?.message || e) }));
}
async function paintPage(i) {
  if (!PAGES[i] || !pageOpen(i)) return;
  if (PT.i !== i) PT.back = [];
  Object.assign(PT, { i, z: 1, x: 0, y: 0 });
  save.clo |= 1 << i;
  store();
  show(
    `<div id="ct"><button data-do="paint">Назад</button><h2>${PAGES[i][0]}</h2><button data-do="pdone">Готово</button></div>
<div id="cw"><canvas id="cv" role="img" aria-label="Раскраска «${PAGES[i][0]}»"></canvas></div>
<div id="cb"><small>Двумя пальцами можно приблизить</small><button data-do="pundo" aria-label="Отменить"><i style="background-image:var(--b_undo)"></i></button></div>
<div id="cp">${INK.map(([n, c], k) => `<button data-ink="${k}" data-hush class="${k === PT.c ? 'now' : ''}" aria-label="${n}" aria-pressed="${k === PT.c}" style="--c:${c}"></button>`).join('')}</div>`,
    'paint',
  );
  try {
    const S = await sheet(i),
      cv = $('cv');
    if (!cv || PT.i !== i) return;
    tint(cv, S, save.clr[i] || []);
    fitPage();
    pundoLook();
  } catch (e) {
    log('ОШИБКА', { m: 'раскраска: ' + (e?.message || e) });
  }
}
// Лист целиком помещается в окошко, приближение не даёт утащить его за край
function fitPage() {
  const cv = $('cv'),
    S = PT.sheets[PT.i];
  if (!cv || !S) return;
  const W = $('cw').clientWidth,
    H = $('cw').clientHeight,
    k = Math.min(W / S.w, H / S.h),
    w = S.w * k * PT.z,
    h = S.h * k * PT.z,
    hold = (v, box, size) => (size <= box ? (box - size) / 2 : Math.min(0, Math.max(box - size, v)));
  PT.x = hold(PT.x, W, w);
  PT.y = hold(PT.y, H, h);
  cv.style.cssText = `width:${w}px;height:${h}px;transform:translate(${PT.x}px,${PT.y}px)`;
}
const pundoLook = () => {
  const b = $('dlg').querySelector('[data-do=pundo]');
  if (b) b.disabled = !PT.back.length;
};
function paintAt(X, Y) {
  const cv = $('cv'),
    S = PT.sheets[PT.i];
  if (!cv || !S) return;
  const r = cv.getBoundingClientRect(),
    x = Math.floor(((X - r.left) / r.width) * S.w),
    y = Math.floor(((Y - r.top) / r.height) * S.h);
  if (x < 0 || y < 0 || x >= S.w || y >= S.h) return;
  const p = y * S.w + x,
    n = S.of[p],
    was = save.clr[PT.i] || [],
    old = was.find(f => S.of[f % SEED] === n),
    c = old === undefined ? WHITE : Math.floor(old / SEED);
  if (c === PT.c) return;
  PT.back.push(was);
  if (PT.back.length > 60) PT.back.shift();
  const now = was.filter(f => f !== old);
  if (PT.c !== WHITE) now.push(PT.c * SEED + p);
  save.clr[PT.i] = now;
  save.clt = Date.now();
  store(1);
  tint(cv, S, now);
  pundoLook();
  chime([523, 587, 659, 698, 784, 880, 988, 1047][PT.c % 8]);
  buzz(6);
}
function paintUndo() {
  if (!PT.back.length) return;
  save.clr[PT.i] = PT.back.pop();
  save.clt = Date.now();
  store(1);
  tint($('cv'), PT.sheets[PT.i], save.clr[PT.i]);
  pundoLook();
}
const ink = k => {
  PT.c = k;
  $('dlg')
    .querySelectorAll('[data-ink]')
    .forEach(b => {
      const on = +b.dataset.ink === k;
      b.classList.toggle('now', on);
      b.setAttribute('aria-pressed', on);
    });
  // малышу цвет называют вслух
  if (save.kid && save.voice && !save.mute) speak(INK[k][0], 1);
};
function paintDone() {
  const i = PT.i,
    n = (save.clr[i] || []).length,
    gift = n >= 12 && !(save.clg & (1 << i));
  if (!n) return coloring();
  if (gift) {
    save.clg |= 1 << i;
    save.spice = Math.min(9, save.spice + 1);
    store(1);
    meters();
    salute();
    chime([523, 659, 784, 1047]);
  }
  log('раскраска', { i, n });
  // на белом поле с подписью, как настоящий рисунок
  const S = PT.sheets[i],
    m = Math.round(S.w * 0.04),
    c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = S.w + m * 2;
  c.height = S.h + m * 3.6;
  x.fillStyle = '#fffaf0';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage($('cv'), m, m);
  x.fillStyle = '#d9584a';
  x.font = `${Math.round(m * 1.5)}px Script, cursive`;
  x.textAlign = 'center';
  x.fillText(me.list[me.cur]?.n || 'Вкусный гриль', c.width / 2, S.h + m * 2.7);
  shot = c.toDataURL('image/jpeg', 0.9);
  show(
    `<h2>Какая красота!</h2><img id="ph" alt="${PAGES[i][0]}" src="${shot}">${gift ? '<p>Приправа в подарок за рисунок</p>' : ''}<p id="pt"><small>Можно зажать картинку пальцем и сохранить</small></p><button class="go" data-do="send">Отправить или сохранить</button><div class="gb"><button data-pt="${i}">Красить дальше</button><button data-do="paint">Другие листы</button></div>`,
    'wide',
  );
}
// Касание красит, один палец двигает приближённый лист, два приближают
{
  const P = new Map();
  let t = null;
  const D = $('dlg'),
    mid = () => {
      const v = [...P.values()],
        r = $('cw').getBoundingClientRect();
      return {
        x: v.reduce((a, p) => a + p.x, 0) / v.length - r.left,
        y: v.reduce((a, p) => a + p.y, 0) / v.length - r.top,
        d: v.length > 1 ? Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) : 0,
      };
    },
    zoom = (z, m, was) => {
      const k = Math.min(5, Math.max(1, z)) / PT.z;
      PT.x = m.x - (was.x - PT.x) * k;
      PT.y = m.y - (was.y - PT.y) * k;
      PT.z *= k;
      fitPage();
    };
  D.addEventListener('pointerdown', e => {
    if (!e.target.closest?.('#cw')) return;
    e.preventDefault();
    if (e.isPrimary) P.clear();
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size === 1) t = { x: e.clientX, y: e.clientY, far: false };
    else if (t) t.two = true;
  });
  addEventListener('pointermove', e => {
    if (!P.has(e.pointerId) || !$('cw')) return;
    const a = mid();
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const b = mid();
    if (P.size === 1) {
      if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 14) t.far = true;
      if (!t?.far || PT.z === 1) return;
    }
    zoom(a.d && b.d ? (PT.z * b.d) / a.d : PT.z, b, a);
  });
  addEventListener('pointerup', e => {
    if (!P.delete(e.pointerId) || P.size) return;
    // малыш часто ведёт пальцем: пока лист не приближен, это тоже касание
    if (t && $('cw') && !t.two && (!t.far || PT.z === 1)) paintAt(t.x, t.y);
    t = null;
  });
  addEventListener('pointercancel', e => P.delete(e.pointerId));
  D.addEventListener(
    'wheel',
    e => {
      if (!e.target.closest?.('#cw')) return;
      e.preventDefault();
      const r = $('cw').getBoundingClientRect(),
        m = { x: e.clientX - r.left, y: e.clientY - r.top };
      zoom(PT.z * (e.deltaY < 0 ? 1.2 : 1 / 1.2), m, m);
    },
    { passive: false },
  );
  addEventListener('resize', () => fitPage());
}
