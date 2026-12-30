// Звуки, голос, музыка, вибрация
let ac;
function chime(notes) {
  if (save.mute) return;
  try {
    ac = ac || new AudioContext();
    ac.resume();
    notes.forEach((f, i) =>
      [1, 2].forEach(m => {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          t = ac.currentTime + i * 0.09;
        o.type = 'sine';
        o.frequency.value = f * m;
        g.gain.setValueAtTime(m === 1 ? 0.09 : 0.02, t);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 0.45);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + 0.5);
      }),
    );
  } catch (e) {}
}
const buzz = p => {
  if (save.vib)
    try {
      navigator.vibrate?.(p);
    } catch (_) {}
};
// Голос для малыша: телефон называет продукты вслух, только в детском режиме
const speak = (x, f) => {
  if ((!f && (!save.voice || save.mute || !isKid(lv))) || !window.speechSynthesis) return;
  try {
    const u = new SpeechSynthesisUtterance(x);
    u.lang = 'ru-RU';
    u.rate = 0.9;
    u.pitch = 1.25;
    const v = speechSynthesis.getVoices().find(v => /^ru/i.test(v.lang));
    if (v) u.voice = v;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (_) {}
};
// Тихая музыка: мягкие аккорды и редкие ноты, каждый раз чуть другие
let mus = 0,
  mg,
  bar = 0;
const CH = [
    [262, 330, 392, 494],
    [220, 262, 330, 392],
    [175, 262, 330, 440],
    [196, 247, 330, 392],
  ],
  PN = [523, 587, 659, 784, 880, 1047];
function measure() {
  const t = ac.currentTime + 0.05,
    c = CH[bar++ % 4],
    note = (f, at, len, v, type, up) => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(v, at + up);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(g).connect(mg);
      o.start(at);
      o.stop(at + len + 0.05);
    };
  c.forEach(f => note(f / 2, t, 5.2, 0.16, 'sine', 1.2));
  for (let i = 0; i < 6; i++) if (Math.random() < 0.55) note(pick(PN), t + i * 0.65, 1.6, 0.09, 'triangle', 0.02);
}
function music() {
  const on = save.music && !save.mute && !document.hidden && ac;
  if (!on) {
    clearInterval(mus);
    mus = 0;
    if (mg) {
      mg.disconnect();
      mg = null;
    }
    return;
  }
  if (mus) return;
  mg = ac.createGain();
  mg.gain.value = save.calm ? 0.1 : 0.16;
  mg.connect(ac.destination);
  measure();
  mus = setInterval(measure, 3900);
}
document.addEventListener('click', () => {
  if (save.mute) return;
  try {
    ac = ac || new AudioContext();
    ac.resume();
    music();
  } catch (_) {}
});
document.addEventListener('visibilitychange', () => {
  try {
    document.hidden ? ac?.suspend() : ac?.resume();
    music();
  } catch (_) {}
});
function sizzle() {
  if (save.mute) return;
  try {
    const n = ac.sampleRate * 0.5,
      b = ac.createBuffer(1, n, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const q = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    q.buffer = b;
    f.type = 'highpass';
    f.frequency.value = 4500;
    g.gain.value = 0.03;
    q.connect(f).connect(g).connect(ac.destination);
    q.start();
  } catch (e) {}
}
