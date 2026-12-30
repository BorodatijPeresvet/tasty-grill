# Цветные грили для «Моего кафе»: перекрашивается только мятная эмаль, золото и решётка остаются
from PIL import Image
import numpy as np
im=Image.open('art/grill.webp').convert('RGBA');a=np.array(im).astype(float);A=a[...,3:];hsv=np.array(im.convert('RGB').convert('HSV')).astype(float)
h=hsv[...,0]*360/255;m=np.clip((h-62)/22,0,1)*np.clip((225-h)/20,0,1)*np.clip((hsv[...,1]-8)/14,0,1)
for n,(H,s,v) in enumerate(((352,1.7,1.12),(262,1.05,1.03),(205,1.3,1.02),(38,1.45,1.1)),1):
    g=hsv.copy();g[...,0]=((h-145)*.2+H)%360*255/360;g[...,1]=np.clip(g[...,1]*s,0,255);g[...,2]=np.clip(g[...,2]*v,0,255)
    c=np.array(Image.fromarray(g.astype('uint8'),'HSV').convert('RGB')).astype(float);o=a.copy();o[...,:3]=a[...,:3]*(1-m[...,None])+c*m[...,None]
    Image.fromarray(o.astype('uint8'),'RGBA').save(f'art/grill{n}.webp',quality=82)
