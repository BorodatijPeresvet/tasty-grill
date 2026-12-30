// Уровни 51-200 волнами по пять: отдых, обычный, мало видов и глубоко, много видов, трудный. node gen2.js часть(0-3) папка; node gen2.js join папка
const fs=require('fs');const E=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{playout,triple,clone,move,settle,stuck,solve}')();
const [,,part,dir]=process.argv,F=__dirname+'/levels.json',P=JSON.parse(fs.readFileSync(__dirname+'/alike.json'));
if(part==='join'){const L=JSON.parse(fs.readFileSync(F)).slice(0,50);for(let n=51;n<=200;n++)L.push(JSON.parse(fs.readFileSync(`${dir}/l${n}.json`)));fs.writeFileSync(F,JSON.stringify(L));process.exit()}
const shuf=a=>{for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const next=s=>{const o=[];s.forEach((x,a)=>x[0].forEach((k,i)=>{if(k)s.forEach((y,b)=>{const j=y[0].indexOf(0);if(b!==a&&j>=0){const c=E.clone(s);E.move(c,a,i,b,j);E.settle(c);o.push(c)}})}));return o};
for(let n=51;n<=200;n++){if(n%4!=part||fs.existsSync(`${dir}/l${n}.json`))continue;const t=(n-51)/149,w5=(n-51)%5;
 const [G,types,sets,win]=[[n%2?5:6,8,14+Math.round(t*2),.75],[6,10,17+Math.round(t*2),.5-t*.08],[6,7,19+Math.round(t*2),.52-t*.1],[6,12+Math.round(t),18+Math.round(t*2),.42-t*.1],[6,11,20+Math.round(t*2),.34-t*.1]][w5];
 let best=null;const end=Date.now()+5000;while(Date.now()<end||!best&&Date.now()<end+20000){const K=[];for(const k of shuf([...Array(24).keys()].map(i=>i+1)))if(K.length<types&&!P.some(p=>p.includes(k)&&p.some(x=>K.includes(x))))K.push(k);if(K.length<types)continue;
  const it=[];for(let i=0;i<sets;i++)it.push(K[i%types],K[i%types],K[i%types]);shuf(it);const hole=shuf([...Array(G*3).keys()]).slice(0,3),s=[...Array(G)].map((_,g)=>[[0,1,2].map(i=>hole.includes(g*3+i)?0:it.pop())]);let g=0;const o=shuf([...Array(G).keys()]);while(it.length)s[o[g++%G]].push([0,0,0].map(()=>it.pop()||0));
  if(s.some(x=>x.some(E.triple)||!x[0].some(Boolean))||next(s).some(E.stuck))continue;
  let w=0;for(let i=0;i<120;i++)if(E.playout(s))w++;const d=Math.abs(w/120-win);if(w>12&&(!best||d<best.d))best={s,rate:w/120,d};if(best&&best.d<.02)break}
 if(!best||!E.solve(best.s,2000)){console.log('нет',n);continue}fs.writeFileSync(`${dir}/l${n}.json`,JSON.stringify({s:best.s,rate:best.rate}))}
