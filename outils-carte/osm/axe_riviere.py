# la ligne du milieu de la Montmorency, d’un bout à l’autre de la carte : le plus court chemin dans l’eau, en restant au large
from PIL import Image
import numpy as np,json,heapq,math,os
os.chdir('/home/claude/drift/jeu-essai')
d=json.load(open('q/carte2.json'))
n=np.array(Image.open('q/nature.png').convert('RGBA')).astype(float);c=np.array(Image.open('q/courant.png').convert('RGBA')).astype(float)
W,H,x0,z0,pas=d['nature'];eau=(n[...,0]-128)/2;l=np.hypot(c[...,0]/124-1,c[...,1]/124-1)
cou=l>.2
ys=[y for y in range(100,200) if cou[y,W-1] and eau[y,W-1]<-.6];xs=[x for x in range(500,700) if cou[H-1,x] and eau[H-1,x]<-.6]
S=(ys[len(ys)//2],W-1);B=set((H-1,x) for x in xs)
def cost(y,x):
    e=eau[y,x]
    return 1+9/(max(.6,min(9,-e)))**1.4 if e<-.6 else 30 if e<1.5 else 90
D={S:0};P={};Q=[(0,S)];fin=None
while Q:
    g,s=heapq.heappop(Q)
    if g>D[s]:continue
    if s in B:fin=s;break
    y,x=s
    for dy in(-1,0,1):
        for dx in(-1,0,1):
            a,b=y+dy,x+dx
            if(dy or dx) and 0<=a<H and 0<=b<W and cou[a,b]:
                w=g+math.hypot(dy,dx)*cost(a,b)
                if w<D.get((a,b),1e18):D[(a,b)]=w;P[(a,b)]=s;heapq.heappush(Q,(w,(a,b)))
print('fin',fin,len(D));R=[];s=fin
while s:R.append([x0+(s[1]+.5)*pas,z0+(s[0]+.5)*pas]);s=P.get(s)
A=np.array(R[::-1])
for _ in range(6):A[1:-1]=(A[:-2]+2*A[1:-1]+A[2:])/4
dd=np.diff(A,axis=0);print(len(A),np.hypot(dd[:,0],dd[:,1]).sum())
def lu(x,z):
    u=min(max((x-x0)/pas-.5,0),W-1.001);v=min(max((z-z0)/pas-.5,0),H-1.001);i,j=int(u),int(v);f,g=u-i,v-j
    return (eau[j,i]*(1-f)+eau[j,i+1]*f)*(1-g)+(eau[j+1,i]*(1-f)+eau[j+1,i+1]*f)*g
e=np.array([lu(*p) for p in A]);print('sec',(e>-.5).sum(),'mince',(e>-2).sum(),'max',e.max())
bad=[(int(p[0]),int(p[1]),round(v,1)) for p,v in zip(A,e) if v>-1.2];print([(b[1],float(b[2])) for b in bad if b[1]>-11100])
K=[A[0]]
for p in A[1:]:
    if np.hypot(*(p-K[-1]))>=11:K.append(p)
json.dump([int(round(v)) for p in K for v in p],open('q/riviere.json','w'),separators=(',',':'));print(len(K),os.path.getsize('q/riviere.json'))
# là où la carte a des trous (roches, îlots de gravier), on ouvre un chenal navigable d’environ 13 m le long de la ligne
im=np.array(Image.open('q/nature.png').convert('RGBA'));K=np.array(K);n2=0;pp=np.hypot(*(np.diff(K,axis=0).T))
ek=np.array([lu(*p) for p in K])
lit=set()
for k in range(len(K)-1):
    a,b=K[k],K[k+1]
    if min(ek[max(0,k-1):k+3])<-5.5 and max(ek[max(0,k-1):k+3])<-3.5:continue
    x1,x2=sorted((a[0],b[0]));z1,z2=sorted((a[1],b[1]))
    for j in range(max(0,int((z1-20-z0)/pas)),min(H,int((z2+20-z0)/pas)+1)):
        for i in range(max(0,int((x1-20-x0)/pas)),min(W,int((x2+20-x0)/pas)+1)):
            x=x0+(i+.5)*pas;z=z0+(j+.5)*pas;dx,dz=b-a;t=min(1,max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));q=math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);v=q-7.0
            if v<eau[j,i]:
                eau[j,i]=v;im[j,i,0]=int(round(min(255,max(0,128+2*v))));n2+=1
                if v<1.5:im[j,i,2]=0
print('chenal',n2,'pixels ; sec après :',sum(lu(*p)>-2 for p in K))
Image.fromarray(im[...,:3]).save('q/nature.png',optimize=True);print(os.path.getsize('q/nature.png'))
