import json,math,numpy as np,os
from shapely.geometry import Polygon,LineString,Point,box
from shapely.strtree import STRtree
from shapely.ops import unary_union,polygonize
from scipy import ndimage as nd
from PIL import Image,ImageDraw
D=json.load(open('brut.json'));O=json.load(open('sainte_brigitte_osm.json'));cx,cz=json.load(open('cale.json'))
f=lambda q:(round(cx[0]*(q[1]+71.2)+cx[1]*(q[0]-46.98)+cx[2],1),round(cz[0]*(q[1]+71.2)+cz[1]*(q[0]-46.98)+cz[2],1))
R_=np.load('relief.npz');X0,Z0,X1,Z1=-4200,-12900,4200,4600
B=(-3950,3950,-12650,4560);ded=lambda p:B[0]<p[0]<B[1] and B[2]<p[1]<B[3]
demi=lambda g:4.6 if g in('secondary','tertiary') else 2.3 if g=='service' else 3.4
osm=[];
for e in O:
    t=e.get('t') or {}
    if t.get('building') and e['y']=='w' and e.get('p'):
        P=[f(q) for q in e['p'] if q]
        if len(P)>3 and all(map(ded,P)): osm.append((Polygon(P).buffer(0),t))
T=STRtree([a for a,_ in osm]);ms=[]
for ring in json.load(open('maisons_ms.json')):
    P=[(x+.46,z-1.05) for x,z in (f((la,lo)) for lo,la in ring)]
    if not all(map(ded,P)): continue
    p=Polygon(P).buffer(0)
    if p.area<16: continue
    if any(osm[i][0].intersection(p).area>.12*min(p.area,osm[i][0].area) for i in T.query(p)): continue
    ms.append((p,{}))
bat=osm+ms;print('osm',len(osm),'ms',len(ms))
rl=[(LineString(r['p']),demi(r['g']),r) for r in D['rues']];TR=STRtree([a for a,_,_ in rl])
GROS={'church':'eglise','school':'ecole'}
spec=[];mais=[];n0=0
def rect(p):
    m=p.minimum_rotated_rectangle;c=list(m.exterior.coords)[:4];a=math.dist(c[0],c[1]);b=math.dist(c[1],c[2]);u=((c[1][0]-c[0][0])/a,(c[1][1]-c[0][1])/a);v=((c[2][0]-c[1][0])/b,(c[2][1]-c[1][1])/b);return m.centroid.x,m.centroid.y,a,b,u,v
for p,t in bat:
    x,z,a,b,u,v=rect(p);c=Point(x,z);A=p.area
    am=t.get('amenity') or t.get('shop') or t.get('tourism') or '';g=t['building'] if t else ''
    if t.get('building')=='roof' or t.get('leisure')=='bleachers': continue
    sp=None
    if g=='church':sp=('church','')
    elif g=='school' or 'Grand-Duc' in t.get('name',''):sp=('school','')
    elif am in('restaurant','townhall','fire_station','supermarket','car_repair'):sp=({'restaurant':'yes','townhall':'yes','fire_station':'yes','supermarket':'yes','car_repair':'garage_auto'}[am],am)
    elif g=='retail' or g=='commercial' and A>100:sp=(g,am)
    if sp or A>450:
        n={'supermarket':'Épicerie'}.get(am,'')
        spec.append({'g':sp[0] if sp else 'gros','n':n,'a':sp[1] if sp else '','p':[[round(q[0],1),round(q[1],1)] for q in list(p.exterior.coords)[:-1]],**({'e':int(t['building:levels'])} if t.get('building:levels') else {})});continue
    i=TR.nearest(c);L,hw,r=rl[i];q=L.interpolate(L.project(c));dx,dz=q.x-x,q.y-z;dist=math.hypot(dx,dz)
    if dist-hw<min(a,b)*.38 and dist<20: n0+=1;continue
    # la façade regarde la rue
    m=None
    for (w,d,nx,nz) in((a,b,v[0],v[1]),(a,b,-v[0],-v[1]),(b,a,u[0],u[1]),(b,a,-u[0],-u[1])):
        s=(nx*dx+nz*dz)/max(dist,.1)+(.18 if w>d else 0)
        if m is None or s>m[0]:m=(s,w,d,math.atan2(nx,nz))
    _,w,d,th=m;k=0 if A<36 and dist>14 else 0 if A<30 else 1 if A<52 and any(Point(x,z).distance(o[0])<26 and o[0].area>60 for o in [bat[j] for j in []]) else 2
    e=int(t.get('building:levels') or 0) if str(t.get('building:levels') or '0').isdigit() else 0
    mais.append([round(x*10),round(z*10),round(w*10),round(d*10),round(math.degrees(th))%360,k,e])
print('speciaux',len(spec),'maisons',sum(1 for m in mais if m[5]==2),'remises',sum(1 for m in mais if m[5]==0),'sur la rue',n0)
# un petit bâtiment tout seul au bord de la rue est un chalet ; près d'une maison c'est un cabanon ou un garage
M=np.array(mais,float);h=M[M[:,5]==2][:,:2]/10
from scipy.spatial import cKDTree
kt=cKDTree(h)
for m in mais:
    A=m[2]*m[3]/100;d,_=kt.query([m[0]/10,m[1]/10],k=2)
    if m[5]==0 and d[0]>45 and A>24:m[5]=2
    elif m[5]==2 and A<62 and d[1]<24:m[5]=1
print('maisons',sum(1 for m in mais if m[5]==2),'garages',sum(1 for m in mais if m[5]==1),'remises',sum(1 for m in mais if m[5]==0))
# poteaux de fil électrique
lig=[]
for e in O:
    t=e.get('t') or {}
    if t.get('power')=='minor_line' and e.get('p'):
        P=[f(q) for q in e['p'] if q];b=[p for p in P if ded(p)]
        if len(b)>1:lig.append([[round(x*10),round(z*10)] for x,z in b])
print('lignes',len(lig),'poteaux',sum(map(len,lig)))
# places
pl=[]
for e in O:
    t=e.get('t') or {}
    if e['y']=='w' and e.get('p') and 'building' not in t:
        s=None
        if t.get('leisure')=='pitch':s=t.get('sport','terrain')
        elif t.get('leisure')=='playground':s='jeux'
        elif t.get('leisure')=='park':s='parc'
        elif t.get('leisure')=='swimming_pool':s='piscine'
        elif t.get('landuse')=='cemetery':s='cimetiere'
        elif t.get('landuse')=='quarry':s='carriere'
        elif t.get('landuse')=='farmland':s='champ'
        elif t.get('landuse')=='recreation_ground':s='loisirs'
        elif t.get('amenity')=='parking':s='stationnement'
        elif t.get('tourism')=='camp_site':s='camping'
        elif t.get('golf'):s='golf_'+t['golf']
        elif t.get('man_made')=='wastewater_plant':s='usine'
        elif t.get('natural')=='sand' and not t.get('golf'):s='sable'
        if s:
            P=[f(q) for q in e['p'] if q]
            if any(map(ded,P)):pl.append({'s':s,'p':[[round(x*10),round(z*10)] for x,z in P],**({'r':t['ref']} if t.get('ref') else {}),**({'par':t['par']} if t.get('par') else {})})
    elif e['y']=='n':
        s={'playground':'jeux'}.get(t.get('leisure')) or {'viewpoint':'vue'}.get(t.get('tourism')) or {'bench':'banc','shelter':'abri'}.get(t.get('amenity')) or {'mast':'mat','tower':'tour','observatory':'observatoire'}.get(t.get('man_made')) or {'waterfall':'chute','dam':'barrage'}.get(t.get('waterway')) or {'gate':'barriere'}.get(t.get('barrier'))
        if s:
            q=e['p'] if not isinstance(e['p'][0],list) else e['p'][0];x,z=f(q)
            if ded((x,z)):pl.append({'s':s,'p':[[round(x*10),round(z*10)]]})
import collections;print(collections.Counter(q['s'] for q in pl))
# ---------- la nature, à 8 m
R=4;MX=(X1-X0)//R;MZ=(Z1-Z0)//R;px=lambda P:[((x-X0)/R,(z-Z0)/R) for x,z in P]
def masque(L,g=0):
    im=Image.new('L',(MX,MZ),0);d=ImageDraw.Draw(im)
    for P in L:
        if len(P)>2:d.polygon(px(P),fill=1)
        elif g:d.line(px(P),fill=1)
    return np.array(im)>0
un=lambda s:[[(x/10,z/10) for x,z in q['p']] for q in pl if q['s'] in s]
W=R_['W'];sd=lambda m:nd.distance_transform_edt(~m)*R-nd.distance_transform_edt(m)*R+(m*R-R/2)
gz=masque(un(('golf_fairway','golf_green','golf_tee','champ','soccer','baseball','cimetiere','loisirs')))
ouv=masque(un(('golf_bunker','carriere','sable','stationnement','jeux','usine','tennis','pickleball','basketball','skateboard')))
def res(P):return P
resi=[];bois=[]
for e in O:
    t=e.get('t') or {}
    if t.get('landuse')=='residential' and e['y']=='w':resi.append([f(q) for q in e['p'] if q])
resi=masque(resi)
im=Image.new('L',(MX,MZ),0);d=ImageDraw.Draw(im)
for m in mais:
    x,z=m[0]/10,m[1]/10;r=max(m[2],m[3])/20+(7 if m[5]==2 else 2);d.ellipse([(x-r-X0)/R,(z-r-Z0)/R,(x+r-X0)/R,(z+r-Z0)/R],fill=1)
for b in spec:
    x=np.mean([q[0] for q in b['p']]);z=np.mean([q[1] for q in b['p']]);r=max(math.dist(q,(x,z)) for q in b['p'])+16;d.ellipse([(x-r-X0)/R,(z-r-Z0)/R,(x+r-X0)/R,(z+r-Z0)/R],fill=1)
for r in D['rues']:d.line(px(r['p']),fill=1,width=max(1,round((demi(r['g'])*2+7)/R)))
libre=np.array(im)>0
F=np.where(resi,.55,1.);F[libre|W|gz|ouv]=0;F=np.where(nd.distance_transform_edt(~W)*R<5,0,F)
F=nd.gaussian_filter(F,1.0)
def red(a):return a[:MZ//2*2].reshape(MZ//2,2,MX//2,2).mean((1,3))
MZ2,MX2=MZ//2,MX//2
im=np.zeros((MZ2,MX2,3),'u1');im[...,0]=np.clip(128+red(sd(W))*2,0,255);im[...,1]=np.clip(128+red(sd(gz))*2,0,255);im[...,2]=np.clip(red(F)*255,0,255)
Image.fromarray(im).save('nature.png');print('nature',MX2,MZ2,os.path.getsize('nature.png')//1024,'Ko')
i1=lambda P:[[round(x*10),round(z*10)] for x,z in P]
simp=lambda P,t:list(LineString(P).simplify(t).coords) if len(P)>2 else P
rues=[{'n':r['n'],'g':r['g'],'p':i1(r['p']),**({'s':1} if r.get('s') else {})} for r in D['rues']]
sen=[{'n':s['n'],'g':s['g'],'p':i1(simp(s['p'],.6))} for s in D['sentiers']]
C={'v':2,'rues':rues,'bat':spec,'maisons':mais,'lignes':lig,'places':pl,'sentiers':sen,'relief':[841,1751,X0,Z0,10,150,20],'nature':[MX2,MZ2,X0,Z0,8]}
s=json.dumps(C,separators=(',',':'),ensure_ascii=False);open('carte.json','w').write(s);import gzip;print('carte.json',len(s)//1024,'Ko, gz',len(gzip.compress(s.encode()))//1024)
