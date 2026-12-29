// Мягкие первые уровни: node soft.js номер грилей троек видов цель папка | node soft.js join папка
const fs=require('fs'),F=__dirname+'/levels.json';const E=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{playout,triple,clone,move,settle,stuck,won}')();
const A=process.argv.slice(2);if(A[0]==='join'){const L=JSON.parse(fs.readFileSync(F));for(const f of fs.readdirSync(A[1]))L[parseInt(f.slice(1),10)-1]=JSON.parse(fs.readFileSync(A[1]+'/'+f));fs.writeFileSync(F,JSON.stringify(L));process.exit()}
const [no,G,sets,types,goal]=A.map(Number),dir=A[5];
const shuf=a=>{for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const moves=s=>{const m=[];s.forEach((g,a)=>g[0].forEach((k,i)=>{if(k)s.forEach((h,b)=>{const j=h[0].indexOf(0);if(b!==a&&j>=0)m.push([a,i,b,j,h[0].filter(z=>z===k).length])})}));return m};
const cas=s0=>{const s=E.clone(s0);for(let n=0;n<200;n++){if(E.won(s))return 1;const m=moves(s);if(!m.length)return 0;const x=Math.max(...m.map(q=>q[4])),q=shuf(m.filter(q=>q[4]===x))[0];E.move(s,...q.slice(0,4));E.settle(s)}return 0};
let best;const end=Date.now()+18000;while(Date.now()<end){const K=shuf([1,2,3,4,5,6,7,8,9,10,11,12]).slice(0,types),it=[];for(let i=0;i<sets;i++)it.push(K[i%types],K[i%types],K[i%types]);shuf(it);
 const hole=shuf([...Array(G*3).keys()]).slice(0,3),s=[...Array(G)].map((_,g)=>[[0,1,2].map(i=>hole.includes(g*3+i)?0:it.pop())]);let g=0;const o=shuf([...Array(G).keys()]);while(it.length)s[o[g++%G]].push([0,0,0].map(()=>it.pop()||0));
 if(s.some(x=>x.some(E.triple)||!x[0].some(Boolean))||moves(s).some(([a,i,b,j])=>{const c=E.clone(s);E.move(c,a,i,b,j);E.settle(c);return E.stuck(c)}))continue;
 let c=0;for(let i=0;i<60;i++)c+=cas(s);if(Math.abs(c/60-goal)>.15)continue;c=0;for(let i=0;i<500;i++)c+=cas(s);const d=Math.abs(c/500-goal);if(!best||d<best.d){let w=0;for(let i=0;i<200;i++)w+=!!E.playout(s);if(w>60)best={s,rate:w/200,d,c}}if(best&&best.d<.015)break}
console.log('уровень',no,'побед без раздумий',best?best.c/5|0:'—','%');if(best)fs.writeFileSync(`${dir}/s${no}.json`,JSON.stringify({s:best.s,rate:best.rate}));
