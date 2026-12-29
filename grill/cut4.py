# Кнопки: python3 cut4.py кнопки.jpg — вырезаются по кругу
import sys,numpy as np
from PIL import Image,ImageDraw
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;print(W,H)
for n,k in enumerate('undo hint more sound mute again levels next'.split()):
    x0,y0=(n%4)*W//4,(n//4)*H//2;c=im.crop((x0,y0,x0+W//4,y0+H//2));a=np.asarray(c).astype(int)
    m=(np.minimum(a[...,0],a[...,2])-a[...,1])<90;xs=np.where(m.sum(0)>8)[0];ys=np.where(m.sum(1)>8)[0]
    l,r,t,b=xs[0]+3,xs[-1]-2,ys[0]+3,ys[-1]-2;c=c.crop((l,t,r,b)).convert('RGBA');q=Image.new('L',(c.width*4,c.height*4));ImageDraw.Draw(q).ellipse([4,4,c.width*4-5,c.height*4-5],fill=255)
    c.putalpha(q.resize(c.size,Image.LANCZOS));c.resize((200,200),Image.LANCZOS).save(f'art/b_{k}.webp',quality=88)
