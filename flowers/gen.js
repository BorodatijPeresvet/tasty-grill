// Добавляет уровни 11-30 к levels.json (первые 10 не меняются). node gen.js
const fs=require('fs');const E=new Function(fs.readFileSync('engine.js','utf8')+';return{playout,triple,clone,move,settle,stuck,solve}')();
const L=JSON.parse(fs.readFileSync('levels.json')).slice(0,10);
const shuf=a=>{for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const GROUPS=[[13,11,19],[9,14],[3,15],[6,17],[4,18],[2,22],[1,16],[10,12],[5,14]];// похожие цветы не стоят на одном уровне
const plan=[];for(let n=11;n<=30;n++){const rest=n%5===1,t=(n-11)/19;plan.push({n,fresh:n<=30&&n%2?13+(n-11)/2:0,types:Math.round((rest?7:9)+t*2),sets:Math.round((rest?11:14)+t*3.4),win:rest?.8:.6-t*.38})}
function kinds(p){for(;;){const max=Math.min(22,13+Math.floor((p.n-11)/2)),out=[];const add=k=>{if(!out.includes(k)&&!GROUPS.some(g=>g.includes(k)&&g.some(x=>out.includes(x))))out.push(k)};
 add(p.fresh||max);shuf([...Array(max-12)].map((_,i)=>13+i)).slice(0,4).forEach(add);shuf([...Array(12)].map((_,i)=>i+1)).forEach(k=>{if(out.length<p.types)add(k)});if(out.length>=p.types)return out.slice(0,p.types)}}
for(const p of plan){let best=null;const end=Date.now()+2200;while(Date.now()<end){const K=kinds(p),it=[];for(let i=0;i<p.sets;i++)it.push(K[i%K.length],K[i%K.length],K[i%K.length]);shuf(it);
 const hole=shuf([...Array(18).keys()]).slice(0,3),s=[...Array(6)].map((_,g)=>[[0,1,2].map(i=>hole.includes(g*3+i)?0:it.pop())]);let g=0;const o=shuf([0,1,2,3,4,5]);
 while(it.length){const l=[0,0,0];for(let i=0;i<3&&it.length;i++)l[i]=it.pop();s[o[g++%6]].push(l)}
 if(s.some(x=>x.some(E.triple)||!x[0].some(Boolean)))continue;
 let trap=false;s.forEach((x,a)=>x[0].forEach((k,i)=>{if(k)s.forEach((y,b)=>{if(b!==a)y[0].forEach((h,j)=>{if(!h){const c=E.clone(s);E.move(c,a,i,b,j);E.settle(c);if(E.stuck(c))trap=true}})})}));if(trap)continue;
 let w=0;for(let i=0;i<100;i++)if(E.playout(s))w++;const d=Math.abs(w/100-p.win);if(w&&(!best||d<best.d))best={s,rate:w/100,d};if(best&&best.d<.02)break}
 if(!best||!E.solve(best.s,2000))throw Error('level '+p.n);L.push({s:best.s,rate:best.rate});console.log(p.n,'видов',new Set(best.s.flat(2)).size-1,'букетов',p.sets,'случайных побед',best.rate)}
fs.writeFileSync('levels.json',JSON.stringify(L));
