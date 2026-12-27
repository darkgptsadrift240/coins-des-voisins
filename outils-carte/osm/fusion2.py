import numpy as np,json,math,cv2
from scipy.spatial import cKDTree
from scipy import ndimage as nd
C=json.load(open('carte.json'));h=np.load('mhc2.npy');O1=cv2.imread('ortho/o1.png');O4=cv2.imread('ortho/o4.png');U=np.load('role.npz')['U']
M=C['maisons'];N=len(M);NZ,NX=h.shape
def masque(q,mx,pas,ox,oz,sh):
    x,z,w,d=[v/10 for v in q[:4]];a=math.radians(q[4]);s,c=math.sin(a),math.cos(a);w+=mx;d+=mx
    P=np.array([(((x+u*w/2*c+v*d/2*s)-ox)/pas,((z-u*w/2*s+v*d/2*c)-oz)/pas) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))])
    x0,z0=np.floor(P.min(0)).astype(int)-1;x1,z1=np.ceil(P.max(0)).astype(int)+2;x0=max(0,x0);z0=max(0,z0);x1=min(sh[1],x1);z1=min(sh[0],z1)
    if x1<=x0 or z1<=z0:return None
    m=np.zeros((z1-z0,x1-x0),'u1');cv2.fillPoly(m,[((P-[x0,z0])*16).round().astype(np.int32)],1,shift=4);return (slice(z0,z1),slice(x0,x1)),m>0
# ---------- hauteur et couleur du toit de chaque bâtisse
hh=np.zeros(N);col=np.zeros((N,3));ok=np.zeros(N,bool)
for i,q in enumerate(M):
    r=masque(q,-.6,2,-4200,-12900,h.shape)
    if r:
        v=h[r[0]][r[1]];v=v[v<255]/3.
        if len(v)>2:hh[i]=np.percentile(v,80)
    r=masque(q,-2.0,1,-4200,-12900,O1.shape[:2])
    if r:
        c=O1[r[0]][r[1]]
        if len(c)>6 and c.max()>0:col[i]=np.median(c,0)[::-1];ok[i]=col[i].sum()>20
H=hh[np.array([q[5]==2 for q in M])];print('hauteurs maisons',np.percentile(H,[5,25,50,75,95]).round(1),'couleur ok',ok.mean().round(3))
# correction : la photo est sombre et bleutée ; on ramène la chaussée à un gris neutre
rr=[]
for r in C['rues']:
    if r['g'] in('secondary','tertiary','residential'):
        for a in r['p'][1:-1]:
            j,i=int(a[1]/10+12900),int(a[0]/10+4200)
            if 0<=j<O1.shape[0] and 0<=i<O1.shape[1] and O1[j,i].any():rr.append(O1[j,i][::-1])
g=np.median(np.array(rr),0);print('chaussee',g)
gain=np.array([128,128,130.])/g;col2=np.clip(col*gain,0,255)
# ---------- le rôle : chaque unité avec bâtiment prend la maison la plus proche (une seule fois)
R=U[U[:,6]>1700];xy=np.array([[q[0]/10,q[1]/10] for q in M]);K=np.array([q[5]==2 for q in M]);T=cKDTree(xy[K]);idx=np.nonzero(K)[0];d,i=T.query(R[:,:2],k=5,distance_upper_bound=90)
P=sorted((d[a,b],a,idx[i[a,b]]) for a in range(len(R)) for b in range(5) if np.isfinite(d[a,b]));pu={};pm={}
for dd,a,b in P:
    if a in pu or b in pm:continue
    pu[a]=b;pm[b]=a
print('maisons avec fiche',len(pm),'/',K.sum())
an=np.zeros(N,int);et=np.zeros(N,int);lien=np.zeros(N,int);genre=np.zeros(N,int);log_=np.zeros(N,int)
for b,a in pm.items():an[b]=R[a,6];et[b]=R[a,5];lien[b]=R[a,8];genre[b]=R[a,9];log_[b]=R[a,10]
# les autres : comme les voisines
T2=cKDTree(xy[list(pm)]);lp=list(pm)
for b in idx:
    if b not in pm:
        _,q=T2.query(xy[b],k=3);an[b]=int(np.median([an[lp[j]] for j in q]));et[b]=2 if hh[b]>6.6 else 1
print('etages vs hauteur',[(e,np.percentile(hh[(et==e)&(an>0)],[10,50,90]).round(1).tolist()) for e in(1,2)])
print('genres',np.unique(genre,return_counts=True))
np.savez('maisons.npz',hh=hh,col=col2,ok=ok,an=an,et=et,lien=lien,genre=genre,log=log_)
# ---------- les arbres proches de où on peut aller
A=np.fromfile('/tmp/arb.bin',dtype=[('i','<u2'),('j','<u2'),('h','u1')]);ax=A['i']*2.-4200+1;az=A['j']*2.-12900+1
sr=np.zeros((4375,2100),bool);st=sr.copy()
def ligne(m,p):cv2.polylines(m,[np.array([[(a[0]/10+4200)/4,(a[1]/10+12900)/4] for a in p]).round().astype(np.int32)],False,1)
a1=np.zeros(sr.shape,'u1');a2=a1.copy()
for r in C['rues']:ligne(a1,r['p'])
for q in M:a1[min(4374,max(0,int((q[1]/10+12900)/4))),min(2099,max(0,int((q[0]/10+4200)/4)))]=1
for s in C['sentiers']:ligne(a2,s['p'])
d1=nd.distance_transform_edt(a1==0)*4;d2=nd.distance_transform_edt(a2==0)*4
jj=np.clip(((az+12900)/4).astype(int),0,4374);ii=np.clip(((ax+4200)/4).astype(int),0,2099)
for D1,D2 in((60,25),(90,35),(120,40)):print(D1,D2,((d1[jj,ii]<D1)|(d2[jj,ii]<D2)).sum())
np.savez('arbres.npz',x=ax,z=az,h=A['h'],d1=d1[jj,ii].astype('f4'),d2=d2[jj,ii].astype('f4'))
c=np.array([O4[jj+a,ii+b] for a,b in((0,0),)])[0].astype(float);j1=np.clip((az+12900).astype(int),0,17499);i1=np.clip((ax+4200).astype(int),0,8399);c1=O1[j1,i1].astype(float);u=c1.sum(1)>10
print('couleur arbres z17',np.percentile(c1[u],[10,50,90],axis=0).round().tolist());print('z15',np.percentile(c,[10,50,90],axis=0).round().tolist())
