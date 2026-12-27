# relief final (10 m) : rues adoucies, rivière à niveau, terrains à plat ; + carte de nature (8 m)
import json,gzip,math,numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image,ImageDraw
D=json.load(open('brut.json'));O=json.load(open('sainte_brigitte_osm.json'));cx,cz=json.load(open('cale.json'))
f=lambda q:(cx[0]*(q[1]+71.2)+cx[1]*(q[0]-46.98)+cx[2],cz[0]*(q[1]+71.2)+cz[1]*(q[0]-46.98)+cz[2])
A0=np.frombuffer(gzip.open('sainte_brigitte_relief.gz').read(),'<i2').reshape(916,431)/20.
X0,Z0,X1,Z1=-4200,-12900,4200,4600;PAS=8;NX=(X1-X0)//PAS+1;NZ=(Z1-Z0)//PAS+1
xs=np.arange(NX)*PAS+X0;zs=np.arange(NZ)*PAS+Z0;GX,GZ=np.meshgrid(xs,zs)
A0=nd.gaussian_filter(A0,.7)
H=nd.map_coordinates(A0,[(GZ+13300)/20,(GX+4300)/20],order=3,mode='nearest')
# le lidar au mètre près, là où il y en a (presque partout)
L5=np.load('mnt5.npy');vL=~np.isnan(L5);f5=np.where(vL,L5,0);s_=1.0;L5s=nd.gaussian_filter(f5,s_)/np.maximum(nd.gaussian_filter(vL.astype('f4'),s_),1e-6)
Hl=nd.map_coordinates(L5s,[(GZ-Z0)/5,(GX-X0)/5],order=1,mode='nearest');wl=nd.map_coordinates(nd.gaussian_filter((nd.binary_erosion(vL,iterations=6)).astype('f4'),6),[(GZ-Z0)/5,(GX-X0)/5],order=1,mode='nearest');wl=np.clip(wl*1.6-.3,0,1)
m_=wl>.9;ec=nd.gaussian_filter(np.where(m_,Hl-H,0),14)/np.maximum(nd.gaussian_filter(m_.astype('f4'),14),1e-3);H=np.where(wl>0,Hl*wl+(H+ec)*(1-wl),H+ec);print('ecart lidar',np.median(np.abs((Hl-H)[m_])))
def lireH(G,x,z):return nd.map_coordinates(G,[(np.asarray(z)-Z0)/PAS,(np.asarray(x)-X0)/PAS],order=1,mode='nearest')
demi=lambda g:4.6 if g in('secondary','tertiary') else 2.3 if g=='service' else 3.4
# ---------- eau, à 4 m
R=4;MX=(X1-X0)//R;MZ=(Z1-Z0)//R;px=lambda P:[((x-X0)/R,(z-Z0)/R) for x,z in P]
eau=Image.new('L',(MX,MZ),0);dr=ImageDraw.Draw(eau)
for P in D['eau']:
    if len(P)>2: dr.polygon(px(P),fill=1)
for P in D['iles']: dr.polygon(px(P),fill=0)
for r in D['ruisseaux']:
    if r['g']=='stream': dr.line(px(r['p']),fill=2,width=1)
E_=np.array(eau);W=(E_==1);ruis=(E_==2)
import cv2
o4=cv2.imread('ortho/o4.png').astype(int)[:MZ,:MX];grv=W&(o4.sum(2)>265)&(o4[...,2]>o4[...,0]+6);grv=nd.binary_opening(grv,iterations=1);grv=nd.binary_closing(grv,iterations=2)&W;print('greves',grv.sum()*16/1e4,'ha');W0=W.copy();W=W&~grv
# niveau de l'eau : le relief lu dans l'eau, lissé le long du cours
yy,xx=np.nonzero(W);
hw_=lireH(H,xx*R+X0+R/2,yy*R+Z0+R/2)
num=np.zeros(W.shape,'f4');num[yy,xx]=hw_;m=W.astype('f4')
lac,nl=nd.label(W);tail=np.bincount(lac.ravel())
def lisse(num,m,s):return nd.gaussian_filter(num*m,s)/np.maximum(nd.gaussian_filter(m,s),1e-6)
niv=lisse(num,m,16)
for i in range(1,nl+1):
    if tail[i]*R*R<30000: # un étang est plat
        q=lac==i;niv[q]=np.percentile(num[q],20)
print('eau',W.sum()*R*R/1e4,'ha, morceaux',nl)
# ---------- les rues : un graphe aux 5 m, on adoucit la pente
P=[];cle={};G=[]
def noeud(p):
    k=(round(p[0],1),round(p[1],1))
    if k not in cle: cle[k]=len(P);P.append(p);G.append(set())
    return cle[k]
seg=[]
for r in D['rues']:
    q=r['p'];ids=[]
    for i in range(len(q)):
        if i:
            a,b=q[i-1],q[i];n=max(1,math.ceil(math.dist(a,b)/5))
            for j in range(1,n):ids.append(noeud((a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n)))
        ids.append(noeud(tuple(q[i])))
    for a,b in zip(ids,ids[1:]):
        if a!=b:G[a].add(b);G[b].add(a);seg.append((a,b,demi(r['g'])))
P=np.array(P);h0=lireH(H,P[:,0],P[:,1]);h=h0.copy()
# au-dessus de l'eau (les ponts) : on oublie le relief, on relie les deux rives
dW=nd.distance_transform_edt(~W)*R;pw=dW[np.clip(((P[:,1]-Z0)/R).astype(int),0,MZ-1),np.clip(((P[:,0]-X0)/R).astype(int),0,MX-1)]<9
I=[];J=[];
for i,g in enumerate(G):
    for j in g:I.append(i);J.append(j)
from scipy.sparse import csr_matrix
L=csr_matrix((np.ones(len(I)),(I,J)),shape=(len(P),len(P)));deg=np.asarray(L.sum(1)).ravel();moy=lambda h:(L@h)/np.maximum(deg,1)
w=np.where(pw,0,.03)
for k in range(1600):h=(h+moy(h))/2;h=h*(1-w)+h0*w
ea=np.array([s[0] for s in seg]);eb=np.array([s[1] for s in seg]);el=np.maximum(2,np.hypot(*(P[ea]-P[eb]).T))
for k in range(700):
    dh=h[eb]-h[ea];lim=.155*el;ex=np.sign(dh)*np.maximum(0,np.abs(dh)-lim)*.35
    a_=np.zeros(len(P));np.add.at(a_,ea,ex);np.add.at(a_,eb,-ex);h=h+a_/np.maximum(1,deg/2)
for k in range(12):h=(h+moy(h))/2
pen=np.array([abs(h[a]-h[b])/max(1,math.dist(P[a],P[b])) for a,b,_ in seg]);p0=np.array([abs(h0[a]-h0[b])/max(1,math.dist(P[a],P[b])) for a,b,_ in seg])
print('points de rue',len(P),'pente av/ap p95 max',np.percentile(p0,95).round(3),p0.max().round(3),np.percentile(pen,95).round(3),pen.max().round(3),'ecart',np.percentile(np.abs(h-h0)[~pw],[50,95,100]).round(1),'ponts',pw.sum())
larg=np.zeros(len(P))
for a,b,w_ in seg:larg[a]=max(larg[a],w_);larg[b]=max(larg[b],w_)
# ---------- on fond les rues dans le relief
T=cKDTree(P);d,i=T.query(np.c_[GX.ravel(),GZ.ravel()],k=6,distance_upper_bound=60)
ok=np.isfinite(d);i2=np.where(ok,i,0);wq=np.where(ok,1/(d*d+4),0);hr=(wq*h[i2]).sum(1)/np.maximum(wq.sum(1),1e-9);bord=np.where(ok[:,0],d[:,0]-larg[i2[:,0]],99)
hr=hr.reshape(H.shape);bord=bord.reshape(H.shape)
Hn=H.copy()
# maisons et commerces : le terrain un peu aplati
C=np.array([np.mean(b['p'],0) for b in D['bat']]);hc=lireH(H,C[:,0],C[:,1])
dm,im=cKDTree(C).query(np.c_[GX.ravel(),GZ.ravel()],k=3,distance_upper_bound=26);om=np.isfinite(dm);wm=np.where(om,np.exp(-(dm/9)**2),0);hm=(wm*hc[np.where(om,im,0)]).sum(1)/np.maximum(wm.sum(1),1e-9);am=np.clip(wm.max(1),0,1)*.65
Hn=Hn*(1-am.reshape(H.shape))+hm.reshape(H.shape)*am.reshape(H.shape)
# le talus : ça remonte ou descend pas plus que 1 pour 2.2 passé l'accotement
t=np.clip((bord-5)/16,0,1);t=t*t*(3-2*t);Hc=hr*(1-t)+Hn*t;Hn=np.where(bord<24,Hc,Hn)
# l'eau : creux sous le relief
wx=np.clip(((GX-X0)/R).astype(int),0,MX-1);wz=np.clip(((GZ-Z0)/R).astype(int),0,MZ-1)
nx,nz_=nd.distance_transform_edt(~W,return_indices=True)[1][:, wz, wx];nivp=niv[nx,nz_];dw=dW[wz,wx]
pont=bord<9
Hs=np.where(dw<=R*1.2,nivp,np.where(dw<40,np.maximum(Hn,nivp+.12),Hn))
fl=nd.gaussian_filter(Hs,.8);z_=(dw>R*1.2)&(dw<18)&(bord>4);Hs=np.where(z_,np.maximum(fl,nivp+.08),Hs)
# H : là où on marche et roule (les ponts restent en haut) ; creux : de combien le sol est plus bas
Hf=np.where(pont&(dw<30),np.maximum(hr,nivp+1.8),Hs);creux=np.clip(Hf-Hs,0,25.4);creux[~(pont&(dw<30))]=0
print('creux',(creux>.5).sum(),creux.max().round(1),'H',Hf.min().round(1),Hf.max().round(1))
for n,x,z in(('chez Fred',0,0),('IGA',-100,-1917),('ile Ench.',-289,1599),('village',540,-2900)):print(n,lireH(Hf,[x],[z]).round(1))
np.savez_compressed('relief.npz',grv=grv,W0=W0,PAS=PAS,H=Hf.astype('f4'),creux=creux.astype('f4'),W=W,ruis=ruis,niv=niv.astype('f4'),dW=dW.astype('f4'),bord=bord.astype('f4'))
u=np.round((Hf-150)*20).astype('u2');im=np.zeros((NZ,NX,3),'u1');im[...,0]=u>>8;im[...,1]=u&255;im[...,2]=np.round(creux*10);Image.fromarray(im).save('relief.png');import os;print('relief.png',os.path.getsize('relief.png')//1024,'Ko',NX,NZ)
gy,gx=np.gradient(Hf,PAS);Image.fromarray(np.clip(128+(gy-gx)*200,0,255).astype('u1')).save('/tmp/relief2.png')
