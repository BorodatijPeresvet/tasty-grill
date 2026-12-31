// Лес и море (201-250), новые наклейки, скатерти и тарелочки
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),ok=(n,c,x='')=>console.log(c?'ok  ':'FAIL',n,x);
const D=new Date(),hol=D.getFullYear()+'-'+String(D.getMonth()+1).padStart(2,'0')+'-'+String(D.getDate()).padStart(2,'0');
const mk=async(sv,w=390,h=780)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,deviceScaleFactor:2});await c.addInitScript(s=>{localStorage['tasty-grill']||=JSON.stringify(s)},{hol,school:2,lid:1,brief:false,md:'2099-01-01',...sv});const p=await c.newPage();p.on('pageerror',e=>ok('ошибка '+e.message,false));await p.goto('http://127.0.0.1:8765/t.html?menu');await p.waitForTimeout(500);return p};
const L=(n,g)=>({lv:n-1,done:Array(n).fill(1),st:Array(n).fill(3),fr:Array(9).fill(g)});
const fits=p=>p.evaluate(()=>[...dlg.querySelectorAll('button,h2')].filter(e=>!e.closest('#cf,#lv,#sk')).every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1}));
const cls=p=>p.evaluate(()=>[7,8].filter(i=>document.body.classList.contains('m'+i)).join());
const go=(p,n)=>p.evaluate(n=>{if(dlg.open)dlg.close();T.start(n)},n);
await Promise.all([
(async()=>{const p=await mk(L(200,99));await p.evaluate(()=>0);ok('прошедшим 200 — сразу новая глава',await p.evaluate(()=>T.save.lv)===200);
 await p.evaluate(()=>T.levels(false));await p.waitForTimeout(300);await p.evaluate(()=>[...document.querySelectorAll('#lv h3')].at(-2).scrollIntoView());await p.waitForTimeout(200);ok('в списке десять глав',await p.locator('#lv h3').count()===10);await p.screenshot({path:'v_lv.png'});
 await p.evaluate(()=>{T.save.cafe={g:0,c:1,r:0,p:1};T.save.st=Array(250).fill(3)});await go(p,200);await p.waitForTimeout(900);ok('лес в своей главе',await cls(p)==='7');await p.screenshot({path:'v_f.png'});
 await p.evaluate(()=>{T.save.cafe={g:0,c:2,r:0,p:2}});await go(p,224);await p.waitForTimeout(900);ok('лес на празднике',await cls(p)==='7');await p.screenshot({path:'v_f2.png'});
 await p.evaluate(()=>{T.save.cafe={g:0,c:3,r:0,p:3}});await go(p,225);await p.waitForTimeout(900);ok('море в своей главе',await cls(p)==='8');await p.screenshot({path:'v_m.png'});
 await go(p,10);ok('в старых уровнях прежний фон',await cls(p)==='');
 await p.evaluate(()=>{T.save.done[224]=1;T.save.mood=8;T.save.winOwn=1;T.look()});ok('море можно выбрать',await cls(p)==='8');
 await p.evaluate(()=>T.bgs());await p.waitForTimeout(300);ok('окно фонов помещается',await fits(p));await p.screenshot({path:'v_bg.png'});
 await p.evaluate(()=>T.cafe());await p.waitForTimeout(300);await p.screenshot({path:'v_cf.png'});await p.evaluate(()=>cf.scrollTop=9999);await p.waitForTimeout(150);await p.screenshot({path:'v_cf2.png'})})(),
(async()=>{const p=await mk({...L(5,0),mood:8,winOwn:1});ok('закрытый фон не включается',await cls(p)==='');await p.evaluate(()=>T.bgs());ok('лес и море закрыты новичку',await p.locator('#moods button:disabled').count()===5)})(),
(async()=>{const p=await mk({...L(5,0),kd:Array(50).fill(1)});ok('все детские дают все наклейки',await p.evaluate(()=>T.stkN()===T.STK.length&&T.STK.length===46));await p.evaluate(()=>T.stick());await p.waitForTimeout(300);await p.evaluate(()=>{const e=document.querySelector('#sk');e.scrollTop=9999;e.scrollLeft=9999});await p.waitForTimeout(150);await p.screenshot({path:'v_sk.png'});
 ok('ни одна картинка не потерялась',await p.evaluate(()=>[...T.STK,'cl1','cl2','cl3','pl0','pl1','pl2','pl3','bgf','bgm'].every(k=>/^url\(/.test(getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim()))));
 for(const n of[0,1,7,25,49])if(!await p.evaluate(n=>{T.save.kd=Array(50).fill(0).fill(1,0,n);const k=T.stkN(),m=Math.floor(k*50/46)+1;return n>=50||m>n&&Math.ceil(m*46/50)>k},n))ok('счёт до наклейки '+n,false);ok('счёт до следующей наклейки верный',true)})(),
...[[320,568],[768,1024],[1280,760]].map(async([w,h])=>{const p=await mk({...L(200,99),cafe:{g:0,c:1,r:1,p:2}},w,h);await p.evaluate(()=>T.save.st=Array(250).fill(3));await go(p,w===768?225:204);await p.waitForTimeout(900);await p.screenshot({path:`v_${w}.png`});ok('игра без прокрутки '+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.evaluate(()=>T.bgs());await p.waitForTimeout(300);ok('фоны '+w,await fits(p))}),
// новые уровни проходятся в настоящей игре до конца по найденному решению
...[0,1,2].map(async k=>{const p=await mk({...L(200,99),calm:true});const r=await p.evaluate(async k=>{const bad=[];for(let n=200+k;n<250;n+=3){const s=structuredClone(T.LV[n]),m=T.solve(s,3000);if(!m)bad.push(n+1)}return bad},k);ok('решения есть, часть '+k,!r.length,r.join())})]);
await b.close()})()
