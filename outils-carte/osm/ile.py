# l'île au bout de la rue du Carrefour : boisée, de la roche tout le tour, moins d'eau du bord de la ville, plus du bord du bois
import numpy as np
from PIL import Image
from scipy import ndimage as nd
B=Image.open('nature.base.png');im=np.array(B).astype(float);H,W=im.shape[:2];X0,Z0=-4200,-12900
gx,gz=np.meshgrid(np.arange(W)*8+X0+4,np.arange(H)*8+Z0+4);d=(im[...,0]-128)/2
rng=np.random.default_rng(7);n=nd.gaussian_filter(rng.random((H,W)),.8);n=(n-n.mean())/n.std()
def seg(a,b,r):
    v=np.array(b)-np.array(a);t=np.clip(((gx-a[0])*v[0]+(gz-a[1])*v[1])/(v@v),0,1);q=np.hypot(gx-a[0]-t*v[0],gz-a[1]-t*v[1]);return np.clip(1-(q-r)/14,0,1)
ile=np.maximum(seg((196,-44),(168,-8),30),seg((128,14),(96,40),24)) # la grosse pis la petite
ville=np.maximum(seg((168,-62),(140,-26),13),seg((140,-26),(98,2),13));bois=np.maximum(seg((250,-66),(214,-8),14),seg((214,-8),(150,26),16))
d2=d+2.4*ville*(d<6)-2.0*bois*(d<6);terre=(ile>.35)&(d2>2.2)
h=np.where(terre,np.clip(6.2+1.9*n+np.clip(d2-3,0,8)*.35,2.6,12)*np.clip(ile*1.6,0,1),0)
im[...,0]=np.clip(128+2*d2,0,255);im[...,2]=np.where(terre,np.maximum(im[...,2],h*8),im[...,2]);im[...,1]=np.where(terre,np.minimum(im[...,1],128-2*10),im[...,1])
Image.fromarray(np.round(np.clip(im,0,255)).astype('u1'),B.mode).save('/home/claude/drift/jeu-essai/q/nature.png',optimize=True);print('ile',int(terre.sum()),'carreaux boisés',B.mode)
