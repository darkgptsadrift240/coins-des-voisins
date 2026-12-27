import sys;sys.path.insert(0,'/home/claude/osm')
from sorties import *
from PIL import Image
NA=np.array(Image.open('/home/claude/drift/jeu-essai/q/nature.png'))[...,0].astype(float)
def eau(x,z):
    i=min(NA.shape[1]-1,max(0,int((x+4200)/8)));j=min(NA.shape[0]-1,max(0,int((z+12900)/8)));return (NA[j,i]-128)/2 if NA[j,i]<255 else 99
GA=G.edge_subgraph([(a,b) for a,b,e in G.edges(data=True) if e['auto']])
def route(cible,g,eviter=()):
    n=min((m for m in g),key=lambda m:math.hypot(P[m][0]-cible[0],P[m][1]-cible[1]))
    w=lambda a,b,e:None if any(math.hypot(P[a][0]-q[0],P[a][1]-q[1])<q[2] for q in eviter) else e['l']*(1 if e['auto'] else 1.1)
    return nx.dijkstra_path(g,dep,n,weight=w)
def simp(p,e=4):
    if len(p)<3:return p
    a,b=p[0],p[-1];l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;m,k=0,0
    for i in range(1,len(p)-1):
        d=abs((b[0]-a[0])*(a[1]-p[i][1])-(a[0]-p[i][0])*(b[1]-a[1]))/l if l>.5 else math.hypot(p[i][0]-a[0],p[i][1]-a[1])
        if d>m:m,k=d,i
    return simp(p[:k+1],e)[:-1]+simp(p[k:],e) if m>e else [a,b]
def fiche(id,ch):
    r=resume(ch);pts=[P[n] for n in ch];pres=0;po=[]
    for a,b in zip(ch,ch[1:]):
        x,z=(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2
        if eau(x,z)<30:pres+=G[a][b]['l']
        if G[a][b]['pont'] and (not po or math.hypot(po[-1][0]-x,po[-1][1]-z)>60):po.append([round(x),round(z)])
    r.update(id=id,p=[[round(a),round(b)] for a,b in simp(pts)],eau=round(pres),pts=po);return r
if __name__=='__main__':
    T=[('S',(240,4886),GA),('SO',(-2088,4893),GA),('N',(4421,-12100),GA),('SE',(1151,4886),G),('E1',(4412,1121),G),('E2',(4576,-3089),G),('O2',(-4372,1417),G),('O3',(-4413,-1265),G),('N2',(-2935,-13206),G)]
    # l'ouest en char : le bout de la Traverse de Laval le plus à l'ouest
    o=min((n for n in nx.node_connected_component(GA,dep)),key=lambda n:P[n][0]);print('ouest char',[round(v) for v in P[o]],G[o][next(iter(G[o]))]['n'])
    tl=[n for n in GA if any(G[n][m]['n']=='Traverse de Laval' for m in G[n]) and n in nx.node_connected_component(GA,dep)];t=min(tl,key=lambda n:P[n][0]);print('traverse',[round(v) for v in P[t]]);T.insert(2,('O',P[t],GA))
    F=[fiche(i,route(c,g)) for i,c,g in T]
    for f in F:print(f['id'],f['km'],'km +',f['monte'],'haut',f['haut'],'privé',f['prive'],'ponts',f['ponts'],f['pts'],'près eau',f['eau'],f['typ'],f['fin'],len(f['p']),[n for n in f['noms']])
    json.dump(F,open('/home/claude/osm/plan_brut.json','w'))
