# Le guide nature. Public : q/nature.json. Réservé à l'administrateur : /home/claude/nature/admin.json (va dans la base, jamais dans le site).
# Observations : iNaturalist (27 déc. 2026, qualité « recherche ») ; « ? » = confirmé dans la région, probable ici. Les textes sont écrits maison.
import json,collections
R=[];g=None;vu=set()
def lignes(f):
    for l in open('/home/claude/nature/'+f):
        l=l.rstrip('\n')
        if l and l[0]!='#':yield l
for l in lignes('especes.txt'):
    if l[0]=='>':g=l[1];continue
    p=l.split('|');sur=1
    if p[-1]=='?':sur=0;p=p[:-1]
    fr,la,n,h,s,t=p[:6];f=p[6] if len(p)>6 else ''
    assert la not in vu,la;vu.add(la);assert len(p)<=7,(l,len(p));assert set(h)<=set('FEHPVS') and set(s)<=set('0123'),l
    R.append([g,fr,la,int(n),h,s,t,sur,f])
F={};C={}
for l in lignes('fiches.txt'):
    p=l.split('|');assert len(p)==10,(len(p),l);assert p[0] in vu,p[0];F[p[0]]=p[1:8]
    if p[8] or p[9]:C[p[0]]=p[8:]
U={};V={}
for l in lignes('usages.txt'):
    p=l.split('|');assert len(p)==4,(len(p),l);assert p[0] in vu,p[0];(U if p[1] in 'TIX' else V)[p[0]]=p[1:]
print(len(R),collections.Counter(r[0] for r in R),'faits',sum(1 for r in R if r[8]),'probables',sum(1 for r in R if not r[7]),'fiches',len(F),'chasse',len(C),'toxiques',len(U),'usages',len(V))
s=json.dumps({'v':1,'e':R,'f':F,'u':U},ensure_ascii=False,separators=(',',':'));open('/home/claude/drift/jeu-essai/q/nature.json','w').write(s)
a=json.dumps({'regle':1,'chasse':C,'usages':V,'survie':json.load(open('/home/claude/nature/survie.json')) if __import__('os').path.exists('/home/claude/nature/survie.json') else []},ensure_ascii=False,separators=(',',':'));open('/home/claude/nature/admin.json','w').write(a);print(len(s),len(a))
