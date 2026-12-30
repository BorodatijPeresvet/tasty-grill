// Дым, сердечки, салют
const slot = (a, i) => $('grid').querySelector(`[data-a="${a}"][data-i="${i}"]`);
const say = t => {
  $('say').textContent = t;
  if (t) log('текст', { t2: t });
};
function puff(r, n) {
  for (let i = 0; i < n; i++) {
    const e = document.createElement('div');
    e.className = 'sm';
    e.style.left = r.left + r.width * Math.random() - 13 + 'px';
    e.style.top = r.top + r.height * 0.4 + 'px';
    document.body.append(e);
    e.animate(
      [
        { transform: 'scale(.4)', opacity: 0 },
        { opacity: 0.9, offset: 0.25 },
        { transform: `translate(${(Math.random() - 0.5) * 50}px,-${70 + Math.random() * 50}px) scale(2.2)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 700, delay: i * 70, fill: 'both' },
    ).onfinish = () => e.remove();
  }
}
// Праздничный салют
function salute() {
  const C = ['#ffce5c', '#f58a6d', '#8fd3b6', '#c9a4ee', '#ff9fb5', '#fff3c9'];
  for (let b = 0; b < 7; b++)
    setTimeout(() => {
      const x = innerWidth * (0.15 + Math.random() * 0.7),
        y = innerHeight * (0.12 + Math.random() * 0.38),
        c = C[b % 6];
      chime(
        [
          [784, 1175],
          [988, 1319],
          [1047, 1568],
        ][b % 3],
      );
      buzz(20);
      for (let i = 0; i < 16; i++) {
        const e = document.createElement('div');
        e.className = 'spk';
        e.style.cssText = `left:${x}px;top:${y}px;background:${i % 4 ? c : '#fff'}`;
        document.body.append(e);
        const q = (i / 16) * 6.283,
          d = 60 + Math.random() * 50;
        e.animate(
          [
            { transform: 'scale(.4)', opacity: 1 },
            { transform: `translate(${Math.cos(q) * d}px,${Math.sin(q) * d}px) scale(1.2)`, opacity: 1, offset: 0.6 },
            { transform: `translate(${Math.cos(q) * d * 1.15}px,${Math.sin(q) * d * 1.15 + 45}px) scale(.3)`, opacity: 0 },
          ],
          { duration: 1150, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' },
        ).onfinish = () => e.remove();
      }
    }, b * 230);
}
function hearts(r) {
  for (let i = 0; i < 5; i++) {
    const e = document.createElement('div');
    e.className = 'ht';
    e.innerHTML = '<svg viewBox="0 0 24 22"><path d="M12 21C-6 9 2 -3 12 5C22 -3 30 9 12 21Z" fill="#f47f7f"/></svg>';
    e.style.left = r.left + (r.width * (i + 0.2)) / 5 + 'px';
    e.style.top = r.top + 20 + 'px';
    document.body.append(e);
    e.animate(
      [
        { transform: 'scale(.3)', opacity: 1 },
        { transform: `translate(${(i - 2) * 10}px,-60px)`, opacity: 0 },
      ],
      { duration: 900, delay: i * 70, fill: 'both' },
    ).onfinish = () => e.remove();
  }
}
