# photo aérienne libre -> repère du jeu : 1 m autour du monde, 4 m partout
import json,numpy as np,cv2,math
b=open('/mnt/user-data/uploads/Downloads/sainte_brigitte_aerien.paq','rb').read();n=int(b[:8]);I=json.loads(b[8:8+n]);o=8+n
T={}
for z,x,y,l in I:T[(z,x,y)]=b[o:o+l];o+=l
cx,cz=json.load(open('cale.json'));A,B,C,D=cx[0],cx[1],cz[0],cz[1];det=A*D-B*C
def mos(z,pas,X0,Z0,NX,NZ):
    ks=[k for k in T if k[0]==z];x0=min(k[1] for k in ks);y0=min(k[2] for k in ks);x1=max(k[1] for k in ks);y1=max(k[2] for k in ks)
    M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256,3),'u1')
    for k in ks:M[(k[2]-y0)*256:(k[2]-y0+1)*256,(k[1]-x0)*256:(k[1]-x0+1)*256]=cv2.imdecode(np.frombuffer(T[k],'u1'),1)
    out=np.zeros((NZ,NX,3),'u1');xs=X0+(np.arange(NX)+.5)*pas
    for j in range(0,NZ,512):
        zs=Z0+(np.arange(j,min(NZ,j+512))+.5)*pas;X,Z=np.meshgrid(xs-cx[2],zs-cz[2]);la=(A*Z-C*X)/det+46.98;lo=(D*X-B*Z)/det-71.2
        nn=2**z*256;u=(lo+180)/360*nn-x0*256;r=np.radians(la);v=(1-np.log(np.tan(r)+1/np.cos(r))/math.pi)/2*nn-y0*256
        out[j:j+len(zs)]=cv2.remap(M,(u-.5).astype('f4'),(v-.5).astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    return out
if __name__=='__main__':
    a=mos(17,1,-4200,-12900,8400,17500);cv2.imwrite('ortho/o1.png',a,[cv2.IMWRITE_PNG_COMPRESSION,1]);p=mos(15,4,-4200,-12900,2100,4375);cv2.imwrite('ortho/o4.png',p)
    c=a[12900-330:12900+330,4200-430:4200+430];cv2.imwrite('/tmp/o1.jpg',c);cv2.imwrite('/tmp/o4.jpg',cv2.resize(p,(840,1750)))
