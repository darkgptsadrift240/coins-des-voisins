# les meilleures places de camp : plat, bois dense, eau proche mais pas inondable, loin des routes et des maisons
import json,math,numpy as np
from PIL import Image
from scipy import ndimage as nd
exec(open('/home/claude/osm/bois.py').read().split('# lacs :')[0]);E=eau<0
def dist(m):return nd.distance_transform_edt(~m)*8
def trace(L):
    m=np.zeros((h,w),bool)
    for p in L:
        for a,b in zip(p,p[1:]):
            n=max(1,int(math.hypot(a[0]-b[0],a[1]-b[1])/60))
            for i in range(n+1):
                x,z=(a[0]+(b[0]-a[0])*i/n)/10,(a[1]+(b[1]-a[1])*i/n)/10;c,r=int((x+4200)/8),int((z+12900)/8)
                if 0<=c<w and 0<=r<h:m[r,c]=True
    return m
rues=dist(trace([r['p'] for r in D['rues']]));sent=dist(trace([r['p'] for r in D['sentiers']]));ruis=trace([r['p'] for r in D['ruisseaux']])|E;de=dist(ruis)
M=np.zeros((h,w),bool)
for m in D['maisons']:
    i,j=int((m[0]/10+4200)/8),int((m[1]/10+12900)/8)
    if 0<=i<w and 0<=j<h:M[j,i]=True
dm=dist(M);ne=nd.distance_transform_edt(~ruis,return_distances=False,return_indices=True);dessus=HH-HH[ne[0],ne[1]]
tpi=HH-nd.uniform_filter(HH,61)  # négatif : à l'abri ; positif : exposé
pl=nd.uniform_filter(pente,5);bo=nd.uniform_filter(bois,7)
ok=(pl<.12)&(bo>8)&(de>45)&(de<260)&(dessus>4)&(rues>420)&(dm>500)&(sent>90)&(sent<700)
S=np.where(ok,(1-pl/.12)*1.2+np.clip(bo/16,0,1)+np.exp(-((de-90)/90)**2)+np.clip(rues/1500,0,1)*.8+np.exp(-((tpi+4)/18)**2)*.8+np.exp(-((sent-220)/200)**2)*.6,-1);S[:8]=S[-8:]=-1;S[:,:8]=S[:,-8:]=-1
noms=[o for o in json.load(open('/home/claude/osm/admin.json'))['carte']['noms'] if o[3] in 'lrs'];L=[];S2=S.copy();Zg,Xg=np.meshgrid(Z,X,indexing='ij')
while len(L)<14 and S2.max()>0:
    j,i=np.unravel_index(S2.argmax(),S2.shape);x,z=float(X[i]),float(Z[j]);S2[np.hypot(Xg-x,Zg-z)<1500]=-1;m=min(noms,key=lambda o:math.hypot(o[1]-x,o[2]-z));d=math.hypot(x+74,z+45)/1000
    L.append([round(x),round(z),m[0].split(' · ')[0],round(d,1),round(float(HH[j,i])),round(float(de[j,i])/10)*10,round(float(dessus[j,i])),round(float(min(rues[j,i],dm[j,i]))/50)*50,round(float(sent[j,i])/10)*10,round(float(bo[j,i]))]);print(L[-1],round(float(S[j,i]),2))
iso=np.minimum(np.minimum(rues,dm),sent*1.6);ok2=(pl<.14)&(bo>7)&(de>45)&(de<350)&(dessus>4);S3=np.where(ok2,iso,-1);S3[:12]=S3[-12:]=-1;S3[:,:12]=S3[:,-12:]=-1;I=[]
while len(I)<6:
    j,i=np.unravel_index(S3.argmax(),S3.shape);x,z=float(X[i]),float(Z[j]);S3[np.hypot(Xg-x,Zg-z)<1800]=-1;m=min(noms,key=lambda o:math.hypot(o[1]-x,o[2]-z))
    I.append([round(x),round(z),m[0].split(' · ')[0],round(math.hypot(x+74,z+45)/1000,1),round(float(HH[j,i])),round(float(de[j,i])/10)*10,round(float(dessus[j,i])),round(float(min(rues[j,i],dm[j,i]))/50)*50,round(float(sent[j,i])/10)*10,round(float(bo[j,i]))]);print('isolé',I[-1])
L.sort(key=lambda o:o[3]);p=json.load(open('/home/claude/osm/plan.json'));p['camps']=L;p['isoles']=I;json.dump(p,open('/home/claude/osm/plan.json','w'),ensure_ascii=False)
