# Сборка для GitHub Pages: python3 pages.py  (из grill/index.html в docs/)
import json,hashlib,re,base64,pathlib,subprocess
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
# Картинки и шрифты лежат отдельными файлами, имя — отпечаток содержимого: не изменились, значит телефон их не качает заново
A=pathlib.Path('docs/a');A.mkdir(parents=True,exist_ok=True);files={}
def out(m):
    b=base64.b64decode(m[2]);n='a/'+hashlib.sha1(b).hexdigest()[:12]+'.'+m[1].split('/')[1]
    if n not in files:(A.parent/n).write_bytes(b)
    files[n]=m[1];return f'url({n})'
h=re.sub(r'url\(data:(image/webp|font/woff2);base64,([A-Za-z0-9+/=]+)\)',out,h)
assert len(files)>150 and 'data:image/webp' not in h
h=h.replace('<style>',''.join(f'<link rel="preload" as="font" type="font/woff2" crossorigin href="{n}">' for n in files if files[n]=='font/woff2')+'\n<style>',1)
# после запуска тихо загружаем все картинки в память, чтобы они не мигали при первом появлении
h=h.replace('</script></body></html>',"</script><script>addEventListener('load',()=>{const L=PICS.slice(),keep=window.__pics=[];const one=()=>{const u=L.shift();if(!u)return;const i=new Image();keep.push(i);i.onload=i.onerror=one;i.src=u};for(let n=0;n<6;n++)one()})</script></body></html>".replace('PICS',json.dumps([n for n in files if n.endswith('.webp')])))
assert len(h)<700000
# файлы прошлого выпуска держим ещё один выпуск: у кого-то открыта прежняя страница
try:old=set(re.findall(r'a/[0-9a-f]{12}\.\w+',subprocess.run(['git','show','HEAD:docs/index.html'],capture_output=True,check=True).stdout.decode()))
except Exception:old=set()
for f in A.iterdir():
    if 'a/'+f.name not in files and 'a/'+f.name not in old:f.unlink()
open('docs/index.html','w',encoding='utf8').write(h)
print('страница',len(h.encode()),'файлов',len(files))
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
open('docs/sw.js','w').write('''// Игра без интернета. Страница: сначала сеть, при неудаче сохранённая копия. Картинки: сначала сохранённые, качаются только новые.
// Чужие кэши этого адреса не трогаем.
const P='tasty-grill-',C=P+'%s',A=P+'files',F=['./','manifest.webmanifest','icon-192.png','icon-512.png'],L=%s;
// Каждый файл сохраняется сразу: если связь оборвалась, в следующий раз докачаем остальное
const fill=async()=>{const c=await caches.open(A),have=new Set((await c.keys()).map(r=>new URL(r.url).pathname)),q=L.filter(u=>!have.has(new URL(u,location).pathname));
 await Promise.all([...Array(6)].map(async()=>{for(let u;u=q.shift();)await c.add(u)}))};
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>caches.open(C)).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith(P)&&n!==C&&n!==A)await caches.delete(n);
 const c=await caches.open(A),need=new Set(L.map(u=>new URL(u,location).pathname));for(const r of await c.keys())if(!need.has(new URL(r.url).pathname))await c.delete(r);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.startsWith(new URL('a/',location).pathname))return e.respondWith((async()=>{const c=await caches.open(A),was=await c.match(q.url);if(was)return was;const r=await fetch(q);if(r.ok)e.waitUntil(c.put(q.url,r.clone()));return r})());
 const saved=()=>caches.open(C).then(c=>c.match(q.mode==='navigate'?'./':q,{ignoreSearch:true}));
 e.respondWith((async()=>{const net=fetch(q).then(async r=>r.ok&&q.mode==='navigate'?new Response(await r.blob(),{status:r.status,headers:r.headers}):r);net.catch(()=>{});let r;try{r=await Promise.race([net,new Promise((_,j)=>setTimeout(j,4000))])}catch(_){}
  return r&&r.ok?r:await saved()||net})())});
'''%(v,json.dumps(list(files))))
