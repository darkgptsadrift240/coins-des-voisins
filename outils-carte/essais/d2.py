exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8893,larg=900,haut=520);ev=p.evaluate
        r=await ev("""async()=>{const out=[];for(const c of ['auto','coupe','vus','camion','camionnette','glisse','panda']){if(!__j.defs[c])continue;__j.ajouter(c);const g=__j.items.dehors.at(-1);__j.choisir(null);await new Promise(r=>setTimeout(r,2500));g.rotation.y=0;g.updateMatrixWorld(true);const V=g.position.constructor;const L=[];g.traverse(o=>{if(!o.isMesh||!o.geometry)return;o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);L.push([o.name||o.material?.name||o.geometry.type,+(Math.max(Math.abs(bb.max.x-g.position.x),Math.abs(bb.min.x-g.position.x))).toFixed(2),o.visible])});L.sort((a,b)=>b[1]-a[1]);out.push([c,L.slice(0,4)])}return out}""")
        for x in r:print(x)
        await b.close()
asyncio.run(main())
