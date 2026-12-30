// Крышки и лёд в уровнях с 52-го (расклад прежний, меняются только отметки). node gen3.js исходные.json часть папка | node gen3.js join папка
const fs=require('fs');const E=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{playout,clone,move,settle,stuck,solve}')();const A=process.argv.slice(2),F=__dirname+'/levels.json';
if(A[0]==='join'){const L=JSON.parse(fs.readFileSync(A[2]));for(const f of fs.readdirSync(A[1]))L[parseInt(f.slice(1),10)-1]=JSON.parse(fs.readFileSync(A[1]+'/'+f));fs.writeFileSync(F,JSON.stringify(L));process.exit()}
const L=JSON.parse(fs.readFileSync(A[0])),shuf=a=>{for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const next=s=>{const o=[];s.forEach((x,a)=>x[0].forEach((k,i)=>{if(k&&k<100)s.forEach((y,b)=>{const j=y[0].indexOf(0);if(b!==a&&j>=0){const c=E.clone(s);E.move(c,a,i,b,j);E.settle(c);o.push(c)}})}));return o};
for(let n=52;n<=200;n++){if(n%4!=A[1])continue;const w=(n-51)%5,late=n>100?1:0;// крышки: обычные уровни; лёд: уровни с 64-го, где много видов; в трудных и то и другое
 let lid=w===1?1+late:w===2&&n>75?1:w===4&&n>90?1:0,ice=w===3&&n>=64?1+late:w===4&&n>=70?1:0;if(n===52)lid=1;if(!lid&&!ice)continue;
 const s0=L[n-1].s;let best=null;const end=Date.now()+2500;while(Date.now()<end){const s=E.clone(s0),at=shuf(s.flatMap((g,a)=>g.slice(0,2).flatMap((l,d)=>l.map((k,i)=>[a,d,i,k]).filter(x=>x[3])))),used=new Set();let m=0;const need=lid+ice;for(const[a,d,i,k]of at){if(m>=need)break;if(used.has(a)||m===0&&d)continue;used.add(a);s[a][d][i]=k+(m<lid?100:300);m++}
  if(next(s).some(E.stuck))continue;let c=0;for(let i=0;i<120;i++)if(E.playout(s))c++;const goal=Math.max(.24,(L[n-1].rate||.5)-.06),d=Math.abs(c/120-goal);if(c>14&&(!best||d<best.d))best={s,rate:c/120,d};if(best&&best.d<.02)break}
 if(!best||!E.solve(best.s,2000)){console.log('без особых',n);continue}fs.writeFileSync(`${A[2]}/l${n}.json`,JSON.stringify({s:best.s,rate:best.rate}))}
