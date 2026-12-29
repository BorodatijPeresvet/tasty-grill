// Собирает index.html: генерирует проверенные уровни и встраивает картинки. node build.js <папка pixelfood/icons> <папка шрифта>
const fs = require('fs'), [,, ICONS, FONT] = process.argv;
const engine = fs.readFileSync(__dirname + '/engine.js', 'utf8');
const { playout, settle, triple, clone, solve } = new Function(engine + ';return{playout,settle,triple,clone,solve}')();
const KINDS = ['tomato', 'shrimp', 'mushroom', 'yellow_pepper', 'broccoli', 'sausage', 'eggplant', 'cheddar', 'corn', 'onion', 'pineapple', 'salmon'];
// грилей, видов, троек, свободных мест, доля случайных побед от и до
const PLAN = [[3,2,2,3,.9,1],[4,3,4,3,.8,1],[4,4,6,3,.6,.9],[5,5,8,3,.6,.9],[6,6,10,3,.6,.85],[6,7,11,3,.5,.8],[6,8,12,3,.4,.7],[6,9,14,3,.3,.6],[6,10,16,3,.2,.5],[6,12,18,3,.1,.4]];
const shuffle = a => { for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function make([G, T, sets, E, lo, hi]) {
  const target = (lo + hi) / 2, end = Date.now() + 2500; let best = null;
  while (Date.now() < end) {
    const items = [];
    for (let i = 0; i < sets; i++) items.push(i % T + 1, i % T + 1, i % T + 1);
    shuffle(items);
    const slots = shuffle([...Array(G * 3).keys()]).slice(0, Math.max(E, G * 3 - items.length));
    const s = [...Array(G)].map((_, g) => [[0, 1, 2].map(i => slots.includes(g * 3 + i) ? 0 : items.pop())]);
    let g = 0; const order = shuffle([...Array(G).keys()]);
    while (items.length) { const l = [0, 0, 0]; for (let i = 0; i < 3 && items.length; i++) l[i] = items.pop(); s[order[g++ % G]].push(l); }
    if (s.some(x => x.some(triple) || !x[0].some(Boolean))) continue;
    let w = 0; for (let i = 0; i < 100; i++) if (playout(s)) w++;
    const d = Math.abs(w / 100 - target);
    if (w && (!best || d < best.d)) best = { s, rate: w / 100, d };
    if (best && best.d < .02) break;
  }
  if (!best) throw Error('no level ' + [G, T, sets]);
  return best;
}
const old = __dirname + '/levels.json';
let L = fs.existsSync(old) ? JSON.parse(fs.readFileSync(old)) : PLAN.map(make);
if (process.env.REDO) L[process.env.REDO - 1] = make(PLAN[process.env.REDO - 1]);
fs.writeFileSync(old, JSON.stringify(L));
L.forEach((l, i) => { const r = solve(l.s, 2000), s = clone(l.s); if (!r) throw Error('unsolved ' + (i + 1)); let n = 0; for (const [a, x, b, y] of r) { s[b][0][y] = s[a][0][x]; s[a][0][x] = 0; n += settle(s); } console.log(i + 1, 'win rate', l.rate, 'solution moves', r.length, 'served', n); });
const b64 = p => fs.readFileSync(p).toString('base64');
const font = ['cyrillic', 'latin'].map(s => `@font-face{font-family:Px;src:url(data:font/woff2;base64,${b64(`${FONT}/press-start-2p-${s}-400-normal.woff2`)});unicode-range:${s === 'latin' ? 'U+0-FF,U+2000-206F' : 'U+400-45F'}}`).join('\n');
const put = (t, k, v) => t.split(k).join(v);
let h = fs.readFileSync(__dirname + '/template.html', 'utf8');
h = put(h, '/*FONT*/', font); h = put(h, '/*ENGINE*/', engine); h = put(h, '/*LEVELS*/', JSON.stringify(L.map(l => l.s)));
h = put(h, '/*ART*/', JSON.stringify(KINDS.map(k => 'data:image/png;base64,' + b64(`${ICONS}/${k}.png`))));
fs.writeFileSync(__dirname + '/index.html', h); console.log(h.length);
