# le masque de la rue de Fred pour le printemps, l’été pis l’automne : à combien de mètres on est du bord de l’asphalte (R), pis du gravier (G)
import cv2,numpy as np
A=cv2.imread('jeu-essai/q/t0.jpg');N=2048;M=N/280
L=cv2.GaussianBlur(cv2.cvtColor(A,cv2.COLOR_BGR2GRAY),(0,0),1.2).astype(np.float32)/255
as_=np.zeros((N,N),np.uint8);k=N/900
P=np.array([(393,49),(408,49),(420,53),(428,60),(431,69),(427,79),(418,91),(411,102),(407,114),(405.6,130),(405.6,632)])*k
cv2.polylines(as_,[np.round(P*8).astype(np.int32)],False,255,int(5.4*M),cv2.LINE_AA,3)
cv2.line(as_,tuple(int(v*8*k) for v in(405.6,216)),tuple(int(v*8*k) for v in(612,216)),255,int(5.6*M),cv2.LINE_AA,3)
bas=((L<.62)&(np.arange(N)[:,None]>610*k)).astype(np.uint8)*255;bas=cv2.morphologyEx(bas,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));as_=cv2.max(as_,bas)
# les coins arrondis aux croisements
r=int(4.2*M);e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));as_=cv2.max(as_,cv2.morphologyEx(cv2.copyMakeBorder(as_,r,r,r,r,cv2.BORDER_CONSTANT),cv2.MORPH_CLOSE,e)[r:-r,r:-r])
b=cv2.GaussianBlur(L,(0,0),5);print('neige',np.median(b),'min',b.min())
gr=((b<np.median(b)-.045)).astype(np.uint8)*255;gr[int(608*k):]=0
gr[(as_>0)]=0;gr=cv2.morphologyEx(gr,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)));gr=cv2.morphologyEx(gr,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))
# le bout bleu en haut à droite, c’est l’escalier de la rivière : pas de gravier
gr[:int(72*k),int(436*k):]=0
gr=cv2.max(gr,cv2.bitwise_and(cv2.dilate(gr,np.ones((25,25),np.uint8)),cv2.dilate(as_,np.ones((25,25),np.uint8))))
def sd(m):
    m=(m>127).astype(np.uint8);d=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5);return np.clip(128+d/M*25.5,0,255).astype(np.uint8)
o=np.zeros((N,N,3),np.uint8);o[:,:,2]=sd(as_);o[:,:,1]=sd(gr);o=cv2.resize(o,(1024,1024),interpolation=cv2.INTER_AREA)
cv2.imwrite('jeu-essai/q/masque_ete.png',o);v=np.zeros((N,N,3),np.uint8);v[:]=(60,130,70);v[gr>127]=(150,160,170);v[as_>127]=(80,80,80);cv2.imwrite('/tmp/im/masque.jpg',cv2.resize(v,(900,900)))
import os;print(os.path.getsize('jeu-essai/q/masque_ete.png'))
