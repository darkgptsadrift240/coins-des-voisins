# la bande du sud (z 4560 → 5560) : on ajoute, on touche à rien de ce qui est déjà là
import json,math,gzip,numpy as np,os,random
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.interpolate import RectBivariateSpline
from scipy.sparse import csr_matrix
from PIL import Image,ImageDraw
import shapely,shapely.geometry as sg
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
AV='avant_sud/';OUT='/home/claude/drift/jeu-essai/q/';C=json.load(open(AV+'carte2.json'));O=json.load(open('sainte_brigitte_osm.json'));cx,cz=json.load(open('cale.json'));B0=json.load(open('brut.json'))
f=lambda q:(round(cx[0]*(q[1]+71.2)+cx[1]*(q[0]-46.98)+cx[2],1),round(cz[0]*(q[1]+71.2)+cz[1]*(q[0]-46.98)+cz[2],1))
X0,Z0,PAS=-4200,-12900,8;im0=np.array(Image.open(AV+'relief.png')).astype(int);NZ0,NX=im0.shape[:2];H0=150+(im0[...,0]*256+im0[...,1])/20.;K0=im0[...,2]/10.;ZF=5560;NZ=NZ0+126;ZB=4560;XB=3950
J0=NZ0-40 # on travaille à partir d'un peu plus haut, pour que tout se raccorde
xs=np.arange(NX)*PAS+X0;zs=np.arange(J0,NZ)*PAS+Z0;GX,GZ=np.meshgrid(xs,zs);print('bande',zs[0],zs[-1],GX.shape)
# ---------- le relief brut : tuiles libres jusqu'à 5000, pis une grille d'altitudes (même source) plus loin
A0=np.frombuffer(gzip.open('sainte_brigitte_relief.gz').read(),'<i2').reshape(916,431)/20.;A0=nd.gaussian_filter(A0,.7);lA=lambda x,z:nd.map_coordinates(A0,[(np.asarray(z)+13300)/20,(np.asarray(x)+4300)/20],order=3,mode='nearest')
G=np.array([[262,263,263,269,273,271,275,272,262,249,237,233,225,215,218,219,226,225,224,221,210,193,163,159,158,162],[269,279,278,281,281,273,268,262,257,247,234,233,229,221,218,219,224,223,224,222,214,202,174,156,157,158],[285,291,297,294,289,280,273,262,254,241,233,227,229,226,222,220,221,217,219,217,210,203,189,157,162,161],[301,301,308,302,291,285,276,265,256,244,229,228,226,230,226,224,220,215,209,210,205,201,193,157,165,161],[323,310,307,301,290,284,269,258,251,242,236,233,229,233,232,227,220,214,208,207,201,197,193,157,162,161],[343,327,313,297,285,279,265,250,240,240,241,235,231,230,228,226,223,218,212,202,201,191,187,157,161,160],[348,334,316,297,285,272,262,245,236,237,236,239,234,230,224,223,219,214,208,200,190,183,195,163,156,158]],float)
gxs=np.arange(-2200,801,120.);gzs=np.arange(5000,5601,100.);sp=RectBivariateSpline(gzs,gxs,G,kx=2,ky=2)
def brut(x,z):
    x=np.asarray(x,float);z=np.asarray(z,float);a=lA(x,np.minimum(z,4995));xc=np.clip(x,-2200,800);zc=np.clip(z,5000,5600);d=sp(zc.ravel(),xc.ravel(),grid=False).reshape(x.shape);e=lA(x,np.full(x.shape,4995.))-sp(np.full(x.size,5000.),xc.ravel(),grid=False).reshape(x.shape);dehors=np.clip(np.maximum(-2200-x,x-800)/900,0,1);k=np.exp(-(zc-5000)/130)*(1-dehors)+dehors;return np.where(z<=4995,a,d+e*k)
H=brut(GX,GZ)
# se raccorder au lidar du bord
n0=NZ0-J0;ec=nd.gaussian_filter1d((H0[J0:NZ0]-K0[J0:NZ0]-H[:n0])[-3:].mean(0),2);fd=np.exp(-np.maximum(0,GZ-4596)/110);H=H+ec[None]*fd;H[:n0]=H0[J0:NZ0]
rng=np.random.default_rng(11);bosse=lambda s:(lambda a:(a-a.mean())/a.std())(nd.gaussian_filter(rng.random(H.shape),s));NOISE=.55*bosse(6)+.22*bosse(2.2)
def lireH(G_,x,z):return nd.map_coordinates(G_,[(np.asarray(z)-zs[0])/PAS,(np.asarray(x)-X0)/PAS],order=1,mode='nearest')
# ---------- ce qu'il y a là : rues, sentiers, fils, eau
AUTO={'primary','primary_link','secondary_link','tertiary_link','road','secondary','tertiary','residential','unclassified','living_street'};GENRE={'living_street':'residential','road':'residential','primary':'secondary','primary_link':'tertiary','secondary_link':'tertiary','tertiary_link':'tertiary'}
def couper(P):
    out=[];b=[]
    for i,p in enumerate(P):
        d=p[1]>=ZB and p[1]<ZF and -XB<p[0]<XB
        if d:
            if not b and i:
                a=P[i-1]
                if a[1]<ZB:b.append(a) # le dernier point de la vieille carte : on se recolle dessus
                elif a[1]>=ZF:t=(ZF-4-a[1])/(p[1]-a[1]);b.append((round(a[0]+(p[0]-a[0])*t,1),ZF-4.))
            b.append(p)
        else:
            if b:
                a=b[-1]
                if p[1]<ZB:b.append(p)
                elif p[1]>=ZF:t=(ZF-4-a[1])/(p[1]-a[1]);b.append((round(a[0]+(p[0]-a[0])*t,1),ZF-4.))
                if len(b)>1:out.append(b)
            b=[]
    if len(b)>1:out.append(b)
    return out
rues=[];serv=[];sent=[];lig=[];ht=[];eau=[];ruis=[];ronds=[];res=[]
for e in O:
    t=e.get('t') or {};h=t.get('highway')
    if e['y']=='n':
        if h in('turning_circle','turning_loop'):
            p=f(e['p'] if not isinstance(e['p'][0],list) else e['p'][0])
            if ZB<=p[1]<ZF-20 and abs(p[0])<XB:ronds.append(p)
        continue
    if e['y']!='w' or not e.get('p'):continue
    P=[f(q) for q in e['p'] if q]
    if max(p[1] for p in P)<ZB:continue
    if h in AUTO:rues+=[{'n':t.get('name',''),'g':GENRE.get(h,h),'p':b,**({'s':1} if t.get('surface') in('gravel','unpaved','dirt','ground','fine_gravel') else {})} for b in couper(P)]
    elif h=='service':serv+=[{'n':t.get('name',''),'g':'service','p':b,**({'s':1} if t.get('surface') in('gravel','unpaved','dirt') else {})} for b in couper(P)]
    elif h in('path','track','footway','cycleway','bridleway'):sent+=[{'n':t.get('name') or '','g':h,'p':b} for b in couper(P)]
    elif t.get('power')=='minor_line':lig+=couper(P)
    elif t.get('power')=='line':ht+=couper(P)
    elif t.get('waterway') in('stream','river','ditch') and t.get('name')!='Rivière Montmorency':ruis+=[{'n':t.get('name',''),'g':t['waterway'],'p':b} for b in couper(P)]
    elif t.get('natural')=='water' and len(P)>3 and t.get('name')!='Rivière Montmorency':eau.append((t.get('name',''),P))
serv=[s for s in serv if sum(math.dist(a,b) for a,b in zip(s['p'],s['p'][1:]))>22]
print('rues',[(r['n'],len(r['p'])) for r in rues],'service',len(serv),'sentiers',len(sent),'fils',len(lig),len(ht),'eau',[e[0] for e in eau],'ruisseaux',[(r['n'],len(r['p'])) for r in ruis],'ronds',len(ronds))
riv=Polygon(B0['eau'][97]).buffer(0) # la Montmorency
TR=rues+serv
# ---------- l'eau à 4 m
R=4;MX=(4200-X0)//R;MZ=(int(zs[-1])+4-int(zs[0]))//R;zz0=int(zs[0]);px=lambda P:[((x-X0)/R,(z-zz0)/R) for x,z in P]
def rond(P,n=2):
    for _ in range(n):P=[q for i in range(len(P)) for q in ((.75*P[i][0]+.25*P[(i+1)%len(P)][0],.75*P[i][1]+.25*P[(i+1)%len(P)][1]),(.25*P[i][0]+.75*P[(i+1)%len(P)][0],.25*P[i][1]+.75*P[(i+1)%len(P)][1]))]
    return P
LACS=[]
for n,P in eau:
    P=P[:-1] if P[0]==P[-1] else P;p=Polygon(P).buffer(0)
    if p.area<500 or p.bounds[3]<ZB or p.bounds[3]>ZF-20 or not(-XB<p.centroid.x<XB) or p.bounds[1]<4470:continue
    LACS.append((n,rond(P)))
im=Image.new('L',(MX,MZ),0);d=ImageDraw.Draw(im)
for g_ in ([riv] if riv.geom_type=='Polygon' else riv.geoms):d.polygon(px(g_.exterior.coords),fill=1);[d.polygon(px(i.coords),fill=0) for i in g_.interiors]
for q in B0['iles']:
    if Polygon(q).buffer(0).area>0:d.polygon(px(q),fill=0)
WR=np.array(im)>0
for n,P in LACS:d.polygon(px(P),fill=1)
W=np.array(im)>0;dWR=nd.distance_transform_edt(~WR)*R;l4=lambda M,x,z:nd.map_coordinates(M,[(np.asarray(z)-zz0-2)/R,(np.asarray(x)-X0-2)/R],order=1,mode='nearest')
# le niveau de la Montmorency : le relief dans l'eau, lissé, toujours en descendant vers le sud
yy,xx=np.nonzero(WR);hw=lireH(H,xx*R+X0+2,yy*R+zz0+2);num=np.zeros(WR.shape);num[yy,xx]=hw;m=WR.astype(float);niv=nd.gaussian_filter(num,18)/np.maximum(nd.gaussian_filter(m,18),1e-6);ran=np.array([np.median(niv[j][WR[j]]) if WR[j].any() else np.nan for j in range(MZ)]);j1=(4596-zz0)//R
ref=np.median(H0[-1][(H0[-1]<161.5)&(xs>400)&(xs<700)]);ran=np.where(np.isnan(ran),ref,ran);ran[j1:]=np.minimum.accumulate(np.minimum(ran[j1:],ref));ran=nd.gaussian_filter1d(ran,8);print('Montmorency',ref.round(1),'→',ran[-1].round(1))
# ---------- les rues : pente adoucie (les points de la vieille carte bougent pas)
demi=lambda g:4.6 if g in('secondary','tertiary') else 2.3 if g=='service' else 3.4
P=[];cle={};GR=[];seg=[]
def noeud(p):
    k=(round(p[0],1),round(p[1],1))
    if k not in cle:cle[k]=len(P);P.append(p);GR.append(set())
    return cle[k]
vieilles=[]
for r in C['rues']:
    q=[(a/10,b/10) for a,b in r['p']]
    if max(b for a,b in q)>zs[0]:vieilles.append({'g':r['g'],'p':q})
for r in vieilles+TR:
    q=r['p'];ids=[]
    for i in range(len(q)):
        if i:
            a,b=q[i-1],q[i];n=max(1,math.ceil(math.dist(a,b)/5));ids+=[noeud((a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n)) for j in range(1,n)]
        ids.append(noeud(tuple(q[i])))
    for a,b in zip(ids,ids[1:]):
        if a!=b:GR[a].add(b);GR[b].add(a);seg.append((a,b,demi(r['g'])))
P=np.array(P);h0=lireH(H,P[:,0],P[:,1]);h=h0.copy();fixe=P[:,1]<4592;I=[];J=[]
for i,g in enumerate(GR):
    for j in g:I.append(i);J.append(j)
L=csr_matrix((np.ones(len(I)),(I,J)),shape=(len(P),len(P)));deg=np.asarray(L.sum(1)).ravel();moy=lambda h:(L@h)/np.maximum(deg,1)
for k in range(1600):h=(h+moy(h))/2;h=h*.97+h0*.03;h[fixe]=h0[fixe]
ea=np.array([s[0] for s in seg]);eb=np.array([s[1] for s in seg]);el=np.maximum(2,np.hypot(*(P[ea]-P[eb]).T))
for k in range(700):
    dh=h[eb]-h[ea];ex=np.sign(dh)*np.maximum(0,np.abs(dh)-.155*el)*.35;a_=np.zeros(len(P));np.add.at(a_,ea,ex);np.add.at(a_,eb,-ex);h=h+a_/np.maximum(1,deg/2);h[fixe]=h0[fixe]
for k in range(12):h=(h+moy(h))/2;h[fixe]=h0[fixe]
pen=np.array([abs(h[a]-h[b])/max(1,math.dist(P[a],P[b])) for a,b,_ in seg]);print('pente des rues p95 max',np.percentile(pen,95).round(3),pen.max().round(3))
larg=np.zeros(len(P))
for a,b,w_ in seg:larg[a]=max(larg[a],w_);larg[b]=max(larg[b],w_)
d_,i_=cKDTree(P).query(np.c_[GX.ravel(),GZ.ravel()],k=6,distance_upper_bound=60);ok=np.isfinite(d_);i2=np.where(ok,i_,0);wq=np.where(ok,1/(d_*d_+4),0);hr=((wq*h[i2]).sum(1)/np.maximum(wq.sum(1),1e-9)).reshape(H.shape);bord=np.where(ok[:,0],d_[:,0]-larg[i2[:,0]],99).reshape(H.shape)
# ---------- les maisons : vraies empreintes (données ouvertes), façade vers la rue
rl=[(LineString(r['p']),demi(r['g'])) for r in vieilles+TR if len(r['p'])>1];T=STRtree([a for a,_ in rl]);mais=[];vieux=[(q[0]/10,q[1]/10) for q in C['maisons'] if q[1]>44500];eauP=sg.MultiPolygon([Polygon(p) for _,p in LACS]).buffer(3)
for ring in json.load(open('maisons_ms.json')):
    Q=[(x+.46,z-1.05) for x,z in (f((la,lo)) for lo,la in ring)];p=Polygon(Q).buffer(0)
    if p.is_empty or p.area<16 or p.area>450 or not all(-XB<x<XB and ZB-6<z<ZF-30 for x,z in Q):continue
    c=p.centroid;x,z=c.x,c.y
    if any(math.dist((x,z),v)<6 for v in vieux) or eauP.contains(c) or riv.contains(c):continue
    m_=p.minimum_rotated_rectangle;k_=list(m_.exterior.coords)[:4];a=math.dist(k_[0],k_[1]);b=math.dist(k_[1],k_[2]);u=((k_[1][0]-k_[0][0])/a,(k_[1][1]-k_[0][1])/a);v=((k_[2][0]-k_[1][0])/b,(k_[2][1]-k_[1][1])/b)
    i=T.nearest(c);Ls,hw_=rl[i];q=Ls.interpolate(Ls.project(c));dx,dz=q.x-x,q.y-z;dist=math.hypot(dx,dz)
    if dist-hw_<min(a,b)*.38 and dist<20:continue
    s_=max(((nx*dx+nz*dz)/max(dist,.1)+(.18 if w>d_2 else 0),w,d_2,math.atan2(nx,nz)) for w,d_2,nx,nz in((a,b,v[0],v[1]),(a,b,-v[0],-v[1]),(b,a,u[0],u[1]),(b,a,-u[0],-u[1])))
    A=p.area;mais.append([round(x*10),round(z*10),round(s_[1]*10),round(s_[2]*10),round(math.degrees(s_[3]))%360,0 if A<30 or A<36 and dist>14 else 2])
kt=cKDTree([(m[0]/10,m[1]/10) for m in mais if m[5]==2]+vieux)
for m in mais:
    A=m[2]*m[3]/100;d2,_=kt.query([m[0]/10,m[1]/10],k=2)
    if m[5]==0 and d2[0]>45 and A>24:m[5]=2
    elif m[5]==2 and A<62 and d2[1]<24:m[5]=1
ex=[q for q in C['maisons'] if q[1]>30000 and q[5]==2];r_=random.Random(5);NM=[]
for m in mais:
    q=r_.choice(ex);NM.append(m+[q[6] if m[5]==2 else 32 if m[5]==1 else 26,q[7],q[8],q[9] if m[5]==2 else 1,q[10],q[11]])
print('maisons',len([m for m in mais if m[5]==2]),'garages',len([m for m in mais if m[5]==1]),'remises',len([m for m in mais if m[5]==0]))
# ---------- on fond rues, maisons, eau dans le relief
Hn=H+NOISE*np.clip((bord-8)/14,0,1)*np.clip((GZ-4600)/60,0,1)
if mais:
    cM=np.array([(m[0]/10,m[1]/10) for m in mais]);hc=lireH(H,cM[:,0],cM[:,1]);dm,im_=cKDTree(cM).query(np.c_[GX.ravel(),GZ.ravel()],k=3,distance_upper_bound=26);om=np.isfinite(dm);wm=np.where(om,np.exp(-(dm/9)**2),0);hm=((wm*hc[np.where(om,im_,0)]).sum(1)/np.maximum(wm.sum(1),1e-9)).reshape(H.shape);am=(np.clip(wm.max(1),0,1)*.65).reshape(H.shape);Hn=Hn*(1-am)+hm*am
t=np.clip((bord-5)/16,0,1);t=t*t*(3-2*t);Hn=np.where(bord<24,hr*(1-t)+Hn*t,Hn)
dw8=l4(dWR,GX,GZ);nv=ran[np.clip(((GZ-zz0)/R).astype(int),0,MZ-1)];Hn=np.where(dw8<=4.8,nv,np.where(dw8<40,np.maximum(Hn,nv+.12),Hn))
shapely.prepare(eauP);NIV={}
for n,Pl in LACS:
    p=Polygon(Pl);shapely.prepare(p);x1,z1,x2,z2=p.bounds;q=(GX>x1-60)&(GX<x2+60)&(GZ>z1-60)&(GZ<z2+60);pt=shapely.points(GX[q],GZ[q]);d2=shapely.distance(pt,p.boundary);d2=np.where(shapely.contains(p,pt),-d2,d2);h_=Hn[q];riv_=h_[(d2>-6)&(d2<14)];nl=float(np.percentile(riv_,12)) if len(riv_) else float(h_.min())
    if z1<4596:nl=min(nl,float(H0[-4:][(GX[n0-4:n0]>x1)&(GX[n0-4:n0]<x2)&(l4(np.where(W,-1.,1.),GX[n0-4:n0],GZ[n0-4:n0])<0)].min())) if ((GX[n0-4:n0]>x1)&(GX[n0-4:n0]<x2)).any() else nl
    NIV[n]=nl;h_=np.where(d2<=1.,nl,np.where(d2<34,np.maximum(nl+.12+.05*np.maximum(d2,0),np.minimum(h_,nl+.25+.24*d2+.012*np.maximum(0,d2-6)**2)),h_));Hn[q]=np.where(bord[q]<5,Hn[q],h_);print('lac',n,'niveau',round(nl,1),'aire',round(p.area),'m2')
Hn[:n0]=H0[J0:NZ0]
# ---------- les ruisseaux : dans le creux, toujours en descendant
def larg_(n,g):return 1.15 if n else 1.5 if g=='river' else .85
def lisser(P):
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(d)>.3];P=P[k]
    if len(P)<2:return None
    out=[]
    for a in range(len(P)-1):
        p0=P[max(0,a-1)];p1=P[a];p2=P[a+1];p3=P[min(len(P)-1,a+2)];n=max(1,int(round(math.dist(p1,p2)/3)))
        for q in range(n):t=q/n;out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    out.append(P[-1]);return np.array(out)
def mono(y):
    b=[]
    for v in y:
        b.append([v,1])
        while len(b)>1 and b[-2][0]<b[-1][0]:a=b.pop();c=b.pop();b.append([(a[0]*a[1]+c[0]*c[1])/(a[1]+c[1]),a[1]+c[1]])
    return np.concatenate([[v]*n for v,n in b])
RU=[];lacsP=[Polygon(p) for _,p in LACS]
for r in ruis:
    Q=lisser(r['p'])
    if Q is None or len(Q)<5:continue
    w=larg_(r['n'],r['g']);dans=np.zeros(len(Q),bool);pt=shapely.points(Q[:,0],Q[:,1])
    for p in lacsP+[riv]:dans|=shapely.contains(p.buffer(-5) if p.area>900 else p,pt)
    i=0
    while i<len(Q):
        if dans[i]:i+=1;continue
        j=i
        while j<len(Q) and not dans[j]:j+=1
        if j-i>=4:RU.append(dict(n=r['n'],w=w,P=Q[i:j]))
        i=j
pts=[];nvR=[];hwR=[]
for r in RU:
    Q=r['P'];h=lireH(Hn,Q[:,0],Q[:,1]);h=nd.gaussian_filter1d(nd.minimum_filter1d(h,5),2);k=max(2,len(h)//6)
    if h[:k].mean()<h[-k:].mean():r['P']=Q=Q[::-1];h=h[::-1]
    m=nd.gaussian_filter1d(np.maximum(mono(h),h-1.8),3);r['h']=m-(.55 if r['w']<1.6 else .95);pts.append(Q);nvR.append(r['h']);hwR.append(np.full(len(Q),r['w']))
pts=np.concatenate(pts);nvR=np.concatenate(nvR);hwR=np.concatenate(hwR);d_,i_=cKDTree(pts).query(np.c_[GX.ravel(),GZ.ravel()],k=4,distance_upper_bound=22);ok=np.isfinite(d_);i2=np.where(ok,i_,0);cible=np.where(ok,nvR[i2]+.20*np.maximum(0,d_-hwR[i2]-3.2)+1.5*np.maximum(0,d_-hwR[i2]-5.8),1e9).min(1).reshape(H.shape);Hf=np.where((bord<6.3)|(l4(nd.distance_transform_edt(~W)*R,GX,GZ)<4.5),Hn,np.minimum(Hn,np.maximum(cible,Hn-4.5)));Hf[:n0]=H0[J0:NZ0]
# les tuyaux sous les rues, les p'tits ponts de bois sur les sentiers
def coupe(a,b,c,d):
    r=(b[0]-a[0],b[1]-a[1]);s=(d[0]-c[0],d[1]-c[1]);k=r[0]*s[1]-r[1]*s[0]
    if abs(k)<1e-9:return None
    t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/k;u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/k
    return (a[0]+r[0]*t,a[1]+r[1]*t) if 0<=t<=1 and 0<=u<=1 else None
pon=[]
for typ,Ls_ in(('rue',TR),('pied',sent)):
    for r in Ls_:
        for a,b in zip(r['p'],r['p'][1:]):
            for s in RU:
                Q=s['P']
                if min(a[0],b[0])>Q[:,0].max() or max(a[0],b[0])<Q[:,0].min() or min(a[1],b[1])>Q[:,1].max() or max(a[1],b[1])<Q[:,1].min():continue
                for i in range(len(Q)-1):
                    c=coupe(a,b,Q[i],Q[i+1])
                    if c and not any(math.dist(o['c'],c)<(9 if o['t']==typ else 5) for o in pon):v=Q[min(len(Q)-1,i+3)]-Q[max(0,i-2)];pon.append(dict(t=typ,c=c,r=math.atan2(b[0]-a[0],b[1]-a[1]),s=math.atan2(v[0],v[1]),w=s['w'],hw=demi(r.get('g','')) if typ=='rue' else 1.,niv=float(s['h'][i])))
print('passages',[(o['t'],round(o['c'][0]),round(o['c'][1])) for o in pon]);Kf=np.zeros(H.shape)
for o in pon:
    if o['t']!='pied':continue
    x,z=o['c'];q=np.hypot(GX-x,GZ-z)<8.5;h_=max(float(lireH(Hn,[x],[z])[0]),o['niv']+.9);o['h']=h_;F=Hf[q].copy();Hf[q]=np.maximum(Hf[q],h_-.05);pr=np.hypot(GX-x,GZ-z)<(o['hw']+o['w']+9);K_=np.zeros(H.shape);K_[q]=np.clip(Hf[q]-F,0,25);Kf=np.maximum(Kf,np.where(pr,K_,0))
sort=[];tuy=[]
for r in RU:
    Q=r['P'];garde=np.ones(len(Q),bool)
    for o in pon:
        if o['t']!='rue':continue
        d=np.hypot(Q[:,0]-o['c'][0],Q[:,1]-o['c'][1])
        if d.min()>2.5:continue
        n=(math.cos(o['r']),-math.sin(o['r']));e=(Q[:,0]-o['c'][0])*n[0]+(Q[:,1]-o['c'][1])*n[1];garde&=~((np.abs(e)<o['hw']+4.4)&(d<22))
    k=0
    while k<len(Q):
        if not garde[k]:k+=1;continue
        m=k
        while m<len(Q) and garde[m]:m+=1
        if m-k>=3:
            sort.append({'n':r['n'],'w':r['w'],'p':[[round(x*10),round(z*10)] for x,z in Q[k:m]]})
            for bout,vo in((k,k+1),(m-1,m-2)):
                if (bout==0 and k==0) or bout==len(Q)-1:continue
                v=Q[vo]-Q[bout];tuy.append(['t',round(float(Q[bout][0]),1),round(float(Q[bout][1]),1),round(math.atan2(v[0],v[1]),3),r['w']])
        k=m
# ---------- sortie : relief
im1=np.zeros((NZ,NX,3),'u1');im1[:NZ0]=im0.astype('u1');u=np.round((np.clip(Hf,150,None)-150)*20).astype('u2')[n0:];im1[NZ0:,:,0]=u>>8;im1[NZ0:,:,1]=u&255;im1[NZ0:,:,2]=np.round(Kf[n0:]*10);assert (im1[:NZ0]==im0).all();Image.fromarray(im1).save(OUT+'relief.png')
# ---------- nature : eau, terrain tondu, hauteur du bois
na=np.array(Image.open(AV+'nature.png'));nz0,nx=na.shape[:2];nz=nz0+126;N_=np.zeros((nz,nx,3),'u1');N_[:nz0]=na;cxn=np.arange(nx)*8+X0+4;czn=np.arange(nz0,nz)*8+Z0+4;NXg,NZg=np.meshgrid(cxn,czn)
sd=nd.distance_transform_edt(~W)*R-nd.distance_transform_edt(W)*R+(W*R-R/2);N_[nz0:,:,0]=np.clip(128+l4(sd,NXg,NZg)*2,0,255);N_[nz0:,:,1]=255
sB=lambda s:(lambda a:(a-a.mean())/a.std())(nd.gaussian_filter(rng.random(NXg.shape),s));B=12.5+3.2*sB(5)+2.2*sB(1.6)
# les anciennes coupes pis les clairières ; le bord raccordé à ce qu'on a au nord
B[sB(7)>1.55]*=.25;anc=na[nz0-3:nz0,:,2].mean(0)/8;k=np.exp(-(NZg-4596)/70);B=B*(1-k)+anc[None]*k
br=nd.map_coordinates(bord,[(NZg-zs[0])/PAS,(NXg-X0)/PAS],order=1,mode='nearest');B[br<4.5]=0
for m in mais:B[np.hypot(NXg-m[0]/10,NZg-m[1]/10)<max(m[2],m[3])/20+(11 if m[5]==2 else 4)]=0
for l in ht:
    L_=LineString(l)
    if L_.length>1:B[shapely.distance(shapely.points(NXg,NZg),L_)<26]=0
for q in C['places']:
    if q['s'] in('carriere','sable'):
        p=Polygon([(a/10,b/10) for a,b in q['p']]).buffer(0)
        if p.bounds[3]>4590:B[shapely.contains(p.buffer(3),shapely.points(NXg,NZg))]=0
B[l4(sd,NXg,NZg)<3]=0;B=np.round(np.clip(B,0,31)*8/12)*12;B[B<14]=0;N_[nz0:,:,2]=np.clip(B,0,255);Image.fromarray(N_).save(OUT+'nature.png',optimize=True)
co=np.array(Image.open(AV+'courant.png'));c2=np.zeros((nz,co.shape[1],3),'u1');c2[...,:2]=128;c2[:nz0]=co
# la Montmorency continue : même sens que juste au-dessus
wr=l4(np.where(WR,1.,0.),NXg,NZg)>.3;wr=nd.binary_dilation(wr,iterations=2);l_=co[nz0-6:nz0].reshape(-1,3).astype(int);l_=l_[(np.abs(l_[:,0]-128)>6)|(np.abs(l_[:,1]-128)>6)]
if len(l_):c2[nz0:][wr]=np.median(l_,0).astype('u1')
Image.fromarray(c2).save(OUT+'courant.png',optimize=True)
# ---------- les arbres un par un, près des rues et des sentiers
ab=open(AV+'arbres.bin','rb').read();GXa,GZa=42,88;nb=np.frombuffer(ab[:GXa*GZa*2],'<u2');dat=np.frombuffer(ab[GXa*GZa*2:],'u1').reshape(-1,3);GZn=93
lit=lambda x,z:nd.map_coordinates(N_[...,2].astype(float),[(np.asarray(z)-Z0)/8-.5,(np.asarray(x)-X0)/8-.5],order=1,mode='nearest')/8
pas=7.4;ax,az=np.meshgrid(np.arange(-4000,4000,pas),np.arange(4400,ZF-6,pas));ax=(ax+rng.uniform(-3.3,3.3,ax.shape)).ravel();az=(az+rng.uniform(-3.3,3.3,az.shape)).ravel()
vx=[];dens=len(dat)
a1=np.ones((MZ,MX),bool);a2=a1.copy()
def ligne(M,p):
    i_m=Image.fromarray((~M).astype('u1'));ImageDraw.Draw(i_m).line(px(p),fill=1);return np.array(i_m)==0
for r in TR+vieilles:a1=ligne(a1,r['p'])
for s in sent:a2=ligne(a2,s['p'])
for s in C['sentiers']:
    q=[(a/10,b/10) for a,b in s['p']]
    if max(b for a,b in q)>4380:a2=ligne(a2,q)
for m in mais:a1[int((m[1]/10-zz0)/R),int((m[0]/10-X0)/R)]=False
for n,p in LACS:a2=ligne(a2,p+[p[0]])
D1=nd.distance_transform_edt(a1)*R;D2=nd.distance_transform_edt(a2)*R;q1=l4(D1,ax,az);q2=l4(D2,ax,az);hb=lit(ax,az);tb=nd.map_coordinates(bord,[(az-zs[0])/PAS,(ax-X0)/PAS],order=1,mode='nearest');eauD=l4(sd,ax,az)
# la vieille carte s'arrêtait d'en planter à 4400 : on remplit de là
vieuxA=az<4596
ok=((q1<90)|(q2<38))&(hb>2.5)&(tb>3.2)&(eauD>2.5)&(q2>2.4)&(rng.random(len(ax))<.66)
for m in mais+[q[:6] for q in C['maisons'] if q[1]>43800]:
    if m[5]==2 or True:ok&=np.hypot(ax-m[0]/10,az-m[1]/10)>max(m[2],m[3])/20+4
ax,az,hb=ax[ok],az[ok],hb[ok];hh=np.clip(hb*rng.uniform(.72,1.22,len(hb)),2.6,30);con=rng.random(len(ax))<.45;print('arbres ajoutés',len(ax))
ci=((ax-X0)//200).astype(int);cj=((az-Z0)//200).astype(int);o=np.lexsort((ci,cj));ci,cj,ax,az,hh,con=ci[o],cj[o],ax[o],az[o],hh[o],con[o];N2=np.bincount(cj*GXa+ci,minlength=GXa*GZn);D_=np.zeros((len(ax),3),'u1');D_[:,0]=np.clip((ax-X0-ci*200)*1.275,0,255);D_[:,1]=np.clip((az-Z0-cj*200)*1.275,0,255);D_[:,2]=np.minimum((hh*3).astype(int),127)|(con.astype('u1')<<7)
deb=np.r_[0,np.cumsum(nb)];de2=np.r_[0,np.cumsum(N2)];S_=[];T_=np.zeros(GXa*GZn,'<u2')
for c in range(GXa*GZn):
    a=dat[deb[c]:deb[c+1]] if c<len(nb) else dat[:0];b=D_[de2[c]:de2[c+1]];S_+=[a,b];T_[c]=len(a)+len(b)
open(OUT+'arbres.bin','wb').write(T_.tobytes()+np.concatenate(S_).tobytes())
# ---------- la carte : on allonge les rues qui étaient coupées, on ajoute les autres
i1=lambda P:[[round(x*10),round(z*10)] for x,z in P];simp=lambda P,t:list(LineString(P).simplify(t).coords) if len(P)>2 else P
def joindre(L,N):
    k=0
    for r in N:
        p=i1(r['p']);fait=False
        for b in(0,-1):
            for q in L:
                if q.get('n','')!=r['n'] or q['g']!=r['g']:continue
                for e in(0,-1):
                    if not fait and q['p'][e]==p[b] and len(q['p'])>1:
                        s=p if b==0 else p[::-1];q['p']=q['p']+s[1:] if e==-1 else s[1:][::-1]+q['p'];fait=True;k+=1
        if not fait:L.append({'n':r['n'],'g':r['g'],'p':p,**({'s':1} if r.get('s') else {})})
    print('rallongées',k,'nouvelles',len(N)-k)
joindre(C['rues'],TR);joindre(C['sentiers'],[{**s,'p':[tuple(q) for q in simp(s['p'],.6)]} for s in sent]);C['maisons']+=NM
for l in lig:
    p=i1(l);fait=False
    for q in C['lignes']:
        for e in(0,-1):
            for b in(0,-1):
                if not fait and q[e]==p[b]:s=p if b==0 else p[::-1];q[:]=q+s[1:] if e==-1 else s[1:][::-1]+q;fait=True
    if not fait:C['lignes'].append(p)
for l in ht:
    p=i1(l);fait=False
    for q in C['ht']:
        for e in(0,-1):
            for b in(0,-1):
                if not fait and q[e]==p[b]:s=p if b==0 else p[::-1];q[:]=q+s[1:] if e==-1 else s[1:][::-1]+q;fait=True
    if not fait:C['ht'].append(p)
C['ronds']+=i1(ronds);C['ruisseaux']+=sort;C['ponts']+=[['p',round(o['c'][0],1),round(o['c'][1],1),round(o['r'],3),round(o['s'],3),o['w'],o['hw'],0,round(max(.4,o['h']-o['niv']),1)] for o in pon if o['t']=='pied']+tuy
C['lacs']+=[[i1(p)] for n,p in LACS if n!="Lac du Chemin de l'Aqueduc"];C['eau']+=[i1(simp(p,2.2)) for n,p in LACS if n!="Lac du Chemin de l'Aqueduc"]
C['noms']=[{'n':n,'x':round(Polygon(p).centroid.x),'z':round(Polygon(p).centroid.y)} for n,p in LACS if n]
C['relief'][1]=NZ;C['nature'][1]=nz;C['arbres']=[GXa,GZn];C['bord']=ZF
s=json.dumps(C,separators=(',',':'),ensure_ascii=False);open(OUT+'carte2.json','w').write(s);print('carte2',len(s)//1024,'Ko');np.savez('/tmp/sud.npz',Hf=Hf,zs=zs,xs=xs,bois=N_[...,2],W=W)
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,a=plt.subplots(figsize=(18,8));gy,gx=np.gradient(Hf,PAS);a.imshow(np.clip(.6+(gy-gx)*1.4,0,1),extent=[X0-4,xs[-1]+4,zs[-1]+4,zs[0]-4],cmap='gray');a.contour(GX,GZ,Hf,levels=np.arange(150,420,10),linewidths=.4,colors='brown')
for r in C['rues']:q=np.array(r['p'])/10;a.plot(q[:,0],q[:,1],'k-',lw=1.6)
for r in C['sentiers']:q=np.array(r['p'])/10;a.plot(q[:,0],q[:,1],'g--',lw=.9)
for r in C['ruisseaux']:q=np.array(r['p'])/10;a.plot(q[:,0],q[:,1],'b-',lw=.7)
for l in C['lacs']+[[e] for e in C['eau']]:q=np.array(l[0])/10;a.fill(q[:,0],q[:,1],color='#48a')
a.scatter([m[0]/10 for m in C['maisons']],[m[1]/10 for m in C['maisons']],s=5,c='r');a.axhline(4560,c='m',lw=.6);a.set_xlim(-2700,1400);a.set_ylim(5600,4300);fig.tight_layout();fig.savefig('/tmp/sud.jpg',dpi=70)
