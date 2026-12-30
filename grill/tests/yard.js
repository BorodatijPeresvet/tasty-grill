// Сад: никто никого не закрывает и не уходит за край; кто ещё не пришёл, того не видно
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),ok=(n,c,x='')=>console.log(c?'ok  ':'FAIL',n,x);
const one=async([w,h,stars,fam,n])=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1.5}),p=await c.newPage();p.on('pageerror',e=>ok('ошибка '+e.message,false));
await p.addInitScript(([s,fam])=>{const st=Array(200).fill(0);for(let i=0;s>0;i++){st[i]=Math.min(3,s);s-=3}localStorage['tasty-grill']=JSON.stringify({lv:60,done:st.map(x=>x?1:0),st,fr:Array(9).fill(30),school:2,lid:1,brief:false,md:'2099-01-01',mood:0,sea:'4-2026',win:2026,winOwn:0})},[stars,fam]);
await p.goto('http://127.0.0.1:8765/t.html?menu');await p.waitForTimeout(500);

for(const pg of stars>=160?[0,1]:[0])for(const k of['day','night']){await p.evaluate(([pg,k])=>{T.sky(k);T.garden(false,pg)},[pg,k]);await p.waitForTimeout(350);
const r=await p.evaluate(()=>{for(const a of document.getAnimations()){a.pause();a.currentTime=0}const card=document.querySelector('#gc .card').getBoundingClientRect(),W=innerWidth,H=innerHeight,o=[];
const E=[...document.querySelectorAll('#gs>.gd,#gs>.hb,#gs>.hc,#gs>.gf')].map(e=>{const r=e.getBoundingClientRect();return{n:e.dataset.k||e.className,l:r.left,r:r.right,t:r.top,b:r.bottom}}),
F=[...document.querySelectorAll('#gs .gp')].map(e=>{const r=e.getBoundingClientRect(),w=r.width;const s=e.classList.contains('zs')?[.02,.98]:[.16,.84];return{n:'p'+e.dataset.pal,l:r.left+w*s[0],r:r.left+w*s[1],t:r.top+r.height*.1,b:r.bottom}});
const hit=(L,m)=>{for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],c=L[j];if([a.n,c.n].sort().join()=='arch,fountain')continue;const x=Math.min(a.r,c.r)-Math.max(a.l,c.l),y=Math.min(a.b,c.b)-Math.max(a.t,c.t);if(x>m&&y>m)o.push(a.n+'×'+c.n+' '+Math.round(x)+'/'+Math.round(y))}};
hit(E,4);hit(F,4);for(const a of[...E,...F]){if(a.l<-6||a.r>W+6)o.push('край '+a.n+' '+Math.round(a.l)+'..'+Math.round(a.r));if(a.t<card.bottom)o.push('под табличкой '+a.n)}return o});
ok((pg?'полянка ':'сад ')+w+'x'+h+' '+k,!r.length,r.join('; '));if(n)await p.screenshot({path:`y_${n}_${pg}_${k}.png`})}
await c.close()};
const L=[[390,780,400,0,'a'],[320,568,400,0,'s'],[768,1024,400,0,'t'],[360,640,400,0,''],[412,915,400,0,''],[1280,800,400,0,'w']];
for(let i=0;i<L.length;i+=3)await Promise.all(L.slice(i,i+3).map(one));
{const c=await b.newContext({viewport:{width:390,height:780}}),p=await c.newPage();p.on('pageerror',e=>ok('ошибка '+e.message,false));await p.addInitScript(()=>{localStorage['tasty-grill']||=JSON.stringify({lv:20,done:Array(20).fill(1),st:Array(20).fill(2),fr:[30,3,0,0,0,0,0,0,0],school:2,lid:1,brief:false,md:'2099-01-01'})});await p.goto('http://127.0.0.1:8765/t.html?menu');await p.waitForTimeout(500);
const secret=()=>p.evaluate(()=>{const s=dlg.innerHTML;return/bunny|cat|capy/.test(s)&&!/--[fz]?_?(hedgehog|puppy|owl|penguin|lamb)\d?/.test(s)&&!!dlg.querySelector('.qm')});
await p.evaluate(()=>T.wardrobe());ok('гардероб хранит сюрприз',await secret()&&await p.locator('#wp .qm').count()===5);await p.evaluate(()=>dlg.close());await p.click('[data-m=album]');await p.click('[data-do=pals]');ok('друзья хранят сюрприз',await secret());await p.evaluate(()=>T.tales());ok('истории хранят сюрприз',await secret());await p.evaluate(()=>dlg.close());await p.click('[data-m=who]');await p.click('[data-do=addpl]');ok('выбор картинки хранит сюрприз',await secret());
await p.evaluate(()=>dlg.close());await p.click('[data-m=levels]');await p.click('[data-lvk="1"]');await p.click('[data-go]:nth-of-type(3)');await p.waitForTimeout(500);await p.reload();await p.waitForTimeout(700);
ok('детский режим виден в меню',/Детск/.test(await p.innerText('[data-m=play]'))&&await p.locator('[data-m=grown]').count()===1);for(const[w,h]of[[320,568],[390,780]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);ok('меню с кнопкой помещается '+w,await p.evaluate(()=>[...document.querySelectorAll('#menu button')].every(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})));await p.screenshot({path:'y_kid'+w+'.png'})}
await p.click('[data-m=levels]');await p.click('[data-lvk="0"]');ok('в обычных отмечено, где остановились',await p.innerText('#lv .now')==='21'||/^21/.test(await p.innerText('#lv .now')));await p.evaluate(()=>dlg.close());
await p.click('[data-m=grown]');await p.waitForTimeout(300);ok('возврат к обычным',/Уровень 21/.test(await p.innerText('[data-m=play]'))&&await p.locator('[data-m=grown]').count()===0,await p.innerText('[data-m=play]'));await p.reload();await p.waitForTimeout(700);ok('после перезапуска обычные',/Уровень 21/.test(await p.innerText('[data-m=play]')))}
await b.close()})()
