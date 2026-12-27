# Les maisons qui manquent : chaque unité de l'inventaire public qui a un bâtiment mais pas de maison sur la carte.
# Placement vraisemblable face à la vraie rue (vraie année, vraie grandeur) ; façades inventées. Part toujours de avant_ajout/.
import numpy as np,json,math,random
from collections import Counter,defaultdict
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from PIL import Image
import shapely
from shapely.geometry import LineString,Point,Polygon,box
from shapely.strtree import STRtree
from shapely import affinity
AV='avant_ajout/';OUT='/home/claude/drift/jeu-essai/q/';C=json.load(open(AV+'carte2.json'));U=np.load('role.npz')['U'];rnd=random.Random(12)
X0,Z0,PAS=-4200,-12900,8;DEMI={'secondary':4.0,'tertiary':3.7,'residential':3.3,'unclassified':3.2,'service':2.4}
demi=lambda g:DEMI.get(g,3.1)
RL=[(LineString([(a/10,b/10) for a,b in r['p']]),r) for r in C['rues'] if len(r['p'])>1];TR=STRtree([a for a,_ in RL])
vraies=[(a,r) for a,r in RL if r['g']!='service'];TV=STRtree([a for a,_ in vraies])
rect=lambda x,z,w,d,t:Polygon([(x+u*w/2*math.cos(t)+v*d/2*math.sin(t),z-u*w/2*math.sin(t)+v*d/2*math.cos(t)) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))])
VM=[m for m in C['maisons']];VR=[rect(m[0]/10,m[1]/10,m[2]/10,m[3]/10,math.radians(m[4])) for m in VM];MA=[i for i,m in enumerate(VM) if m[5]==2];xy=np.array([[VM[i][0]/10,VM[i][1]/10] for i in MA])
R=U[(U[:,6]>1700)&np.isin(U[:,2],[1000,1100,1211,1212,1923])];R=R[np.hypot(R[:,0],R[:,1])>140]
T=cKDTree(xy);dd,ii=T.query(R[:,:2],k=6,distance_upper_bound=110);P=sorted((dd[a,b],a,ii[a,b]) for a in range(len(R)) for b in range(6) if np.isfinite(dd[a,b]));pu={};pm={}
for q,a,b in P:
    if a in pu or b in pm:continue
    pu[a]=b;pm[b]=a
# un jumelé vu du ciel, c'est une seule bâtisse pour deux adresses
reste=[];deja=0
for a in range(len(R)):
    if a in pu:continue
    r=R[a];ju=2<=r[8]<=4;p=Point(r[0],r[1]);ok=True
    for j in T.query_ball_point(r[:2],26):
        m=VM[MA[j]]
        if ju and m[2]/10>=11.5 and VR[MA[j]].distance(p)<11 or VR[MA[j]].distance(p)<(1 if ju else 3.5):ok=False;break
    if ok:reste.append(a)
    else:deja+=1
print('à placer',len(reste),'déjà là (jumelés)',deja)
def rue(x,z,mx=1e9):
    p=Point(x,z);i=TV.nearest(p);L,r=vraies[i];s=L.project(p);q=L.interpolate(s);e=min(1.5,L.length/2);a=L.interpolate(max(0,s-e));b=L.interpolate(min(L.length,s+e));tx,tz=b.x-a.x,b.y-a.y;n=math.hypot(tx,tz) or 1;nx,nz=-tz/n,tx/n
    if (x-q.x)*nx+(z-q.y)*nz<0:nx,nz=-nx,-nz
    return q.x,q.y,nx,nz,math.dist((x,z),(q.x,q.y)),demi(r['g']),r,L,s
# les jumelés deux par deux, le long de la même rue
G=[];libre=set(reste);JU=[a for a in reste if 2<=R[a,8]<=4]
kj=cKDTree(R[JU,:2]) if JU else None;paires=[]
if JU:
    pr=sorted((math.dist(R[JU[i],:2],R[JU[j],:2]),JU[i],JU[j]) for i,j in kj.query_pairs(19))
    for d,a,b in pr:
        if a in libre and b in libre and d>3 and rue(*R[a,:2])[6] is rue(*R[b,:2])[6]:libre-={a,b};paires.append((a,b))
for a,b in paires:G.append(dict(x=(R[a,0]+R[b,0])/2,z=(R[a,1]+R[b,1])/2,front=R[a,3]+R[b,3],aire=R[a,4]+R[b,4],et=max(R[a,5],R[b,5]),an=R[a,6],pl=(R[a,7]+R[b,7]),lien=2,genre=R[a,9]))
for a in libre:
    r=R[a];G.append(dict(x=r[0],z=r[1],front=r[3],aire=r[4],et=r[5],an=r[6],pl=r[7],lien=1 if r[8] not in(3,4) else 1,genre=r[9]))
print('bâtisses',len(G),'dont jumelés',len(paires))
# ce qu'il faut éviter
IM=np.array(Image.open(AV+'relief.png'));NZ,NX=IM.shape[:2];H=(IM[...,0].astype(int)*256+IM[...,1])/20.+150;NA=np.array(Image.open(AV+'nature.png'))
eau=nd.map_coordinates;lit=lambda ch,x,z:nd.map_coordinates(NA[...,ch].astype(float),[(np.atleast_1d(z)-Z0)/8-.5,(np.atleast_1d(x)-X0)/8-.5],order=1,mode='nearest')
lireH=lambda h,x,z:nd.map_coordinates(h,[(np.atleast_1d(z)-Z0)/PAS,(np.atleast_1d(x)-X0)/PAS],order=1,mode='nearest')
EV=[(LineString([(a/10,b/10) for a,b in r['p']]),r.get('w',1)+5) for r in C['ruisseaux'] if len(r['p'])>1]+[(LineString([(a/10,b/10) for a,b in l]),13) for l in C['ht'] if len(l)>1]+[(LineString([(a/10,b/10) for a,b in r['p']]),4) for r in C['sentiers'] if len(r['p'])>1]
for q in C['places']:
    if len(q['p'])>2 and q['s'] not in('carriere','camping'):EV.append((Polygon([(a/10,b/10) if abs(a)>5000 or abs(b)>13000 else (a,b) for a,b in q['p']]).buffer(0),6))
for q in C['places']:
    if len(q['p'])<3:continue
for q in C['lieux']:
    if 'p' in q:EV.append((Polygon(q['p']).buffer(0),7))
    else:EV.append((Point(q['c']),20))
for l in C['lacs']:EV.append((Polygon([(a/10,b/10) for a,b in l[0]]).buffer(0),9))
for x,z,r in C['piscines']:EV.append((Point(x/10,z/10),r/10+1.5))
import re
for x,z in((-1105,2185),):pass
TE=STRtree([a for a,_ in EV]);TM=STRtree(VR);NR=[];NM=[];rate=Counter();grille=defaultdict(list)
def libre_(p,x,z,hw_ok):
    for i in TR.query(p.buffer(9)):
        if RL[i][0].distance(p)<demi(RL[i][1]['g'])+(3.2 if RL[i][1]['g']!='service' else 1.6):return 'rue'
    for i in TE.query(p.buffer(16)):
        if EV[i][0].distance(p)<EV[i][1]:return 'obstacle'
    for i in TM.query(p.buffer(5)):
        if VR[i].distance(p)<(2.4 if VM[i][5]==2 else 1.2):return 'maison'
    a,b=int(x//60),int(z//60)
    for i in range(a-1,a+2):
        for j in range(b-1,b+2):
            for o in grille[(i,j)]:
                if o.distance(p)<2.2:return 'neuve'
    if lit(0,x,z)[0]<150:return 'eau'
    return None
# les plus serrés en premier : ils ont moins de jeu
exe=defaultdict(list)
for i in MA:exe[VM[i][7]//8].append(VM[i])
G.sort(key=lambda g:g['front'] if g['front']>0 else 40)
for g in G:
    qx,qz,nx,nz,D,hw,r,L,s=rue(g['x'],g['z']);prof=g['aire']/max(6,g['front']) if g['front']>0 else math.sqrt(max(400,g['aire']))
    if D>max(75,prof*.8+25) or D>420:rate['loin de la rue']+=1;continue
    fp=g['pl']/max(1,g['et']) if g['pl']>30 else rnd.uniform(75,120)
    # le plancher compte pas toujours le garage : maison un peu plus large
    if g['lien']==2:w=min(g['front']-2.4,max(12.2,min(16,2*fp/2/ max(8.2,min(10.5,math.sqrt(max(50,fp/2)*1.35)))) )) if g['front']>14 else 12.6;d=max(8.,min(11.5,fp/w))
    else:
        w=max(7.2,min(16.5,math.sqrt(fp*rnd.uniform(1.25,1.75))));
        if g['front']>9:w=min(w,g['front']-3.2)
        w=max(6.6,w);d=max(6.8,min(12.5,fp/w))
    if g['aire']<1500:re_=rnd.uniform(6.2,8.2)
    elif g['aire']<6000:re_=rnd.uniform(9,15)
    else:re_=rnd.uniform(13,30)
    fait=False
    for ess in range(34):
        gl=0 if ess==0 else (((ess+1)//2)*(1.2 if g['aire']<1500 else 3.5)*(1 if ess%2 else -1));rc=re_ if ess<20 else re_*rnd.uniform(.8,1.7);s2=s+gl
        if not 1<s2<L.length-1:continue
        q=L.interpolate(s2);a=L.interpolate(max(0,s2-2));b=L.interpolate(min(L.length,s2+2));tx,tz=b.x-a.x,b.y-a.y;n=math.hypot(tx,tz);mx,mz=-tz/n,tx/n
        if mx*nx+mz*nz<0:mx,mz=-mx,-mz
        e=hw+rc+d/2;x,z=q.x+mx*e,q.y+mz*e;t=math.atan2(-mx,-mz);p=rect(x,z,w,d,t);pb=libre_(p,x,z,hw)
        # une grosse pente : on essaie ailleurs
        if not pb:
            hs=lireH(H,[c[0] for c in p.exterior.coords[:4]],[c[1] for c in p.exterior.coords[:4]]);pen=hs.max()-hs.min()
            if pen>3.6 and ess<20:pb='pente'
        if pb:continue
        fait=True;break
    if not fait:rate[pb or 'bout de rue']+=1;continue
    o=rnd.choice(exe.get(int(g['an'])//8) or exe[2000//8]);et=int(g['et']) or 1;hp=o[6] if o[9]==et else (75 if et==2 else 48);NR.append(p);grille[(int(x//60),int(z//60))].append(p);NM.append([round(x*10),round(z*10),round(w*10),round(d*10),round(math.degrees(t))%360,2,hp,int(g['an']),int(g['genre']),et,int(g['lien']),o[11]])
print('placées',len(NM),'ratées',dict(rate));json.dump(NM,open('/tmp/ajout.json','w'))
# ---------- relief : la cour à niveau, sans toucher aux rues ni aux cours déjà là
xs=X0+np.arange(NX)*PAS;zs=Z0+np.arange(NZ)*PAS;cM=np.array([(m[0]/10,m[1]/10) for m in NM]);kr=cKDTree(np.concatenate([np.array([L.interpolate(v).coords[0] for v in np.arange(0,L.length+4,4)]) for L,_ in RL]));kv=cKDTree(xy);hc=lireH(H,cM[:,0],cM[:,1])
# la cour entre la rue et la maison : la hauteur penche doucement vers la rue
gx,gz=np.meshgrid(xs,zs);pts=np.c_[gx.ravel(),gz.ravel()];dm,im_=cKDTree(cM).query(pts,k=3,distance_upper_bound=26);oi=np.nonzero(np.isfinite(dm[:,0]))[0];dm,im_=dm[oi],im_[oi];om=np.isfinite(dm);wm=np.where(om,np.exp(-(dm/9)**2),0);hm=(wm*hc[np.where(om,im_,0)]).sum(1)/np.maximum(wm.sum(1),1e-9);am=np.clip(wm.max(1),0,1)*.65
br=kr.query(pts[oi])[0]-3.4;bv=kv.query(pts[oi])[0]-6;am*=np.clip((br-1)/7,0,1)*np.clip((bv-3)/9,0,1);am[lit(0,pts[oi,0],pts[oi,1])<140]=0
Hf=H.ravel().copy();Hf[oi]=Hf[oi]*(1-am)+hm*am;Hf=Hf.reshape(H.shape);u=np.round((np.clip(Hf,150,None)-150)*20).astype('u2');IM2=IM.copy();ch=np.abs(Hf-H)>.02;IM2[...,0][ch]=(u>>8)[ch];IM2[...,1][ch]=(u&255)[ch];Image.fromarray(IM2).save(OUT+'relief.png');print('relief changé',int(ch.sum()),'points, max',np.abs(Hf-H).max().round(2))
# ---------- le bois s'ouvre autour des maisons
nz,nx=NA.shape[:2];NXg,NZg=np.meshgrid(np.arange(nx)*8+X0+4,np.arange(nz)*8+Z0+4);dn,jn=cKDTree(cM).query(np.c_[NXg.ravel(),NZg.ravel()],distance_upper_bound=40);dn=dn.reshape(nz,nx);dim=np.array([max(m[2],m[3])/20 for m in NM]+[0]);N2=NA.copy();N2[...,2][dn<dim[jn].reshape(nz,nx)+11]=0;Image.fromarray(N2).save(OUT+'nature.png',optimize=True)
# ---------- pis les arbres : aucun dans une maison ni dans l'entrée
ab=open(AV+'arbres.bin','rb').read();GXa,GZa=C['arbres'];nb=np.frombuffer(ab[:GXa*GZa*2],'<u2');dat=np.frombuffer(ab[GXa*GZa*2:],'u1').reshape(-1,3);ce=np.repeat(np.arange(GXa*GZa),nb);ax=X0+(ce%GXa)*200+dat[:,0]/1.275;az=Z0+(ce//GXa)*200+dat[:,1]/1.275
da,ja=cKDTree(cM).query(np.c_[ax,az],distance_upper_bound=40);ote=da<dim[np.minimum(ja,len(NM))]+4.5
for i in np.nonzero((da<34)&~ote)[0]:
    # le devant de la maison : dégagé jusqu'à la rue, on garde un arbre sur quatre
    m=NM[ja[i]];t=math.radians(m[4]);dx,dz=ax[i]-m[0]/10,az[i]-m[1]/10;u_=dx*math.cos(t)-dz*math.sin(t);v_=dx*math.sin(t)+dz*math.cos(t)
    if v_>0 and abs(u_)<m[2]/20+3 and rnd.random()<.75:ote[i]=True
ga=~ote;n2=np.bincount(ce[ga],minlength=GXa*GZa).astype('<u2');open(OUT+'arbres.bin','wb').write(n2.tobytes()+dat[ga].tobytes());print('arbres enlevés',int(ote.sum()),'sur',len(dat))
C['maisons']+=NM;s_=json.dumps(C,separators=(',',':'),ensure_ascii=False);open(OUT+'carte2.json','w').write(s_);print('carte2',len(s_)//1024,'Ko, maisons',sum(1 for m in C['maisons'] if m[5]==2))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f,A=plt.subplots(1,3,figsize=(27,13))
for a,(x0,x1,z0,z1) in zip(A,[(-1300,150,-1450,-680),(720,1250,-3800,-2850),(500,3700,-10300,-5200)]):
    for L,r in RL:q=np.array(L.coords);a.plot(q[:,0],q[:,1],c='#333',lw=1.6)
    for p,m in zip(VR,VM):
        if x0<m[0]/10<x1 and z0<m[1]/10<z1:a.fill(*p.exterior.xy,c='b' if m[5]==2 else '#8bf')
    for p in NR:
        if x0<p.centroid.x<x1 and z0<p.centroid.y<z1:a.fill(*p.exterior.xy,c='r')
    a.set_xlim(x0,x1);a.set_ylim(z1,z0);a.set_aspect('equal')
f.tight_layout();f.savefig('/tmp/ph/aj.png',dpi=62)
