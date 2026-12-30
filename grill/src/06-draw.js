// Рисование поля и анимации шампуров
// Ход засчитывается сразу, а анимация догоняет: пока тройка жарится и летит к гостю, можно двигать следующий шампур
let fx = [],
  air = 0,
  epoch = 0,
  hold = [];
const MOVE = 190,
  COOK = 320,
  SOAR = 430;
const due = (ms, f) => {
  if (!ms) return f();
  const me = run,
    ep = epoch;
  setTimeout(() => me === run && ep === epoch && f(), ms);
};
const run1 = f => {
  const e = slot(f.a, f.i);
  if (!e) return;
  if (f.z) e.style.zIndex = 9;
  e.animate(f.k, { ...f.o, fill: 'backwards' }).currentTime = performance.now() - f.t;
};
const play = (a, i, k, o, z) => {
  fx.push({ a, i, k, o, z, t: performance.now(), d: (o.delay || 0) + o.duration });
};
const land = () => {
  epoch++;
  fx = [];
  hold = [];
  document.querySelectorAll('.gh').forEach(e => e.remove());
  cats.forEach(calm);
};
let regrab = () => {};
function draw() {
  size();
  const g = $('grid');
  g.className = mode ? 'sp' : sel ? 'pick' : '';
  g.innerHTML = s
    .map(
      (x, a) =>
        `<div class="v"><div class="slots">${x[0]
          .map((v, i) => {
            const k = v % 100,
              q = kind(v);
            return `<button class="s${k && !q ? ' k' : ''}${q}${sel && sel[0] === a && sel[1] === i ? ' on' : ''}${tip && ((tip[0] === a && tip[1] === i) || (tip[2] === a && tip[3] === i)) ? ' tip' : ''}" data-a="${a}" data-i="${i}" aria-label="Гриль ${a + 1}, ${mys.has(mk(a, 0, i)) ? 'сюрприз' : q === ' lid' ? 'под крышкой' : k ? NAMES[k - 1] + (q ? ', во льду' : '') : 'свободно'}">${mys.has(mk(a, 0, i)) ? SUR : q === ' lid' ? LID : k ? `<i style="${bg(k)}"></i>`.repeat(isKid(lv) ? 1 : 2) : ''}${q && q !== ' lid' ? `<em>${v > 299 ? 2 : 1}</em>` : ''}</button>`;
          })
          .join(
            '',
          )}</div><div class="next">${x[1] ? `<span class="tray${sel && sel[0] === a && x[0].filter(Boolean).length === 1 ? ' soon' : ''}"><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 1l5 6H8v6H4V7H1Z"/></svg>` + x[1].map((k, i) => (k ? (mys.has(mk(a, 1, i)) ? `<i class="tl">${SUR}</i>` : k > 99 && k < 200 ? `<i class="tl">${LID}</i>` : `<i style="${bg(k % 100)}"${k > 199 ? ' class="ti"' : ''}></i>`) : '')).join('') + (x.length > 2 ? `<b>+${x.length - 2}</b>` : '') + '</span>' : ''}</div></div>`,
    )
    .join('');
  const all = LEVELS[lv].flat(2).filter(Boolean).length;
  $('bar').firstChild.style.width = lv === FEAST ? F.left / 600 + '%' : (1 - s.flat(2).filter(Boolean).length / all) * 100 + '%';
  {
    const n = performance.now();
    fx = fx.filter(f => n < f.t + f.d);
    fx.forEach(run1);
  }
  regrab();
  tally();
  $('pickLv').querySelector('small').textContent = lv === DAILY ? 'Сегодня' : titleOf(lv);
  $('undo').disabled = !hist.length;
  $('extra').disabled = extra || lv === DAILY;
  sound();
  meters();
  trace();
  keepGame();
  coach();
}
