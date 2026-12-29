# Розочка-подарок из рамки: python3 cut6.py таблички.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage
im=Image.open(sys.argv[1]).convert('RGB').crop((125,620,250,740)).resize((750,720),Image.LANCZOS);a=np.asarray(im).astype(int);y,x=np.mgrid[:720,:750]
m=(a[...,0]-a[...,1]>52)&((x-225)**2+(y-217)**2<146**2);m=ndimage.binary_opening(ndimage.binary_fill_holes(m),iterations=9);l,n=ndimage.label(m);m=l==l[217,225]
im.putalpha(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)));im.crop(im.getchannel('A').getbbox()).resize((100,100),Image.LANCZOS).save('art/rose.webp',quality=92)
