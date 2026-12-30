# Второй сад, новые друзья и истории: python3 cut10.py украшения.jpg лица.jpg рост.jpg истории.jpg
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
a=sys.argv[:];src=open('cut7.py').read();exec(src[:src.index('im=Image.open')])
im=Image.open(a[1]).convert('RGB').resize((1408,704),Image.LANCZOS)
for n,k in enumerate('pond tree hammock fire house hive cake balloons'.split()):
    x,y=n%4*352,n//4*352;t=im.crop((x,y,x+352,y+352));rgb,al=cut(t);rgb,al=spill(t,rgb,al,0)
    L={'hammock':[(92,128,x1,y1) for x1,y1 in((87,183),(95,174),(104,166),(114,160),(122,156))]+[(267,126,x1,y1) for x1,y1 in((232,157),(241,161),(250,167),(259,173),(268,180))],'balloons':[(176,296,x1,y1) for x1,y1 in((136,222),(150,222),(163,222),(176,222),(189,222),(202,222),(216,222))]}.get(k)
    if L:# тонкие верёвочки теряются при вырезании, рисуем их заново
        q=Image.new('RGBA',(1408,1408));d=ImageDraw.Draw(q)
        for a1,b1,c1,d1 in L:d.line((a1*4,b1*4,c1*4,d1*4),fill=(150,105,74,255) if k=='hammock' else (186,140,110,255),width=6)
        if k=='balloons':
            for e in((160,289,176,303),(176,289,192,303)):d.ellipse([v*4 for v in e],fill=(240,128,128,255),outline=(168,68,58,255),width=5)
            d.line((704,1190,664,1290),fill=(224,110,110,255),width=16);d.line((704,1190,744,1290),fill=(224,110,110,255),width=16);d.ellipse((688,1164,720,1200),fill=(205,85,85,255))
        q=np.asarray(q.resize((352,352),Image.LANCZOS)).astype(float);w=q[...,3]/255*(1-al if k=='hammock' else np.where(np.mgrid[0:352,0:352][0]>285,1,1-al));na=al+w*(1-al) if k=='hammock' else np.maximum(al*(np.mgrid[0:352,0:352][0]<=285),0)*(1)+w*(1-al*(np.mgrid[0:352,0:352][0]<=285));rgb=np.where((w>al)[...,None],q[...,:3],rgb);al=np.clip(na,0,1)
    out(rgb,al,'d_'+k,330)
NEW='owl penguin lamb'.split()
im=Image.open(a[2]).convert('RGB').resize((1152,864),Image.LANCZOS)
for r,k in enumerate(NEW):
    b=(298,566,846)[r]
    for f in range(4):
        x=36+f*270 if r!=0 else 37+f*269.5;x=round(x);rgb,al=cut(im.crop((x,b-268,x+270,b)))
        if r:al[:4]=0
        Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'),'RGBA').resize((330,328),Image.LANCZOS).save(f'art/{k}{f}.webp',quality=86)
im=Image.open(a[3]).convert('RGB').resize((1248,832),Image.LANCZOS)
for r in range(2):
    for c,k in enumerate(NEW):
        x,y=c*416,r*416-(9 if r and k=='lamb' else 0);t=im.crop((x,y,x+416,y+416));rgb,al=cut(t)
        Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'),'RGBA').resize((360,360),Image.LANCZOS).save(f'art/f_{k}{r}.webp',quality=86)
im=Image.open(a[4]).convert('RGB').resize((1248,832),Image.LANCZOS)
for n in range(6):
    x,y=(34,442,850)[n%3],(31,439)[n//3];im.crop((x+3,y+3,x+361,y+361)).resize((460,460),Image.LANCZOS).save(f'art/t_{n}.webp',quality=80)
# шапочки новым друзьям: те же вязаные, перекрашенные под шарф, бантик и ленту
for k,src,(h,sm,vm) in(('owl','capy',(148,1.0,1.35)),('penguin','puppy',(252,.95,.95)),('lamb','bunny',(112,1.15,1.0))):
    m=Image.open(f'art/h_{src}.webp').convert('RGBA');A=m.getchannel('A');H,s1,v=[np.asarray(c).astype(float) for c in m.convert('RGB').convert('HSV').split()]
    q=Image.merge('HSV',[Image.fromarray(np.clip(c,0,255).astype('uint8')) for c in(np.full_like(H,h),s1*sm,v*vm)]).convert('RGB');q.putalpha(A);q.save(f'art/h_{k}.webp',quality=88)
