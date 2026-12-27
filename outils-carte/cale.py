import json,math
O=json.load(open('/home/claude/osm/sainte_brigitte_osm.json'));D=json.load(open('/home/claude/drift/jeu-essai/q/carte.json'))
# caler la projection sur la carte du jeu : rues du même nom, bouts communs
import numpy as np
A=[];B=[]
la0=46.98;K=111320*math.cos(math.radians(la0))
G={}
for r in D['rues']:
    if r.get('n'): G.setdefault(r['n'],[]).append(r['p'])
N={}
for e in O:
    t=e.get('t') or {}
    if t.get('highway') and t.get('name') and e.get('p'): N.setdefault(t['name'],[]).append(e['p'])
for n in G:
    if n in N and len(N[n])==1 and len(G[n])==1 and len(N[n][0])==len(G[n][0]):
        for a,b in zip(N[n][0],G[n][0]): A.append(a);B.append(b)
A=np.array(A);B=np.array(B);print(len(A))
X=np.c_[A[:,1],A[:,0],np.ones(len(A))]
cx,rx,_,_=np.linalg.lstsq(X-np.array([-71.2,46.98,0]),B[:,0],rcond=None);cz,rz,_,_=np.linalg.lstsq(X-np.array([-71.2,46.98,0]),B[:,1],rcond=None)
P=np.c_[(X-np.array([-71.2,46.98,0]))@cx,(X-np.array([-71.2,46.98,0]))@cz]
print(cx,cz,np.abs(P-B).max(0),np.median(np.abs(P-B),0))
json.dump([list(cx),list(cz)],open('/home/claude/osm/cale.json','w'))
