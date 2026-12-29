// Уровни 31-50 (первые 30 не меняются). node gen.js часть(0-3) папка; node gen.js join папка
const fs=require('fs');const E=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{playout,triple,clone,move,settle,stuck,solve}')();
const [,,part,dir]=process.argv,F=__dirname+'/levels.json';
if(part==='join'){const L=JSON.parse(fs.readFileSync(F)).slice(0,30);for(let n=31;n<=50;n++)L.push(JSON.parse(fs.readFileSync(`${dir}/l${n}.json`)));fs.writeFileSync(F,JSON.stringify(L));process.exit()}
const shuf=a=>{for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const next=s=>{const o=[];s.forEach((x,a)=>x[0].forEach((k,i)=>{if(k)s.forEach((y,b)=>{const j=y[0].indexOf(0);if(b!==a&&j>=0){const c=E.clone(s);E.move(c,a,i,b,j);E.settle(c);o.push(c)}})}));return o};
const trap=s=>next(s).some(E.stuck);// тупик за один ход запрещён
for(let n=31;n<=50;n++){if((n-31)%4!=part)continue;const t=(n-31)/19,rest=n%5===1,types=rest?9:Math.round(10+t*2),sets=Math.round((rest?14:17)+t*4),win=rest?.75:.5-t*.25;
 let best=null;const end=Date.now()+8000;while(Date.now()<end){const K=shuf([1,2,3,4,5,6,7,8,9,10,11,12]).slice(0,types),it=[];for(let i=0;i<sets;i++)it.push(K[i%types],K[i%types],K[i%types]);shuf(it);
  const hole=shuf([...Array(18).keys()]).slice(0,3),s=[...Array(6)].map((_,g)=>[[0,1,2].map(i=>hole.includes(g*3+i)?0:it.pop())]);let g=0;const o=shuf([0,1,2,3,4,5]);
  while(it.length)s[o[g++%6]].push([it.pop(),it.pop(),it.pop()].map(k=>k||0));
  if(s.some(x=>x.some(E.triple)||!x[0].some(Boolean))||trap(s))continue;
  let w=0;for(let i=0;i<150;i++)if(E.playout(s))w++;const d=Math.abs(w/150-win);if(w&&(!best||d<best.d))best={s,rate:w/150,d};if(d<.015)break}
 if(!best||!E.solve(best.s,2000))throw Error('level '+n);fs.writeFileSync(`${dir}/l${n}.json`,JSON.stringify({s:best.s,rate:best.rate}))}
