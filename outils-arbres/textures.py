# feuilles par saison (érable, frêne, bouleau) + palme d'épinette (avec pis sans neige) + écorces, à partir des photos d'ez-tree (MIT)
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
A='/home/claude/ez/dgreenheck-ez-tree-1.1.0/package/src/lib/assets';rng=np.random.default_rng(7)
def lire(n):
    a=np.asarray(Image.open(f'{A}/leaves/{n}_color.png').convert('RGBA')).astype(np.float32)/255;return a
def bruit(n,s,g):
    r=np.random.default_rng(g).random((n,n));r=nd.gaussian_filter(r,s,mode='wrap');return (r-r.min())/(r.max()-r.min())
def rampe(l,C):
    C=np.array(C,np.float32)/255;x=np.linspace(0,1,len(C));return np.stack([np.interp(l,x,C[:,i]) for i in range(3)],-1).astype(np.float32)
def lum(a):return a[...,0]*.3+a[...,1]*.59+a[...,2]*.11
def norme(l,m):
    v=l[m];lo,hi=np.percentile(v,2),np.percentile(v,98);return np.clip((l-lo)/(hi-lo),0,1)
ER,FR,TR=lire('oak'),lire('ash'),lire('aspen')
def bois_(a):# la tige : foncée pis peu colorée
    s=a[...,:3].max(-1)-a[...,:3].min(-1);return (s<.13)&(a[...,3]>.3)
def teinte(a,C,g,melange=None):
    m=a[...,3]>.5;l=norme(lum(a),m);o=rampe(l,C)
    if melange:
        b=np.clip((bruit(1024,38,g)-.5)*4+.5,0,1)[...,None];o=o*(1-b)+rampe(l,melange)*b
    t=bois_(a)[...,None];o=np.where(t,a[...,:3]*np.array([1.0,.9,.8]),o);return np.concatenate([o,a[...,3:]],-1)
def ete(a,g,f=(.80,.86,.72)):
    o=a.copy();o[...,:3]*=np.array(f);l=lum(o)[...,None];o[...,:3]=l+(o[...,:3]-l)*.86;return o
S={ # printemps, été, automne
1:[teinte(ER,[(66,58,26),(142,150,62),(196,206,112)],1,[(80,60,30),(168,120,70),(206,190,110)]),teinte(FR,[(58,74,28),(128,158,66),(188,208,118)],2),teinte(TR,[(60,84,30),(134,166,66),(196,216,120)],3)],
2:[ete(ER,1,(.74,.80,.66)),ete(FR,2,(.86,.92,.80)),teinte(TR,[(26,46,16),(70,108,38),(138,168,82)],3)],
3:[teinte(ER,[(70,12,8),(176,42,18),(232,104,34)],1,[(96,34,8),(214,104,22),(246,178,62)]),teinte(FR,[(82,48,12),(190,132,32),(238,196,84)],2,[(76,40,14),(168,84,28),(222,150,60)]),TR.copy()]}
def saigner(a,n=24):# étend la couleur sous la transparence
    m=a[...,3]>.5;i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);o=a.copy();o[...,:3]=a[i[0],i[1],:3];return o
def img(a):return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),'RGBA')
for s,L in S.items():
    o=Image.new('RGBA',(1536,512));
    for i,a in enumerate(L):
        a=saigner(a);p=np.asarray(img(a).resize((512,512),Image.LANCZOS)).copy();o.paste(Image.fromarray(p),(i*512,0))
    o.save(f'tex/feuilles_{s}.png');o.save(f'tex/feuilles_{s}.webp',quality=82,alpha_quality=90,method=6,exact=True)
# la palme : la branche d'épinette couchée, trois copies décalées pour qu'elle soit fournie
P=img(lire('pine'))
P=P.crop(P.getbbox());P=P.rotate(-90,expand=True)
q_=np.asarray(P).copy();x_=np.arange(q_.shape[1])[None,:]/q_.shape[1];y_=np.abs(np.arange(q_.shape[0])[:,None]/q_.shape[0]-.5);b_=bruit(1024,14,5)[:q_.shape[0],:q_.shape[1]]
q_[...,3]=(q_[...,3]*np.clip((x_*7-y_*1.3+b_*.55-.18)*4,0,1)).astype(np.uint8);P=Image.fromarray(q_);W,H=1024,512  # la tige part de la gauche
def palme(g):
    r=np.random.default_rng(g);o=Image.new('RGBA',(W,H))
    def coller(x,y,an,l,f):
        q=P.resize((int(l),int(l*P.height/P.width)),Image.LANCZOS)
        if f:q=q.transpose(Image.FLIP_TOP_BOTTOM)
        c=Image.new('RGBA',(int(l*2.2),)*2);c.paste(q,(c.width//2,c.height//2-q.height//2));c=c.rotate(an,Image.BICUBIC);o.alpha_composite(c,(int(x-c.width//2),int(y-c.height//2))) if x-c.width//2>=0 and y-c.height//2>=0 else o.alpha_composite(c.crop((max(0,int(c.width//2-x)),max(0,int(c.height//2-y)),c.width,c.height)),(max(0,int(x-c.width//2)),max(0,int(y-c.height//2))))
    for x,an,l in((60,38,430),(60,-38,430),(250,34,380),(250,-34,380),(430,30,330),(430,-30,330),(590,26,270),(590,-26,270)):coller(x+r.integers(-14,14),H/2+r.integers(-6,6),an+r.integers(-5,5),l*r.uniform(.92,1.06),r.random()<.5)
    for x,l in((-20,560),(260,520),(520,480)):coller(x,H/2,r.integers(-4,4),l,r.random()<.5)
    return np.asarray(o).astype(np.float32)/255
R=[palme(3),palme(11)]
for hiver in(0,1):
    T=[]
    for k,a in enumerate(R):
        a=a.copy();c=a[...,:3];l=lum(c)[...,None]
        # un vert d'épinette d'ici : plus foncé, un peu bleuté
        c=l+(c-l)*.62;c=c*np.array([.52,.62,.56]);n=bruit(1024,30,40+k)[:H][...,None];c=c*(.82+.36*n)
        if hiver:
            al=a[...,3];d=nd.distance_transform_edt(al>.35);h=np.minimum(d,16)/16;f=np.clip((bruit(1024,9,60+k)[:H]-.40)*5,0,1)*.7+np.clip((bruit(1024,3,70+k)[:H]-.42)*5,0,1)*.4
            t=np.clip((h*1.35+f*.75-.62)*3.2,0,1);t=nd.gaussian_filter(t,1.1);gy,gx=np.gradient(nd.gaussian_filter(t*h+f*.25,2.2));om=np.clip(.90-(gx*1.0+gy*2.4)*5.5,.60,1.04)[...,None]
            ne=np.array([.93,.955,1.0])*om;t=(t*(al>.4))[...,None];c=c*(1-t)+ne*t
        T.append(np.concatenate([np.clip(c,0,1),a[...,3:]],-1))
    o=np.concatenate(T,0);m=saigner(o);img(m).save(f'tex/palme_{hiver}.png');img(m).save(f'tex/palme_{hiver}.webp',quality=82,alpha_quality=90,method=6,exact=True)
# écorces : bouleau | frêne-érable (saule d'ez-tree : gris crevassé) | épinette
o=Image.new('RGB',(1536,512))
for i,(n,f) in enumerate((('willow',(.92,.92,.94)),('birch',(1.12,1.10,1.06)),('pine',(.62,.68,.72)))):
    b=np.asarray(Image.open(f'{A}/bark/{n}_color_1k.jpg').convert('RGB').resize((512,512),Image.LANCZOS)).astype(np.float32)
    if n=='pine':l=b.mean(-1,keepdims=True);b=l+(b-l)*.45
    Image.fromarray(np.clip(b*np.array(f),0,255).astype(np.uint8)).save(f'tex/ecorce_{i}.jpg',quality=84);o.paste(Image.open(f'tex/ecorce_{i}.jpg'),(i*512,0))
    Image.open(f'{A}/bark/{n}_normal_1k.jpg').resize((512,512),Image.LANCZOS).save(f'tex/ecorce_{i}n.jpg',quality=84)
fond=Image.new('RGBA',(2048,1650),(120,140,165,255));y=0
for f in('feuilles_1','feuilles_2','feuilles_3'):
    q=Image.open(f'tex/{f}.png').resize((900,300));fond.alpha_composite(q,(0,y));y+=310
for i in(0,1):q=Image.open(f'tex/palme_{i}.png');fond.alpha_composite(q.resize((1000,1000)),(950 if i==0 else 950,0) if i==0 else (0,930)) if False else fond.alpha_composite(q.resize((700,700)),(930+i*0,i*720))
fond.convert('RGB').save('/tmp/tex2.jpg',quality=88)
