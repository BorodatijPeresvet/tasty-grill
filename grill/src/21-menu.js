// Главное меню и нажатия в окнах
// ---------- Главное меню: открывается при запуске и кнопкой «Меню» во время игры, партия при этом не теряется
const mb = (k, title, text) =>
  `<button class="mb" data-m="${k}">${ICON[k] ? `<i class="si">${ICON[k]}</i>` : `<i style="background-image:var(--b_${k})"></i>`}<b>${title}</b>${text}</button>`;
const GEAR =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.200 2h3.600l.5 2.700 1.900.8 2.300-1.500 2.500 2.500-1.500 2.300.8 1.900 2.700.5v3.600l-2.700.5-.8 1.900 1.500 2.300-2.500 2.500-2.300-1.500-1.900.8-.5 2.700h-3.600l-.5-2.700-1.900-.8-2.300 1.500L3 20.500l1.500-2.300-.8-1.900L1 15.800v-3.600l2.700-.5.8-1.900L3 7.500 5.500 5l2.300 1.500 1.900-.8Z" transform="translate(0 -1.500)" fill="#f58a6d" stroke="#a8443a" stroke-width="1.400" stroke-linejoin="round"/><circle cx="12" cy="12.500" r="3.300" fill="#fffaf0" stroke="#a8443a" stroke-width="1.400"/></svg>';
ICON.today = ICON.day;
ICON.album = ICON.tales;
// Два окна-раздела: из них открываются остальные, и «Назад» возвращает сюда
let hub = '';
const bk = () => (hub && isHome() ? `<button data-do="${hub}">Назад</button>` : '<button data-do="x">Закрыть</button>'),
  newTale = () => save.fr.some((_, g) => told(g) && !save.tl[g]);
const row = (k, title, text, pic) =>
  `<button class="ar" data-do="${k}">${ICON[k] ? `<i class="si">${ICON[k]}</i>` : `<i style="background-image:var(--${pic || 'b_' + k})"></i>`}<span><b>${title}</b><small>${text}</small></span></button>`;
function album() {
  hub = 'album';
  const T = (k, n, x, p) => row(k, n, x, p),
    c = cafeN(points());
  show(
    `<h2>Альбом</h2><div id="al">${T('pals', 'Друзья', `${save.fr.filter((_, g) => rank(g)).length} из ${WHO.length}`)}${T('wear', 'Наряды', `${owned()} из ${WEAR.length}`, 'w_' + WEAR[0][1])}${T('tales', 'Истории', newTale() ? '<u>Новая!</u>' : `${n1(save.tl)} из ${TALE.length}`)}${T('mail', 'Письма', newMail() ? '<u>Новое!</u>' : `${n1(save.ml) + save.pl.length}`, 'l_shut')}${T('cafe', 'Моё кафе', c > (save.cfn | 0) ? '<u>Новое!</u>' : `${c} из ${CAFEALL}`, 'grill1')}${T('stick', 'Наклейки', stkN() > (save.skn | 0) ? '<u>Новая!</u>' : `${stkN()} из ${STK.length}`, 'f_bunny1')}${T('paint', 'Раскраска', newPage() ? '<u>Новая!</u>' : `${PAGES.filter((_, i) => pageOpen(i)).length} из ${PAGES.length}`)}${T('book', 'Рецепты', `${n1(save.eat)} из ${DISH.length}`)}${T('feats', 'Медали', save.fresh.length ? `<u>Новое: ${save.fresh.length}</u>` : `${sum(medals())} из ${ALLMED}`)}</div><button data-do="x">Закрыть</button>`,
    'wide',
  );
}
const isHome = () => document.body.classList.contains('home');
function home(on) {
  $('menu').classList.toggle('still', on && isHome());
  document.body.classList.toggle('home', on);
  document.body.classList.toggle('fest', !on && fest(lv));
  if (!on) return;
  post();
  const hd = holiday();
  document.body.classList.toggle('hol', !!hd);
  log('меню');
  const go = hist.length && !won(s),
    kid = !!save.kid,
    dot = (is, t) => (is ? `<u>${t}</u>` : ''),
    fresh = newTale() || save.fresh.length || cafeN(points()) > (save.cfn | 0) || stkN() > (save.skn | 0) || newPage(),
    mode2 = (k, m, i, t) =>
      `<button data-m="${m}" class="${k === kid ? 'now' : ''}" aria-pressed="${k === kid}"><i style="background-image:var(--${PIC[i]}${k === kid ? 1 : 0})"></i>${t}</button>`;
  $('menu').dataset.t = skyT();
  $('menu').innerHTML =
    `<div><div id="mt"><button id="who" data-hush data-m="who"><i style="background-image:var(--${PIC[me.list[me.cur].a]}1)"></i><span>${esc(nameOf(me.cur))}</span></button><button id="cog" data-m="set" aria-label="Настройки">${GEAR}</button></div>
 <div class="sign" role="heading" aria-level="1">Вкусный гриль</div>${store.bad ? `<p style="color:var(--red)">${NOROOM}</p>` : hd ? `<p class="hp">${hd.h.replace('!', '')}${hd.b ? ', ' + esc(hd.t) : ''}!</p>` : ''}
 <div id="yd"><div id="ys">${plot(0, false, true)}</div></div>
 <div id="mk">${mode2(false, 'grown', 0, 'Обычные')}${mode2(true, 'kids', 2, 'Для малышей')}</div>
 <div id="pr"><button class="go" data-m="play">${go ? 'Продолжить' : 'Играть'}<small>${titleOf(won(s) ? onward() : lv)}</small></button>${go ? `<button id="ag" data-m="again" aria-label="${lv === DAILY ? 'Уровень дня' : titleOf(lv)} с начала"><i style="background-image:var(--b_again)"></i></button>` : ''}</div>
 <div id="m2">${mb('levels', 'Уровни', '')}${mb('today', 'Сегодня', dot(newMail(), 'Письмо!'))}${mb('garden', 'Сад', dot(hasGift(), 'Подарок!'))}${mb('album', 'Альбом', dot(fresh, 'Новое!'))}</div></div>`;
  paint($('ys'));
  if (asleep()) live();
  $('menu').scrollTop = 0;
}
const how = () =>
  show(
    `<h2>Как играть</h2><button class="go" data-ls="all">Пройти обучение<small>5 коротких уроков</small></button><div id="how" tabindex="0"><div><i style="background-image:var(--g1)"></i><span><b>Соберите тройку.</b> Перетащите шампур на свободное место другого гриля или коснитесь его, а потом места. Три одинаковых поджарятся и уйдут к гостям.<br><button data-ls="0">Показать</button></span></div>
<div><span class="tray"><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 1l5 6H8v6H4V7H1Z"/></svg></span><span><b>Следите за лотком.</b> Под грилем лежит следующий ряд. Он выедет, когда гриль опустеет.<br><button data-ls="1">Показать</button></span></div>
<div><i style="background-image:var(--cat2)"></i><span><b>Выполняйте заказы.</b> Над гостем видно, чего он хочет. За заказ дают сердечко, и гость становится другом.<br><button data-ls="2">Показать</button></span></div>
<div>${$('spice').firstChild.outerHTML}<span><b>Берегите приправу.</b> 5 сердечек дают одну. Нажмите на неё, потом на продукт: сразу соберётся тройка.<br><button data-ls="3">Показать</button></span></div>
<div><i style="background-image:var(--b_undo)"></i><span><b>Звёзды и ходы.</b> Меньше ходов — больше звёзд, счётчик под гостями. Приправа и новый гриль тоже считаются ходом.</span></div><div><i style="background-image:var(--b_hint)"></i><span><b>Нет места?</b> Отмените ход, возьмите подсказку или поставьте ещё один гриль. Времени сколько угодно.<br><button data-ls="4">Показать</button></span></div>
<div>${LID}<span><b>Крышка и лёд.</b> Встречаются после 50 уровня. Крышка откроется, когда вы соберёте любую тройку, лёд растает после двух.<br><button data-ls="5">Показать</button></span></div></div><button data-do="x">Понятно</button>`,
    'wide',
  );
$('menu').onclick = e => {
  const b = e.target.closest('button'),
    m = b?.dataset.m;
  if (b?.dataset.pal) return petPal(b);
  if (!m) return;
  hub = '';
  if (m === 'album') return album();
  if (m === 'today') return tasks();
  if (m === 'play')
    return won(s) ? ask(onward()) : hist.length || lv >= DAILY ? (home(false), !busy && stuck(s) ? after(run) : 0) : ask(lv);
  if (m === 'again') return start(lv);
  if (m === 'grown' || m === 'kids') return setKid(m === 'kids');
  if (m === 'levels') {
    levels();
    return seek();
  }
  if (m === 'garden') return garden(false, 0);
  if (m === 'set') return settings();
  if (m === 'who') return players();
};
$('dlg').addEventListener('close', () => isHome() && !$('dlg').open && !$('ys')?.firstChild && home(true));
$('pickLv').onclick = () => home(true);
$('sm').onclick = () => busy || brief(true);
$('hs').onclick = () => say(`До приправы: ${count(5 - save.hearts, 'сердечко', 'сердечка', 'сердечек')}`);
const seek = () => $('lv').querySelector('.now')?.scrollIntoView({ block: 'center' });
$('dlg').onclick = e => {
  const q = e.target.closest('button');
  if (!q) return;
  const d = q.dataset;
  if (d.do === 'levels') {
    levels();
    return seek();
  }
  if (d.do === 'pals') return pals();
  if (d.do === 'album') return album();
  if (d.do === 'paint') return coloring();
  if (d.pt !== undefined && d.tale === undefined) return paintPage(+d.pt);
  if (d.ink !== undefined) return ink(+d.ink);
  if (d.do === 'pundo') return paintUndo();
  if (d.do === 'pdone') return paintDone();
  if (d.do === 'cafe') return cafe();
  if (d.cf) {
    save.cafe = { ...save.cafe, [d.cf[0]]: +d.cf[1] };
    store(1);
    deco();
    chime([784, 988, 1319]);
    const y = $('cf').scrollTop;
    cafe();
    $('cf').scrollTop = y;
    return;
  }
  if (d.do === 'stick') return stick();
  if (d.sk !== undefined) {
    if (save.stk.length < 60) save.stk.push([+d.sk, 30 + Math.random() * 40, 35 + Math.random() * 30, 26]);
    save.stkT = Date.now();
    store(1);
    chime([988]);
    const x = $('sk').scrollLeft;
    stick();
    $('sk').scrollLeft = x;
    return;
  }
  if (d.do === 'skclr') {
    save.stk = [];
    save.stkT = Date.now();
    store(1);
    return stick();
  }
  if (d.do === 'mail') return mail();
  if (d.ml !== undefined) return letter(+d.ml);
  if (d.pm !== undefined) return letter(+d.pm, true);
  if (d.pdel !== undefined) {
    const m = save.pl.splice(+d.pdel, 1)[0];
    if (m) save.plx = save.plx.concat([[idOf(m), Date.now()]]).slice(-60);
    store(1);
    return mail();
  }
  if (d.do === 'write') return write();
  if (d.do === 'seal') return seal();
  if (d.do === 'pshare') return pshare();
  if (d.do === 'code') return enterCode();
  if (d.do === 'carry') return carry();
  if (d.do === 'mout') return moveOut();
  if (d.do === 'min') return takeCode($('ci').value);
  if (d.do === 'mmerge') return mergeIn();
  if (d.md === '-1') return feed(1);
  if (d.md === '-2') return calmInfo();
  if (d.md === '-3') return ((hub = ''), coloring());
  if (d.md) return modeInfo(+d.md);
  if (d.fd2) return performance.now() - (feedEnd.skip || -1e3) < 80 ? 0 : feedTap(q);
  if (d.do === 'fdsay') return tell(`Хочу ${ACC[FD.k - 1]}!`);
  if (d.do === 'fdmore') return feed(2);
  if (d.do === 'fdx') return $('dlg').close();
  if (d.do === 'calm') return setCalm();
  if (d.do === 'dare') return dare(...dared);
  if (d.do === 'dseal') return dseal();
  if (d.do === 'dgo') return duelGo();
  if (d.do === 'dback') {
    $('dlg').className = dare.back[0];
    $('dlg').innerHTML = dare.back[1];
    return;
  }
  if (d.do === 'card') return card();
  if (d.cfr !== undefined) {
    CARD.f = +d.cfr;
    return recard();
  }
  if (d.cw !== undefined) {
    CARD.t = CARD.t === WISH[d.cw] && !CARD.own ? '' : WISH[d.cw];
    CARD.own = false;
    $('cwt').value = '';
    return recard();
  }
  if (d.do === 'sky') return void ($('skp').hidden = !$('skp').hidden);
  if (d.sky !== undefined) {
    mySky = d.sky;
    log('небо', { k: d.sky });
    garden();
    return void ($('skp').hidden = false);
  }
  if (d.do === 'out') {
    $('dlg').close();
    run++;
    F.over = false;
    return boot();
  }
  if (d.do === 'free') {
    $('dlg').close();
    return free();
  }
  if (d.do === 'today') return tasks();
  if (d.do === 'bgs') return bgs();
  if (d.lvk !== undefined) {
    levels(+d.lvk);
    return seek();
  }
  if (d.do === 'bug') return problem();
  if (d.do === 'copy') return copyLog();
  if (d.do === 'day') return dayInfo();
  if (d.do === 'book') return book();
  if (d.do === 'garden') return garden(false, isHome() && hub ? 0 : undefined);
  if (d.do === 'feats') return feats();
  if (d.do === 'who') return players();
  if (d.do === 'set') return settings();
  if (d.do === 'how') return how();
  if (d.do === 'anew') return anew();
  if (d.do === 'wipe') {
    $('dlg').close();
    wipe();
    return store(1);
  }
  if (d.pg !== undefined) return garden(false, +d.pg);
  if (d.do === 'tales') return tales();
  if (d.tale !== undefined) return tale(+d.tale, +d.pt || 0);
  if (d.do === 'read') return speak(TALE[tale.g][1 + tale.i], 1);
  if (d.do === 'fam') return family();
  if (d.do === 'addfam') return addFam();
  if (d.fd !== undefined) {
    me.fam.splice(+d.fd, 1);
    return saveFam();
  }
  if (d.do === 'addpl') return playerForm(true);
  if (d.do === 'edpl') return playerForm(false);
  if (d.do === 'savepl') return savePlayer();
  if (d.pl !== undefined) {
    $('dlg').close();
    return +d.pl === me.cur ? 0 : switchTo(+d.pl);
  }
  if (d.av !== undefined) {
    form.a = +d.av;
    $('pv')
      .querySelectorAll('button')
      .forEach((x, i) => x.classList.toggle('now', i === form.a));
    return;
  }
  if (d.do === 'wear') return wardrobe();
  if (d.wg !== undefined) return wardrobe(+d.wg);
  if (d.w !== undefined) {
    save.wear[who] = +d.w;
    store(1);
    look();
    if (+d.w) chime([784, 988, 1319]);
    return wardrobe();
  }
  if (d.do === 'gift') return openGift(q);
  if (d.do === 'edit') return arrange();
  if (d.do === 'reset') {
    save.pos = {};
    store(1);
    return garden();
  }
  if (d.do === 'photo') return photo();
  if (d.do === 'send') return sendPhoto();
  if (d.pal && garden.edit) return;
  if (d.pal) return petPal(q);
  if (d.dish) return book(+d.dish);
  if (d.set) return setting(d.set);
  if (d.mood !== undefined) {
    save.mood = +d.mood;
    save.winOwn = save.mood > 3 ? 1 : 0;
    store(1);
    look();
    return bgs();
  }
  if (d.go === undefined && !d.do) return;
  $('dlg').close();
  if (isHome()) home(true);
  if (d.do === 'x' && won(s) && !isHome() && !school) return ask(onward());
  if (d.do === 'undo') rewind();
  if (d.do === 'more') more();
  if (d.do === 'spice') setSpice(true);
  if (d.go !== undefined) +d.go === lv && hist.length ? start(lv) : ask(+d.go);
};
addEventListener('resize', size);
