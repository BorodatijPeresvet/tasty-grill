// Сад: одна клумба на уровень. Клумбы строятся из списка пройденных уровней, поэтому хранить нужно только его.
const W1='#fffaf5',W2='#e2bfc9',GO='#dcb56a',WD='#d3a27c';
const catSvg=(c,t)=>`<g transform="${t}">${$('cat').innerHTML.replaceAll('fill="#fff" stroke="#e3c3c9"',`fill="${c}" stroke="#c99a86"`)}</g>`;
const fly=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="bf"><path d="M0 0C-14 -20 -30 -14 -22 0C-28 14 -10 18 0 2C10 18 28 14 22 0C30 -14 14 -20 0 0Z" fill="${c}" stroke="#fff" stroke-width="1.500"/><path d="M0 -7V9M0 -7L-4 -13M0 -7L4 -13" stroke="#6a3f5c" stroke-width="2" fill="none"/></g></g>`;
// картинка цветка из CSS-переменной становится blob-ссылкой, чтобы вставлять её в SVG
const pics={},pic=k=>pics[k]||(pics[k]=(()=>{const b=atob(getComputedStyle(document.documentElement).getPropertyValue('--f'+k).split('base64,')[1].replace(/["')\s]+$/,''));return URL.createObjectURL(new Blob([Uint8Array.from(b,c=>c.charCodeAt(0))],{type:'image/webp'}))})());
const head=(k,x,y,s)=>`<svg x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}" viewBox="0 0 200 200"><image href="${pic(k)}" width="200" height="380"/></svg>`;
const st=`stroke="${W2}" stroke-width="2"`;
const DECOR=[
['Калитка',()=>`<g fill="${W1}" ${st}>${[40,62,84,106,128,150].map((x,i)=>`<path d="M${x} 190V${[96,84,76,76,84,96][i]}l8 -11l8 11V190Z"/>`).join('')}<path d="M34 112H172V122H34ZM34 160H172V170H34Z"/><path d="M22 192V80H36V192ZM170 192V80H184V192Z"/><circle cx="29" cy="74" r="9"/><circle cx="177" cy="74" r="9"/></g><path d="M103 150C88 138 90 127 98 128Q103 129 103 134Q103 129 108 128C116 127 118 138 103 150Z" fill="#f08fae"/>`],
['Скамейка',()=>`<g fill="${W1}" ${st}><path d="M28 92Q100 66 172 92V104Q100 80 28 104ZM30 112H170V121H30ZM30 128H170V137H30ZM18 146H182V158H18Z"/><path d="M34 90H42V192H34ZM158 90H166V192H158ZM24 158H32V194H24ZM168 158H176V194H168Z"/></g>${head(1,126,138,34)}${head(3,144,132,34)}${head(10,138,146,30)}`],
['Бабочки',()=>fly(50,70,1.1,'#f5a3bd')+fly(120,40,.9,'#b79bea')+fly(155,100,1.2,'#9dc6ee')+fly(85,125,.8,'#ffcf7d')],
['Домик для птиц',()=>`<path d="M95 100H107V194H95Z" fill="${WD}"/><path d="M62 58H140V112H62Z" fill="#fbd3de" ${st}/><path d="M50 62L101 20L152 62Z" fill="#e88aa7" stroke="#cf6f8f" stroke-width="2"/><circle cx="101" cy="82" r="13" fill="#7d5067"/><path d="M99 104H105V110H99Z" fill="${WD}"/><path d="M136 42q10 -20 26 -8l10 2l-9 5q-4 14 -18 10z" fill="#9dc6ee"/><circle cx="160" cy="37" r="2" fill="#4a3a60"/>`],
['Рыжий котёнок',()=>catSvg('#ffd3a3','translate(-107 38) scale(1.150)')],
['Пруд с лотосами',()=>`<ellipse cx="100" cy="158" rx="96" ry="32" fill="#e9dfe6"/><ellipse cx="100" cy="157" rx="87" ry="26" fill="#a9d8ea"/><path d="M40 152h34M110 170h40M84 142h28" stroke="#fff" stroke-width="2.500" opacity=".8"/>${[[60,160],[132,150]].map(([x,y])=>`<ellipse cx="${x}" cy="${y+7}" rx="25" ry="7" fill="#8dbb8a"/>${[-52,52,-27,27,0].map(r=>`<path transform="translate(${x} ${y+4}) rotate(${r})" d="M0 0C-9 -9 -7 -22 0 -29C7 -22 9 -9 0 0Z" fill="#fbd0de" stroke="#e18fac"/>`).join('')}`).join('')}`],
['Арка из роз',()=>`<path d="M36 194V100A64 64 0 0 1 164 100V194" fill="none" stroke="${W1}" stroke-width="12"/><path d="M36 194V100A64 64 0 0 1 164 100V194" fill="none" stroke="#9cc695" stroke-width="5"/>${[...Array(15)].map((_,i)=>{const t=i/14;let x,y;if(t<.25){x=36;y=185-t*340}else if(t>.75){x=164;y=185-(1-t)*340}else{const a=Math.PI*(1-(t-.25)*2);x=100+64*Math.cos(a);y=100-64*Math.sin(a)}return head(i%3?1:10,x,y,34)}).join('')}`],
['Качели',()=>`<g fill="none" stroke="${WD}" stroke-width="9" stroke-linecap="round"><path d="M40 192L58 34L76 192M124 192L142 34L160 192M50 34H150"/></g><g class="sw"><path d="M80 36V146M120 36V146" stroke="${GO}" stroke-width="3"/><path d="M70 144H130V154H70Z" fill="#f5a3bd" stroke="#d97b99" stroke-width="2"/>${head(1,80,60,22)}${head(2,120,80,22)}${head(1,80,104,22)}</g>`],
['Фонтан',()=>`<g fill="none" stroke="#a9d8ea" stroke-width="4" stroke-linecap="round" class="wt"><path d="M100 40Q70 22 58 92M100 40Q130 22 142 92M100 40Q86 20 80 88M100 40Q114 20 120 88"/></g><g fill="${W1}" ${st}><path d="M92 46H108L112 160H88Z"/><path d="M48 90H152Q142 116 100 116T48 90Z"/><path d="M14 152H186Q180 194 100 194T14 152Z"/></g><ellipse cx="100" cy="152" rx="84" ry="10" fill="#bfe4f0"/><ellipse cx="100" cy="90" rx="50" ry="6" fill="#bfe4f0"/>`],
['Беседка',()=>`<path d="M18 74Q100 -4 182 74Z" fill="#f4a9c0" stroke="#d97b99" stroke-width="2"/><path d="M100 34Q74 48 66 74M100 34Q126 48 134 74" stroke="#d97b99" stroke-width="2" fill="none"/><circle cx="100" cy="28" r="7" fill="${GO}"/><g fill="${W1}" ${st}><path d="M22 74H178V84H22ZM28 84H38V188H28ZM162 84H172V188H162ZM14 184H186V196H14Z"/></g>${catSvg('#fff','translate(-32 108) scale(.58)')}${catSvg('#ffd3a3','translate(28 108) scale(.58)')}${[34,66,100,134,166].map((x,i)=>head([1,10,1,11,1][i],x,82,26)).join('')}`]];
/*DECOR2*/
const ZONES=['day','eve','night'];
const hash=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5;return x-Math.floor(x)};
const isDone=i=>!!save.done[i],doneCount=()=>LEVELS.filter((_,i)=>isDone(i)).length;
function bed(n){const c={};LEVELS[n].flat(2).forEach(k=>{if(k)c[k]=(c[k]||0)+1});const l=[],n3=Object.values(c).reduce((x,y)=>x+y,0)/3,m=Math.max(1,Math.min(3,Math.floor(18/n3)));for(const k in c)for(let i=0;i<c[k]/3*m;i++)l.push([hash(k*7+i,n+1),+k]);return l.sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
const tuft=(x,y,z)=>`<svg class="tf" style="left:${x}%;top:${y}%;z-index:${z}" viewBox="0 0 44 20"><path d="M22 20Q18 8 8 4Q14 12 16 20ZM22 20Q22 6 24 0Q28 10 26 20ZM24 20Q30 8 38 6Q32 13 30 20Z" fill="#83b57f"/></svg>`;
function plot(n,grow){const ok=isDone(n),fl=bed(n),rows=Math.ceil(fl.length/6),per=Math.ceil(fl.length/rows);
 const body=fl.map((k,i)=>{const r=Math.floor(i/per),inRow=Math.min(per,fl.length-r*per),row=rows<2?1:rows<3?r+(r?1:0):r;
  const x=8+84*((i%per)+.5)/inRow+(hash(n,i)-.5)*5,y=[67,81,95][row]+(hash(i,n)-.5)*4,w=[54,64,76][row];
  return ok?`<button class="pl${grow?' gr':''}" data-k="${k}" aria-label="${NAMES[k-1]}" style="left:${x}%;top:${y}%;width:${w}px;height:${w*1.42}px;z-index:${row+2};${grow?`animation-delay:${.5+i*.09}s`:''}"><i style="${bg(k)};animation-delay:${-hash(i,3)*4}s"></i></button>${tuft(x,y,row+2)}`
   :`<svg class="tf sp" style="left:${x}%;top:${y}%" viewBox="0 0 44 34"><path d="M22 34Q21 20 22 12" stroke="#7fae7a" stroke-width="3" fill="none"/><path d="M22 14Q8 14 6 2Q20 2 22 14ZM22 14Q36 14 38 2Q24 2 22 14Z" fill="#a5cf9b"/></svg>`}).join('');
 return `<div class="dc${grow?' gr':''}">${ok?`<svg viewBox="0 0 200 200" role="img" aria-label="${DECOR[n][0]}">${DECOR[n][1]()}</svg>`:`<button class="sign" data-go="${n}">Уровень ${n+1}<small>впереди:<br>${DECOR[n][0].toLowerCase()}</small></button>`}</div>${body}`}
let gardenOpen=false,seen=null;
function openGarden(n,grow){gardenOpen=true;const c=doneCount();
 $('garden').hidden=false;document.body.style.overflow='hidden';
 seen?.disconnect();
 $('beds').innerHTML='<div class="row">'+ZONES.map((z,j)=>`<div class="land ${z}">${LEVELS.slice(j*10,j*10+10).map((_,i)=>`<section class="bed off" data-n="${j*10+i}"></section>`).join('')}</div>`).join('')+'</div>';
 // клумбы рисуются, когда к ним подходят, а дальние скрыты, чтобы телефон не перегружался
 seen=new IntersectionObserver(es=>es.forEach(e=>{const b=e.target,i=+b.dataset.n;b.classList.toggle('off',!e.isIntersecting);if(e.isIntersecting&&!b.firstChild)b.innerHTML=plot(i,grow&&i===n)}),{root:$('beds'),rootMargin:'0px 60% 0px 60%'});
 $('beds').querySelectorAll('.bed').forEach(b=>seen.observe(b));
 $('gt').textContent=c===LEVELS.length?'Сад расцвёл!':`Клумбы: ${c} из ${LEVELS.length}`;
 goBed(n??Math.max(0,LEVELS.findIndex((_,i)=>!isDone(i))-(c?1:0)),'instant');$('back').focus({preventScroll:true});if(grow)setTimeout(()=>chime([523,587,659,784,880,1047]),500)}
function closeGarden(){gardenOpen=false;seen?.disconnect();$('garden').hidden=true;document.body.style.overflow='';$('beds').innerHTML='';size();arch()}
const bedW=()=>$('beds').querySelector('.bed').offsetWidth;
function goBed(i,b='smooth'){const w=bedW();$('beds').scrollTo({left:w*(i+.5)-$('beds').clientWidth/2,behavior:b})}
const step=d=>goBed(Math.max(0,Math.min(LEVELS.length-1,Math.round(($('beds').scrollLeft+$('beds').clientWidth/2)/bedW()-.5)+d)));
$('prev').onclick=()=>step(-1);$('nextb').onclick=()=>step(1);$('back').onclick=closeGarden;
addEventListener('keydown',e=>{if(!gardenOpen)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}if(e.key==='Escape')closeGarden()});
$('openG').onclick=()=>{if(!busy)openGarden()};
$('beds').onclick=e=>{const g=e.target.closest('.sign'),p=e.target.closest('.pl');
 if(g){closeGarden();start(+g.dataset.go)}
 if(p){const r=p.getBoundingClientRect();chime([[523,587,659,698,784,880,988,1047][p.dataset.k%8]]);petals(r.left+r.width/2,r.top+20,+p.dataset.k,5);p.animate([{transform:'rotate(0)'},{transform:'rotate(9deg)'},{transform:'rotate(-7deg)'},{transform:'rotate(0)'}],{duration:600})}};

// Сохранение: список пройденных уровней в личной записи игрока, копия в браузере
let cloud=null;
const ids=()=>LEVELS.map((_,i)=>i).filter(isDone);
function take(d){let ch=false;if(d&&Array.isArray(d.done))d.done.forEach(i=>{if(Number.isInteger(i)&&LEVELS[i]&&!isDone(i)){save.done[i]=1;ch=true}});if(ch)store();return ch}
let queue=Promise.resolve();
function push(){queue=queue.then(async()=>{if(!cloud)return;const snap=await cloud.get();if(snap.metadata?.fromCache)return;
 const old=snap.exists?snap.data():{};take(old);const now=ids();if(now.length>(old.done||[]).length)await cloud.set({done:now})}).catch(()=>{})}
(async()=>{try{const[db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);if(!db||!user)return;
 const id=await user.id();if(!id)return;cloud=db.doc('data/users/'+id+'/garden');
 const before=doneCount();push();await queue;if(doneCount()!==before&&gardenOpen)openGarden()}catch(e){}})();
