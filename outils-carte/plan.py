import json
from collections import defaultdict
from PIL import Image,ImageDraw
O=json.load(open('sainte_brigitte_osm.json'));cx,cz=json.load(open('cale.json'));f=lambda q:(cx[0]*(q[1]+71.2)+cx[1]*(q[0]-46.98)+cx[2],cz[0]*(q[1]+71.2)+cz[1]*(q[0]-46.98)+cz[2])
D=json.load(open('/home/claude/drift/jeu-essai/q/carte.json'));V=set(r.get('n') for r in D['rues'] if r.get('n'))
L=defaultdict(lambda:[0,[],set()]);import math
AUTO=('secondary','tertiary','residential','unclassified','living_street')
for e in O:
    t=e.get('t') or {};h=t.get('highway')
    if h in AUTO or h=='service' and t.get('name'):
        P=[f(q) for q in e['p']];l=sum(math.dist(a,b) for a,b in zip(P,P[1:]));n=t.get('name','-');L[n][0]+=l;L[n][1]+=P;L[n][2].add(h)
tot=0
for n,(l,P,h) in sorted(L.items(),key=lambda k:min(q[1] for q in k[1][1])):
    x=[q[0] for q in P];z=[q[1] for q in P];tot+=l
    print('  ' if n in V else '+ ',n,int(l),'m',*[int(v) for v in(min(x),max(x),min(z),max(z))],*h)
print(int(tot))
S=.13;W=Image.new('RGB',(1500,2000),'#eef');d=ImageDraw.Draw(W);T=lambda p:((p[0]+5200)*S,(p[1]+12200)*S)
for e in O:
    t=e.get('t') or {}
    if t.get('natural')=='water' and e.get('p') and e['y']=='w' and len(e['p'])>3:d.polygon([T(f(q)) for q in e['p'] if q],fill='#58a')
    if e['y']=='r' and t.get('natural')=='water':
        for m in e['m']:
            if m['p'] and isinstance(m['p'][0],list): d.line([T(f(q)) for q in m['p'] if q],fill='#369',width=2)
for e in O:
    t=e.get('t') or {};h=t.get('highway')
    if not h or e['y']!='w':continue
    P=[T(f(q)) for q in e['p']];d.line(P,fill={'path':'#7a5','track':'#a85','footway':'#7a5','service':'#999'}.get(h,'#000' if t.get('name') in V else '#e00'),width=1 if h in('path','track','footway','service') else 3)
    if t.get('building'):pass
for e in O:
    t=e.get('t') or {}
    if t.get('building') and e['y']=='w':
        p=T(f(e['p'][0]));d.rectangle([p[0]-1,p[1]-1,p[0]+1,p[1]+1],fill='#80f')
W.save('/tmp/plan.png')
