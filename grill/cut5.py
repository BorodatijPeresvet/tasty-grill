# Вывеска, длинная кнопка и окно: python3 cut5.py таблички.jpg — ровный контур со скруглением
import sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
im=Image.open(sys.argv[1]).convert('RGB');a=np.asarray(im).astype(int)
solid=ndimage.binary_opening(np.minimum(a[...,0],a[...,2])-a[...,1]<90,iterations=3)
lab,n=ndimage.label(ndimage.binary_fill_holes(solid));bx=sorted([b for b in ndimage.find_objects(lab) if b[1].stop-b[1].start>im.width/2],key=lambda b:b[0].start)
assert len(bx)==3,len(bx)
for (y,x),k,R in zip(bx,['sign','pill','panel'],[.064,.5,.077]):
    p=3;c=im.crop((x.start+p,y.start+p,x.stop-p,y.stop-p));w,h=c.size;r=R*w if R<.5 else h/2
    q=Image.new('L',(w*4,h*4));ImageDraw.Draw(q).rounded_rectangle([2,2,w*4-3,h*4-3],r*4,fill=255);c=c.convert('RGBA');c.putalpha(q.resize((w,h),Image.LANCZOS))
    c=c.resize((650,round(650*h/w)),Image.LANCZOS);print(k,c.size);c.save(f'art/{k}.webp',quality=90)
