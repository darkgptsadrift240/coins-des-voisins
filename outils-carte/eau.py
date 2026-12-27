import numpy as np,json
from scipy import ndimage as nd
from PIL import Image
R=np.load('relief.npz');W0=R['W0'];niv=R['niv'];MZ,MX=W0.shape;k=2
r=lambda a:a[:MZ//k*k,:MX//k*k].reshape(MZ//k,k,MX//k,k).mean((1,3))
m=r(W0.astype('f4'));lac,n=nd.label(W0);t=np.bincount(lac.ravel());riv=np.isin(lac,[i for i in range(1,n+1) if t[i]*16>60000 and (np.ptp(np.nonzero(lac==i)[0])*4>1500)]);mr=r(riv.astype('f4'))
# niveau lissé le long de la rivière, pis on descend
N=r(np.where(riv,niv,0))/np.maximum(mr,1e-6);w=(mr>.3).astype('f4');s=5;L=nd.gaussian_filter(np.where(w>0,N,0),s)/np.maximum(nd.gaussian_filter(w,s),1e-5);gz,gx=np.gradient(L,8);ok=nd.binary_erosion(w>0,iterations=1)
# la rivière est un ruban : le sens vient de l’axe local, le signe de la pente
S=nd.gaussian_filter(w,3.2);sz,sx=np.gradient(S);a=nd.gaussian_filter(sx*sx,4);b=nd.gaussian_filter(sz*sz,4);c=nd.gaussian_filter(sx*sz,4);th=.5*np.arctan2(2*c,a-b)+np.pi/2;dx,dz=np.cos(th),np.sin(th);sg=np.sign(-(nd.gaussian_filter(gx,6)*dx+nd.gaussian_filter(gz,6)*dz));sg[sg==0]=1;dx*=sg;dz*=sg
u=nd.gaussian_filter(dx*w,2.0);v=nd.gaussian_filter(dz*w,2.0);l=np.maximum(np.hypot(u,v),1e-5);u/=l;v/=l
p=np.hypot(gx,gz);rap=np.clip((nd.gaussian_filter(p*w,2)/np.maximum(nd.gaussian_filter(w,2),1e-4)-.004)/.014,0,1);z=nd.binary_dilation(w>0,iterations=2)
print('pente riviere',np.percentile(p[ok],[10,50,90,98]).round(4),'rapides',(rap[ok]>.4).mean().round(3),'sens moyen z',v[ok].mean().round(2))
im=np.zeros((*u.shape,3),'u1');im[...,0]=np.where(z,np.round((u*.5+.5)*62)*4,128);im[...,1]=np.where(z,np.round((v*.5+.5)*62)*4,128);im[...,2]=np.where(z,np.round(rap*20)*12,0);Image.fromarray(im).save('/home/claude/drift/jeu-essai/q/courant.png',optimize=True)
import os;print(im.shape,os.path.getsize('/home/claude/drift/jeu-essai/q/courant.png')//1024,'Ko')
