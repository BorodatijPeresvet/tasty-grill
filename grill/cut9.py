# Гардероб: python3 cut9.py лист.jpg
import sys,numpy as np
from PIL import Image
src=open('cut7.py').read();exec(src[:src.index("im=Image.open(sys.argv[1])")])
im=Image.open(sys.argv[1]).convert('RGB').resize((1152,864))
# изнанку под краем срезаем по дуге: центр x, верх дуги y, полуширина, прогиб (в точках листа)
ARC={'chef':(432,203,64,20)}
for n,k in enumerate('straw chef wreath crown round heart star beret bow cone garden sailor'.split()):
    c,r=n%4,n//4;x0,y0=c*288,r*288;rgb,al=cut(im.crop((x0,y0,x0+288,y0+288)))
    if ARC.get(k):
        cx,yt,hw,dr=ARC[k];y,x=np.mgrid[0:288,0:288];u=(x+x0-cx)/hw;al=np.where((abs(u)<=1)&(y+y0>yt+dr*u*u),0,al)
    out(rgb,al,'w_'+k,200)
# Рыбка после вырезания повёрнута на 38° и увеличена, чтобы не казалась мелкой
