// Вызов: «Сможешь лучше?»
// Ссылка с номером уровня, числом ходов и именем. Вызов живёт, пока идёт этот уровень, и не сдвигает место, где человек остановился
let duel = null;
const onward = () => (duel ? base() : nextOf(lv));
const dare = (l, m) => {
  if ($('dlg').open) dare.back = [$('dlg').className, $('dlg').innerHTML];
  show(
    `<h2>Бросить вызов</h2><p>${titleOf(l)} за <b>${count(m, 'ход', 'хода', 'ходов')}</b>. Пусть попробуют лучше!</p><input id="dn" data-l="${l}" data-m="${m}" maxlength="14" autocomplete="off" aria-label="Ваше имя" placeholder="Ваше имя" value="${esc(save.nm || '')}"><p id="fe"></p><button class="go" data-do="dseal">Получить ссылку</button><button data-do="dback">Не сейчас</button>`,
    'wide',
  );
};
async function dseal() {
  const e = $('dn'),
    f = e.value.trim().slice(0, 14);
  if (!f) {
    e.focus();
    $('fe').textContent = 'Подпишитесь, чтобы знали, от кого вызов';
    return;
  }
  sealed(
    await pack({ k: 'c', l: +e.dataset.l, m: +e.dataset.m, f }, true),
    'Вызов готов',
    'Отправьте его в любом мессенджере. По ссылке откроется этот же уровень',
  );
}
// Проверенный вызов или null
const cleanDuel = o =>
  o &&
  Number.isInteger(o.l) &&
  o.l >= 0 &&
  o.l < DAILY &&
  Number.isInteger(o.m) &&
  o.m > 0 &&
  o.m < 1000 &&
  typeof o.f === 'string'
    ? { l: o.l, m: o.m, f: o.f.slice(0, 14) }
    : null;
function duelAsk(o) {
  duelAsk.o = o;
  show(
    `<div id="fr">${party()}</div><h2>Вам вызов!</h2><p><b>${esc(o.f || 'Друг')}</b> проходит уровень ${o.l + 1} за <b>${count(o.m, 'ход', 'хода', 'ходов')}</b>. Сможете лучше?</p>${hist.length && !won(s) ? `<p><small>Начатый ${titleOf(lv).toLowerCase()} придётся пройти заново</small></p>` : ''}<button class="go" data-do="dgo">Принять вызов</button><button data-do="x">Не сейчас</button>`,
    'wide',
  );
}
const duelGo = () => {
  $('dlg').close();
  if (!duelAsk.o) return;
  duel = duelAsk.o;
  start(duel.l);
  if (duel) say(`${duel.f || 'Друг'}: ${count(duel.m, 'ход', 'хода', 'ходов')}. Сможете лучше?`);
};
const duelText = m => {
  const n = esc(duel.f || 'Друг');
  return m < duel.m
    ? `<p class="due"><b>Вызов выигран!</b><br>У вас ${m}, а ${n}: ${duel.m}</p>`
    : m === duel.m
      ? `<p class="due"><b>Ничья!</b><br>У вас и ${n} поровну: ${m}</p>`
      : `<p class="due"><b>Почти!</b><br>У вас ${m}, а ${n}: ${duel.m}</p>`;
};
