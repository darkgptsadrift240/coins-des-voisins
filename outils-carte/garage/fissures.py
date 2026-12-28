# les craques de l’asphalte, fait maison : R = craques ouvertes, V = goudron, B = rapiéçages. 9,2 m × 32 m, se répète en long.
import numpy as np,cv2
rng=np.random.default_rng(11);W,H=1024,4096;PX=W/9.2;PY=H/32
R=np.zeros((H*3,W),np.uint8);G=R.copy();B=R.copy()
def trait(I,P,l,v):
    P=np.array(P,float);q=np.stack([P[:,0]*PX,P[:,1]*PY+H],1)
    for a,b in zip(q[:-1],q[1:]): cv2.line(I,tuple(int(x*16) for x in a),tuple(int(x*16) for x in b),int(v),max(1,int(round(l*rng.uniform(.75,1.3)))),cv2.LINE_AA,4)
def marche(x,y,a,L,pas=.11,f=.33,rap=.04):
    P=[(x,y)];d=a;n=int(L/pas)
    for i in range(n):
        d+=rng.normal(0,f)-(d-a)*.22;x+=np.sin(d)*pas;y+=np.cos(d)*pas;P.append((x,y))
    return P
def fend(x,y,a,L,br=2):
    P=marche(x,y,a,L);n=len(P);k=max(2,n//3)
    trait(R,P[:k],2,120);trait(R,P[k:2*k+1],3,215);trait(R,P[2*k:],2,110)
    for _ in range(br):
        i=rng.integers(n//5,n-2);trait(R,marche(*P[i],a+rng.choice([-1,1])*rng.uniform(.5,1.1),rng.uniform(.3,.9)),2,rng.uniform(80,150))
def goudron(x,y,a,L):
    P=marche(x,y,a,L,.2,.2);trait(G,P,6,225);trait(R,P,2,60)
# le joint du milieu, à côté de la ligne ; sur les bords, les joints des voies
y=0;x=4.72
P=[(x+.018*np.sin(i*.9)+rng.normal(0,.006),i*.16) for i in range(201)];P[-1]=(P[0][0],32.0)
for i in range(0,200,8):
    if rng.random()<.62: trait(R,P[i:i+9],2,rng.uniform(70,160))
# en travers : le gel, une aux 7-9 m, ondulée, la moitié goudronnées
for y0,g in((3.1,0),(10.7,1),(18.2,0),(26.9,1)):
    P=marche(-.1,y0,np.pi/2,9.5,.12,.30);
    if g: trait(G,P,6,220);trait(R,P,2,50)
    else:
        k=int(len(P)*rng.uniform(.45,.62));trait(R,P[:k],3,205);trait(R,P[k-1:],2,120)
        for _ in range(3):
            i=rng.integers(3,len(P)-3);trait(R,marche(*P[i],rng.choice([0,np.pi])+rng.normal(0,.4),rng.uniform(.3,1.1)),2,110)
# en long, dans les traces de roues
for x0,y0,L in((1.55,5.2,3.4),(7.75,13.2,4.2),(3.15,20.8,2.6),(6.1,28.6,2.6),(8.5,1.2,2.2)): fend(x0,y0,rng.normal(0,.06),L)
for x0,y0,L in((2.9,12.6,3.6),(6.35,21.8,4.4),(.7,29,2.3)): goudron(x0,y0,rng.normal(0,.07),L)
# peau d’alligator : des petites mailles, juste trois places
def alli(cx,cy,rx,ry,n):
    p=np.stack([cx+rng.normal(0,rx*.5,n),cy+rng.normal(0,ry*.5,n)],1);s=cv2.Subdiv2D((-3000,-3000,9000,20000))
    for a in p: s.insert((float(a[0]*PX),float(a[1]*PY+H)))
    F,C=s.getVoronoiFacetList([])
    for f,c in zip(F,C):
        d=((c[0]/PX-cx)/rx)**2+(((c[1]-H)/PY-cy)/ry)**2
        if d>1 or np.ptp(f[:,0])>.42*PX or np.ptp(f[:,1])>.42*PY: continue
        cv2.polylines(R,[np.round(f*16).astype(np.int32)],True,int(190*(1-.55*d)),2,cv2.LINE_AA,4)
alli(1.5,15.2,.42,1.3,64);alli(7.7,24.2,.40,1.1,56);alli(7.6,8.3,.32,.8,40)
# rapiéçages : coupés à la scie, un joint de goudron mince autour
def piece(x,y,w,l,v):
    q=np.array([(x,y),(x+w,y),(x+w,y+l),(x,y+l)],float)+rng.normal(0,.015,(4,2));z=np.round(np.stack([q[:,0]*PX,q[:,1]*PY+H],1)*16).astype(np.int32);cv2.fillPoly(B,[z],int(v),cv2.LINE_AA,4);cv2.polylines(G,[z],True,170,4,cv2.LINE_AA,4)
    m=np.zeros_like(R);cv2.fillPoly(m,[z],255,cv2.LINE_AA,4);R[m>128]=R[m>128]//5
piece(5.6,16.4,1.5,2.6,250);piece(1.0,22.6,1.15,1.9,165)
I=np.stack([B,G,R],2);J=np.maximum(np.maximum(I[:H],I[H:2*H]),I[2*H:])
J=cv2.resize(J,(1024,2048),interpolation=cv2.INTER_AREA);J[:,:,1]=np.maximum(J[:,:,1],0)
cv2.imwrite('/tmp/im/fiss.png',J);from PIL import Image
Image.fromarray(J[:,:,::-1]).save('/home/claude/drift/jeu-essai/m/sol/fissures.webp',quality=72,method=6)
import os;print(os.path.getsize('/home/claude/drift/jeu-essai/m/sol/fissures.webp'))
