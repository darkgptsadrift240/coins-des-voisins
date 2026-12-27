import numpy as np,json,math
from PIL import Image
from scipy import ndimage as nd
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
Q='/home/claude/drift/jeu-essai/q/';C=json.load(open(Q+'carte2.json'));IM=np.array(Image.open(Q+'relief.png'));H=(IM[...,0].astype(int)*256+IM[...,1])/20.+150;NA=np.array(Image.open(Q+'nature.png'));X0,Z0=-4200,-12900
lh=lambda x,z:nd.map_coordinates(H,[(np.atleast_1d(z)-Z0)/8,(np.atleast_1d(x)-X0)/8],order=1,mode='nearest')
R=[(LineString([(a/10,b/10) for a,b in r['p']]),r) for r in C['rues'] if len(r['p'])>1];T=STRtree([a for a,_ in R]);M=np.array([[m[0]/10,m[1]/10] for m in C['maisons']])
from scipy.spatial import cKDTree
K=cKDTree(M);best=[]
for x in range(-700,900,20):
    for z in range(-7950,-5600,20):
        i=T.nearest(Point(x,z));d=R[i][0].distance(Point(x,z))
        if not 26<d<110:continue
        # x,z = le bas de la pente
        for a in np.arange(0,2*math.pi,math.pi/12):
            s=np.arange(0,200,10);px=x+np.sin(a)*s;pz=z+np.cos(a)*s;h=lh(px,pz)-lh(x,z)[0];de=h[-1]
            if not 24<de<46:continue
            pen=np.diff(h)/10
            if pen.min()<.03 or pen.max()>.32:continue
            # la largeur : 40 m, à peu près plat en travers
            nx,nz=math.cos(a),-math.sin(a);tr=max(abs(lh(px+nx*22,pz+nz*22)-lh(px-nx*22,pz-nz*22)));
            if tr>7:continue
            # l'arrêt en bas : 50 m, contre la pente ou plat
            bx=x-np.sin(a)*np.arange(0,55,11);bz=z-np.cos(a)*np.arange(0,55,11);hb=lh(bx,bz)-lh(x,z)[0]
            if abs(hb).max()>4.5:continue
            mx,mz=x+math.sin(a)*90,z+math.cos(a)*90
            if K.query([mx,mz])[0]<62 or K.query([x,z])[0]<34:continue
            if min(R[T.nearest(Point(u,v))][0].distance(Point(u,v)) for u,v in zip(px,pz))<20:continue
            best.append((tr*1.2+abs(hb).max()*1.5+np.std(pen)*60+d*.03,x,z,round(math.degrees(a)),round(float(de),1),round(tr,1),round(float(abs(hb).max()),1),round(d),R[i][1]['n']))
best.sort();vu=[]
for b in best:
    if all(math.hypot(b[1]-v[1],b[2]-v[2])>150 for v in vu):vu.append(b);print([round(b[0],1)]+list(b[1:]))
    if len(vu)>12:break
