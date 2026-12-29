// Вводит продукты 13-24 в уровни 11-50 (расклад и сложность не меняются, меняются только картинки). node mix.js исходные.json
const fs=require('fs'),L=JSON.parse(fs.readFileSync(process.argv[2])),P=JSON.parse(fs.readFileSync(__dirname+'/alike.json'));let r=7;const R=()=>(r=r*16807%2147483647)/2147483647,shuf=a=>a.map(k=>[R(),k]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
for(let n=11;n<=50;n++){const u=[...new Set(L[n-1].s.flat(2))].filter(Boolean),max=Math.min(24,13+Math.floor((n-11)/2)),fresh=n<=34&&n%2?[max]:[];let K;for(let t=0;;t++){if(t>5000)throw Error('level '+n);K=[];const add=k=>{if(K.length<u.length&&!K.includes(k)&&!P.some(p=>p.includes(k)&&p.some(x=>x!==k&&K.includes(x))))K.push(k)};
 fresh.forEach(add);const nw=shuf([...Array(max-12)].map((_,i)=>13+i));nw.slice(0,Math.ceil(u.length*.55)).forEach(add);shuf([...Array(24).keys()].map(i=>i+1).filter(k=>k<=max)).forEach(add);if(K.length===u.length)break}
 K=shuf(K);L[n-1].s=L[n-1].s.map(g=>g.map(l=>l.map(k=>k&&K[u.indexOf(k)])));console.log(n,K.filter(k=>k>12).length+'/'+K.length)}
fs.writeFileSync(__dirname+'/levels.json',JSON.stringify(L));
