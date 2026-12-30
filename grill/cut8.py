# Друзья в полный рост: python3 cut8.py спокойные.jpg радостные.jpg (ячейка целиком, чтобы кадры совпадали)
import sys,re,numpy as np
from PIL import Image
src=open('cut7.py').read();exec(src[:src.index('def spill')])
for f,p in enumerate(sys.argv[1:3]):
    im=Image.open(p).convert('RGB').resize((1248,832))
    for n,k in enumerate('cat capy bunny panda hedgehog puppy'.split()):
        x,y=n%3*416,n//3*416;rgb,al=cut(im.crop((x,y,x+416,y+416)))
        Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'),'RGBA').resize((360,360),Image.LANCZOS).save(f'art/f_{k}{f}.webp',quality=86)
