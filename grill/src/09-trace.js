// Запись раскладов, проверка вёрстки, «Что-то не так?»
// Записывает расклад после каждого изменения и сам замечает вылезшие за экран элементы
const enc = s => s.map(g => g.map(l => l.join('.')).join('|')).join(' ');
const rect = e => {
  const r = e.getBoundingClientRect();
  return [r.left, r.top, r.width, r.height].map(Math.round).join(',');
};
const bad = new Set();
function trace() {
  const c = enc(s);
  if (c !== trace.c) {
    trace.c = c;
    log('расклад', { lv: lv + 1, n: hist.length, s: c });
  }
  requestAnimationFrame(check);
}
function check() {
  const D = document.documentElement,
    w = D.clientWidth,
    out = [];
  if (D.scrollWidth > w + 1) out.push('ширина ' + D.scrollWidth);
  if (D.scrollHeight > innerHeight + 1) out.push('высота ' + D.scrollHeight);
  document
    .querySelectorAll('header>*,#menu button,nav .ib,#mid>*,.v,dialog[open] button:not(#lv *),dialog[open] h2')
    .forEach(e => {
      const r = e.getBoundingClientRect();
      if (r.left < -1 || r.right > w + 1 || (e.closest('dialog') && (r.top < -1 || r.bottom > innerHeight + 1)))
        out.push(`${e.id || e.className || e.tagName} ${rect(e)}`);
    });
  document.querySelectorAll('#say,.ib span,#pickLv span,#menu .sign,#menu .mb span,dialog[open] h2,#moods button').forEach(e => {
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push(`не влез текст «${e.textContent}»`);
  });
  for (const o of out) {
    const k = innerWidth + 'x' + innerHeight + o;
    if (!bad.has(k) && bad.size < 60) {
      bad.add(k);
      log('вёрстка', { o, scr: `${innerWidth}x${innerHeight}` });
    }
  }
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest?.('button'),
      d = b?.dataset || {};
    log('касание', {
      x: Math.round(e.clientX),
      y: Math.round(e.clientY),
      on: b
        ? d.hush !== undefined
          ? d.hush || 'игрок'
          : d.a !== undefined
            ? `гриль ${+d.a + 1} место ${+d.i + 1}: ${b.getAttribute('aria-label').split(', ')[1]}`
            : (b.innerText || b.id || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ')
        : 'мимо: ' + (e.target.id || e.target.className || e.target.tagName),
      ...(busy ? { busy: 1 } : {}),
      ...(b?.disabled ? { off: 1 } : {}),
    });
  },
  true,
);
const problem = async () => {
  log('ОТМЕТКА', {
    lv: lv + 1,
    n: hist.length,
    s: enc(s),
    order,
    sel,
    mode,
    extra,
    save: Object.fromEntries(
      ['lv', 'kl', 'kid', 'hearts', 'spice', 'fr', 'mood', 'school', 'wk', 'wkn', 'big', 'fst'].map(k => [k, save[k]]),
    ),
    at: Object.fromEntries(['cats', 'say', 'bar', 'grid', 'spice', 'undo'].map(i => [i, rect($(i))])),
  });
  keepLog();
  if (!LOG.send) {
    stash();
    return show(
      `<h2>Отмечено</h2><p id="ls">Запись игры лежит на этом устройстве. Скопируйте её и пришлите тому, кто дал вам игру.</p><button data-do="copy">Скопировать запись</button><button data-do="x">Играть дальше</button>`,
    );
  }
  show(`<h2>Отмечено</h2><p id="ls">Отправляю запись…</p><button data-do="x">Играть дальше</button>`);
  const r = await Promise.race([flush(), wait(8000)]);
  const el = $('ls');
  if (el)
    el.textContent = r
      ? 'Запись отправлена. Теперь можно рассказать Claude, что случилось.'
      : 'Запись пока только на этом телефоне. Она отправится, когда появится связь.';
};
const copyLog = async () => {
  const x = logText(60000),
    el = $('ls');
  let ok = false;
  try {
    await navigator.clipboard.writeText(x);
    ok = true;
  } catch (_) {}
  if (!ok) {
    const a = document.createElement('textarea');
    a.value = x;
    a.readOnly = true;
    a.id = 'lt';
    el.after(a);
    a.focus();
    a.select();
    try {
      ok = document.execCommand('copy');
    } catch (_) {}
    if (ok) a.remove();
  }
  el.textContent = ok
    ? 'Скопировано! Теперь вставьте запись в сообщение и отправьте.'
    : 'Скопировать само не получилось. Нажмите на текст, выберите всё и скопируйте.';
};
