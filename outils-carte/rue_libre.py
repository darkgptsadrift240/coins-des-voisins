# rien qui pousse ou qui traîne dans la rue : on cuit les coins le long de l'avenue pis on mesure chaque plante, arbre et roche
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json,sys,math
S=sys.argv[1] if len(sys.argv)>1 else '2'
C=json.load(open('/home/claude/drift/jeu-essai/q/carte2.json'))
async def main():
    seg=[]
    for r in C['rues']:
        P=[(a/10,b/10) for a,b in r['p']]
        for a,b in zip(P,P[1:]):seg.append((a[0],a[1],b[0],b[1],r.get('n','')))
    G={}
    for s in seg:
        n=max(1,int(math.hypot(s[2]-s[0],s[3]-s[1])/20))
        for i in range(n+1):
            k=(int((s[0]+(s[2]-s[0])*i/n)//40),int((s[1]+(s[3]-s[1])*i/n)//40))
            for dx in(-1,0,1):
                for dz in(-1,0,1):G.setdefault((k[0]+dx,k[1]+dz),set()).add(s)
    def dist(x,z):
        m=(99,'')
        for s in G.get((int(x//40),int(z//40)),()):
            vx,vz=s[2]-s[0],s[3]-s[1];t=max(0,min(1,((x-s[0])*vx+(z-s[1])*vz)/((vx*vx+vz*vz) or 1)));d=math.hypot(x-s[0]-vx*t,z-s[1]-vz*t)
            if d<m[0]:m=(d,s[4])
        return m
    av=[r for r in C['rues'] if r.get('n')=='Avenue Sainte-Brigitte'];pts=[]
    for r in av:
        P=[(a/10,b/10) for a,b in r['p']]
        for a,b in zip(P,P[1:]):
            n=max(1,int(math.hypot(b[0]-a[0],b[1]-a[1])/120))
            pts+= [(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    vus=set();Q=[]
    for x,z in pts:
        k=(x//200,z//200)
        if k not in vus:vus.add(k);Q.append((x,z))
    print(len(Q),'coins le long de l’avenue')
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8871,prep="localStorage.setItem('chezmoi_saison','%s');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:4,n:4}));globalThis.__plantes=[];"%S,larg=300,haut=200);ev=p.evaluate
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
        mal={};tot=0
        for i,(x,z) in enumerate(Q[:int(sys.argv[2]) if len(sys.argv)>2 else 60]):
            L=await ev("""async([x,z])=>{const J=__j,X=J.chemin.X;__plantes.length=0;J.voyager(X+x,z,0);await J.chemin.preparer(X+x,z);const L=[...__plantes];J.chemin.groupe.traverse(o=>{if(!o.isInstancedMesh||o._vu||!/roche|bois-g|arbres/.test((o.name||'')+(o.material.name||'')))return;o._vu=1;const a=o.instanceMatrix.array,cx=0;for(let i=0;i<o.count;i++)L.push([a[i*16+12],a[i*16+14],(o.name||o.material.name)])});return L}""",[x,z])
            tot+=len(L)
            for a,c,n in L:
                d,r=dist(a,c)
                if d<2.4:mal.setdefault(n,[]).append((round(a),round(c),round(d,1),r))
        print(tot,'plantes, arbres et roches mesurés');
        for n,v in mal.items():print('DANS LA RUE',n,len(v),v[:6])
        ok('rien dans la rue',not mal);await b.close()
asyncio.run(main())
