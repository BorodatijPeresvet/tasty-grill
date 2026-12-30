# Сборка для GitHub Pages: python3 pages.py  (из grill/index.html в docs/)
import json,hashlib
from PIL import Image,ImageDraw
h=open('grill/index.html',encoding='utf8').read()
a='<meta name="viewport" content="width=device-width,initial-scale=1">'
assert h.count(a)==1 and h.count('</script></body></html>')==1
h=h.replace(a,a+'''
<meta name="robots" content="noindex"><meta name="theme-color" content="#f8eedb"><meta name="referrer" content="no-referrer">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Вкусный гриль">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">''')
h=h.replace('</script></body></html>',"</script><script>if('serviceWorker'in navigator){const W=navigator.serviceWorker,had=!!W.controller;let fresh=false;const go=()=>{if(fresh&&(document.hidden||document.body.classList.contains('home')&&!document.querySelector('dialog[open]')))location.reload()};W.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(document.hidden)go();else r.update().catch(()=>{})})).catch(()=>{});W.addEventListener('controllerchange',()=>{if(had){fresh=true;go()}});document.addEventListener('click',()=>setTimeout(go,400))}</script></body></html>")
s='Результат и имя видят те, кому открыт доступ к игре.'
assert h.count(s)==1
h=h.replace(s,'Сравните результаты с семьёй!')
open('docs/index.html','w',encoding='utf8').write(h)
def icon(n):
    m=Image.new('RGB',(1024,1024),'#bfe3d0');d=ImageDraw.Draw(m)
    d.ellipse((92,92,932,932),fill='#fdf3e0')
    c=Image.open('grill/art/cat1.webp').convert('RGBA');c=c.crop((0,30,c.width,c.height));c=c.resize((800,round(800*c.height/c.width)),Image.LANCZOS);m.paste(c,(112,1024-c.height),c)
    r=Image.open('grill/art/rose.webp').convert('RGBA').resize((190,190),Image.LANCZOS);m.paste(r,(235,330),r)
    m.resize((n,n),Image.LANCZOS).save(f'docs/icon-{n}.png',optimize=True)
icon(192);icon(512)
json.dump({'name':'Вкусный гриль','short_name':'Вкусный гриль','lang':'ru','start_url':'./','scope':'./','display':'standalone','orientation':'portrait','background_color':'#f8eedb','theme_color':'#f8eedb',
 'icons':[{'src':f'icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':p} for n in(192,512) for p in('any','maskable')]},open('docs/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
v=hashlib.sha1(h.encode()).hexdigest()[:10]
open('docs/sw.js','w').write('''// Игра без интернета: сначала сеть, при неудаче сохранённая копия. Чужие кэши этого адреса не трогаем.
const P='tasty-grill-',C=P+'%s',F=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(P)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const saved=()=>caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}));
 e.respondWith((async()=>{const net=fetch(e.request);net.catch(()=>{});let r;try{r=await Promise.race([net,new Promise((_,j)=>setTimeout(j,4000))])}catch(_){}
  return r&&r.ok?r:await saved()||net})())});
'''%v)
