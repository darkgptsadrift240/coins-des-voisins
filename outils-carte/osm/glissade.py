# Le centre de glissades sur tripes, au pied de la Montagne à Deux Têtes : la côte adoucie, le bois ouvert, le sentier déplacé à côté. Se lance APRÈS ajout.py.
import numpy as np,json,math
from PIL import Image
from scipy import ndimage as nd
Q='/home/claude/drift/jeu-essai/q/';C=json.load(open(Q+'carte2.json'));X0,Z0=-4200,-12900
A=math.radians(75);BX,BZ=-320.,-6810.;u=(math.sin(A),math.cos(A));n=(math.cos(A),-math.sin(A));W=lambda s,w:(BX+u[0]*s+n[0]*w,BZ+u[1]*s+n[1]*w);SW=lambda x,z:((x-BX)*u[0]+(z-BZ)*u[1],(x-BX)*n[0]+(z-BZ)*n[1])
IM=np.array(Image.open(Q+'relief.png'));NZ,NX=IM.shape[:2];H=(IM[...,0].astype(int)*256+IM[...,1])/20.+150;xs=X0+np.arange(NX)*8;zs=Z0+np.arange(NZ)*8
lh=lambda x,z:nd.map_coordinates(H,[(np.asarray(z)-Z0)/8,(np.asarray(x)-X0)/8],order=1,mode='nearest')
# le profil : la moyenne de la côte, lissée, toujours en montant
S=np.arange(-40,262,2.);pr=np.mean([lh(*W(S,w)) for w in np.linspace(-16,16,9)],0);pr=nd.gaussian_filter1d(pr,7)
bas=float(np.interp(18,S,pr));haut=float(np.interp(206,S,pr));t_=np.clip((S-18)/(206-18),0,1);pr=np.where(S>206,haut,bas+(haut-bas)*t_**1.32);pr=np.where(S<18,bas,pr);pr=nd.gaussian_filter1d(pr,2.);print('bas',round(bas,1),'départ',round(haut,1),'pente max',(np.diff(pr)/2).max().round(3))
j0=int((BZ-300-Z0)/8);j1=int((BZ+300-Z0)/8);k0=int((BX-200-X0)/8);k1=int((BX+400-X0)/8);gx,gz=np.meshgrid(xs[k0:k1],zs[j0:j1]);s_,w_=SW(gx,gz);h=H[j0:j1,k0:k1].copy();lis=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
al=lis((46-np.abs(w_-1))/24)*lis((s_+26)/22)*lis((252-s_)/26);h=h*(1-al)+np.interp(s_,S,pr)*al
# la cour du chalet, bien à plat
PAD=dict(s=-3,w=-44,ds=21,dw=19);_p=W(-8,-44);niv=float(lh([_p[0]],[_p[1]])[0])+.25;e=np.hypot(np.maximum(0,np.abs(s_-PAD['s'])-PAD['ds']),np.maximum(0,np.abs(w_-PAD['w'])-PAD['dw']));pa=lis(1-(e-3)/15);h=h*(1-pa)+niv*pa
# la rue bouge pas
from scipy.spatial import cKDTree
rp=np.array([(p[0]/10+(q[0]-p[0])/10*t,p[1]/10+(q[1]-p[1])/10*t) for r in C['rues'] for p,q in zip(r['p'],r['p'][1:]) if abs(p[0]/10-BX)<400 and abs(p[1]/10-BZ)<400 for t in np.linspace(0,1,12)]);d=cKDTree(rp).query(np.c_[gx.ravel(),gz.ravel()])[0].reshape(gx.shape);g=lis((d-5)/9);h=H[j0:j1,k0:k1]*(1-g)+h*g
H2=H.copy();H2[j0:j1,k0:k1]=h;U=np.round((np.clip(H2,150,None)-150)*20).astype('u2');ch=np.abs(H2-H)>.02;IM[...,0][ch]=(U>>8)[ch];IM[...,1][ch]=(U&255)[ch];Image.fromarray(IM).save(Q+'relief.png');print('relief',int(ch.sum()),'points, max',np.abs(H2-H).max().round(1))
ouvert=lambda s,w,m=0:((np.abs(w-1)<20+m)&(s>-16-m)&(s<228+m))|((np.abs(s-PAD['s'])<PAD['ds']+2+m)&(np.abs(w-PAD['w'])<PAD['dw']+2+m))
N=np.array(Image.open(Q+'nature.png'));nz,nx=N.shape[:2];GX,GZ=np.meshgrid(np.arange(nx)*8+X0+4,np.arange(nz)*8+Z0+4);s2,w2=SW(GX,GZ);o=ouvert(s2,w2);N[...,2][o]=0;N[...,1][ouvert(s2,w2,-3)]=128+20;Image.fromarray(N).save(Q+'nature.png',optimize=True)
ab=open(Q+'arbres.bin','rb').read();ga,gb=C['arbres'];nb=np.frombuffer(ab[:ga*gb*2],'<u2');da=np.frombuffer(ab[ga*gb*2:],'u1').reshape(-1,3);ce=np.repeat(np.arange(ga*gb),nb);ax=X0+(ce%ga)*200+da[:,0]/1.275;az=Z0+(ce//ga)*200+da[:,1]/1.275;s3,w3=SW(ax,az);k=~ouvert(s3,w3,2.5);open(Q+'arbres.bin','wb').write(np.bincount(ce[k],minlength=ga*gb).astype('<u2').tobytes()+da[k].tobytes());print('arbres enlevés',int((~k).sum()))
# le sentier passe à côté
for t in C['sentiers']:
    P=[(a/10,b/10) for a,b in t['p']];O=[];tou=False
    for i,p in enumerate(P):
        s,w=SW(*p)
        if ouvert(np.array(s),np.array(w),9):
            if not tou:tou=True;O.append(None)
            continue
        O.append(p)
    if not tou:continue
    det=[W(-24,-72),W(8,-73),W(34,-66),W(52,-42),W(74,-32),W(104,-31)];F=[]
    for p in O:
        if p is None:F+=det if SW(*(P[0]))[0]<SW(*(P[-1]))[0] else det[::-1]
        else:F.append(p)
    G=[F[0]]
    for p in F[1:]:
        if math.dist(p,G[-1])>3:G.append(p)
    t['p']=[[round(a*10),round(b*10)] for a,b in G];print('sentier déplacé',t['n'],len(P),'->',len(G),[tuple(round(v) for v in SW(*q)) for q in G if -60<SW(*q)[0]<240][:26])
C['glisse']={'x':BX,'z':BZ,'a':round(A,5),'bas':52,'haut':206,'pad':PAD};open(Q+'carte2.json','w').write(json.dumps(C,separators=(',',':'),ensure_ascii=False))
