# Четыре цветных гриля той же формы, что мятный: python3 cut14.py grills2.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
a=sys.argv[:];src=open('cut7.py').read();exec(src[:src.index('im=Image.open')])
W,H=Image.open('art/grill.webp').size
im=Image.open(a[1]).convert('RGB').resize((1024,1024),Image.LANCZOS)
for n in range(4):
    x,y=n%2*512,n//2*512;t=im.crop((x,y+60,x+512,y+450));rgb,al=cut(t);i=Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype('uint8'),'RGBA')
    b=i.getchannel('A').point(lambda v:255*(v>60)).getbbox();print(n+1,b,round((b[2]-b[0])/(b[3]-b[1]),3),round(W/H,3))
    i.crop(b).resize((W,H),Image.LANCZOS).save(f'art/grill{n+1}.webp',quality=88)
