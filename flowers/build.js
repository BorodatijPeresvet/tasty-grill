// Собирает index.html. node build.js <папка node-пакетов со шрифтами>
const fs=require('fs'),N=process.argv[2],b64=p=>fs.readFileSync(p).toString('base64');
const K=['rose','daisy','lavender','sunflower','cornflower','tulip','hydrangea','poppy','pansy','peony','lily','dahlia','sakura','iris','bell','gerbera','lotus','mimosa','orchid','valley','echinacea','dandelion'];
const L=JSON.parse(fs.readFileSync('levels.json')).map(l=>l.s);
const face=(fam,p,w)=>['cyrillic','latin'].map(s=>`@font-face{font-family:${fam};font-weight:${w};src:url(data:font/woff2;base64,${b64(`${N}/f-${p}/package/files/${p}-${s}-${w}-normal.woff2`)});unicode-range:${s==='latin'?'U+0-FF,U+2000-206F':'U+400-45F'}}`).join('\n');
let h=fs.readFileSync('template.html','utf8');const put=(k,v)=>{h=h.split(k).join(v)};
put('/*FONT*/',face('Script','marck-script',400)+face('Text','philosopher',400)+face('Text','philosopher',700));
put('/*ENGINE*/',fs.readFileSync('engine.js','utf8'));put('/*GARDEN*/',fs.readFileSync('garden.js','utf8').replace('/*DECOR2*/',()=>fs.readFileSync('decor2.js','utf8')));put('/*LEVELS*/',JSON.stringify(L));
put('/*ART*/',K.map((k,i)=>`--f${i+1}:url(data:image/webp;base64,${b64(`art/${k}.webp`)})`).join(';'));
fs.writeFileSync('index.html',h);console.log(h.length);
