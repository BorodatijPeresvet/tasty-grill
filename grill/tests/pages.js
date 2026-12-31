// Проверка сборки для GitHub Pages: node pages.js ПАПКА_ДЛЯ_СНИМКОВ (сервер на 8770 запускает сама)
const{chromium}=require('playwright'),{spawn}=require('child_process');const W=process.argv[2],ok=(n,c,x='')=>console.log(c?'ok  ':'FAIL',n,x);
(async()=>{let sv;const up=()=>new Promise(r=>{sv=spawn('python3',['-m','http.server','8770','--bind','127.0.0.1'],{cwd:W,stdio:'ignore'});setTimeout(r,900)});await up();
const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2}),p=await c.newPage();const bad=[],out=[];p.on('pageerror',e=>bad.push(e.message));p.on('console',m=>m.type()==='error'&&bad.push(m.text()));c.on('request',r=>{if(!/^(http:\/\/127|data:|blob:)/.test(r.url()))out.push(r.url())});
await c.addInitScript(()=>caches.open('chuzhoj-kesh'));const U='http://127.0.0.1:8770/tasty-grill/';await p.goto(U);await p.evaluate(()=>navigator.serviceWorker.ready);
const mf=await(await c.newCDPSession(p)).send('Page.getAppManifest');ok('манифест',mf.url.endsWith('manifest.webmanifest')&&!mf.errors.length,JSON.stringify(mf.errors));
await p.waitForTimeout(1200);/* поздравление в праздник */await p.evaluate(()=>dlg.open&&dlg.close());await p.screenshot({path:W+'/p0.png'});await p.click('[data-m=play]');await p.click('[data-ls=skip]');await p.click('#dlg .go');await p.click('#hint');await p.waitForTimeout(300);await p.screenshot({path:W+'/p1.png'});
await p.click('#pickLv');await p.click('[data-m=today]');await p.click('#dlg [data-do=day]');await p.waitForTimeout(400);await p.screenshot({path:W+'/p2.png'});await p.click('#dlg [data-do=x]',{timeout:1500}).catch(()=>{});
await p.reload();await p.click('[data-m=levels]');await p.click('#lv [data-go="8"]');await p.click('#dlg .go');await p.waitForTimeout(300);const lv=await p.textContent('#pickLv small');
await p.evaluate(()=>dispatchEvent(new Event('pagehide')));ok('журнал на устройстве',await p.evaluate(()=>!!localStorage['tasty-grill-logs']));
sv.kill();await p.waitForTimeout(400);await p.reload();await p.waitForTimeout(700);ok('без сети открылась, уровень сохранён',lv.trim()===(await p.textContent('#pickLv small')).trim(),lv.trim());
ok('чужой кэш цел',await p.evaluate(()=>caches.has('chuzhoj-kesh')));ok('ошибок нет',!bad.length,bad.join('|').slice(0,300));ok('наружу ничего не шлёт',!out.length,out.join());await b.close()})()
