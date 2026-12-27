import numpy as np,json,math,subprocess,cv2
from scipy.spatial import cKDTree
h=np.load('mhc2.npy');NZ,NX=h.shape;C=json.load(open('carte.json'));O1=cv2.imread('ortho/o1.png')
f=lambda x,z:((x+4200)/2,(z+12900)/2)
def coins(q,mx=0):
    x,z,w,d=[v/10 for v in q[:4]];a=math.radians(q[4]);s,c=math.sin(a),math.cos(a);w+=mx;d+=mx
    return [(x+u*w/2*c+v*d/2*s,z-u*w/2*s+v*d/2*c) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
m=np.zeros((NZ,NX),'u1')
for q in C['maisons']:cv2.fillPoly(m,[np.array([f(*p) for p in coins(q,2.6)]).round().astype(np.int32)],1)
for b in C['bat']:P=np.array([f(*p) for p in b['p']]).round().astype(np.int32);cv2.fillPoly(m,[P],1);cv2.polylines(m,[P],True,1,2)
for l in C['lignes']:cv2.polylines(m,[np.array([f(p[0]/10,p[1]/10) for p in l]).round().astype(np.int32)],False,1,2)
h.tofile('/tmp/mhc.raw');m.tofile('/tmp/mm.raw');print(subprocess.run(['./arbres','/tmp/mhc.raw','/tmp/mm.raw',str(NX),str(NZ),'/tmp/arb.bin'],capture_output=True,text=True).stdout)
A=np.fromfile('/tmp/arb.bin',dtype=[('i','<u2'),('j','<u2'),('h','u1')]);ax=A['i']*2.-4200;az=A['j']*2.-12900;ah=A['h']/3.
# ---------- le rôle : position tirée du numéro (MTM), année, étages, aire
cx,cz=json.load(open('cale.json'))
def TMinv(E,N):
    a=6378137.;fl=1/298.257222101;e2=fl*(2-fl);k0=.9999;M=N/k0;mu=M/(a*(1-e2/4-3*e2**2/64-5*e2**3/256));e1=(1-math.sqrt(1-e2))/(1+math.sqrt(1-e2));p=mu+(3*e1/2-27*e1**3/32)*np.sin(2*mu)+(21*e1**2/16-55*e1**4/32)*np.sin(4*mu)+151*e1**3/96*np.sin(6*mu)
    ep=e2/(1-e2);C1=ep*np.cos(p)**2;T1=np.tan(p)**2;N1=a/np.sqrt(1-e2*np.sin(p)**2);R1=a*(1-e2)/(1-e2*np.sin(p)**2)**1.5;D=(E-304800)/(N1*k0)
    la=p-(N1*np.tan(p)/R1)*(D**2/2-(5+3*T1+10*C1-4*C1**2-9*ep)*D**4/24);lo=(D-(1+2*T1+C1)*D**3/6)/np.cos(p);return np.degrees(la),np.degrees(lo)-70.5
R=[l.split(';') for l in open('/mnt/user-data/uploads/Downloads/sainte_brigitte_batiments.txt').read().split('\n')];U=[]
for r in R:
    k=r[0]
    if len(k)<10 or not k.isdigit():continue
    E=200000+int(k[0:2])*1000+int(k[4])*100+int(k[6:8]);N=5200000+int(k[2:4])*1000+int(k[5])*100+int(k[8:10])
    if int(k[2:4])>50:N-=100000
    la,lo=TMinv(np.float64(E),np.float64(N));x=cx[0]*(lo+71.2)+cx[1]*(la-46.98)+cx[2];z=cz[0]*(lo+71.2)+cz[1]*(la-46.98)+cz[2]
    v=lambda s:float(s) if s else 0
    U.append((x,z,v(r[1]),v(r[2]),v(r[3]),v(r[4]),v(r[5]),v(r[6]),v(r[7]),v(r[8]),v(r[9])))
U=np.array(U);print('role',len(U),'x',U[:,0].min().round(),U[:,0].max().round(),'z',U[:,1].min().round(),U[:,1].max().round())
M=np.array(C['maisons'],float);mx=M[:,0]/10;mz=M[:,1]/10
# colonnes : x z usage front terrain etages annee aire lien genre logements
res=U[(U[:,6]>1700)];print('avec année',len(res));T=cKDTree(res[:,:2]);d,i=T.query(np.c_[mx,mz]);print('distance maison-role',np.percentile(d[M[:,5]==2],[10,50,75,90,95]).round(1));print('annees',np.percentile(res[:,6],[5,25,50,75,95]),'etages',np.unique(res[:,5],return_counts=True),'genre',np.unique(res[:,9],return_counts=True),'lien',np.unique(res[:,8],return_counts=True))
np.savez('role.npz',U=U)
