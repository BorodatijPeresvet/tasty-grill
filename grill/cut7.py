# Украшения сада, зимний фон и шапочки: python3 cut7.py украшения.jpg зима.jpg шапки.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
M=np.array([255,0,255.])
def cut(im,hard=95):
    a=np.asarray(im).astype(float);key=np.minimum(a[...,0],a[...,2])-a[...,1]
    near=np.asarray(Image.fromarray(((key>110)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)))>0
    al=np.where(near,1-np.clip((key-25)/hard,0,1),1.);al=np.where(al<.08,0,al)
    rgb=np.where(al[...,None]>0,(a-(1-al[...,None])*M)/np.maximum(al[...,None],.08),0)
    al=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6)))/255.
    sp=np.maximum(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-8,0)*near;rgb[...,2]-=sp;rgb[...,0]-=sp*.5
    return np.clip(rgb,0,255),al
def spill(im,rgb,al,y0):# розовое, просвечивающее внутри решёток и листвы (ниже y0)
    a=np.asarray(im).astype(float);key=np.minimum(a[...,0],a[...,2])-a[...,1];k=np.clip((key-22)/80,0,1);k[:y0]=0
    al=al*(1-k);rgb=rgb.copy();sp=np.maximum(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-6,0);sp[:y0]=0;rgb[...,2]-=sp;rgb[...,0]-=sp*.6;return np.clip(rgb,0,255),al
def out(rgb,al,name,size):
    o=Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'),'RGBA');o=o.crop(o.getchannel('A').point(lambda v:255*(v>60)).getbbox())
    o=o.transpose(Image.FLIP_LEFT_RIGHT) if name in('h_cat','h_panda') else o;s=size/max(o.size);o=o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS);o.save(f'art/{name}.webp',quality=88);print(name,o.size)
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size
for n,k in enumerate('bench fountain arch birdhouse table lantern swing cart'.split()):
    c,r=n%4,n//4;box=(c*W//4,r*H//2,(c+1)*W//4,(r+1)*H//2);t=im.crop(box);rgb,al=cut(t)
    if k!='cart':rgb,al=spill(t,rgb,al,0)
    else:rgb,al=spill(t,rgb,al,190)
    if k=='lantern':# розовое сияние вокруг лампы убираем, свет рисует сама игра
        a=np.asarray(t).astype(float);y,x=np.mgrid[0:a.shape[0],0:a.shape[1]];glow=(np.minimum(a[...,0],a[...,2])-a[...,1]>38)&(y<150);al=np.where(glow,0,al)
    out(rgb,al,'d_'+k,330)
b=Image.open(sys.argv[2]).convert('RGB');b.resize((900,round(b.height*900/b.width)),Image.LANCZOS).save('art/bgw.webp',quality=78)
im=Image.open(sys.argv[3]).convert('RGB')
# изнанку под отворотом срезаем по дуге: x центра, y верха дуги, полуширина, прогиб
for n,(k,cx,y0,hw,dr) in enumerate([('cat',188,294,130,30),('capy',624,328,112,22),('bunny',1040,328,112,22),('panda',195,716,118,24),('hedgehog',624,630,92,14),('puppy',1040,742,112,22)]):
    c,r=n%3,n//3;x0,yy=c*416,r*416;rgb,al=cut(im.crop((x0,yy,x0+416,yy+416)));y,x=np.mgrid[0:416,0:416];u=(x+x0-cx)/hw
    al=np.where((np.abs(u)<=1)&(y+yy>y0+dr*u*u),0,al);out(rgb,al,'h_'+k,200)
