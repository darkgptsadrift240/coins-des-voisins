# le plan d'évacuation (administrateur) : les sorties dans les quatre directions, en char et à pied/VTT, à partir du réseau OpenStreetMap
import gzip,json,math,networkx as nx,numpy as np
from collections import Counter
E=json.load(gzip.open('/home/claude/osm/jeu_osm_complet.json.gz','rt'))['elements'];N={e['id']:(e['lat'],e['lon']) for e in E if e['type']=='node'}
la0,lo0=46.98,-71.2;kx=111320*math.cos(la0*math.pi/180);X=lambda p:((p[1]-lo0)*kx,-(p[0]-la0)*111320)
from PIL import Image
D=json.load(open('/home/claude/drift/jeu-essai/q/carte2.json'));NX,NZ,x0,z0,pas=D['relief'][:5];base,ech=D['relief'][5:7]
R=np.array(Image.open('/home/claude/drift/jeu-essai/q/relief.png'));H=(R[...,0].astype(int)*256+R[...,1])/20.+150
def alt(x,z):
    i=min(NX-1,max(0,round((x-x0)/pas)));j=min(NZ-1,max(0,round((z-z0)/pas)));return float(H[j,i])
AUTO={'residential','service','tertiary','secondary','unclassified','busway'}
G=nx.Graph();W=[e for e in E if e['type']=='way' and 'highway' in e.get('tags',{}) and e['tags']['highway'] not in('construction','proposed')]
for w in W:
    t=w['tags'];h=t['highway'];n=[i for i in w['nodes'] if i in N]
    for a,b in zip(n,n[1:]):
        p,q=X(N[a]),X(N[b]);l=math.hypot(p[0]-q[0],p[1]-q[1])
        G.add_edge(a,b,l=l,h=h,n=t.get('name') or '',acc=t.get('access') or '',pont=bool(t.get('bridge')),auto=h in AUTO)
P={n:X(N[n]) for n in G};home=(-74,-45)
dep=min((n for n in P if any(G[n][m]['auto'] for m in G[n])),key=lambda n:math.hypot(P[n][0]-home[0],P[n][1]-home[1]))
bx=[v for v in P.values()];xs=[v[0] for v in bx];zs=[v[1] for v in bx];lim=(min(xs),max(xs),min(zs),max(zs));print('limites',[round(v) for v in lim],'dep',[round(v) for v in P[dep]])
def bord(n):
    x,z=P[n];d=dict(O=x-lim[0],E=lim[1]-x,N=z-lim[2],S=lim[3]-z);k=min(d,key=d.get);return k if d[k]<260 else None
def resume(ch):
    L=0;noms=[];priv=0;typ=Counter();ponts=0;m=0;pts=[P[ch[0]]]
    for a,b in zip(ch,ch[1:]):
        e=G[a][b];L+=e['l'];typ['auto' if e['auto'] else e['h']]+=e['l'];priv+=e['l'] if e['acc'] in('private','no') else 0;ponts+=e['pont']
        if e['n'] and (not noms or noms[-1][0]!=e['n']):noms.append([e['n'],0])
        if e['n']:noms[-1][1]+=e['l']
        pts.append(P[b])
    h=[alt(*p) for p in pts];m=sum(max(0,b-a) for a,b in zip(h,h[1:]))
    return dict(km=round(L/1000,1),monte=round(m),haut=round(max(h)),prive=round(priv/1000,1),ponts=ponts,typ={k:round(v/1000,1) for k,v in typ.items()},noms=[(n,round(l)) for n,l in noms if l>120],fin=[round(v) for v in P[ch[-1]]])
if __name__=='__main__':
    print('composantes',[len(c) for c in sorted(nx.connected_components(G),key=len,reverse=True)[:6]])
    GA=G.edge_subgraph([(a,b) for a,b,e in G.edges(data=True) if e['auto']])
    for nom,g in(('CHAR',GA),('PIED',G)):
        d,ch=nx.single_source_dijkstra(g,dep,weight=lambda a,b,e:e['l']*(1 if e['auto'] else 1.15))
        for k in 'NSEO':
            C=sorted((n for n in d if bord(n)==k),key=d.get);pris=[]
            for n in C:
                if all(math.hypot(P[n][0]-P[m][0],P[n][1]-P[m][1])>900 for m in pris):pris.append(n)
                if len(pris)==4:break
            for n in pris:r=resume(ch[n]);print(nom,k,r['km'],'km monte',r['monte'],'haut',r['haut'],'privé',r['prive'],'ponts',r['ponts'],r['typ'],r['fin'],[x[0] for x in r['noms']][-7:])
