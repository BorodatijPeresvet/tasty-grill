// Правила сохранения: каждое поле в таблице, мусор не проходит, слияние ничего не теряет. node fields.js
const{chromium}=require('playwright'),fs=require('fs');(async()=>{const ok=(n,c,x='')=>console.log(c?'ok  ':'FAIL',n,x),D='../src/';
const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:390,height:780}})).newPage();p.on('pageerror',e=>ok('ошибка '+e.message,false));await p.goto('http://127.0.0.1:8765/t.html?menu');await p.waitForTimeout(500);
const F=await p.evaluate(()=>Object.keys(T.FIELDS)),used=new Set(fs.readdirSync(D).filter(f=>f.endsWith('.js')).flatMap(f=>[...fs.readFileSync(D+f,'utf8').matchAll(/\bsave\.([a-zA-Z]\w*)/g)].map(m=>m[1])));
ok('все поля игры есть в таблице',[...used].every(k=>F.includes(k)),[...used].filter(k=>!F.includes(k)).join()+' полей '+F.length);
const r=await p.evaluate(()=>{const bad=[],J=JSON.stringify,{FIELDS,cleanSave,newSave,mergeSave}=T;let z=7;const R=n=>(z=z*48271%2147483647)%n,pick=a=>a[R(a.length)];
 // мусор: чистка не падает, повторная чистка ничего не меняет, вид значения верный
 const junk=[null,NaN,-5,1e99,'abc','<img src=x onerror=alert(1)>',true,[],{},[[]],[null,-1,'x',{a:1}],{k:1,t:2},{__proto__:null,constructor:[1,2]},Array(5000).fill(9),'x'.repeat(9999),{g:'<b>',c:-1},[{t:1,f:2}],[['a',NaN],['b',5]]];
 const kind=v=>v===null?'null':Array.isArray(v)?'arr':typeof v;
 for(const k in FIELDS)for(const j of junk){try{const v=cleanSave({[k]:j})[k],w=cleanSave({[k]:v})[k];if(J(v)!==J(w))bad.push(k+' нестабильно '+J(j)?.slice(0,30));const d=newSave()[k];if(kind(v)!==kind(d)&&d!==null&&v!==null)bad.push(k+' вид '+J(v));if(typeof v==='number'&&(!isFinite(v)||v<0))bad.push(k+' число '+v);if((J(v)||'').length>20000)bad.push(k+' длинно')}catch(e){bad.push(k+' падает '+e.message)}}
 // случайные настоящие записи
 const day=()=>'2026-'+String(1+R(12)).padStart(2,'0')+'-'+String(1+R(28)).padStart(2,'0'),A=(n,m)=>Array.from({length:n},()=>R(3)?0:R(m+1));
 const gen=()=>({lv:R(200),kl:R(50),kid:R(2),done:A(200,1),st:A(200,3),kd:A(50,1),fst:R(60),fsd:day(),school:R(3),lid:R(2),tut:R(2),hearts:R(3),spice:R(10),fr:A(9,60),eat:A(33,90),big:R(20),day:day(),best:1+R(40),dl:[...new Set([day(),day(),day()])].sort(),wk:R(2)?{k:day(),t:[['g',8,R(9)],['k',12,'veg'],['lv',7]],p:[R(9),R(13),R(8)]}:null,wkn:R(9),gift:day(),hol:day(),gd:R(14),pos:R(2)?{bench:[R(90),R(40)],p1:[R(90),R(40)]}:{},photo:R(2),wear:A(9,12),cafe:R(2)?{g:R(5),c:R(4),r:R(4),p:R(4)}:null,cfn:R(9),stk:R(2)?[[R(30),R(90),R(90),20]]:[],stkT:R(2)?R(1e6)+1:0,skn:R(30),tl:A(9,1),ml:A(18,1),mu:R(19),md:day(),pl:Array.from({length:R(4)},(_,i)=>({t:'письмо'+R(5),f:'К',r:R(2),a:1+R(1000)})).filter((m,i,a)=>a.findIndex(q=>q.t===m.t)===i),plx:R(2)?[['письмо'+R(5)+'\nК',1+R(1000)]]:[],mood:R(7),sea:pick(['4-2026','5-2026','']),t:R(1e6),rs:0,nm:pick(['','Аня','Боря']),av:R(9)});
 for(const o=gen();;){const c=cleanSave(o);for(const k in o)if(J(c[k])!==J(o[k]))bad.push('чистка портит '+k+' '+J(o[k])+' → '+J(c[k]));break}
 const put=o=>{for(const k in T.save)delete T.save[k];Object.assign(T.save,newSave(),cleanSave(o))},V=()=>JSON.parse(J(T.save)),skip=new Set(['med']);
 const grow=(a,b)=>Array.isArray(a)?a.every((x,i)=>x<=b[i]):a<=b;let n=0;
 for(;n<300;n++){const a=gen(),c=gen();if(R(2)){a.done=a.done.map(x=>x);c.day=a.day}const cloud=R(2)===1,how={cloud,newer:cloud&&c.t>a.t};put(a);const was=V();mergeSave(c,how);const m=V();
  for(const k of['done','st','kd','fr','eat','tl','ml','fst','big','wkn','school','lid'])if(!grow(was[k],m[k])||!grow(k==='st'?c.st:c[k],m[k]))bad.push('потеря '+k);
  if([...a.dl,...c.dl].some(d=>!m.dl.includes(d)))bad.push('потеря dl');
  // повтор того же слияния ничего не меняет
  mergeSave(c,{...how,newer:false});const e=V();for(const k in m)if(!skip.has(k)&&J(m[k])!==J(e[k])&&!(k==='mu'))bad.push('повтор меняет '+k);
  // порядок устройств не важен для накопленного
  put(c);mergeSave(a,{cloud,newer:false});const q=V();for(const k of['done','st','kd','fr','eat','tl','ml','fst','big','wkn','dl','gift','hol','md','school','lid','cfn','gd','photo','day','best'])if(J(q[k])!==J(m[k]))bad.push('порядок важен для '+k+J([a.day,a.best,c.day,c.best]));
  if(bad.length>20)break}
 // отмена хода
 put(gen());const w=V(),h=T.keepUndo();Object.assign(T.save,{hearts:4,spice:0,big:99,mood:1});T.save.fr[2]+=5;T.save.eat[3]+=5;T.save.done[5]=1;T.backUndo(h);const u=V();for(const k of['hearts','spice','big','mood','fr','eat','wk','wkn'])if(J(u[k])!==J(w[k]))bad.push('отмена не вернула '+k);if(!u.done[5])bad.push('отмена забрала уровень');
 // прежний вид снимка: неделя строкой, части полей нет
 const old={hearts:2,spice:3,wk:J(w.wk),wkn:w.wkn};T.backUndo(old);if(T.save.hearts!==2||J(T.save.wk)!==J(w.wk))bad.push('старый снимок');T.backUndo({hearts:1,spice:1});if(T.save.fr[0]!==u.fr[0])bad.push('снимок без дружбы');
 return{bad:[...new Set(bad)].slice(0,20),n}});ok('300 случайных слияний, мусор, отмена',!r.bad.length&&r.n===300,r.bad.join('\n     '));
// незнакомое поле из более новой версии остаётся
await p.evaluate(()=>{localStorage['tasty-grill']=JSON.stringify({lv:3,done:[1,1,1],zzz:7,fr:'сломано',pos:[1],st:null,spice:'x'})});await p.goto('http://127.0.0.1:8765/t.html');const s=await p.evaluate(()=>JSON.parse(JSON.stringify(T.save)));ok('сломанная запись чинится, чужое поле цело',s.zzz===7&&s.lv===3&&s.fr.length===9&&s.st[2]===1&&s.spice===0,JSON.stringify([s.fr,s.spice]));await b.close()})()
