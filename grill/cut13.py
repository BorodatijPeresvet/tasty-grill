# Спящие друзья, луг для наклеек, письма, гирлянды: python3 cut13.py sleep.jpg meadow.jpg letters.jpg garlands.jpg grills.jpg
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage
a=sys.argv[:];src=open('cut7.py').read();exec(src[:src.index('im=Image.open')])
def piece(im,b):
    t=im.crop(b);rgb,al=cut(t);return Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype('uint8'),'RGBA')
def trim(i,m=2):
    b=i.getchannel('A').point(lambda v:255*(v>30)).getbbox();return i.crop((max(0,b[0]-m),max(0,b[1]-m),min(i.width,b[2]+m),min(i.height,b[3]+m)))
im=Image.open(a[1]).convert('RGB').resize((1024,1024),Image.LANCZOS)
for n,k in enumerate('cat capy bunny panda hedgehog puppy owl penguin lamb'.split()):
    x,y=n%3*341,n//3*341;i=trim(piece(im,(x,y+20,x+341,y+341)));i.thumbnail((320,320));q=Image.new('RGBA',(320,320));q.paste(i,((320-i.width)//2,320-i.height));q.save(f'art/z_{k}.webp',quality=85)
m=Image.open(a[2]).convert('RGB');m.thumbnail((720,900));m.save('art/meadow.webp',quality=78)
im=Image.open(a[3]).convert('RGB').resize((1024,1024),Image.LANCZOS)
for k,b,s in(('l_shut',(60,110,455,420),220),('l_open',(570,30,965,480),260),('l_page',(85,540,430,995),420),('l_candy',(665,530,875,1005),230)):
    i=trim(piece(im,b),0);i.thumbnail((s,s),Image.LANCZOS);i.save(f'art/{k}.webp',quality=86)
im=Image.open(a[4]).convert('RGB').resize((1344,756),Image.LANCZOS)
for n,(y0,y1) in enumerate(((58,204),(284,478),(554,700)),1):
    i=piece(im,(300,y0,1044,y1)).crop((36,0,708,y1-y0))
    if n>1:# тонкая верёвочка теряется при вырезании, рисуем её заново под фонариками и сердечками
        q=Image.new('RGBA',(672*3,(y1-y0)*3));d=ImageDraw.Draw(q);c=(122,86,58,255) if n==2 else (176,132,96,255);w=9 if n==2 else 13
        for k in(0,1):d.line([((k*336+x)*3,(7+50*(1-((x-168)/168)**2))*3) for x in range(0,337,6)],fill=c,width=w)
        if n==2:
            for k in(0,1):
                for x,a1,b1 in((52,34,52),(163,56,72),(274,34,52)):
                    d.line(((k*336+x)*3,a1*3,(k*336+x)*3,b1*3),fill=c,width=8);d.line(((k*336+x)*3,(b1+78)*3,(k*336+x)*3,(b1+100)*3),fill=(200,150,90,255),width=8)
        i=Image.alpha_composite(q.resize(i.size,Image.LANCZOS),i)
    i.resize((round(672*.62),round((y1-y0)*.62)),Image.LANCZOS).save(f'art/gar{n}.webp',quality=86)
im=Image.open(a[5]).convert('RGB').resize((1024,1024),Image.LANCZOS)
for n,b in enumerate(((100,10,410,505),(612,10,922,505),(100,522,410,1017),(612,522,922,1017)),1):
    i=trim(piece(im,b));i.thumbnail((300,300),Image.LANCZOS);i.save(f'art/bbq{n}.webp',quality=84)
