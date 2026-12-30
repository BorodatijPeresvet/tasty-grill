const{chromium}=require('playwright'),fs=require('fs');const ok=(n,c,x='')=>console.log(c?'ok  ':'FAIL',n,x);
const mock=eval('('+fs.readFileSync('new.js','utf8').match(/const mock=(\(\)=>\{[\s\S]*?\}\}\});\n\(async/)[1].replace(/;$/,'')+')');
(async()=>{const b=await chromium.launch();const U='http://127.0.0.1:8765/t.html';
for(const clip of[true,false]){const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:2,permissions:clip?['clipboard-read','clipboard-write']:[]});if(!clip)await c.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:undefined});document.execCommand=()=>false});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));const play=async()=>{const m=await p.evaluate(()=>T.solve(T.s,400)[0]);await p.locator(`[data-a="${m[0]}"][data-i="${m[1]}"]`).click();await p.locator(`[data-a="${m[2]}"][data-i="${m[3]}"]`).click();await p.waitForFunction(()=>!T.busy)};
await p.goto(U);await play();await p.waitForTimeout(1100);await p.reload();await play();await p.waitForTimeout(1100);await p.reload();await play();
const n=await p.evaluate(()=>JSON.parse(localStorage['tasty-grill-logs']).length);ok('прошлые игры не затираются',n>=2,n);
await p.click('#pickLv');await p.click('[data-m=set]').then(()=>p.click('#dlg [data-do=bug]'));await p.waitForTimeout(200);await p.screenshot({path:`a${+clip}.png`});await p.click('[data-do=copy]');await p.waitForTimeout(300);await p.screenshot({path:`b${+clip}.png`});
const x=clip?await p.evaluate(()=>navigator.clipboard.readText()):await p.inputValue('#lt');ok(clip?'копирование':'запасное поле',/ОТМЕТКА/.test(x)&&(x.match(/^== /gm)||[]).length===3&&/"ход"/.test(x),x.length);
if(clip){// переполнение
await p.evaluate(()=>{const a=JSON.parse(localStorage['tasty-grill-logs']);for(let i=0;i<9;i++)a.push({sid:'x'+i,part:0,v:'2099',scr:'',ua:'',ev:'я'.repeat(59000)});localStorage['tasty-grill-logs']=JSON.stringify(a)});await p.click('[data-do=x]');await p.reload();await p.waitForTimeout(5500);const L=await p.evaluate(()=>localStorage['tasty-grill-logs'].length);ok('размер ограничен',L<270000,L);
// появился аккаунт: накопленное уходит
await c.addInitScript(mock);await p.reload();await p.waitForTimeout(1500);const r=await p.evaluate(()=>({a:JSON.parse(localStorage['tasty-grill-logs']||'[]').length,d:Object.keys(JSON.parse(localStorage.__db||'{}')).filter(k=>k.startsWith('logs/')).length}));ok('с аккаунтом накопленное отправлено',r.a===0&&r.d>=4,JSON.stringify(r))}}
await b.close()})()
