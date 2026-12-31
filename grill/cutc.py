# Раскраски: python3 cutc.py НОМЕР картинка — чистит бумагу до белого, обрезает поля вокруг рамки
import sys,os
from PIL import Image
import numpy as np
n,f=sys.argv[1:3];a=np.array(Image.open(f).convert('L')).astype(float)
d=a<120;h,w=d.shape
xs=[x for x in range(w) if d[:,x].mean()>.8];ys=[y for y in range(h) if d[y].mean()>.8]
if len(xs)>3 and len(ys)>3 and xs[-1]-xs[0]>w*.6 and ys[-1]-ys[0]>h*.6:a=a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
a=np.clip((a-35)/190,0,1)*255
o=Image.fromarray(a.astype('uint8')).convert('RGB')
if max(o.size)>1100:o.thumbnail((1100,1100),Image.LANCZOS)
p=f'{os.path.dirname(os.path.abspath(__file__))}/art/c_{n}.webp';o.save(p,quality=65,method=6);print(o.size,os.path.getsize(p))
