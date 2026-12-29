# Гости: python3 cut3.py гости.jpg — две позы каждого зверя с одинаковой обрезкой
import sys,numpy as np
from PIL import Image
from scipy import ndimage
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;M=np.array([255,0,255.])
for c,k in enumerate((sys.argv[2] if len(sys.argv)>2 else 'cat capy bunny').split()):
    out=[]
    for r in (0,1):
        a=np.asarray(im.crop((c*W//3,r*H//2,(c+1)*W//3,(r+1)*H//2))).astype(float)
        key=np.minimum(a[...,0],a[...,2])-a[...,1]
        # цвет края берём у ближайшей «чистой» шерсти внутри, прозрачность считаем по доле розового
        solid=ndimage.binary_fill_holes(key<90);solid=ndimage.binary_opening(solid,iterations=3);core=ndimage.binary_erosion(solid,iterations=5,border_value=1)
        idx=ndimage.distance_transform_edt(~core,return_distances=False,return_indices=True);F=a[idx[0],idx[1]]
        d=M-F;al=1-np.clip(((a-F)*d).sum(-1)/(d*d).sum(-1),0,1);al=np.where(core,1,np.clip((al-.12)/.8,0,1))
        rgb=np.where(core[...,None],a,F)
        al[:6]=0
        out.append(Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype('uint8'),'RGBA'))
    h=H//2
    for n,o in enumerate(out):o.crop((0,0,o.width,h-3)).resize((330,round(330*(h-3)/o.width)),Image.LANCZOS).save(f'art/{k}{n+(int(sys.argv[3]) if len(sys.argv)>3 else 0)}.webp',quality=90)
