// Небо и погода в саду
// ---------- Время суток идёт по часам телефона, погода своя на каждые 20 минут и одинаковая у всех. Кнопкой в саду можно посмотреть любую
const SKY = [
  ['', 'Как сейчас'],
  ['day', 'День'],
  ['dusk', 'Вечер'],
  ['night', 'Ночь'],
  ['rain', 'Дождик'],
  ['bow', 'Радуга'],
];
let mySky = '';
const skyT = () => {
    if (mySky === 'rain' || mySky === 'bow') return 'day';
    if (mySky) return mySky;
    const h = new Date().getHours();
    return h >= 21 || h < 6 ? 'night' : h >= 18 || h < 7 || look.m === 3 ? 'dusk' : h < 9 ? 'dawn' : 'day';
  },
  evening = () => /dusk|night/.test(skyT()),
  asleep = () => skyT() === 'night',
  // после дождика всегда радуга
  chance = n => ((n * 7919 + 13) % 10007) % 6,
  weather = () => {
    if (mySky) return mySky === 'rain' || mySky === 'bow' ? mySky : '';
    const d = new Date(),
      n = Math.floor((d.getTime() / 6e4 - d.getTimezoneOffset()) / 20);
    if (look.m === 4) return '';
    if (look.m !== 6 && chance(n) === 0) return 'rain';
    if (look.m !== 6 && chance(n - 1) === 0 && !evening()) return 'bow';
    return look.m === 5 && chance(n) < 4 ? 'leaf' : '';
  };
const SUN =
  '<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#f0a63c" stroke-width="5" stroke-linecap="round"><path d="M30 5v6M30 49v6M5 30h6M49 30h6M12 12l4 4M44 44l4 4M48 12l-4 4M16 44l-4 4"/></g><circle cx="30" cy="30" r="14" fill="#ffd15c"/><path d="M24 28q2-2 4 0M32 28q2-2 4 0M25 33q5 5 10 0" fill="none" stroke="#a8662c" stroke-width="2" stroke-linecap="round"/></svg>';
const MOON =
  '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M38 6a25 25 0 1 0 16 36A22 22 0 0 1 38 6Z" fill="#fff3c4"/><g fill="#7a5a3a"><path d="M20 33q3 3 6 0M31 38q3 3 6 0" fill="none" stroke="#b98a4a" stroke-width="2" stroke-linecap="round"/></g><path d="M25 43q4 3 8 2" fill="none" stroke="#b98a4a" stroke-width="2" stroke-linecap="round"/></svg>';
// Небо лежит под украшениями, капли и листья летят поверх
const sky = () => {
    const t = skyT(),
      w = weather();
    return `<b id="sky" class="${t}">${t === 'night' ? [...Array(16)].map((_, i) => `<u style="left:${(i * 37 + 9) % 97}%;top:${8 + ((i * 23) % 34)}%;animation-delay:-${(i * 0.7) % 3}s"></u>`).join('') + MOON : ''}${w === 'bow' ? '<i class="bow"></i>' : ''}</b>`;
  },
  drops = () => {
    const w = weather(),
      n = { rain: 60, leaf: 14 }[w] || 0;
    return n
      ? `<b id="wx" class="${w}">${[...Array(n)].map((_, i) => `<u style="left:${(i * 37 + 11) % 100}%;animation-delay:-${((i * 0.618) % (w === 'rain' ? 1 : 9)).toFixed(2)}s"></u>`).join('')}</b>`
      : '';
  };
const WXTALK = {
  rain: ['Дождик!', 'Кап-кап!', 'Люблю дождик!'],
  bow: ['Радуга!', 'Смотри, радуга!'],
  leaf: ['Листик!', 'Шур-шур!'],
};
const skyPick = () =>
  `<button id="skb" data-do="sky" aria-label="Время и погода">${evening() ? MOON : SUN}</button><div id="skp" hidden>${SKY.map(([k, n]) => `<button data-sky="${k}" class="${mySky === k ? 'now' : ''}" aria-pressed="${mySky === k}">${n}</button>`).join('')}</div>`;
// То же небо на холсте для фото: 0 — под украшениями, 1 — ночная тень поверх
const skyOn = async (x, W, H, top) => {
  const t = skyT();
  if (top) {
    if (t === 'night') {
      x.fillStyle = '#2a25603d';
      x.fillRect(0, 0, W, H);
    }
    // огоньки гирлянды
    for (const u of document.querySelectorAll('#lts u')) {
      const X = (parseFloat(u.style.left) / 100) * W,
        Y = (parseFloat(u.style.top) / 100) * H,
        g = x.createRadialGradient(X, Y, 0, X, Y, W * 0.05);
      g.addColorStop(0, '#ffe9a8e0');
      g.addColorStop(0.35, '#ffd98055');
      g.addColorStop(1, '#ffd98000');
      x.fillStyle = g;
      x.fillRect(X - W * 0.05, Y - W * 0.05, W * 0.1, W * 0.1);
    }
    return;
  }
  const C = { night: ['#1c2358b8', '#2f2a6640'], dusk: ['#5a3f8a70', '#ff9a6a38'], dawn: ['#ffd9a860', '#fff0'] }[t];
  if (C) {
    const g = x.createLinearGradient(0, 0, 0, H * 0.8);
    C.forEach((c, i) => g.addColorStop(i, c));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  }
  if (t === 'night') {
    const m = new Image();
    m.src =
      'data:image/svg+xml,' +
      encodeURIComponent(MOON.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"'));
    await m.decode();
    x.drawImage(m, W * 0.46, H * 0.27, 140, 140);
    for (let i = 0; i < 16; i++) {
      x.fillStyle = '#fff6cf';
      x.beginPath();
      x.arc((((i * 37 + 9) % 97) / 100) * W, ((8 + ((i * 23) % 34)) / 100) * H, 5, 0, 7);
      x.fill();
    }
  }
  if (weather() === 'bow')
    ['#f2797988', '#f7b26188', '#f7e27188', '#8fd39a88', '#7fb8ea88', '#b498e488'].forEach((c, i) => {
      x.strokeStyle = c;
      x.lineWidth = 17;
      x.beginPath();
      x.arc(W / 2, H * 0.5, W * 0.46 - i * 17, Math.PI, 0);
      x.stroke();
    });
};
