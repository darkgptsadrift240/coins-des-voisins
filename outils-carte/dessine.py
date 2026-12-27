# les fleurs du coin pis le potager, dessinés à la main par code (aucune photo) : 16 cases de 256
import math,random
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
S=1024;K=4
def pl():im=Image.new('RGBA',(S,S),(0,0,0,0));return im,ImageDraw.Draw(im)
def co(c,v=.12):
    k=1+random.uniform(-v,v);return tuple(int(max(0,min(255,x*k+random.uniform(-6,6)))) for x in c)+(255,)
def tige(d,x0,y0,x1,y1,w,c,cb=0):
    P=[]
    for i in range(15):
        t=i/14;P.append((x0+(x1-x0)*t+math.sin(t*math.pi)*cb,y0+(y1-y0)*t))
    for a,b in zip(P,P[1:]):d.line([a,b],fill=co(c,.06),width=int(w))
    return P
def feuille(d,x,y,a,l,w,c,nerv=True):
    P=[];n=10
    for s in(1,-1):
        for i in range(n+1):
            t=i/n if s>0 else 1-i/n;e=math.sin(math.pi*t**.8)*w*s;P.append((x+math.cos(a)*l*t-math.sin(a)*e,y+math.sin(a)*l*t+math.cos(a)*e))
    c1=co(c);d.polygon(P,fill=c1)
    if nerv:d.line([(x,y),(x+math.cos(a)*l*.93,y+math.sin(a)*l*.93)],fill=tuple(min(255,int(v*1.35)) for v in c1[:3])+(255,),width=max(2,int(w*.10)))
V=(74,112,40);VF=(48,84,32);VC=(112,146,58)
def brins(d,n,h,c=VC,w=7,x0=.15,x1=.85):
    for _ in range(n):
        x=random.uniform(x0,x1)*S;a=-math.pi/2+random.uniform(-.38,.38);l=random.uniform(.5,1)*h
        feuille(d,x,S-4,a,l,w,c,False)
def lupin(cs):
    im,d=pl();brins(d,14,330)
    for k in range(7):
        x=S*(.16+.68*k/6)+random.uniform(-30,30);H=random.uniform(620,960);xt=x+random.uniform(-60,60);P=tige(d,x,S,xt,S-H,11,V,random.uniform(-24,24))
        for j in range(3):
            yy=S-H*random.uniform(.12,.45);xx=x+(xt-x)*(S-yy)/H;lx=xx+random.choice((-1,1))*random.uniform(70,130);ly=yy-random.uniform(10,60);d.line([(xx,yy),(lx,ly)],fill=co(V),width=7)
            for q in range(8):feuille(d,lx,ly,q*math.pi/4+random.uniform(-.1,.1),random.uniform(60,92),10,V)
        n=27;b=H*.50
        for i in range(n):
            t=i/n;y=S-H+b*(1-t);xx=xt+(x-xt)*(1-t)*.42;r=(1-t**1.5*.84)*23+4
            for s in(-1,-.35,.35,1):
                c=random.choice(cs);cl=co(c,.16)
                if t>.82:cl=co((120,150,80))
                ex=xx+s*r+random.uniform(-4,4);y_=y+random.uniform(-5,5);d.ellipse([ex-r*.40,y_-r*.46,ex+r*.40,y_+r*.36],fill=cl);d.ellipse([ex-r*.22,y-r*.34,ex+r*.16,y-r*.02],fill=tuple(min(255,int(v*1.28+18)) for v in cl[:3])+(255,))
    return im
def fleur(d,x,y,r,np_,cp,cc,ec=.72,larg=.30,rc=.27):
    a0=random.random()*6
    for i in range(np_):
        a=a0+i*2*math.pi/np_;P=[]
        for s in(1,-1):
            for q in range(7):
                t=q/6 if s>0 else 1-q/6;e=math.sin(math.pi*min(1,t*.92+.04))**.7*r*larg*s*.5;P.append((x+math.cos(a)*r*t-math.sin(a)*e,y+(math.sin(a)*r*t+math.cos(a)*e)*ec))
        d.polygon(P,fill=co(cp,.07))
    d.ellipse([x-r*rc,y-r*rc*ec,x+r*rc,y+r*rc*ec],fill=co(cc));d.ellipse([x-r*rc*.55,y-r*rc*ec*.75,x+r*rc*.35,y+r*rc*ec*.1],fill=tuple(min(255,int(v*1.2+14)) for v in cc)+(255,))
def bouquet(n,H,cp,cc,np_,r,h2=None,larg=.30,rc=.27):
    im,d=pl();brins(d,30,H*.55);F=[]
    for k in range(n):
        x=random.uniform(.14,.86)*S;h=random.uniform(.55,1)*H;xt=x+random.uniform(-70,70);tige(d,x,S,xt,S-h,7,V,random.uniform(-26,26))
        for j in range(4):
            t=random.uniform(.1,.7);feuille(d,x+(xt-x)*t,S-h*t,-math.pi/2+random.choice((-1,1))*random.uniform(.5,1.1),random.uniform(40,90),9,V)
        F.append((S-h,xt))
    for y,x in sorted(F):fleur(d,x,y,r*random.uniform(.8,1.15),np_,cp if not isinstance(cp,list) else random.choice(cp),cc,random.uniform(.55,.95),larg,rc)
    return im
def iris():
    im,d=pl()
    for k in range(26):
        x=random.uniform(.2,.8)*S;feuille(d,x,S,-math.pi/2+random.uniform(-.30,.30),random.uniform(520,860),17,(82,122,58))
    for k in range(6):
        x=S*(.24+.52*k/5);H=random.uniform(640,900);xt=x+random.uniform(-50,50);tige(d,x,S,xt,S-H,11,V)
        for a in(.5,2.64,1.57):
            feuille(d,xt,S-H,a,86,40,(86,72,172));feuille(d,xt,S-H,a,42,15,(236,206,96),False)
        for a in(-1.0,-1.57,-2.14):feuille(d,xt,S-H,a,70,20,(112,92,196))
    return im
def quenouilles(sec=False):
    im,d=pl()
    for k in range(34):
        x=random.uniform(.12,.88)*S;feuille(d,x,S,-math.pi/2+random.uniform(-.26,.26),random.uniform(560,980),12,random.choice(((176,150,102),(196,172,124),(150,124,82)) if sec else ((96,128,56),(120,138,66),(76,110,48))))
    for k in range(7):
        x=S*(.16+.68*k/6)+random.uniform(-24,24);H=random.uniform(760,980);xt=x+random.uniform(-36,36);tige(d,x,S,xt,S-H,9,(168,142,96) if sec else (116,128,62));y=S-H+70
        d.line([(xt,y-66),(xt,y)],fill=co((168,142,84)),width=8);d.rounded_rectangle([xt-20,y,xt+20,y+168],19,fill=co((92,58,32)));d.rounded_rectangle([xt-15,y+8,xt-4,y+158],6,fill=co((128,86,50)))
    return im
def verge():
    im,d=pl();brins(d,18,360)
    for k in range(9):
        x=S*(.12+.76*k/8)+random.uniform(-20,20);H=random.uniform(620,940);xt=x+random.uniform(-70,70);tige(d,x,S,xt,S-H,10,V,random.uniform(-20,20))
        for j in range(12):t=random.uniform(.08,.62);feuille(d,x+(xt-x)*t,S-H*t,-math.pi/2+random.choice((-1,1))*random.uniform(.5,1.2),random.uniform(60,110),10,V)
        for j in range(11):
            t=j/10;y=S-H+t*H*.30;xx=xt+(x-xt)*t*.3;L=20+t*110
            for s in(-1,1):
                for q in range(int(6+t*16)):
                    u=random.random();X=xx+s*L*u;Y=y-math.sin(u*2.2)*30+random.uniform(-9,9)+u*u*22;r=random.uniform(5,10);d.ellipse([X-r,Y-r,X+r,Y+r],fill=co((222,176,36),.15))
    return im
def tomates():
    im,d=pl()
    for k in range(3):
        x=S*(.22+.28*k);d.line([(x,S),(x,60)],fill=co((150,118,76)),width=16)
        for j in range(74):
            t=random.random();y=S-t*900-20;feuille(d,x+random.uniform(-40,40),y,random.uniform(0,6.28),random.uniform(60,120)*(1-t*.35),24,random.choice((V,VF,(86,124,48))))
        for j in range(13):
            y=S-random.uniform(60,760);X=x+random.uniform(-86,86);r=random.uniform(24,36);c=random.choice(((196,34,24),(206,46,26),(186,30,24),(222,112,34),(120,150,60)));d.ellipse([X-r,y-r*.92,X+r,y+r*.92],fill=co(c));d.ellipse([X-r*.5,y-r*.6,X-r*.05,y-r*.2],fill=tuple(min(255,int(v*1.2+50)) for v in c)+(255,));feuille(d,X,y-r*.8,-.4,20,7,VF,False);feuille(d,X,y-r*.8,-2.7,20,7,VF,False)
    return im
def mais(sec=False):
    im,d=pl();c=(176,148,88) if sec else V;c2=(150,122,70) if sec else (92,132,46)
    for k in range(5):
        x=S*(.14+.18*k)+random.uniform(-14,14);H=random.uniform(820,980);tige(d,x,S,x,S-H,22,c2)
        for j in range(10):
            t=.1+j*.08;s=1 if j%2 else -1;y=S-H*t;P=[]
            for q in range(13):u=q/12;P.append((x+s*u*210,y-math.sin(u*2.5)*130+u*u*70))
            for a,b,u in zip(P,P[1:],range(12)):d.line([a,b],fill=co(random.choice((c,c2))),width=int(30*math.sin(math.pi*(u+1.6)/14)+4))
        for j in range(2):y=S-H*(.42+.12*j);s=1 if j else -1;d.ellipse([x+s*14-22,y-74,x+s*14+22,y+44],fill=co((158,170,84) if not sec else (196,170,104)));d.line([(x+s*14,y-74),(x+s*30,y-112)],fill=co((126,72,34)),width=12)
        for j in range(9):d.line([(x,S-H),(x+random.uniform(-60,60),S-H-random.uniform(10,40))],fill=co((196,170,96)),width=6)
    return im
def choux():
    im,d=pl()
    for x,r,c in((210,150,(122,158,112)),(540,168,(150,186,86)),(850,146,(106,60,92))):
        y=S-r*.72
        for k in range(26):
            a=random.uniform(math.pi*.95,math.pi*2.05);l=r*random.uniform(.8,1.25);feuille(d,x,y+30,a,l,r*.36,tuple(int(v*random.uniform(.72,1.0)) for v in c))
        for q in range(7,0,-1):rr=r*.62*q/7;e=random.uniform(-6,6);d.ellipse([x-rr+e,y-rr*.95,x+rr+e,y+rr*.85],fill=co(tuple(min(255,int(v*(1.22-.05*q))) for v in c),.03))
    return im
def carottes():
    im,d=pl()
    for k in range(9):
        x=S*(.08+.105*k)
        for j in range(13):
            a=-math.pi/2+random.uniform(-.65,.65);l=random.uniform(240,460);X,Y=x+math.cos(a)*l,S+math.sin(a)*l;d.line([(x,S),(X,Y)],fill=co((98,140,54)),width=6)
            for q in range(16):t=random.uniform(.3,1);u=a+random.choice((-1,1))*random.uniform(.6,1.2);px,py=x+math.cos(a)*l*t,S+math.sin(a)*l*t;d.line([(px,py),(px+math.cos(u)*44,py+math.sin(u)*44)],fill=co((86,132,46)),width=6)
        d.ellipse([x-16,S-24,x+16,S+20],fill=co((222,112,30)))
    return im
def haricots():
    im,d=pl()
    for k in range(3):
        cx=S*(.2+.3*k)
        for s in(-1,0,1):d.line([(cx+s*96,S),(cx+s*10,40)],fill=co((158,128,84)),width=13)
        for j in range(120):t=random.random()**.85;w=100*(1-t)+18;feuille(d,cx+random.uniform(-w,w),S-t*930,random.uniform(0,6.28),random.uniform(44,74),24,random.choice((V,(92,136,52),VF)))
        for j in range(16):t=random.random();X=cx+random.uniform(-80,80)*(1-t);Y=S-t*820-30;d.line([(X,Y),(X+random.uniform(-9,9),Y+78)],fill=co((132,166,74)),width=11)
    return im
def massif():
    im,d=pl()
    for j in range(150):feuille(d,random.uniform(.03,.97)*S,S-random.uniform(0,300),random.uniform(-2.8,-.3),random.uniform(60,110),28,random.choice((V,VF,(96,138,58))))
    F=[(S-random.uniform(180,440),random.uniform(.05,.95)*S) for _ in range(46)]
    for y,x in sorted(F):fleur(d,x,y,random.uniform(40,56),5,random.choice(((206,36,44),(222,60,110),(236,232,236),(120,60,168),(240,150,40))),(240,206,90),random.uniform(.6,.95),.95,.16)
    return im
def houx():
    im,d=pl()
    def br(x,y,a,l,w):
        if w<4:return
        X,Y=x+math.cos(a)*l,y+math.sin(a)*l;d.line([(x,y),(X,Y)],fill=co((92,80,72)),width=int(w))
        for q in range(int(l/20)):
            if w<15:t=random.random();px,py=x+(X-x)*t+random.uniform(-12,12),y+(Y-y)*t+random.uniform(-12,12);r=random.uniform(9,14);c=co((150,34,30));d.ellipse([px-r,py-r,px+r,py+r],fill=c);d.ellipse([px-r*.5,py-r*.6,px,py-r*.1],fill=(206,96,84,255))
        for s in range(3 if w>14 else 2):br(X,Y,a+random.uniform(-.62,.62),l*random.uniform(.66,.9),w*.66)
    for k in range(10):br(S*.5+random.uniform(-60,60),S,-math.pi/2+(k-4.5)*.115+random.uniform(-.05,.05),random.uniform(160,196),19)
    return im
def soleils():
    im,d=pl()
    for k in range(4):
        x=S*(.16+.225*k)+random.uniform(-10,10);H=random.uniform(700,880);xt=x+random.uniform(-26,26);tige(d,x,S,xt,S-H,19,V)
        for j in range(9):t=random.uniform(.12,.85);s=random.choice((-1,1));feuille(d,x+(xt-x)*t,S-H*t,(-.35 if s>0 else math.pi+.35),random.uniform(100,150),46,V)
        fleur(d,xt,S-H,116,21,(238,178,28),(84,52,26),.92,.30,.44)
    return im
def citrouilles():
    im,d=pl()
    for j in range(60):feuille(d,random.uniform(.05,.95)*S,S-random.uniform(0,230),random.uniform(-2.9,-.2),random.uniform(90,140),56,random.choice((V,(120,132,58),(146,132,60))))
    return im
random.seed(11);np.random.seed(3)
T=[lupin([(112,88,168),(136,108,184),(94,80,156)]),lupin([(206,108,152),(224,146,178),(188,88,132)]),lupin([(236,230,238),(120,140,214),(206,206,232)]),bouquet(24,720,(246,246,240),(232,184,42),17,60),iris(),quenouilles(),verge(),bouquet(26,620,[(232,112,30),(178,58,120),(232,170,40)],(246,196,70),14,44,larg=.44,rc=.2),tomates(),mais(),choux(),carottes(),haricots(),massif(),houx(),soleils()]
def planche(T,f):
    A=Image.new('RGBA',(1024,1024),(0,0,0,0))
    for i,im in enumerate(T):
        # une ombre douce vers le bas pis dans le creux, pour que ce soit pas plat
        a=np.array(im).astype(float);bd=np.minimum(np.arange(S),np.arange(S)[::-1])[None,:]/70.+(np.array(Image.fromarray((np.random.rand(26,26)*255).astype('u1')).resize((S,S),Image.BICUBIC)).astype(float)/255-.5)*1.3;a[...,3]*=np.clip((bd-.12)*9,0,1);m=a[...,3]/255;fl=np.array(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.GaussianBlur(26))).astype(float)/255;yy=np.linspace(0,1,S)[:,None];a[...,:3]*=(1.06-.42*fl**2*(.35+.65*yy))[...,None];im=Image.fromarray(np.clip(a,0,255).astype('u1'),'RGBA')
        # la couleur bave sous le bord transparent (pas de liseré noir)
        s=im.resize((248,248),Image.LANCZOS);b=np.array(s).astype(float);k=b[...,3:]/255;rgb=b[...,:3]*k
        for r in(1,2,4,8,16):
            q=np.stack([np.array(Image.fromarray(rgb[...,c].clip(0,255).astype('u1')).filter(ImageFilter.GaussianBlur(r))) for c in range(3)],-1).astype(float);w=np.array(Image.fromarray((k[...,0]*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(float)[...,None]/255
            u=k<.02 if r==1 else (b[...,:3].sum(-1,keepdims=True)<9)&(k<.02);b[...,:3]=np.where(u&(w>.01),q/np.maximum(w,.01),b[...,:3])
        A.paste(Image.fromarray(b.clip(0,255).astype('u1'),'RGBA'),(i%4*256+4,i//4*256+8))
    A.save(f,quality=88,exact=True);return A
A=planche(T,'/home/claude/drift/jeu-essai/m/arbres/fleurs.webp');T[9]=mais(True);T[8]=citrouilles();planche(T,'/home/claude/drift/jeu-essai/m/arbres/fleurs_3.webp');T[5]=quenouilles(True);planche(T,'/home/claude/drift/jeu-essai/m/arbres/fleurs_0.webp')
W=Image.new('RGB',(1024,1024),(150,170,190));W.paste(A,(0,0),A);C=Image.new('RGB',(1024,256),(150,170,190));B=Image.open('/home/claude/drift/jeu-essai/m/arbres/fleurs_3.webp').convert('RGBA').crop((0,512,1024,768));C.paste(B,(0,0),B);O=Image.new('RGB',(1024,1280));O.paste(W,(0,0));O.paste(C,(0,1024));O.save('/tmp/fleurs.jpg',quality=90)
