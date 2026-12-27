# la couche de l'administrateur : vrais noms (eau, sommets, belvédères, grotte, îles, sentiers) et chemins privés. © les contributeurs d'OpenStreetMap (ODbL)
import gzip,json,math
from collections import Counter
E=json.load(gzip.open('/home/claude/osm/jeu_osm_complet.json.gz','rt'))['elements'];N={e['id']:(e['lat'],e['lon']) for e in E if e['type']=='node'};W={e['id']:e for e in E if e['type']=='way'}
la0,lo0=46.98,-71.2;kx=111320*math.cos(la0*math.pi/180);X=lambda p:((p[1]-lo0)*kx,-(p[0]-la0)*111320)
G=lambda w:[X(N[n]) for n in w.get('nodes',[]) if n in N]
dans=lambda x,z:-4200<x<4200 and -12900<z<5604
def simp(p,e=2.5):
    if len(p)<3:return p
    a,b=p[0],p[-1];l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;m,k=0,0
    for i in range(1,len(p)-1):
        d=abs((b[0]-a[0])*(a[1]-p[i][1])-(a[0]-p[i][0])*(b[1]-a[1]))/l if l>.5 else math.hypot(p[i][0]-a[0],p[i][1]-a[1])
        if d>m:m,k=d,i
    return simp(p[:k+1],e)[:-1]+simp(p[k:],e) if m>e else [a,b]
pts={};R=lambda p:[[round(a),round(b)] for a,b in p]
def mets(n,x,z,s,t=0):
    if not dans(x,z):return
    for o in pts.setdefault((n,s),[]):
        if math.hypot(o[0]-x,o[1]-z)<(900 if s=='r' else 500):return
    pts[(n,s)].append((x,z))
prives=[];noms=Counter()
for e in E:
    t=e.get('tags') or {};n=t.get('name')
    if e['type']=='node':P=[X((e['lat'],e['lon']))]
    elif e['type']=='way':P=G(e)
    else:P=[q for m in e.get('members',[]) if m['type']=='way' and m['ref'] in W for q in G(W[m['ref']])]
    if not P:continue
    c=(sum(p[0] for p in P)/len(P),sum(p[1] for p in P)/len(P))
    if n:
        if t.get('natural')=='water':mets(n,*c,'l')
        elif 'waterway' in t and e['type']=='way':
            q=P[len(P)//2];mets(n,*q,'r')
        elif t.get('natural')=='peak':mets(n+(' · '+t['ele']+' m' if t.get('ele') else ''),*c,'s')
        elif t.get('natural')=='cave_entrance':mets(n,*c,'g')
        elif t.get('tourism')=='viewpoint':mets(n,*c,'v')
        elif t.get('place') in('island','hamlet','locality','neighbourhood'):mets(n,*c,'i')
    if e['type']=='way' and 'highway' in t and t.get('access') in('private','no','customers') and any(dans(*p) for p in P):
        prives.append({'n':n or '','g':t['highway'],'a':t['access'],'p':R(simp(P))})
# barrières, refuges, chasse et pêche, chemins sur terre privée
for e in E:
    t=e.get('tags') or {}
    P=[X((e['lat'],e['lon']))] if e['type']=='node' else G(e) if e['type']=='way' else []
    if not P: continue
    c=(sum(p[0] for p in P)/len(P),sum(p[1] for p in P)/len(P));n=t.get('name')
    if t.get('barrier')=='gate': pts.setdefault(('Barrière'+(' : '+n if n else ''),'b'),[]).append(c) if dans(*c) else None
    elif t.get('tourism') in('alpine_hut','wilderness_hut') and n: mets(n,*c,'c')
    elif t.get('hunting')=='yes' or t.get('fishing')=='yes': mets((n or 'Terrain privé')+' · '+' et '.join(w for k,w in(('hunting','chasse'),('fishing','pêche')) if t.get(k)=='yes'),*c,'p')
    elif t.get('natural')=='wetland': pts.setdefault(('Milieu humide','h'),[]).append(c) if dans(*c) else None
    if e['type']=='way' and 'highway' in t and t.get('ownership')=='private' and not t.get('access') and any(dans(*p) for p in P): prives.append({'n':n or '','g':t['highway'],'a':'private','p':R(simp(P))})
# registres officiels du Québec consultés le 27 déc. 2026 (CC-BY 4.0) : aucune aire protégée, aucun habitat faunique légal, ni zec, ni réserve, ni pourvoirie à droits exclusifs dans la municipalité ; le point le plus proche du parc de la Jacques-Cartier est à 6,7 km
pts[('Parc national de la Jacques-Cartier (Sépaq) : à 6,7 km d’ici, au nord-ouest','z')]=[(-2900,-12650)]
L=[[n,round(x),round(z),s] for (n,s),v in pts.items() for x,z in v]
print(Counter(o[3] for o in L),len(prives),Counter(p['a'] for p in prives));print([o[0] for o in L if o[3] in 'sgvibcphz']);print(sorted({p['n'] for p in prives if p['n']}))
# les tracés sont déjà dans la carte du jeu : on envoie seulement le numéro du chemin et son statut
D=json.load(open('/home/claude/drift/jeu-essai/q/carte2.json'))
def seg(p,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l));return math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1])
T=[('s',i,[(a/10,b/10) for a,b in r['p']]) for i,r in enumerate(D['sentiers'])]+[('r',i,[(a/10,b/10) for a,b in r['p']]) for i,r in enumerate(D['rues'])]
ref={'s':{},'r':{}};reste=[]
for q in prives:
    P=[p for p in q['p'] if dans(*p)]
    if not P: continue
    m=None
    for k,i,L_ in T:
        if min(abs(L_[0][0]-P[0][0]),abs(L_[len(L_)//2][0]-P[0][0]))>3000: continue
        d=sum(min(seg(p,L_[j-1],L_[j]) for j in range(1,len(L_))) for p in P)/len(P)
        if m is None or d<m[0]: m=(d,k,i)
    if m and m[0]<9: ref[m[1]][m[2]]=0 if q['a']=='customers' else 1
    else: reste.append(q)
print({k:len(v) for k,v in ref.items()},'reste',len(reste),sum(len(q['p']) for q in reste))
C={'v':1,'noms':L,'s':[sorted(i for i,a in ref['s'].items() if a),sorted(i for i,a in ref['s'].items() if not a)],'r':[sorted(i for i,a in ref['r'].items() if a),sorted(i for i,a in ref['r'].items() if not a)],'reste':[[q['n'],0 if q['a']=='customers' else 1,q['p']] for q in reste]}
J={'regle':1,'carte':C};s=json.dumps(J,ensure_ascii=False,separators=(',',':'));open('/home/claude/osm/admin.json','w').write(s);print(len(s))
