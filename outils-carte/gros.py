exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8911,prep="localStorage.setItem('chezmoi_saison','0');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:'auto',n:3}));",larg=889,haut=913);ev=p.evaluate
        r=await ev("""async()=>{const J=__j,R=J.R,X=J.chemin.X;R.setAnimationLoop(null);await J.allerRoute('route');let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;const out=[];
        for(const[x,z]of[[511,-2910],[245,-685]]){J.voyager(X+x,z,0);await J.chemin.preparer(X+x,z);for(let i=0;i<40;i++){J.avancer(1,.05);await new Promise(r=>setTimeout(r,60))}const L=[];S.traverseVisible(o=>{if(!o.isMesh)return;let q=o,c=[];while(q){c.push(q.name||q.userData?.cle||q.type[0]);q=q.parent}const m=[].concat(o.material)[0],g=o.geometry;g.boundingSphere||g.computeBoundingSphere();L.push([Math.round((g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)),(m.name||m.type),m.color?.getHexString(),c.slice(0,6).join('<'),'r='+g.boundingSphere.radius.toFixed(1),o.isInstancedMesh?'x'+o.count:''])});L.sort((a,b)=>b[0]-a[0]);const G={};for(const l of L){const k=l[3].split('<').slice(1).join('<');G[k]=(G[k]||0)+l[0]}out.push([L.slice(0,22),Object.entries(G).sort((a,b)=>b[1]-a[1]).slice(0,14)])}return out}""")
        for a,g in r:
            print('---');[print(k) for k in a];print('par parent');[print('  ',k) for k in g]
        await b.close()
asyncio.run(main())
