// Уровни 201-250 (лес и море): те же волны по пять, все 33 продукта, крышки и лёд сразу. node gen4.js часть(0-3) папка | node gen4.js join папка
const fs=require('fs');const E=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{playout,triple,clone,move,settle,stuck,solve,won}')();
const [,,part,dir]=process.argv,F=__dirname+'/levels.json',PF=__dirname+'/par.json',P=JSON.parse(fs.readFileSync(__dirname+'/alike.json'));
if(part==='join'){const L=JSON.parse(fs.readFileSync(F)).slice(0,200),R=JSON.parse(fs.readFileSync(PF)).slice(0,200);for(let n=201;n<=250;n++){const l=JSON.parse(fs.readFileSync(`${dir}/l${n}.json`));L.push({s:l.s,rate:l.rate});R.push(l.par)}fs.writeFileSync(F,JSON.stringify(L));fs.writeFileSync(PF,JSON.stringify(R));process.exit()}
const shuf=a=>{for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const next=s=>{const o=[];s.forEach((x,a)=>x[0].forEach((k,i)=>{if(k&&k<100)s.forEach((y,b)=>{const j=y[0].indexOf(0);if(b!==a&&j>=0){const c=E.clone(s);E.move(c,a,i,b,j);E.settle(c);o.push(c)}})}));return o};
for(let n=201;n<=250;n++){if(n%4!=part||fs.existsSync(`${dir}/l${n}.json`))continue;const t=((n-201)%25)/24,w5=(n-1)%5;
 // каждая глава начинается мягче и к празднику становится труднее
 const [G,types,sets,win]=[[n%2?5:6,8,15,.75],[6,10,18+Math.round(t),.48-t*.06],[6,7,20+Math.round(t),.46-t*.06],[6,12+Math.round(t),19+Math.round(t),.38-t*.06],[6,11,21+Math.round(t),.32-t*.06]][w5];
 const lid=[0,2,1,0,1][w5],ice=[0,0,0,2,1][w5];
 let best=null;const end=Date.now()+6000;while(Date.now()<end||!best&&Date.now()<end+25000){const K=[];for(const k of shuf([...Array(33).keys()].map(i=>i+1)))if(K.length<types&&!P.some(p=>p.includes(k)&&p.some(x=>K.includes(x))))K.push(k);if(K.length<types)continue;
  const it=[];for(let i=0;i<sets;i++)it.push(K[i%types],K[i%types],K[i%types]);shuf(it);const hole=shuf([...Array(G*3).keys()]).slice(0,3),s=[...Array(G)].map((_,g)=>[[0,1,2].map(i=>hole.includes(g*3+i)?0:it.pop())]);let g=0;const o=shuf([...Array(G).keys()]);while(it.length)s[o[g++%G]].push([0,0,0].map(()=>it.pop()||0));
  if(s.some(x=>x.some(E.triple)||!x[0].some(Boolean)))continue;
  const at=shuf(s.flatMap((g,a)=>g.slice(0,2).flatMap((l,d)=>l.map((k,i)=>[a,d,i,k]).filter(x=>x[3])))),used=new Set();let m=0;for(const[a,d,i,k]of at){if(m>=lid+ice)break;if(used.has(a)||m===0&&d)continue;used.add(a);s[a][d][i]=k+(m<lid?100:300);m++}
  if(next(s).some(E.stuck))continue;
  let w=0;for(let i=0;i<120;i++){if(E.playout(s))w++;if(i===30&&!w)break}const d=Math.abs(w/120-win);if(w>14&&(!best||d<best.d))best={s,rate:w/120,d};if(best&&best.d<.02)break}
 const sol=best&&E.solve(best.s,4000);if(!sol){console.log('нет',n);continue}
 const c=E.clone(best.s);for(const m of sol){E.move(c,...m);E.settle(c)}if(!E.won(c)){console.log('не сошлось',n);continue}
 const a=[];for(let q=0;q<3000;q++){const r=E.playout(best.s);if(r)a.push(r.length)}a.sort((x,y)=>x-y);const m=a[a.length>>1];
 fs.writeFileSync(`${dir}/l${n}.json`,JSON.stringify({s:best.s,rate:best.rate,par:[Math.max(a[0]+1,Math.round(a[0]+(m-a[0])*.6)),Math.round(m*1.25)+1]}))}
