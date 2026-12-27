# la vraie carte : rues, bâtisses, eau, sentiers, lieux + relief lissé, routes et rivière creusées dedans
import json,gzip,math,numpy as np,os
from scipy import ndimage as nd
from collections import defaultdict
O=json.load(open('sainte_brigitte_osm.json'));cx,cz=json.load(open('cale.json'))
f=lambda q:(round(cx[0]*(q[1]+71.2)+cx[1]*(q[0]-46.98)+cx[2],1),round(cz[0]*(q[1]+71.2)+cz[1]*(q[0]-46.98)+cz[2],1))
B=(-3950,3950,-12650,4560);ded=lambda p:B[0]<p[0]<B[1] and B[2]<p[1]<B[3]
A0=np.frombuffer(gzip.open('sainte_brigitte_relief.gz').read(),'<i2').reshape(916,431)/20.;X0,Z0=-4300,-13300
AUTO={'primary','primary_link','secondary_link','tertiary_link','road','secondary','tertiary','residential','unclassified','living_street'}
rues=[];service=[];sent=[]
def couper(P):
    out=[];b=[]
    for p in P:
        if ded(p): b.append(p)
        else:
            if len(b)>1: out.append(b)
            b=[]
    if len(b)>1: out.append(b)
    return out
for e in O:
    t=e.get('t') or {};h=t.get('highway')
    if e['y']!='w' or not e.get('p'): continue
    P=[f(q) for q in e['p'] if q]
    if h in AUTO:
        for b in couper(P): rues.append({'n':t.get('name',''),'g':{'living_street':'residential','road':'residential','primary':'secondary','primary_link':'tertiary','secondary_link':'tertiary','tertiary_link':'tertiary'}.get(h,h),'p':b,**({'s':1} if t.get('surface') in('gravel','unpaved','dirt','ground','fine_gravel') else {})})
    elif h=='service':
        for b in couper(P): service.append({'n':t.get('name',''),'g':'service','p':b})
    elif h in('path','track','footway','cycleway','bridleway'):
        for b in couper(P): sent.append({'n':t.get('name') or t.get('piste:name') or '','g':h,'p':b})
    elif t.get('piste:type') in('nordic','skitour','yes') and not h:
        for b in couper(P): sent.append({'n':t.get('name') or t.get('piste:name') or '','g':'ski','p':b})
# les p'tites rues privées : juste celles proches d'une vraie rue
seg=np.array([(a[0],a[1]) for r in rues for a in r['p']])
def prochr(p): return np.min(np.hypot(seg[:,0]-p[0],seg[:,1]-p[1]))
sv=[]
for s in service:
    l=sum(math.dist(a,b) for a,b in zip(s['p'],s['p'][1:]))
    if s['n'] or (l>22 and min(prochr(s['p'][0]),prochr(s['p'][-1]))<110): sv.append(s)
ronds=[[*f(e['p'])] for e in O if e['y']=='n' and (e.get('t') or {}).get('highway') in('turning_circle','turning_loop') and ded(f(e['p']))]
ht=[]
for e in O:
    t=e.get('t') or {}
    if t.get('power')=='line' and e['y']=='w':
        for b in couper([f(q) for q in e['p'] if q]): ht.append(b)
print('ronds',len(ronds),'haute tension',len(ht),sum(map(len,ht)),'pylones')
print('rues',len(rues),'service',len(service),'→',len(sv),'sentiers',len(sent))
# bâtisses
bat=[]
for e in O:
    t=e.get('t') or {}
    if t.get('building') and e['y']=='w' and e.get('p'):
        P=[f(q) for q in e['p'] if q]
        if len(P)>1 and P[0]==P[-1]: P=P[:-1]
        if len(P)>2 and all(map(ded,P)): bat.append({'g':t['building'],'n':t.get('name'),'a':t.get('amenity') or t.get('shop') or t.get('tourism') or t.get('leisure'),'p':P,'e':int(t.get('building:levels') or 0) or None})
# les vraies empreintes de maisons (données ouvertes), là où OSM en a pas
MS='maisons_ms.json';nm=0
if os.path.exists(MS):
    cen=np.array([np.mean(b['p'],0) for b in bat])
    for ring in json.load(open(MS)):
        P=[f((la,lo)) for lo,la in ring][:-1]
        if len(P)<3 or not all(map(ded,P)): continue
        c=np.mean(P,0)
        if np.min(np.hypot(cen[:,0]-c[0],cen[:,1]-c[1]))<9: continue
        a=abs(sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(P,P[1:]+P[:1])))/2
        if a<18: continue
        bat.append({'g':'house' if a<420 else 'yes','p':P});nm+=1
print('batisses',len(bat),'dont ouvertes',nm)
# l'eau
eau=[];
for e in O:
    t=e.get('t') or {}
    if t.get('natural')=='water' and t.get('golf') is None:
        if e['y']=='w' and e.get('p'):
            P=[f(q) for q in e['p'] if q]
            if any(map(ded,P)): eau.append(P)
        elif e['y']=='r':
            # recoudre les morceaux de contour
            L=[[f(q) for q in m['p'] if q] for m in e['m'] if m.get('p') and m['r']=='outer' and isinstance(m['p'][0],list)]
            while L:
                a=L.pop(0);ok=True
                while ok and math.dist(a[0],a[-1])>1:
                    ok=False
                    for i,b in enumerate(L):
                        if math.dist(a[-1],b[0])<1:a=a+b[1:];L.pop(i);ok=True;break
                        if math.dist(a[-1],b[-1])<1:a=a+b[::-1][1:];L.pop(i);ok=True;break
                        if math.dist(a[0],b[-1])<1:a=b+a[1:];L.pop(i);ok=True;break
                        if math.dist(a[0],b[0])<1:a=b[::-1]+a[1:];L.pop(i);ok=True;break
                if len(a)>3 and any(map(ded,a)): eau.append(a)
iles=[]
for e in O:
    t=e.get('t') or {}
    if e['y']=='r' and t.get('natural')=='water':
        for m in e['m']:
            if m.get('p') and m['r']=='inner' and isinstance(m['p'][0],list):
                P=[f(q) for q in m['p'] if q]
                if any(map(ded,P)): iles.append(P)
print('eau',len(eau),'iles',len(iles),[ (len(p),[round(v) for v in np.min(p,0)],[round(v) for v in np.max(p,0)]) for p in sorted(eau,key=len)[-5:]])
ruis=[]
for e in O:
    t=e.get('t') or {}
    if t.get('waterway') in('stream','river') and e.get('p') and e['y']=='w':
        for b in couper([f(q) for q in e['p'] if q]): ruis.append({'g':t['waterway'],'n':t.get('name',''),'p':b})
json.dump(dict(rues=rues+sv,bat=bat,eau=eau,iles=iles,ruisseaux=ruis,sentiers=sent,ronds=ronds,ht=ht),open('brut.json','w'))
