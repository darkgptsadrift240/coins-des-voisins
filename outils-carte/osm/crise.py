# « si tout lâche » : les meilleures places, notées sur 100 à partir de la carte, par distance (relais, base, dernier recours)
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):exec(open('/home/claude/osm/camps.py').read().split('ok=(pl<')[0])
src=open('/home/claude/osm/bois.py').read().split('# lacs :')[1];exec('# '+src.split('B={')[0])
clip=lambda a:np.clip(a,0,1);Zg,Xg=np.meshgrid(Z,X,indexing='ij');noms=[o for o in json.load(open('/home/claude/osm/admin.json'))['carte']['noms'] if o[3] in 'lrs']
dl=nd.distance_transform_edt(~lac)*8;so=np.full(HH.shape,9e3)
for o in noms:
    if o[3]=='s':so=np.minimum(so,np.hypot(Xg-o[1],Zg-o[2]))
heures=C*8/3600
# tranquillité : loin des rues, des maisons, des sentiers, et de ce qui attire le monde (lacs, sommets)
tr=.36*clip((rues-150)/1100)+.24*clip((dm-200)/1100)+.24*clip((sent-60)/600)+.1*clip((dl-60)/400)+.06*clip(so/500)
ea=np.where(de<40,.25,np.exp(-((np.maximum(de,90)-90)/170)**2))*clip((dessus+1)/7)
ab=.55*clip(bo/15)+.45*np.exp(-((tpi+5)/22)**2)
te=clip(1-pl/.22)*.6+clip(dessus/9)*.4
ac=np.exp(-heures/5.5)
T=.36*tr+.2*ea+.2*ab+.1*te+.14*ac;T0=T
# dans 30 ans : est-ce que ça risque de se bâtir ? (proche des maisons et des rues, pas trop à pic, vers le sud et la ville)
dens=nd.gaussian_filter(M.astype(float),110);dens=dens/dens.max()
pression=clip(1-(dm-150)/1700)*.55+clip(1-(rues-100)/1400)*.3+clip(dens*3)*.15
pression*=1-.45*clip((pl-.12)/.18);pression*=.75+.25*clip((Zg+4000)/8000);pression*=1-.35*clip((HH-420)/200)
du=np.minimum(.9,1-.8*clip(pression))
bon=(pl<.16)&(bo>7)&(de>40)&(de<380)&(dessus>4)&(rues>300)&(dm>350)&(sent>90)&~E
bon&=(np.abs(Xg)<3850)&(Zg>-12520)&(Zg<4450)
km=np.hypot(Xg+74,Zg+45)/1000;OUT=[];DIR=['nord','nord-est','est','sud-est','sud','sud-ouest','ouest','nord-ouest']
def cap(dx,dz):return DIR[int(round(math.degrees(math.atan2(dx,-dz))/45))%8]
pc=lambda v,j,i:round(float(v[j,i])*100);r5=lambda v,k:int(round(float(v)/k)*k)
def trajet(j,i):
    t=mcp.traceback((j,i));pts=[(X[u],Z[v]) for v,u in t];al=nd.gaussian_filter1d([HH[c] for c in t],3) if len(t)>3 else [HH[c] for c in t];return t,pts,al
def etapes(t,pts,al):
    """le chemin en mots : direction, distance, montée ou descente, rivière"""
    G=simp(pts,110);R=[];k=0
    for a_,b_ in zip(G,G[1:]):
        i0=k;k=min(range(i0,len(pts)),key=lambda q:math.hypot(pts[q][0]-b_[0],pts[q][1]-b_[1]));seg=range(i0,k+1);L=sum(math.hypot(pts[q][0]-pts[q-1][0],pts[q][1]-pts[q-1][1]) for q in seg if q>i0);up=sum(max(0,al[q]-al[q-1]) for q in seg if q>i0);dn=sum(max(0,al[q-1]-al[q]) for q in seg if q>i0);m=0;c=0
        for q in seg:
            c=c+1 if E[t[q]] else 0;m=max(m,c)
        d=cap(b_[0]-a_[0],b_[1]-a_[1]);g=round(m*8.5) if m*8.5>=12 else 0
        if R and R[-1][0]==d:R[-1][1]+=L;R[-1][2]+=up;R[-1][3]+=dn;R[-1][4]=max(R[-1][4],g)
        else:R.append([d,L,up,dn,g])
    return[[d,r5(L,50),r5(u,10),r5(w,10),g] for d,L,u,w,g in R if L>=40]
def place(role,j,i,nom=None):
    x,z=float(X[i]),float(Z[j]);t,pts,al=trajet(j,i);g=q=0
    for c in t:
        q=q+1 if E[c] else 0;g=max(g,q)
    up=sum(max(0,v-u) for u,v in zip(al,al[1:]));L=sum(math.hypot(u[0]-v[0],u[1]-v[1]) for u,v in zip(pts,pts[1:]))/1000;m=min(noms,key=lambda o:math.hypot(o[1]-x,o[2]-z));w=ne[0][j,i],ne[1][j,i]
    return dict(role=role,x=round(x),z=round(z),pres=nom or m[0].split(' · ')[0],note=pc(T,j,i),tr=pc(tr,j,i),ea=pc(ea,j,i),ab=pc(ab,j,i),te=pc(te,j,i),ac=pc(ac,j,i),du=pc(du,j,i),km=round(L,1),h=round(float(heures[j,i])*2)/2 or .5,up=r5(up,10),alt=round(float(HH[j,i])),eau=r5(de[j,i],10),vers=cap(X[w[1]]-x,Z[w[0]]-z),dessus=round(float(dessus[j,i])),rue=r5(min(rues[j,i],dm[j,i]),50),sent=r5(sent[j,i],10),bois=round(float(bo[j,i])),pente=round(float(pl[j,i])*100),creux=round(float(tpi[j,i])),gue=round(g*8.5) if g*8.5>=12 else 0,pas=etapes(t,pts,al),p=[[round(u),round(v)] for u,v in simp(pts,14)])
for role,a,b,n in(('relais',1.0,3.2,4),('base',3.2,7,5),('loin',7,14,4)):
    S=np.where(bon&(km>=a)&(km<b),T*.72+du*.28,-1)
    for _ in range(n):
        j,i=np.unravel_index(S.argmax(),S.shape)
        if S[j,i]<0:break
        S[np.hypot(Xg-X[i],Zg-Z[j])<1100]=-1;OUT.append(place(role,j,i))
# haltes temporaires en montant : une bonne place de camp proche du trajet, à peu près toutes les 2 h de marche
okh=(pl<.17)&(bo>5)&(de>35)&(de<420)&(dessus>3)&(rues>140)&(dm>200)&~E
for o in OUT:
    o['haltes']=[];H_=o['h']
    if H_<3:continue
    j,i=P(o['x'],o['z']);t=mcp.traceback((j,i));tc=np.array([heures[c] for c in t]);tot=tc[-1];n=max(1,int(round(tot/2.1))-1);dern=0
    for q in range(1,n+1):
        v=tot*q/(n+1);best=None
        for c,hh in zip(t,tc):
            if abs(hh-v)>.55 or hh<dern+.8:continue
            y0,x0_=c;r=30;a0,b0=max(0,y0-r),max(0,x0_-r);W=np.where(okh[a0:y0+r,b0:x0_+r],T[a0:y0+r,b0:x0_+r],-1)
            if W.max()<0:continue
            u=np.unravel_index(W.argmax(),W.shape);jj,ii=a0+u[0],b0+u[1];sc=W.max()-.04*math.hypot(jj-y0,ii-x0_)/10-.1*abs(hh-v)
            if best is None or sc>best[0]:best=(sc,jj,ii,hh)
        if best:
            _,jj,ii,hh=best;dern=hh;o['haltes'].append(dict(x=round(float(X[ii])),z=round(float(Z[jj])),h=round(float(hh)*2)/2,note=round(float(T[jj,ii])*100),eau=int(round(float(de[jj,ii])/10)*10),alt=round(float(HH[jj,ii])),rue=int(round(float(min(rues[jj,ii],dm[jj,ii]))/50)*50)))
AUT=[]
_p=json.load(open('/home/claude/osm/plan.json'))
for r_,L_ in(('camp',_p['camps']),('isole',_p['isoles'])):
    for c in L_:AUT.append(place(r_,*P(c[0],c[1]),nom=c[2]))
p=json.load(open('/home/claude/osm/plan.json'));ex=p.get('crise',{});ex['places']=OUT;ex['autres']=AUT;p['crise']=ex;json.dump(p,open('/home/claude/osm/plan.json','w'),ensure_ascii=False)
for o in OUT:print({k:v for k,v in o.items() if k!='p'} if 0 else (o['role'],o['pres'],o['note'],o['du'],o['h'],[(q['h'],q['note'],q['eau'],q['alt'],q['rue']) for q in o['haltes']]))
