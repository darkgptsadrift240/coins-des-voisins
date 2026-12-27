# les ruisseaux : suivis dans le vrai creux (lidar), une pente qui descend toujours, le terrain creusé, pis les ponts là où une rue ou un sentier passe
import json,math,numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
OUT='/home/claude/drift/jeu-essai/q/';B=json.load(open('brut.json'));C=json.load(open('carte2.base.json'));Z=np.load('relief.npz')
X0,Z0,PAS=-4200,-12900,8;H=Z['H'].copy();K=Z['creux'].copy();W=Z['W'];dW=Z['dW'];bord=Z['bord'];NZ,NX=H.shape
# --- les retouches de Fred : la p'tite rue privée en bas de la côte du Carrefour, pis le bout de la rue sur le cap de roche
for q in C['rues']:
    if q['n']=='Rue du Carrefour' and q['p'][-1]==[1313,-298]:q['p'][-1]=[1288,-345]
C['rues'].append({'n':'Rue du Carrefour','g':'service','p':[[966,-848],[846,-700],[738,-535],[606,-436],[430,-388],[262,-392]]})
L5=np.load('mnt5.npy');L5=np.where(np.isnan(L5),np.nan,L5)
lire=lambda G,x,z,p,o=1:nd.map_coordinates(G,[(np.asarray(z)-Z0)/p,(np.asarray(x)-X0)/p],order=o,mode='nearest')
# un trou sous la rue, c'est juste quand la rue traverse l'eau pour vrai
D8=nd.map_coordinates(dW,np.meshgrid((np.arange(NZ)*PAS-2)/4,(np.arange(NX)*PAS-2)/4,indexing='ij'),order=1,mode='nearest');vraiP=np.zeros(H.shape,bool);B8=np.zeros(H.shape,bool)
for q in C['rues']+C['sentiers']:
    p=[(a/10,b/10) for a,b in q['p']];ech=[]
    for a,b in zip(p,p[1:]):
        n=max(1,int(math.dist(a,b)/3));ech+=[(a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n) for t in range(n)]
    ech.append(p[-1]);e=np.array(ech);w_=nd.map_coordinates(dW,[(e[:,1]-Z0-2)/4,(e[:,0]-X0-2)/4],order=1,mode='nearest')<1.5
    for i in np.nonzero(w_)[0]:
        # de l'eau, pis de la terre des deux bords plus loin sur la même rue
        if (~w_[:i]).any() and (~w_[i+1:]).any():
            j=int(round((e[i][1]-Z0)/PAS));k_=int(round((e[i][0]-X0)/PAS));vraiP[max(0,j-4):j+5,max(0,k_-4):k_+5]=True
faux=(K>.3)&~vraiP;print('faux trous sous des bouts de rue',int(faux.sum()),'vrais',int(((K>.3)&vraiP).sum()));eau8=D8<=4.8
H=np.where(faux&eau8,H-K,H);K=np.where(faux,0,K)
L5f=np.where(np.isnan(L5),0,L5);ok5=(~np.isnan(L5)).astype('f4')
def sol(x,z):
    o=lire(ok5,x,z,5);a=lire(L5f,x,z,5);b=lire(H,x,z,8);return np.where(o>.98,a,b)
eauD=lambda x,z:lire(dW,np.asarray(x)-2,np.asarray(z)-2,4) # distance à l'eau (m), 0 = dedans
def larg(n,g):
    if n=='Rivière Richelieu':return 2.5
    if n in("Rivière de l'Île",'Rivière des Hurons'):return 3.4
    if n in('Rivière aux Pins','Rivière Ferrée','Rivière Turgeon'):return 2.7
    if n=='Ruisseau Euclide':return 1.75
    if n:return 1.15
    return 1.5 if g=='river' else .85
# recoller les bouts du même cours
T=[]
for r in B['ruisseaux']:
    if r['n']=='Rivière Montmorency':continue
    T.append(dict(n=r['n'],g=r['g'],p=[tuple(q) for q in r['p']]))
i=0
while i<len(T):
    j=0
    while j<len(T):
        if i!=j and T[i]['n']==T[j]['n'] and T[i]['g']==T[j]['g'] and math.dist(T[i]['p'][-1],T[j]['p'][0])<.6:
            T[i]['p']+=T[j]['p'][1:];T.pop(j);i-=j<i;j=0;continue
        j+=1
    i+=1
def lisser(P):
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(d)>.3];P=P[k];d=d[k]
    if len(P)<2:return None
    # Catmull-Rom aux 3 m
    out=[]
    for a in range(len(P)-1):
        p0=P[max(0,a-1)];p1=P[a];p2=P[a+1];p3=P[min(len(P)-1,a+2)];n=max(1,int(round(math.dist(p1,p2)/3)))
        for q in range(n):
            t=q/n;out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    out.append(P[-1]);return np.array(out)
def caler(P,w):
    # programmation dynamique : l'écart de côté qui suit le fond du vallon, sans zigzag
    n=len(P)
    if n<4:return P
    t=np.gradient(P,axis=0);t/=np.maximum(np.hypot(t[:,0],t[:,1]),1e-6)[:,None];N=np.c_[-t[:,1],t[:,0]];O=np.arange(-7,7.1,1.)
    x=P[:,0][:,None]+N[:,0][:,None]*O;z=P[:,1][:,None]+N[:,1][:,None]*O;h=sol(x.ravel(),z.ravel()).reshape(n,-1);h=h-h.min(1,keepdims=True);c=h*1.6+np.abs(O)*.035;c[0]+=np.abs(O)*9;c[-1]+=np.abs(O)*9
    D=c[0];R=np.zeros((n,len(O)),int);pen=(O[:,None]-O[None])**2*.35
    for i in range(1,n):
        q=D[None]+pen;R[i]=q.argmin(1);D=q.min(1)+c[i]
    k=int(D.argmin());o=np.zeros(n)
    for i in range(n-1,-1,-1):o[i]=O[k];k=R[i][k]
    o=nd.gaussian_filter1d(o,1.6);Q=P+N*o[:,None];Q[1:-1]=.25*Q[:-2]+.5*Q[1:-1]+.25*Q[2:];return Q
import shapely.geometry as sg,shapely
def rond(P,n=2):
    for _ in range(n):P=[q for i in range(len(P)) for q in ((.75*P[i][0]+.25*P[(i+1)%len(P)][0],.75*P[i][1]+.25*P[(i+1)%len(P)][1]),(.25*P[i][0]+.75*P[(i+1)%len(P)][0],.25*P[i][1]+.75*P[(i+1)%len(P)][1]))]
    return P
LAC=rond([(402.4,-2644),(407,-2655),(411.5,-2664),(413,-2673),(402.5,-2681),(392.4,-2677.1),(374.2,-2659.3),(365.2,-2654.3),(351.1,-2647.5),(335,-2600.6),(321,-2566),(309.1,-2507.8),(306.8,-2483.7),(307,-2472),(310.5,-2465.5),(319.9,-2465.6),(329.3,-2470.7),(355,-2486.1),(378.2,-2510),(382.3,-2528),(392.1,-2558.3),(395.9,-2587.7),(396.6,-2604.6),(398.4,-2627.5)]);ILE=rond([(393.2,-2640.5),(389.6,-2622.1),(387,-2613),(386.4,-2601.6),(378.9,-2594.5),(360.7,-2603),(351.5,-2609.5),(356.5,-2617.6),(363.4,-2619.6),(368.5,-2617),(373,-2622),(379.5,-2633.5),(391.3,-2645.8)])
lacP=sg.Polygon(LAC,[ILE]);shapely.prepare(lacP)
def sdLac(x,z):
    p=shapely.points(np.asarray(x,float),np.asarray(z,float));d=shapely.distance(p,lacP.boundary);return np.where(shapely.contains(lacP,p),-d,d)
R_=[]
for r in T:
    w=larg(r['n'],r['g']);P=lisser(r['p'])
    if P is None:continue
    P=caler(P,w);d=eauD(P[:,0],P[:,1]);sl=sdLac(P[:,0],P[:,1]);d=np.where(sl<25,sl,d);
    # dans un lac ou la grosse rivière : pas besoin (on garde 5 m dedans pour que ça se joigne)
    d2=np.where(d>0,d,-1);k=np.ones(len(P),bool);dans=d<=0;prof=nd.distance_transform_edt(np.r_[False,dans,False])[1:-1]*3;k=prof<=6
    i=0
    while i<len(P):
        if not k[i]:i+=1;continue
        j=i
        while j<len(P) and k[j]:j+=1
        if j-i>=4:R_.append(dict(n=r['n'],w=w,P=P[i:j]))
        i=j
print('cours',len(R_),'long',round(sum(np.hypot(*np.diff(r['P'],axis=0).T).sum() for r in R_)/1000,1),'km')
# le niveau : descend toujours (régression monotone)
def mono(y):
    b=[];
    for v in y:
        b.append([v,1])
        while len(b)>1 and b[-2][0]<b[-1][0]:
            a=b.pop();c=b.pop();b.append([(a[0]*a[1]+c[0]*c[1])/(a[1]+c[1]),a[1]+c[1]])
    return np.concatenate([[v]*n for v,n in b])
pts=[];niv=[];hw=[];idx=[]
for a,r in enumerate(R_):
    P=r['P'];h=np.minimum(sol(P[:,0],P[:,1]),lire(H,P[:,0],P[:,1],8));h=nd.gaussian_filter1d(nd.minimum_filter1d(h,5),2);sens=h[:max(2,len(h)//6)].mean()>=h[-max(2,len(h)//6):].mean()
    if not sens:r['P']=P=P[::-1];h=h[::-1]
    m=np.maximum(mono(h),h-1.8);m=nd.gaussian_filter1d(m,3);r['h']=m-(.55 if r['w']<1.6 else .95);pts.append(P);niv.append(r['h']);hw.append(np.full(len(P),r['w']));idx.append(np.full(len(P),a))
pts=np.concatenate(pts);niv=np.concatenate(niv);hw=np.concatenate(hw);arb=cKDTree(pts)
gx,gz=np.meshgrid(np.arange(NX)*PAS+X0,np.arange(NZ)*PAS+Z0);d,i=arb.query(np.c_[gx.ravel(),gz.ravel()],k=4,distance_upper_bound=22);ok=np.isfinite(d);i2=np.where(ok,i,0)
cible=np.where(ok,niv[i2]+.20*np.maximum(0,d-hw[i2]-3.2)+1.5*np.maximum(0,d-hw[i2]-5.8),1e9).min(1).reshape(H.shape);dmin=np.where(ok,d-hw[i2],99).min(1).reshape(H.shape)
dw8=lire(dW,gx.ravel()-2,gz.ravel()-2,4).reshape(H.shape);libre=dw8>4.5
lx,lz=gx.ravel(),gz.ravel();sl=np.full(len(lx),99.);q=(lx>270)&(lx<450)&(lz>-2720)&(lz<-2430);sl[q]=sdLac(lx[q],lz[q]);sl=sl.reshape(H.shape);NLAC=float(np.median((H-K)[sl<-4]));print('niveau du lac',NLAC,'autour',np.round(H[(sl>4)&(sl<12)].min(),1),np.round(np.percentile(H[(sl>4)&(sl<12)],50),1))
libre&=sl>2;Hs=np.where(libre,np.minimum(H-K,cible),H-K);Hs=np.where(sl<=1.,NLAC,np.where(sl<9,np.maximum(NLAC+.12+.05*sl,np.minimum(Hs,NLAC+.25+.22*sl)),Hs));fond=Hs
# ---------- les passages : rues pis sentiers
DEMI={'primary':4.6,'secondary':4.6,'tertiary':4.6,'service':2.3};ponts=[]
def coupe(a,b,c,d):
    r=(b[0]-a[0],b[1]-a[1]);s=(d[0]-c[0],d[1]-c[1]);k=r[0]*s[1]-r[1]*s[0]
    if abs(k)<1e-9:return None
    t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/k;u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/k
    return (a[0]+r[0]*t,a[1]+r[1]*t) if 0<=t<=1 and 0<=u<=1 else None
from collections import defaultdict
G=defaultdict(list)
for a,r in enumerate(R_):
    P=r['P']
    for q in range(len(P)-1):
        for kx in range(int(min(P[q][0],P[q+1][0])//20),int(max(P[q][0],P[q+1][0])//20)+1):
            for kz in range(int(min(P[q][1],P[q+1][1])//20),int(max(P[q][1],P[q+1][1])//20)+1):G[kx,kz].append((a,q))
def passages(L,typ):
    for r in L:
        p=[(q[0]/10,q[1]/10) for q in r['p']]
        for a,b in zip(p,p[1:]):
            n=max(1,int(math.dist(a,b)//15)+1)
            for t in range(n):
                A=(a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n);D=(a[0]+(b[0]-a[0])*(t+1)/n,a[1]+(b[1]-a[1])*(t+1)/n);vu=set()
                for kx in range(int(min(A[0],D[0])//20),int(max(A[0],D[0])//20)+1):
                    for kz in range(int(min(A[1],D[1])//20),int(max(A[1],D[1])//20)+1):vu|=set(G.get((kx,kz),[]))
                for s,q in vu:
                    P=R_[s]['P'];c=coupe(A,D,P[q],P[q+1])
                    if not c:continue
                    e=[o for o in ponts if math.dist(o['c'],c)<(9 if o['t']==typ else 5)]
                    if e:continue
                    i0,i1=max(0,q-2),min(len(P)-1,q+3);v=P[i1]-P[i0];ponts.append(dict(t=typ,c=c,r=math.atan2(b[0]-a[0],b[1]-a[1]),s=math.atan2(v[0],v[1]),w=R_[s]['w'],hw=(DEMI.get(r['g'],3.4) if typ=='rue' else 1.0),n=r['n'],g=r['g'],niv=float(R_[s]['h'][q])))
passages(C['rues'],'rue');passages(C['sentiers'],'pied')
from collections import Counter
print('passages',Counter((o['t'],o['w']>1.6) for o in ponts))
def longue(a,b,L=None):
    ponts.append(dict(t='pied',c=((a[0]+b[0])/2,(a[1]+b[1])/2),r=math.atan2(b[0]-a[0],b[1]-a[1]),s=0,w=2.5,hw=1.,n='parc',g='footway',niv=NLAC-.2,L=L or math.dist(a,b)))
ponts=[o for o in ponts if not(o['t']=='pied' and 290<o['c'][0]<420 and -2700<o['c'][1]<-2440)]
longue((330,-2459.8),(301.5,-2466.9));longue((372,-2664.4),(389.5,-2643.6));longue((391.2,-2641.0),(404.6,-2629.6))
# on garde la hauteur de marche sur les ponts, le trou reste en dessous
Hf=Hs.copy();Kf=np.zeros_like(H)
rue=bord<6.3;Hf=np.where(rue,H,Hf) # les rues restent où elles sont
for o in ponts:
    L_=o.get('L');x,z=o['c'];gros=o['w']>1.6;R=11 if o['t']=='rue' else 8.5
    if o['t']=='rue' and not gros:continue
    q=np.hypot(gx-x,gz-z)<R
    if L_:
        ux,uz=math.sin(o['r']),math.cos(o['r']);t_=np.clip((gx-x)*ux+(gz-z)*uz,-L_/2,L_/2);q=np.hypot(gx-x-t_*ux,gz-z-t_*uz)<7.5
    h0=float(lire(H,[x],[z],8)[0]);
    if L_:h0=NLAC+.75
    elif o['t']=='pied':h0=max(h0,o['niv']+.9);Hf[q]=np.maximum(Hf[q],np.minimum(H[q],h0+.4));Hf[q]=np.maximum(Hf[q],h0-.05)
    o['h']=h0
Hf=np.maximum(Hf,H-4.5);fond=np.maximum(fond,H-K-4.5);Kf=np.clip(Hf-fond,0,25.4);pres=np.zeros(H.shape,bool)
for o in ponts:
    if o['t']=='rue' and o['w']<1.6:continue
    if o.get('L'):
        ux,uz=math.sin(o['r']),math.cos(o['r']);t_=np.clip((gx-o['c'][0])*ux+(gz-o['c'][1])*uz,-o['L']/2,o['L']/2);pres|=np.hypot(gx-o['c'][0]-t_*ux,gz-o['c'][1]-t_*uz)<9;continue
    pres|=np.hypot(gx-o['c'][0],gz-o['c'][1])<(o['hw']+o['w']+9)
Kf=np.where(pres,Kf,0);Kf=np.maximum(Kf,K);Kf=np.where(rue&~pres,K,Kf)
dd=H-Hf;jj=np.unravel_index(dd.argsort(axis=None)[-3:],dd.shape);print('pire',[(int(a)*8+X0,int(b)*8+Z0) for a,b in zip(jj[1],jj[0])],np.percentile(dd[dd>.2],[50,90,99]).round(1));print('creusé',int((H-Hf>.2).sum()),'max',(H-Hf).max().round(1),'creux',Kf.max().round(1))
u=np.round((Hf-150)*20).astype('u2');im=np.zeros((NZ,NX,3),'u1');im[...,0]=u>>8;im[...,1]=u&255;im[...,2]=np.round(Kf*10);Image.fromarray(im).save(OUT+'relief.png')
tuyaux=[];sort=[]
for a,r in enumerate(R_):
    P=r['P'];garde=np.ones(len(P),bool)
    if r['w']<1.6:
        for o in ponts:
            if o['t']!='rue':continue
            d=np.hypot(P[:,0]-o['c'][0],P[:,1]-o['c'][1])
            if d.min()>2.5:continue
            n=(math.cos(o['r']),-math.sin(o['r']));e=(P[:,0]-o['c'][0])*n[0]+(P[:,1]-o['c'][1])*n[1];q=(np.abs(e)<o['hw']+4.4)&(d<22);garde&=~q;o['ok']=True
    k=0
    while k<len(P):
        if not garde[k]:k+=1;continue
        m=k
        while m<len(P) and garde[m]:m+=1
        if m-k>=3:
            sort.append({'n':r['n'],'w':r['w'],'p':[[round(x*10),round(z*10)] for x,z in P[k:m]]})
            for bout,voisin in ((k,k+1),(m-1,m-2)):
                if (bout==0 and k==0) or (bout==len(P)-1):continue
                v=P[voisin]-P[bout];tuyaux.append(['t',round(P[bout][0],1),round(P[bout][1],1),round(math.atan2(v[0],v[1]),3),r['w']])
        k=m
C['ruisseaux']=sort
C['ponts']=[[o['t'][0],round(o['c'][0],1),round(o['c'][1],1),round(o['r'],3),round(o['s'],3),o['w'],o['hw'],round(o.get('L',0),1),round(max(.4,o.get('h',0)-o['niv']),1)] for o in ponts if o['t']=='pied' or o['w']>1.6]+tuyaux
C['lacs']=[[[[round(a*10),round(b*10)] for a,b in LAC],[[round(a*10),round(b*10)] for a,b in ILE]]]
print('sortie',len(sort),'cours',len(C['ponts']),'ponts et tuyaux',len(tuyaux))
t=json.dumps(C,separators=(',',':'),ensure_ascii=False);open(OUT+'carte2.json','w').write(t);print('carte2',len(t)//1024,'Ko')
print([ (o['t'],o['n'],[round(v) for v in o['c']],o['w'],round(o.get('h',0)-o['niv'],1)) for o in ponts if math.hypot(o['c'][0]-400,o['c'][1]+2750)<420])
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
fig,ax=plt.subplots(1,2,figsize=(20,11))
for a,(x1,x2,z1,z2) in zip(ax,((200,620,-3150,-2350),(-1500,1500,-4200,1500))):
    G_=(Hf-Kf);a.imshow(np.clip(128+(np.gradient(G_)[0]-np.gradient(G_)[1])*22,0,255),cmap='gray',extent=(X0-4,X0+NX*8-4,Z0+NZ*8-4,Z0-4));
    for r in C['rues']:a.plot([q[0]/10 for q in r['p']],[q[1]/10 for q in r['p']],'y',lw=1.2)
    for r in C['sentiers']:a.plot([q[0]/10 for q in r['p']],[q[1]/10 for q in r['p']],'g:',lw=1)
    for e in C['eau']:a.fill([q[0]/10 for q in e],[q[1]/10 for q in e],'#58a')
    for r in R_:a.plot(r['P'][:,0],r['P'][:,1],'c',lw=1.6 if r['w']<2 else 2.6)
    a.plot([o['c'][0] for o in ponts],[o['c'][1] for o in ponts],'r.');a.set_xlim(x1,x2);a.set_ylim(z2,z1)
plt.tight_layout();plt.savefig('/tmp/ruis.jpg',dpi=70)
