import sys,glob
from PIL import Image
pre,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);L=[]
for i in range(a,b):
    try:L.append(Image.open(f'{pre}{i}.jpg').convert('RGB'))
    except FileNotFoundError:break
w=750;h=int(w*L[0].height/L[0].width);M=Image.new('RGB',(1500,h*(-(-len(L)//2))))
for i,im in enumerate(L):M.paste(im.resize((w,h)),(i%2*w,i//2*h))
M.save('/tmp/pl.jpg',quality=85);print(len(L))
