# Истории совёнка, пингвина и овечки: python3 cut11.py истории.jpg
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB')
for n,x in enumerate((46,611,1176)):im.crop((x+5,40,x+501,536)).resize((460,460),Image.LANCZOS).save(f'art/t_{n+6}.webp',quality=80)
