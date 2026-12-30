// node build.js <папка со шрифтами>
const fs=require('fs'),N=process.argv[2],b64=p=>fs.readFileSync(p).toString('base64');
const K='tomato shrimp mushroom pepper broccoli sausage eggplant cheese corn onion pineapple salmon strawberry chicken zucchini chili lemon blueberry potato crab peach asparagus marshmallow avocado'.split(' ');
if(!fs.existsSync('levels.json')){// те же 30 проверенных уровней, цветы заменены на 12 продуктов
 let r=11;const R=()=>(r=r*16807%2147483647)/2147483647;
 fs.writeFileSync('levels.json',JSON.stringify(JSON.parse(fs.readFileSync('../flowers/levels.json')).map(({s})=>{const u=[...new Set(s.flat(2))].filter(Boolean),p=[1,2,3,4,5,6,7,8,9,10,11,12].map(k=>[R(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);if(u.length>12)throw Error('kinds');return{s:s.map(g=>g.map(l=>l.map(k=>k&&p[u.indexOf(k)])))}})))}
const L=JSON.parse(fs.readFileSync('levels.json')).map(l=>l.s);
const face=(fam,p,w)=>['cyrillic','latin'].map(s=>`@font-face{font-family:${fam};font-weight:${w};src:url(data:font/woff2;base64,${b64(`${N}/f-${p}/package/files/${p}-${s}-${w}-normal.woff2`)});unicode-range:${s==='latin'?'U+0-FF,U+2000-206F':'U+400-45F'}}`).join('\n');
let h=fs.readFileSync('template.html','utf8');const put=(k,v)=>{h=h.split(k).join(v)};
put('/*FONT*/',face('Script','marck-script',400)+face('Text','philosopher',400)+face('Text','philosopher',700));
put('/*ENGINE*/',fs.readFileSync('engine.js','utf8'));put('/*ALIKE*/',fs.readFileSync('alike.json','utf8').trim());put('/*VER*/',new Date().toISOString().slice(0,16));put('/*LEVELS*/',JSON.stringify(L));put('/*KIDS*/',fs.readFileSync('kids.json','utf8').trim());put('/*PAR*/',fs.readFileSync('par.json','utf8').trim());
put('/*ART*/',K.map((k,i)=>`--f${i+1}:url(data:image/webp;base64,${b64(`art/${k}.webp`)})`).concat(K.map((k,i)=>`--g${i+1}:url(data:image/webp;base64,${b64(`art/g_${k}.webp`)})`)).join(';')+['grill','bg',...['cat','capy','bunny','panda','hedgehog','puppy'].flatMap(k=>[0,1,2,3].map(n=>k+n)),'bgw',...['cat','capy','bunny','panda','hedgehog','puppy'].flatMap(k=>['f_'+k+0,'f_'+k+1]),...['cat','capy','bunny','panda','hedgehog','puppy'].map(k=>'h_'+k),...'bench lantern birdhouse table cart swing arch fountain'.split(' ').map(k=>'d_'+k),'sign','pill','panel','rose',...'undo hint more sound mute again levels next'.split(' ').map(k=>'b_'+k)].map(k=>`;--${k}:url(data:image/webp;base64,${b64(`art/${k}.webp`)})`).join(''));
fs.writeFileSync('index.html',h);console.log(h.length);
