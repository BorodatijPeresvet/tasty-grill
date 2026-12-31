# Наклейки, скатерти, тарелочки, лес и море: python3 cut15.py наклейки скатерти тарелки лес море
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
src=open('cut7.py').read();exec(src[:src.index('im=Image.open')])
A=sys.argv[1:]
def save(rgb,al,name,size,q=88):
    o=Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype('uint8'),'RGBA');o=o.crop(o.getchannel('A').point(lambda v:255*(v>60)).getbbox())
    if size:s=size/max(o.size);o=o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS)
    o.save(f'art/{name}.webp',quality=q);print(name,o.size)
im=Image.open(A[0]).convert('RGB');W,H=im.size
for n,k in enumerate('rainbow sun moon cloud butterfly ladybug icecream cupcake balloon kite boat daisies'.split()):
    c,r=n%4,n//4;t=im.crop((c*W//4,r*H//3,(c+1)*W//4,(r+1)*H//3));rgb,al=cut(t);l,m=nd.label(al>.3);z=nd.sum(al>.3,l,range(1,m+1));al=al*(l==1+int(np.argmax(z)))if m else al
    save(rgb,al,'s_'+k,220)
im=Image.open(A[1]).convert('RGB');a=np.asarray(im).astype(int);solid=~((np.minimum(a[...,0],a[...,2])-a[...,1])>110)
rows=solid.mean(1)>.02;l,m=nd.label(rows)
bands=[(np.where(l==i)[0][0],np.where(l==i)[0][-1]+1)for i in range(1,m+1)];bands=[b for b in bands if b[1]-b[0]>60];print(bands)
for i,(y0,y1) in enumerate(bands):
    t=im.crop((0,y0-6,im.width,y1+6));rgb,al=cut(t)
    # одинаковые края: последние 60 точек плавно переходят в начало
    n=60;k=np.linspace(0,1,n)[None,:,None];w=rgb.shape[1];rgb[:,w-n*1:]=rgb[:,w-n:]  # запас
    R=np.concatenate([rgb[:,n:w-n],rgb[:,w-n:]*(1-k)+rgb[:,:n]*k],1);kk=k[...,0];Al=np.concatenate([al[:,n:w-n],al[:,w-n:]*(1-kk)+al[:,:n]*kk],1)
    o=Image.fromarray(np.dstack([R,Al*255]).clip(0,255).astype('uint8'),'RGBA');b=o.getchannel('A').point(lambda v:255*(v>60)).getbbox();o=o.crop((0,b[1],o.width,b[3]));o=o.resize((round(o.width*70/o.height),70),Image.LANCZOS);o.save(f'art/cl{i+1}.webp',quality=86);print('cl',o.size)
im=Image.open(A[2]).convert('RGB').resize((1024,1024))
for n in range(4):
    x,y=n%2*512,n//2*512;rgb,al=cut(im.crop((x,y,x+512,y+512)));save(rgb,al,f'pl{n}',160,86)
for f,k in((A[3],'bgf'),(A[4],'bgm')):
    b=Image.open(f).convert('RGB');b=b.resize((900,round(b.height*900/b.width)),Image.LANCZOS);b.save(f'art/{k}.webp',quality=78);print(k,b.size)
