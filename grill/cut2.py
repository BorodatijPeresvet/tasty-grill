# Гриль и фон: python3 cut2.py гриль.jpg фон.jpg
import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
im=Image.open(sys.argv[1]).convert('RGB');k=im.width/1248;print(im.size)
a=np.asarray(im).astype(float);M=np.array([255,0,255.])
key=np.minimum(a[...,0],a[...,2])-a[...,1]
near=np.asarray(Image.fromarray(((key>190)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)))>0
al=np.where(near,1-np.clip((key-25)/200,0,1),1.);al=np.where(al<.08,0,al)
rgb=np.where(al[...,None]>0,(a-(1-al[...,None])*M)/np.maximum(al[...,None],.08),0)
sp=np.maximum(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-8,0)*near;rgb[...,2]-=sp;rgb[...,0]-=sp*.4
# ручки по бокам убираем: в игре они съедают ширину
L=[(248,136),(228,200),(215,258),(204,310),(200,345),(201,385),(209,425),(219,450),(222,520),(232,600),(232,720)]
pts=L+[(1248-x,y) for x,y in L[::-1]]
m=Image.new('L',(im.width*2,im.height*2));ImageDraw.Draw(m).polygon([(x*k*2,y*k*2) for x,y in pts],fill=255)
box=ImageDraw.Draw(m);box.rectangle([0,0,im.width*2,258*k*2],fill=255);box.rectangle([0,455*k*2,im.width*2,im.height*2],fill=255)
al=al*np.asarray(m.resize(im.size,Image.LANCZOS))/255
o=Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype('uint8'),'RGBA').crop([round(v*k) for v in (194,138,1054,706)]).resize((620,410),Image.LANCZOS);o.save('art/grill.webp',quality=90)
b=Image.open(sys.argv[2]).convert('RGB');print(b.size);b.resize((900,round(b.height*900/b.width)),Image.LANCZOS).save('art/bg.webp',quality=80)
