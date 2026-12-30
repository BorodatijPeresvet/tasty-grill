// Игра без интернета: сначала сеть, при неудаче сохранённая копия. Чужие кэши этого адреса не трогаем.
const P='tasty-grill-',C=P+'5ace165c66',F=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(P)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const saved=()=>caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}));
 e.respondWith((async()=>{const net=fetch(e.request);net.catch(()=>{});let r;try{r=await Promise.race([net,new Promise((_,j)=>setTimeout(j,4000))])}catch(_){}
  return r&&r.ok?r:await saved()||net})())});
