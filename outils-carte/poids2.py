exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import sys
async def main():
    async with async_playwright() as pw:
            b,p=await ouvrir(pw,int(sys.argv[1]) if len(sys.argv)>1 else 9433,prep="localStorage.setItem('chezmoi_saison','0');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:3,n:3}));",larg=1000,haut=640);ev=p.evaluate
            await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
            for nom,x,z,c in(('dans la cour A',-215,3882,2.0),('dans la cour B',-290,4290,.5)):
                r=await ev("""async([x,z,c])=>{const J=__j,R=J.R,X=J.chemin.X;J.voyager(X+x,z,c);await J.chemin.preparer(X+x,z);for(let i=0;i<40;i++){J.avancer(1,.05);await new Promise(r=>setTimeout(r,30))}let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;const T={};S.traverseVisible(o=>{if(!o.isMesh&&!o.isPoints)return;const g=o.geometry,n=(g.index?g.index.count:g.attributes.position?.count||0)/3*(o.isInstancedMesh?o.count:1),k=o.name||o.parent?.name||o.material?.name||'?';const t=T[k]||(T[k]=[0,0,0]);t[0]+=n;t[1]++;if(o.castShadow)t[2]+=n});R.info.autoReset=false;R.info.reset();R.shadowMap.needsUpdate=true;J.montrer();const o=R.info.render.triangles;R.info.reset();R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;R.render(S,J.cam);const sans=R.info.render.triangles;R.info.autoReset=true;return[Math.round(o/1000),Math.round(sans/1000),Object.entries(T).sort((a,b)=>b[1][0]-a[1][0]).slice(0,22).map(([k,v])=>k+' '+Math.round(v[0]/1000)+'k x'+v[1]+' omb '+Math.round(v[2]/1000)+'k')]}""",[x,z,c]);print(nom,r[0],'sans ombre',r[1]);print('\n'.join(r[2]))
            await b.close()
asyncio.run(main())
