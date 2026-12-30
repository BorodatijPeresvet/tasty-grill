// Спокойный режим
// Без счёта ходов и звёзд, музыка тише. Звёзды всё равно записываются, поэтому сад растёт как обычно
const calmInfo = () =>
  show(
    `<h2>Спокойный режим</h2><div class="pic">${[3, 13, 25].map(f => `<i style="background-image:var(--g${f})"></i>`).join('')}</div><p>Без счёта ходов и без звёзд на экране, музыка тише. Просто раскладывайте в своё удовольствие</p><p><small>Сад всё равно растёт. Выключить можно здесь или в настройках</small></p><button class="go" data-do="calm">${save.calm ? 'Выключить' : 'Включить'}</button><button data-do="levels">Назад</button>`,
    'wide',
  );
function setCalm() {
  save.calm = !save.calm;
  log('спокойный режим', { on: save.calm });
  store(1);
  music();
  chime(save.calm ? [523, 392] : [523, 659]);
  if (hist.length || !isHome()) tally();
  $('dlg').close();
  if (isHome()) home(true);
  show(
    save.calm
      ? '<h2>Можно не спешить</h2><p>Ходы больше не считаются</p><button class="go" data-do="x">Хорошо</button>'
      : '<h2>Счёт вернулся</h2><p>Снова считаем ходы и звёзды</p><button class="go" data-do="x">Хорошо</button>',
    'wide',
  );
}
