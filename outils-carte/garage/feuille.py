exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        sa=sys.argv[1]
        b,p=await chezmoi(pw,1280,720,prep=f"localStorage.setItem('chezmoi_saison','{sa}');");ev=p.evaluate
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        x,z=634,-3132
        await ev("([x,z])=>{window.f_=0;(async()=>{__j.voyager_(7000+x,z,0);await __j.chemin.preparer(x,z);window.f_=1})()}",[x,z]);await att("()=>window.f_",25)
        await ev("async n=>{for(let i=0;i<n;i++){__j.avancer(6,.05);await new Promise(r=>setTimeout(r,8))}}",60)
        u=await ev("""()=>{const p=__j.persos.dehors.g.position;let m=null;let r=p;while(r.parent)r=r.parent;let o=__j.persos.dehors.g;while(o.parent)o=o.parent;const L=[],V=p.clone();o.traverse(q=>{if(q.isInstancedMesh&&q.count&&/feuil|arbre|bouleau|erable|houp/i.test(q.name+q.material.name)){const M=q.matrixWorld.clone();for(let i=0;i<Math.min(q.count,3000);i++){q.getMatrixAt(i,M);V.setFromMatrixPosition(M).applyMatrix4(q.matrixWorld);const d=Math.hypot(V.x-p.x,V.z-p.z);if(d<40&&d>2)L.push([d,V.x-7000,V.z,q.name||q.material.name])}}});L.sort((a,b)=>a[0]-b[0]);return L.slice(0,8)}""");print(u)
        for i,q in enumerate(u[:3]):
            await ev("([x,z])=>{__j.voyager_(7000+x+1.2,z+3.2,Math.PI);for(let i=0;i<20;i++)__j.avancer(1,.05)}",[q[1],q[2]])
            for _ in range(3): await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.wait_for_timeout(300)
            await ev("([x,z])=>{__j.voyager_(7000+x+.6,z-2.6,Math.PI);for(let i=0;i<20;i++)__j.avancer(1,.05)}",[q[1],q[2]])
            for _ in range(3): await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.wait_for_timeout(300)
            await photo(p,f'fe{i}')
        print(erreurs()[:4]);await b.close()
jouer(main)
