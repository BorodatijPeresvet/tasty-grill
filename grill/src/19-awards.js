// Гардероб и медали
// ---------- Гардероб: наряды открываются за медали
let who = 0;
const owned = () => {
  const n = sum(medals());
  return WNEED.filter(x => n >= x).length;
};
function wardrobe(g = who) {
  who = open(g) ? g : 0;
  g = who;
  const n = owned(),
    w = wearOf(g),
    nx = WNEED[n];
  show(
    `<h2>Гардероб</h2><div id="wt"><div class="cat${rank(g) > 1 ? ' dressed' : ''}${worn(g)}"><i style="background-image:var(--f_${PIC[g]}${w ? 1 : 0})"></i>${wr(g, 1)}</div><div id="wp">${PIC.map((p, i) => `<button data-wg="${i}" class="${i === g ? 'now' : ''}"${open(i) ? '' : ' disabled'} aria-label="${open(i) ? WHO[i] : 'Ещё не пришёл'}">${open(i) ? `<i style="background-image:var(--${p}0)"></i>` : QM}</button>`).join('')}</div></div><div id="wd">${WEAR.map((x, i) => (i < n ? `<button data-w="${i + 1}" class="${w === i + 1 ? 'now' : ''}" aria-label="${x[0]}"><i style="background-image:var(--w_${x[1]})"></i></button>` : `<button disabled aria-label="Откроется за медали: ${WNEED[i]}"><i class="no" style="background-image:var(--w_${x[1]})"></i><small>${WNEED[i]}</small></button>`)).join('')}</div><p><small>${nx ? `Новый наряд за ${count(nx, 'медаль', 'медали', 'медалей')}, у вас ${sum(medals())}` : 'Все наряды открыты!'}</small></p><div class="gb">${w ? '<button data-w="0">Снять</button>' : ''}${bk()}</div>`,
    'wide',
  );
}
// ---------- Мои достижения: медали считаются из прогресса, отдельно хранить нечего
const n1 = a => a.filter(Boolean).length,
  MED = [
    ['Повар', 'пройдено уровней', () => n1(save.done.slice(0, DAILY)), [1, 10, 25, 50, 100, 150, 200, 250]],
    ['Звездочёт', 'собрано звёзд', () => points(), [10, 50, 100, 200, 350, 600, 700]],
    ['Мастер', 'уровней на три звезды', () => save.st.filter(x => x > 2).length, [1, 10, 30, 70, 120, 200]],
    ['Душа компании', 'друзей', () => save.fr.filter((_, g) => rank(g)).length, [1, 3, 6, 9]],
    ['Лучший друг', 'лучших друзей', () => save.fr.filter((_, g) => rank(g) > 2).length, [1, 3, 6, 9]],
    ['Гурман', 'рецептов в книге', () => n1(save.eat), [6, 12, 18, 24, 33]],
    ['Садовник', 'украшений в саду', () => opened(), [1, 3, 5, 8, 11, 14]],
    ['Каждый день', 'уровней дня', () => save.dl.length, [1, 3, 7, 14, 30]],
    ['Юный повар', 'детских уровней', () => n1(save.kd), [1, 10, 25, 50]],
    ['Хозяин праздника', 'праздничных уровней', () => save.done.filter((x, i) => x && fest(i)).length, [1, 2, 4, 6, 8, 10]],
    ['Щедрый стол', 'больших заказов', () => save.big | 0, [1, 10, 30, 75]],
    ['Герой недели', 'недель со всеми заданиями', () => save.wkn | 0, [1, 3, 6, 12]],
    ['Книголюб', 'историй прочитано', () => n1(save.tl), [1, 3, 6, 9]],
  ];
const tier = m => {
    const v = m[2]();
    return m[3].filter(x => v >= x).length;
  },
  medals = () => MED.map(tier),
  sum = a => a.reduce((x, y) => x + y, 0),
  ALLMED = sum(MED.map(m => m[3].length));
ready = () => {
  if (!Array.isArray(save.med)) save.med = medals();
  if (!Array.isArray(save.fresh)) save.fresh = [];
};
ready();
const medal = on =>
  `<svg class="md${on ? ' on' : ''}" viewBox="0 0 40 44" aria-hidden="true"><path d="M11 25 7 42l7-3 5 4 2-12 2 12 5-4 6 3-4-17Z" fill="${on ? '#e9715c' : '#d9cdbf'}"/><circle cx="20" cy="17" r="15" fill="${on ? '#ffce5c' : '#ece3d6'}" stroke="${on ? '#d08a2c' : '#c9bba9'}" stroke-width="2"/><path transform="translate(9.500 5.800) scale(.88)" d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.200L12 18l-6.500 3.500 1.300-7.200L1.500 9.200l7.300-1Z" fill="${on ? '#fff6da' : '#fbf7f0'}"/></svg>`;
function feats() {
  const M = medals(),
    nw = save.fresh.filter(x => typeof x === 'string').map(x => x.replace(/</g, '&lt;'));
  save.fresh = [];
  store();
  show(
    `<h2>Мои достижения</h2><div id="ft" tabindex="0"><div id="fs">${[
      [MED[0][2](), 'уровней'],
      [points(), 'звёзд'],
      [sum(M), 'медалей'],
      [streak(), 'дней подряд'],
    ]
      .map(([n, x]) => `<div><b>${n}</b><small>${x}</small></div>`)
      .join('')}</div>${nw.length ? `<ul id="fn">${nw.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${MED.map(
      ([n, x, f, q], i) => {
        const v = f(),
          k = M[i],
          to = q[k];
        return `<div class="mr">${medal(k)}<b>${n}<span role="img" aria-label="медалей ${k} из ${q.length}">${q.map((_, j) => `<i${j < k ? ' class="on"' : ''}></i>`).join('')}</span></b><small>${to ? `${x[0].toUpperCase() + x.slice(1)}: ${v} из ${to}` : `${x[0].toUpperCase() + x.slice(1)}: ${v}. Все медали!`}</small><div class="pm"><i style="width:${to ? Math.min(100, (v / to) * 100) : 100}%"></i></div></div>`;
      },
    ).join('')}</div>${bk()}`,
    'wide',
  );
}
// Новое за уровень: на экране победы одна строка, полный список ждёт в достижениях
let pts0 = 0;
function gained(had, fresh) {
  if (cafeN(points()) > cafeN(pts0)) news.push('Новое украшение для кафе!');
  const M = medals(),
    a = news.concat(
      DEC.slice(had, opened()).map(d => `Новое в саду: ${d[2]}!`),
      MED.filter((_, i) => M[i] > (save.med[i] | 0)).map(m => `Медаль «${m[0]}»!`),
      WEAR.slice(WNEED.filter(x => sum(save.med) >= x).length, owned()).map(x => `Новый наряд: ${x[0].toLowerCase()}!`),
      fresh ? [`Новых рецептов: ${fresh}`] : [],
    );
  news = [];
  save.med = M;
  save.fresh = a.concat(save.fresh).slice(0, 12);
  if (!a.length) return '';
  return `<button class="lk nw" data-do="feats">${medal(1)}<span>${a[0].replace(/!.*$/, '!')}${a.length > 1 ? `<small>и ещё ${a.length - 1}</small>` : ''}</span></button>`;
}
