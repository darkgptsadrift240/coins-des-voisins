import json,math,numpy as np,cv2,os,gzip
from scipy import ndimage as nd
from PIL import Image
C=json.load(open('carte.json'));R=np.load('relief.npz');X0,Z0,X1,Z1=-4200,-12900,4200,4600;PAS=int(R['PAS']);NX=(X1-X0)//PAS+1;NZ=(Z1-Z0)//PAS+1
Q=np.load('maisons.npz');h=np.load('mhc2.npy');OUT='/home/claude/drift/jeu-essai/q/'
# ---------- maisons
M=[]
for i,q in enumerate(C['maisons']):
    c=Q['col'][i];rgb=int(c[0])>>3<<11|int(c[1])>>2<<5|int(c[2])>>3
    M.append(q[:6]+[int(round(min(12,max(0,Q['hh'][i]))*10)),int(Q['an'][i]),int(Q['genre'][i]),int(Q['et'][i]),int(Q['lien'][i]),rgb])
# ---------- commerces et lieux, à leur vraie place
def cen(b):return np.mean(b['p'],0)
S=[];pris=set()
def bat(x,z,r=26):
    m=min(((math.dist(cen(b),(x,z)),i) for i,b in enumerate(C['bat'])),default=(99,None));return m[1] if m[0]<r else None
def mai(x,z,r=26):
    m=min((math.dist((q[0]/10,q[1]/10),(x,z)),-q[2]*q[3],i) for i,q in enumerate(M));return m[2] if m[0]<r else None
def rect(i):
    q=M[i];x,z,w,d=[v/10 for v in q[:4]];a=math.radians(q[4]);s,c=math.sin(a),math.cos(a);return [[round(x+u*w/2*c+v*d/2*s,1),round(z-u*w/2*s+v*d/2*c,1)] for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
ot=set()
for s,x,z,st in [('place',62,-295,''),('station',198,-633,'coin'),('station',758,-3240,'express'),('station',-415,2440,'station'),('epicerie',-95,-1917,'epicerie'),('garage',32,-1830,'garage'),('caserne',463,-3048,'caserne'),('moto',642,-3166,'moto'),('salon',705,-3112,'salon'),('quincaillerie',533,-3006,'magasin'),('resto',538,-2961,'resto'),('casse',209,-702,'casse'),('mairie',563,-2921,'mairie'),('eglise',566,-2885,''),('poste',460,-2833,'poste'),('ecole',538,-2771,''),('ecole',870,-3020,''),('ecole',1091,-3298,''),('golf',-199,-1685,''),('centre',-823,-674,''),('residence',371,-3020,''),('garderie',810,-3094,''),('municipal',-590,-978,'')]:
    i=bat(x,z,34 if s!='station' else 20)
    if i is not None and i not in pris:pris.add(i);S.append({'s':s,'y':st,'p':[[round(a,1),round(b,1)] for a,b in C['bat'][i]['p']]});continue
    j=mai(x,z,30)
    if j is not None:ot.add(j);S.append({'s':s,'y':st,'p':rect(j)});continue
    S.append({'s':s,'y':st,'c':[x,z]});print('sans bâtisse',s,x,z)
for i,b in enumerate(C['bat']):
    if i in pris:continue
    c=cen(b)
    if any(math.dist(c,np.mean(q['p'],0))<22 for q in S if 'p' in q):print('double',c.round());continue
    S.append({'s':'gros','y':'','p':[[round(a,1),round(b_,1)] for a,b_ in b['p']]})
M=[q for i,q in enumerate(M) if i not in ot]
print('lieux',[(q['s'],np.round(np.mean(q['p'],0)).astype(int).tolist() if 'p' in q else q['c']) for q in S])
# ---------- nature 8 m : eau, terrain ouvert tondu, hauteur du bois
R4=4;W=R['W'];MZ,MX=W.shape;sd=lambda m:nd.distance_transform_edt(~m)*R4-nd.distance_transform_edt(m)*R4+(m*R4-R4/2)
H2=None
def masq(ty):
    m=np.zeros((MZ,MX),'u1')
    for q in C['places']:
        if q['s'] in ty and len(q['p'])>2:cv2.fillPoly(m,[np.array([[(a/10-X0)/R4,(b/10-Z0)/R4] for a,b in q['p']]).round().astype(np.int32)],1)
    return m>0
gz=masq(('golf_fairway','golf_green','golf_tee','champ','soccer','baseball','cimetiere','loisirs'))
H2=np.where(h==255,0,h).astype('f4')[:MZ*2,:MX*2]/3.;bm=np.zeros(H2.shape,'u1')
for q in M:
    x,z,w,d=[v/10 for v in q[:4]];a=math.radians(q[4]);s_,c_=math.sin(a),math.cos(a);w+=3;d+=3;cv2.fillPoly(bm,[np.array([[(x+u*w/2*c_+v*d/2*s_-X0)/2,(z-u*w/2*s_+v*d/2*c_-Z0)/2] for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]).round().astype(np.int32)],1)
for b in S:
    if 'p' in b:cv2.fillPoly(bm,[np.array([[(a-X0)/2,(z-Z0)/2] for a,z in b['p']]).round().astype(np.int32)],1)
bm=nd.binary_dilation(bm,iterations=1);H2[bm]=0;H2[H2<2.2]=0
red=lambda a,k:a[:a.shape[0]//k*k,:a.shape[1]//k*k].reshape(a.shape[0]//k,k,a.shape[1]//k,k)
cov=red((H2>0).astype('f4'),4).mean((1,3));hm=red(H2,4).sum((1,3))/np.maximum(red((H2>0).astype('f4'),4).sum((1,3)),1);
# le bord gauche sans lidar : on reprend le voisinage
nv=red((h[:MZ*2,:MX*2]==255).astype('f4'),4).mean((1,3))>.5;cov[nv]=.9;hm[nv]=13
B=np.where(cov>.22,np.clip(hm*np.clip(cov*1.25,0,1),2,31)*8,0)
im=np.zeros((*B.shape,3),'u1');r2=lambda a:red(a,2).mean((1,3))
B=np.round(nd.gaussian_filter(B,.7)/12)*12;B[B<14]=0
A1=np.clip(128+r2(sd(W))*2,0,255);A2=np.clip(128+r2(sd(gz))*2,0,255);k0,k1=min(B.shape[0],A1.shape[0]),min(B.shape[1],A1.shape[1]);im=im[:k0,:k1];im[...,0]=A1[:k0,:k1];im[...,1]=A2[:k0,:k1];im[...,2]=B[:k0,:k1]
Image.fromarray(im).save(OUT+'nature.png',optimize=True);print('nature',im.shape,os.path.getsize(OUT+'nature.png')//1024,'Ko');os.system('cp relief.png '+OUT+'relief.png')
# ---------- arbres un par un, près des rues et des sentiers
T=np.load('arbres.npz');O1=cv2.imread('ortho/o1.png');O4=cv2.imread('ortho/o4.png');x,z,ht=T['x'],T['z'],T['h'];ok=((T['d1']<90)|(T['d2']<35))&(x>-4000)&(x<4000)&(z>-12800)&(z<4400);x,z,ht=x[ok],z[ok],ht[ok]
c=O1[np.clip((z-Z0).astype(int),0,17499),np.clip((x-X0).astype(int),0,8399)].astype(int);c4=O4[np.clip(((z-Z0)/4).astype(int),0,4374),np.clip(((x-X0)/4).astype(int),0,2099)].astype(int);c=np.where(c.sum(1,keepdims=True)>10,c,c4)
con=(c.sum(1)<166)&(c[:,1]-c[:,2]<16);print('arbres',len(x),'conifères',con.mean().round(2),'haut',np.percentile(ht/3,[5,50,95]).round(1))
rng=np.random.default_rng(3);x=x+rng.uniform(-.9,.9,len(x));z=z+rng.uniform(-.9,.9,len(z))
GX,GZ=42,88;ci=((x-X0)//200).astype(int);cj=((z-Z0)//200).astype(int);o=np.lexsort((ci,cj));ci,cj,x,z,ht,con=ci[o],cj[o],x[o],z[o],ht[o],con[o];n=np.bincount(cj*GX+ci,minlength=GX*GZ).astype('<u2')
D=np.zeros((len(x),3),'u1');D[:,0]=np.clip((x-X0-ci*200)*1.275,0,255);D[:,1]=np.clip((z-Z0-cj*200)*1.275,0,255);D[:,2]=np.minimum(ht,127)|(con.astype('u1')<<7)
open(OUT+'arbres.bin','wb').write(n.tobytes()+D.tobytes());print('arbres.bin',(len(n)*2+D.size)//1024,'Ko')
# ---------- piscines vues du ciel (pour l'été)
b_=O1[...,0].astype('i2');r_=O1[...,2].astype('i2');bl=(b_-r_>34)&(b_>105);del b_,r_;lb,n_=nd.label(bl);sz=np.bincount(lb.ravel());P=[]
from scipy.spatial import cKDTree
kt=cKDTree([(q[0]/10,q[1]/10) for q in M])
for k in np.nonzero((sz>=5)&(sz<130))[0]:
    if k==0:continue
    pass
ob=nd.center_of_mass(bl,lb,[k for k in np.nonzero((sz>=6)&(sz<120))[0] if k]);sk=[sz[k] for k in np.nonzero((sz>=6)&(sz<120))[0] if k]
for (j,i),s in zip(ob,sk):
    x_,z_=i+X0,j+Z0;dd,q=kt.query((x_,z_))
    if dd<32 and dd>4:P.append([round(x_*10),round(z_*10),round(math.sqrt(s/math.pi)*10)])
print('piscines',len(P))
eau=[]
B0=json.load(open('brut.json'))
from shapely.geometry import Polygon
for p in B0['eau']:
    q=Polygon(p).buffer(0).simplify(2.2)
    for g_ in ([q] if q.geom_type=='Polygon' else list(q.geoms)):
        if g_.area>120:eau.append([[round(a*10),round(b*10)] for a,b in g_.exterior.coords[:-1]])
J={'v':3,'ronds':[[round(a*10),round(b*10)] for a,b in B0['ronds']],'ht':[[[round(a*10),round(b*10)] for a,b in l] for l in B0['ht']],'rues':C['rues'],'lieux':S,'maisons':M,'lignes':C['lignes'],'places':C['places'],'sentiers':C['sentiers'],'eau':eau,'ruisseaux':[{'n':r['n'],'p':[[round(a*10),round(b*10)] for a,b in r['p']]} for r in B0['ruisseaux'] if r['g']=='stream'],'piscines':P,'relief':[NX,NZ,X0,Z0,PAS,150,20],'nature':[im.shape[1],im.shape[0],X0,Z0,8]}
t=json.dumps(J,separators=(',',':'),ensure_ascii=False);open(OUT+'carte2.json','w').write(t);print('carte2',len(t)//1024,'Ko gz',len(gzip.compress(t.encode()))//1024)
