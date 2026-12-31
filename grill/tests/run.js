// Все проверки одной командой: node grill/tests/run.js [часть имени…]
// Собирает игру из исходников во временной папке, рабочую копию не трогает. Упавшую проверку повторяет один раз в одиночку.
// GRILL_DATE=2027-07-05 — проверить игру в другой день года. GRILL_OUT=папка — куда сложить снимки и журналы.
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  http = require('http'),
  crypto = require('crypto'),
  { spawn, execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'),
  W = fs.mkdtempSync(path.join(os.tmpdir(), 'grill-')),
  only = process.argv.slice(2);
// [имя, аргументы, сколько строк «ok» должно быть или какая строка обязана появиться]. S — папка проверки, DOCS — собранный сайт
const LIST = [
  ['all', [], /levels 250 из 250[\s\S]*kids 50 из 50/],
  ['fields', [], 3],
  ['rev', [], 17],
  ['cloud', [], 6],
  ['mig', [], 14],
  ['arch', [], 6],
  ['keep', [], 15],
  ['nine', [], 19],
  ['week', [], 22],
  ['anew', [], 15],
  ['menu', [], 39],
  ['tale', [], 26],
  ['part', [], 43],
  ['ord', ['S'], 12],
  ['school', [], 34],
  ['fast', [], 14],
  ['new', ['S'], 11],
  ['tr', ['S'], /перенос 12 из 12/],
  ['ten', ['0,1,2,3'], 12],
  ['ten', ['4,5,6'], 8],
  ['ten', ['7,8,9'], 15],
  ['ten', ['10,11,12'], 5],
  ['cozy', [], 32],
  ['yard', [], 41],
  ['paint', [], 32],
  ['sea', [], 22],
  ['files', ['DOCS'], 12],
  ['upd', ['DOCS'], 3],
  ['pages', ['WWW'], 6],
].map(([name, args, must], i) => ({ name, args, must, id: name + (args[0] && /\d/.test(args[0]) ? '-' + args[0].split(',')[0] : ''), i }));
const run = (cmd, args, o) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'], ...o }).toString().trim();

// ---------- сборка
const R = path.join(W, 'repo');
fs.cpSync(ROOT, R, { recursive: true, filter: p => !/[\\/](\.git|node_modules|originals|flowers|pixel-grill)$/.test(p) });
run('node', ['build.js', '../fonts'], { cwd: R + '/grill' });
console.log('сборка:', run('python3', ['pages.py'], { cwd: R }));
const noVer = f => fs.readFileSync(f, 'utf8').replace(/20\d\d-\d\d-\d\dT\d\d:\d\d(?=')/g, ''),
  notes = [];
if (noVer(ROOT + '/docs/index.html') !== noVer(R + '/docs/index.html'))
  notes.push('Сайт в docs/ собран из более старых исходников: перед выпуском нужны build.js и pages.py');
// Выложенные файлы на месте и целы: имя — отпечаток содержимого
const broken = [...new Set(fs.readFileSync(ROOT + '/docs/index.html', 'utf8').match(/a\/[0-9a-f]{12}\.\w+/g))].filter(f => {
  const p = ROOT + '/docs/' + f;
  return !fs.existsSync(p) || !f.includes(crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 12));
});

// ---------- папка на каждую проверку, чтобы снимки не перемешались
const WWW = path.join(W, 'www');
fs.mkdirSync(WWW);
fs.renameSync(R + '/docs', WWW + '/tasty-grill');
const room = t => {
  const S = path.join(W, 'run', t.id);
  fs.rmSync(S, { recursive: true, force: true });
  fs.mkdirSync(S + '/sheet', { recursive: true });
  for (const f of ['src', 'engine.js', 'index.html', 'levels.json', 'kids.json', 'par.json']) fs.symlinkSync(`${R}/grill/${f}`, `${S}/${f}`);
  for (const f of fs.readdirSync(__dirname)) if (f.endsWith('.js')) fs.copyFileSync(`${__dirname}/${f}`, `${S}/sheet/${f}`);
  return S;
};
const env = { ...process.env, NODE_PATH: [ROOT + '/node_modules', process.env.NODE_PATH].filter(Boolean).join(path.delimiter) };
const go = t =>
  new Promise(done => {
    const S = room(t),
      t0 = performance.now(),
      args = t.args.map(a => ({ S, DOCS: WWW + '/tasty-grill', WWW })[a] || a);
    let out = '';
    const p = spawn('node', ['-r', './date.js', t.name + '.js', ...args], { cwd: S + '/sheet', env, detached: true }),
      // вместе с проверкой закрываем её браузер и сервер, иначе они мешают следующей
      stop = () => {
        try {
          process.kill(-p.pid, 'SIGKILL');
        } catch (_) {}
      };
    p.stdout.on('data', d => (out += d));
    p.stderr.on('data', d => (out += d));
    const tm = setTimeout(() => ((out += '\nFAIL дольше 3 минут'), stop()), 180000);
    p.on('close', code => {
      clearTimeout(tm);
      stop();
      const oks = (out.match(/^ok /gm) || []).length,
        bad = out.split('\n').filter(l => /^(FAIL|ERR|СБОЙ|page:)/.test(l));
      if (code) bad.push('завершилась с ошибкой: ' + out.trim().split('\n').slice(-6).join(' | ').slice(0, 600));
      if (typeof t.must === 'number' ? oks < t.must : !t.must.test(out)) bad.push(`проверено меньше обычного: ${oks}, ждали ${t.must}`);
      fs.writeFileSync(S + '/sheet/журнал.txt', out);
      done({ t, bad, oks, s: Math.round((performance.now() - t0) / 1000) });
    });
  });
(async () => {
  fs.mkdirSync(W + '/gen/sheet', { recursive: true });
  const G = room({ id: 'gen' });
  run('node', ['ord.js', G, 'gen'], { cwd: G + '/sheet', env });
  const page = fs.readFileSync(G + '/sheet/t.html'),
    sv = http
      .createServer((q, r) => {
        const ok = q.url.split('?')[0] === '/t.html';
        r.writeHead(ok ? 200 : 404, { 'content-type': 'text/html' });
        r.end(ok ? page : '');
      })
      .listen(8765, '127.0.0.1');
  await new Promise((y, n) => sv.on('listening', y).on('error', n));
  const q = LIST.filter(t => !only.length || only.some(x => t.id.includes(x))),
    res = [],
    again = [];
  const say = r => console.log(r.bad.length ? 'НЕ ПРОШЛА' : 'прошла   ', r.t.id.padEnd(9), r.s + ' с', r.bad.length ? '\n    ' + r.bad.join('\n    ') : '');
  // больше трёх браузерных проверок сразу перегружают машину и дают ложные сбои
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(3, os.cpus().length - 1)) }, async () => {
      for (let t; (t = q.shift()); ) {
        const r = await go(t);
        say(r);
        r.bad.length ? again.push(r) : res.push(r);
      }
    }),
  );
  for (const was of again) {
    console.log('повтор:', was.t.id);
    const r = await go(was.t);
    say(r);
    if (!r.bad.length) notes.push(`${r.t.id}: прошла со второй попытки (сначала: ${was.bad[0].slice(0, 160)})`);
    res.push(r);
  }
  sv.close();
  const bad = res.filter(r => r.bad.length),
    fail = bad.length + (broken.length ? 1 : 0);
  const text = [
    `## ${fail ? '❌ Есть поломки' : '✅ Всё работает'}`,
    `${process.env.GRILL_DATE ? 'День в игре: ' + process.env.GRILL_DATE + '. ' : ''}Проверок: ${res.length}, отдельных пунктов: ${res.reduce((n, r) => n + r.oks, 0)}.`,
    ...(broken.length ? ['', `**Сайт:** нет или испорчены файлы в docs/: ${broken.join(', ')}`] : []),
    ...bad.flatMap(r => ['', `**${r.t.id}**`, '```', ...r.bad, '```']),
    ...(notes.length ? ['', ...notes.map(n => '- ⚠️ ' + n)] : []),
  ].join('\n');
  console.log('\n' + text);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + '\n');
  if (process.env.GRILL_OUT)
    for (const r of bad)
      fs.cpSync(`${W}/run/${r.t.id}/sheet`, `${process.env.GRILL_OUT}/${r.t.id}`, {
        recursive: true,
        filter: p => !p.endsWith('.js') && !p.endsWith('.html'),
      });
  if (!process.env.GRILL_KEEP) fs.rmSync(W, { recursive: true, force: true });
  process.exit(fail ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
