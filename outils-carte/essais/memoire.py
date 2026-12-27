exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# combien de mémoire les secteurs prennent après une grande tournée du village
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8951,prep="localStorage.setItem('chezmoi_saison','2');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:2,n:2}))",larg=640,haut=400);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        MES="""()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const vu=new Set();let cpu=0,gpu=0,n=0,T={};const J=__j.R.properties,pese=(a,cle)=>{if(!a?.array||vu.has(a.array.buffer))return;vu.add(a.array.buffer);cpu+=a.array.byteLength;T[cle]=(T[cle]||0)+a.array.byteLength};__j.chemin.groupe.traverse(o=>{if(!o.isMesh)return;n++;const c=o.name||o.material?.name||'?';for(const k in o.geometry.attributes)pese(o.geometry.attributes[k],c);pese(o.geometry.index,c);if(o.isInstancedMesh){pese(o.instanceMatrix,c);pese(o.instanceColor,c)}});const L=Object.entries(T).sort((a,b)=>b[1]-a[1]).slice(0,9).map(q=>q[0]+' '+(q[1]/1e6).toFixed(1));return{etat:(({coins,vus,faits})=>({coins,vus,faits}))(__j.chemin.etat()),mailles:n,Mo:+(cpu/1e6).toFixed(1),geo:__j.R.info.memory.geometries,tex:__j.R.info.memory.textures,tas:Math.round((performance.memory?.usedJSHeapSize||0)/1e6),L}}"""
        await ev("()=>__j.avancer(20,.05)");print('départ',await ev(MES))
        for i,(x,z) in enumerate([(330,-2250),(560,-3300),(300,-4200),(1100,-5200),(2400,-7000),(3000,-9500),(-600,800),(-1200,3400),(-2600,200)]):
            await ev("async([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);await __j.chemin.preparer(__j.chemin.X+x,z)}",[x,z])
            for _ in range(24):await ev("()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.avancer(6,.05)}");await p.wait_for_timeout(60)
            await ev("()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.montrer();__j.R.render(sc,__j.cam)}");r=await ev(MES);print(i+1,(x,z),{k:v for k,v in r.items() if k!='L'})
        print(r['L']);await b.close()
asyncio.run(main())
