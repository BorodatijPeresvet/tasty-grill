// Число ходов для звёзд: node par.js часть папка | node par.js join папка
const fs=require('fs');const E=new Function(fs.readFileSync('engine.js','utf8')+';return{playout}')(),L=JSON.parse(fs.readFileSync('levels.json')),[,,p,d]=process.argv;
if(p==='join'){fs.writeFileSync('par.json',JSON.stringify(L.map((_,i)=>JSON.parse(fs.readFileSync(`${d}/${i}`)))));process.exit()}
L.forEach(({s},i)=>{if(i%4!=p||fs.existsSync(`${d}/${i}`))return;const a=[];for(let n=0;n<4000;n++){const r=E.playout(s);if(r)a.push(r.length)}a.sort((x,y)=>x-y);const m=a[a.length>>1];fs.writeFileSync(`${d}/${i}`,JSON.stringify([Math.max(a[0]+1,Math.round(a[0]+(m-a[0])*.6)),Math.round(m*1.25)+1]))})
