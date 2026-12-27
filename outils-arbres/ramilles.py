from PIL import Image,ImageDraw
import numpy as np,math
from scipy import ndimage as nd
def saigner(a):
    m=a[...,3]>.35;i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);o=a.copy();o[...,:3]=a[i[0],i[1],:3];return o
C=[((92,82,74),(150,140,130)),((86,80,76),(148,142,134)),((62,46,44),(116,92,86))];o=Image.new('RGBA',(1536,512))
for k,(c1,c2) in enumerate(C):
    r=np.random.default_rng(31+k*7);S=2048;im=Image.new('RGBA',(S,S));d=ImageDraw.Draw(im);sn=[]
    def tige(x,y,an,l,w,n):
        N=max(3,int(l/70));pts=[(x,y)];a=an
        for i in range(N):
            a+=r.normal(0,.09)+(-.02*math.sin(a) if n else 0);x+=math.sin(a)*l/N;y-=math.cos(a)*l/N;pts.append((x,y))
        for i in range(N):
            t=i/N;u=r.uniform(0,1);c=tuple(int(c1[j]*(1-u)+c2[j]*u) for j in range(3))+(255,);ww=max(4.2,w*(1-t*.65));p,q=pts[i],pts[i+1];d.line([p,q],fill=c,width=int(round(ww)));d.ellipse([q[0]-ww/2,q[1]-ww/2,q[0]+ww/2,q[1]+ww/2],fill=c)
            if abs(math.sin(math.atan2(q[0]-p[0],p[1]-q[1])))>.35 and n==0 and r.random()<.5:sn.append((p,q,ww))
            if n<2 and i>0 and i%2==(0 if n else 1):
                for s in((1,-1) if r.random()<.55 else (r.choice([1,-1]),)):tige(q[0],q[1],a+s*r.uniform(.42,.85),l*r.uniform(.36,.58)*(1-.45*t),w*.52,n+1)
    tige(S*.49,S-2,0,S*.90,17,0)
    for p,q,w in sn:d.line([(p[0],p[1]-w*.45),(q[0],q[1]-w*.45)],fill=(222,230,242,255),width=int(max(3,w*.6)))
    a=np.asarray(im).astype(np.float32)/255;p=a.copy();p[...,:3]*=p[...,3:];p=p.reshape(512,4,512,4,4).mean((1,3));p[...,:3]/=np.maximum(p[...,3:],1e-4);p[...,3]=np.clip(p[...,3]*1.5,0,1);p=saigner(p);o.paste(Image.fromarray((np.clip(p,0,1)*255).astype(np.uint8),'RGBA'),(k*512,0))
o.save('tex/feuilles_0.png');o.save('tex/feuilles_0.webp',quality=80,alpha_quality=92,method=6,exact=True)
f=Image.new('RGBA',(1536,512),(120,150,190,255));f.alpha_composite(o);f.convert('RGB').save('/tmp/ram.jpg')
