// Детские уровни (3 гриля в столбик) и число ходов для звёзд: node kids.js -> kids.json, par.json
const fs=require('fs');const E=new Function(fs.readFileSync('engine.js','utf8')+';return{solve,playout,triple,clone}')();
const AL=JSON.parse(fs.readFileSync('alike.json'));let x=20261230;Math.random=()=>{x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const sh=a=>{for(let i=a.length;i-->1;){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const T=[2,2,2,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6,7,7,3,4,5,6,5,4,5,6,7,6,3,5,6,7,6,4,5,6,7,7,4,5,6,7,6,4,6,7,7,8],used=Array(25).fill(0),out=[];
T.forEach((n,l)=>{let best,bw=-1;for(let q=0;q<1500&&bw<.97;q++){const K=[];for(const k of sh([...Array(24).keys()].map(i=>i+1)).sort((a,b)=>used[a]-used[b]))if(K.length<Math.min(n,5)&&!AL.some(p=>p.includes(k)&&p.some(z=>K.includes(z))))K.push(k);
 const it=sh([...Array(n)].flatMap((_,i)=>[0,0,0].map(()=>K[i%K.length]))),hole=sh([...Array(9).keys()]).slice(0,3),s=[0,1,2].map(g=>[[0,1,2].map(i=>hole.includes(g*3+i)?0:it.pop()||0)]);let g=0;const o=sh([0,1,2]);while(it.length)s[o[g++%3]].push([0,0,0].map(()=>it.pop()||0));
 if(s.some(g=>g.some(E.triple)||!g[0].some(Boolean)))continue;let w=0;for(let i=0;i<60;i++)if(E.playout(s))w++;if(w/60>bw){bw=w/60;best={s,K}}}
 best.K.forEach(k=>used[k]++);out.push(best.s);console.log(l+1,n,bw.toFixed(2),E.solve(best.s,500).length)});
fs.writeFileSync('kids.json',JSON.stringify(out));
const par=JSON.parse(fs.readFileSync('levels.json')).map(({s})=>{const a=[];for(let i=0;i<4000;i++){const r=E.playout(s);if(r)a.push(r.length)}a.sort((p,q)=>p-q);return[a[0],a[a.length>>1]]});
console.log(par.join(' '));fs.writeFileSync('par.json',JSON.stringify(par.map(([a,m])=>[Math.max(a+1,Math.round(a+(m-a)*.6)),Math.round(m*1.25)+1])));console.log(fs.readFileSync('par.json','utf8'))
