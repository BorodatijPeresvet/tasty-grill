// Продукты 25-33 в уровнях 51-200 и детских 21-50: меняются только картинки, расклад прежний. node mix2.js исходные-уровни.json исходные-детские.json
const fs=require('fs'),L=JSON.parse(fs.readFileSync(process.argv[2])),D=JSON.parse(fs.readFileSync(process.argv[3])),P=JSON.parse(fs.readFileSync(__dirname+'/alike.json'));let r=77;const R=()=>(r=r*16807%2147483647)/2147483647,shuf=a=>a.map(k=>[R(),k]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const mix=(s,must,max,share)=>{const u=[...new Set(s.flat(2).map(v=>v%100))].filter(Boolean);for(let t=0;t<9000;t++){const K=[],add=k=>{if(K.length<u.length&&!K.includes(k)&&!P.some(p=>p.includes(k)&&p.some(x=>x!==k&&K.includes(x))))K.push(k)};must.forEach(add);
 const nw=shuf([...Array(Math.max(0,max-24))].map((_,i)=>25+i));nw.slice(0,Math.round(u.length*share)).forEach(add);shuf([...Array(max)].map((_,i)=>1+i)).forEach(add);if(K.length===u.length&&must.every(k=>K.includes(k))){const Q=shuf(K);return s.map(g=>g.map(l=>l.map(v=>v&&(v-v%100+Q[u.indexOf(v%100)]))))}}throw Error('mix')};
for(let n=51;n<=200;n++){const i=Math.floor((n-51)/6),fresh=(n-51)%6===0&&i<9?[25+i]:[];L[n-1].s=mix(L[n-1].s,fresh,Math.min(33,25+i),.34)}
for(let n=21;n<=50;n++)D[n-1]=mix(D[n-1],[],33,.45);
fs.writeFileSync(__dirname+'/levels.json',JSON.stringify(L));fs.writeFileSync(__dirname+'/kids.json',JSON.stringify(D));
