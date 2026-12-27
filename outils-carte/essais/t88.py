exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# l'allègement : même image, moins de points ; les personnages, les secteurs libérés pis repris, les pylônes
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');QU=int(next((a[1:] for a in sys.argv if a[0]=='q'),'0'));IMG='img' in sys.argv;S_=next((a[1:] for a in sys.argv if a[0]=='_'),'')
COMPTE="""()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const S=[],av=new Map();sc.traverseVisible(q=>{if(q.isMesh||q.isSprite||q.isPoints||q.isLine){av.set(q,q.onBeforeRender);q.onBeforeRender=function(r,s,c,g,m,gr){const n=gr?gr.count:Math.min(g.drawRange.count,(g.index||g.attributes.position).count);S.push([(q.name||m.name||q.parent?.name||q.type).replace(/_?\\d+$/,''),(n/3|0)*(q.isInstancedMesh?q.count:1),(g.index?Math.min(g.attributes.position.count,n):n)*(q.isInstancedMesh?q.count:1)])}}});__j.montrer();__j.R.shadowMap.needsUpdate=false;__j.R.render(sc,__j.cam);for(const[q,f]of av)q.onBeforeRender=f;const G={};for(const[n,t,v]of S){const g=G[n]||(G[n]=[0,0,0]);g[0]++;g[1]+=t;g[2]+=v}return{appels:S.length,tris:S.reduce((a,b)=>a+b[1],0),pts:S.reduce((a,b)=>a+b[2],0),G:Object.entries(G).sort((a,b)=>b[1][2]-a[1][2]).slice(0,14).map(q=>q[0]+' ×'+q[1].join(' '))}}"""
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8953+QU,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{QU},n:{QU}}}))",larg=1280 if IMG else 640,haut=720 if IMG else 400);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:500]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text else None)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        async def aller(x,z,c=.4):
            await ev("async([x,z,c])=>{__j.voyager(__j.chemin.X+x,z,c);await __j.chemin.preparer(__j.chemin.X+x,z)}",[x,z,c])
            for _ in range(5):await p.wait_for_timeout(250);await ev("()=>__j.avancer(6,.05)")
        async def photo(n):
            if not IMG:return
            await ev("()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.montrer();__j.R.shadowMap.needsUpdate=true;__j.R.render(sc,__j.cam);__j.R.render(sc,__j.cam)}");await p.wait_for_timeout(250);await p.screenshot(path=f'/tmp/ul_al_{n}_{SA}{QU}{S_}.jpg',type='jpeg',quality=92)
        for n,x,z,c in(('village',560,-2900,.4),('cimetiere',480,-3010,1.2),('hydro',1500,-2300,.9)):
            await aller(x,z,c);r=await ev(COMPTE);print(n,r);await photo(n)
        if not S_:
            await aller(560,-2900);a=await ev("()=>__j.chemin.etat().libres");
            for x,z in((560,-4200),(1100,-5200),(2400,-7000)):await aller(x,z)
            r=await ev("()=>__j.chemin.etat()");ok('les secteurs loin sont libérés',r['libres']>=4,r);await aller(560,-2900);await ev(COMPTE);r2=await ev(COMPTE);ok('de retour, tout se redessine',r2['tris']>20000,r2['tris']);await photo('retour')
            r=await ev("()=>{const I=__j.persos.dehors.reel,g=I.mailles.map(m=>m.geometry.index.count/3),n0=I.mailles[0].geometry.attributes.position.count;__j.detail(I,2);const l=I.mailles.map(m=>m.geometry.index.count/3);__j.detail(I,1);const k=I.mailles.map(m=>m.geometry.index.count/3);__j.detail(I,0);return[I.mailles.length,n0,g,k,l,!!I.mailles[0].morphTargetInfluences]}");ok('le bonhomme : trois morceaux, moins de 6000 points, deux versions légères',r[0]==3 and r[1]<6000 and sum(r[4])<sum(r[3])<sum(r[2]) or QU>=2,r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
