import json,numpy as np,ctypes,subprocess
Q='/home/claude/drift/jeu-essai/q/';I=json.load(open(Q+'scene.json'));B=open(Q+'scene.bin','rb').read();G=I['grille'];bits=np.unpackbits(np.frombuffer(open(Q+'obst.bin','rb').read(),np.uint8),bitorder='little')[:G['w']*G['h']].reshape(G['h'],G['w'])
def H(x,z):return -np.clip(-17-z,0,31)*.17+np.clip(z-13,0,20)*.08+np.clip(z-55,0,10)*.17+np.clip(z-132,0,64)*.12
W,Hh=G['w']*2,G['h']*2;c=G['c']/2
sn=np.full((Hh,W),-9,np.float32);du=np.zeros((Hh,W),np.uint8);bl=np.zeros((Hh,W),np.float32)
stat={}
for g in I['groupes']:
    n=g['n'];P=np.frombuffer(B,'<u2',n*3,g['p']).reshape(-1,3)*np.array(g['sc'])+np.array(g['mn']);C=np.frombuffer(B,'u1',n*3,g['c']).reshape(-1,3).astype(int);T=np.frombuffer(B,'<u4' if g['big'] else '<u2',g['ni'],g['i']).reshape(-1,3).astype(int)
    A=P[T];col=C[T].mean(1);blanc=(col.min(1)>178)&(col.max(1)-col.min(1)<42)&(not g['tex'] or g['sol'])&(not g['glass'])
    k=(bool(g['tex']),g['sol'],bool(g['glass']),g['alpha']);stat[k]=stat.get(k,0)+len(T)
    m=np.maximum(np.linalg.norm(A[:,0]-A[:,1],axis=1),np.maximum(np.linalg.norm(A[:,1]-A[:,2],axis=1),np.linalg.norm(A[:,2]-A[:,0],axis=1)))
    for t in range(len(T)):
        a=A[t];L=m[t]
        if L>60:continue
        nn=min(260,max(1,int(np.ceil(L/.12))));
        if nn==1:pts=a.mean(0)[None]
        else:
            ii,jj=np.meshgrid(np.arange(nn+1),np.arange(nn+1));q=ii+jj<=nn;u=ii[q]/nn;v=jj[q]/nn;pts=a[0]+(a[1]-a[0])*u[:,None]+(a[2]-a[0])*v[:,None]
        i=((pts[:,0]-G['x0'])/c).astype(int);j=((pts[:,2]-G['z0'])/c).astype(int);y=pts[:,1]-H(pts[:,0],pts[:,2]);o=(i>=0)&(j>=0)&(i<W)&(j<Hh)&(y>-1)&(y<1.9)
        if not o.any():continue
        i,j,y=i[o],j[o],y[o]
        if blanc[t]:np.maximum.at(sn,(j,i),y)
        else:
            q=(y>.4)&(y<1.5);du[j[q],i[q]]=1
print(stat);np.savez('neige_carte.npz',sn=sn,du=du,bits=bits)
