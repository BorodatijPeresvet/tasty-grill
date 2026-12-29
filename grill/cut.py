# Вырезает продукты с розового фона: python3 cut.py лист.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
K=(sys.argv[2] if len(sys.argv)>2 else 'tomato shrimp mushroom pepper broccoli sausage eggplant cheese corn onion pineapple salmon').split()
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;print(W,H)
M=np.array([255,0,255.])
for n,k in enumerate(K):
    c,r=n%4,n//4;a=np.asarray(im.crop((c*W//4,r*H//3,(c+1)*W//4,(r+1)*H//3))).astype(float)
    key=np.minimum(a[...,0],a[...,2])-a[...,1]
    bg=Image.fromarray(((key>(110 if len(sys.argv)>2 else 190))*255).astype('uint8'));near=np.asarray(bg.filter(ImageFilter.MaxFilter(9)))>0
    al=np.where(near,1-np.clip((key-25)/(95 if len(sys.argv)>2 else 200),0,1),1.);al=np.where(al<.08,0,al)
    rgb=np.where(al[...,None]>0,(a-(1-al[...,None])*M)/np.maximum(al[...,None],.08),0)
    if len(sys.argv)>2 and k not in('crab','asparagus'):al=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(.7)))/255.# новый лист: срезаем розовый ободок
    # остаточный розовый оттенок по краю
    sp=np.maximum(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-12,0)*near;rgb[...,2]-=sp;rgb[...,0]-=sp*.4
    o=Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype('uint8'),'RGBA');o=o.crop(o.getchannel('A').point(lambda v:255*(v>40)).getbbox())
    s=232/max(o.size);o=o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS);q=Image.new('RGBA',(240,240));q.alpha_composite(o,((240-o.width)//2,(240-o.height)//2));q.save(f'art/{sys.argv[3] if len(sys.argv)>3 else ""}{k}.webp',quality=90)
