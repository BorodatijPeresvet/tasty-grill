// Живой сайт: выложена эта самая версия, открывается, помнит уровень, работает без сети. node site.js АДРЕС
const { chromium } = require('playwright'),
  fs = require('fs'),
  URL0 = process.argv[2],
  want = fs.readFileSync(__dirname + '/../../docs/index.html', 'utf8');
let bad = 0;
const ok = (n, c, x = '') => {
    console.log(c ? 'ok  ' : 'FAIL', n, x);
    if (!c) bad = 1;
  },
  wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let same = false;
  for (const t0 = Date.now(); !same && Date.now() - t0 < 6e5; ) {
    same = await fetch(URL0 + '?c=' + Date.now())
      .then(r => r.text())
      .then(
        t => t === want,
        () => false,
      );
    if (!same) await wait(8000);
  }
  ok('на сайте эта версия', same);
  const files = [...new Set(want.match(/a\/[0-9a-f]{12}\.\w+/g))],
    lost = [];
  const q = files.slice();
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      for (let f; (f = q.pop()); ) if (!(await fetch(URL0 + f).then(r => r.arrayBuffer().then(() => r.ok), () => false))) lost.push(f);
    }),
  );
  ok('все картинки и шрифты на месте', !lost.length, `${files.length - lost.length} из ${files.length}`);
  const b = await chromium.launch(),
    c = await b.newContext({ viewport: { width: 390, height: 780 } }),
    p = await c.newPage(),
    err = [],
    out = new Set();
  p.on('pageerror', e => err.push(e.message));
  c.on('request', r => /^http/.test(r.url()) && out.add(new URL(r.url()).host));
  await p.goto(URL0, { timeout: 40000 });
  await p.evaluate(() => navigator.serviceWorker.ready);
  // в праздник сначала открывается поздравление
  await p.waitForTimeout(1200);
  await p.evaluate(() => dlg.open && dlg.close());
  await p.click('[data-m=levels]');
  await p.click('#lv [data-go="8"]');
  await p.click('[data-ls=skip]');
  await p.click('#dlg .go');
  await p.waitForTimeout(600);
  const lv = async () => (await p.textContent('#pickLv small')).trim();
  ok('уровень открылся', (await lv()) === 'Уровень 9', await lv());
  await p.reload();
  await p.waitForTimeout(600);
  ok('после перезапуска тот же уровень', (await lv()) === 'Уровень 9');
  await c.setOffline(true);
  await p.reload();
  await p.waitForTimeout(600);
  ok('без сети тоже', (await lv()) === 'Уровень 9');
  ok('ошибок нет', !err.length, err.join(' | '));
  ok('лишних адресов нет', out.size === 1, [...out].join());
  await b.close();
  process.exit(bad);
})().catch(e => {
  console.log('FAIL', e.message);
  process.exit(1);
});
