exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8899,larg=700,haut=400);ev=p.evaluate
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(20,.05)}");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.festival?.vendeur&&__j.bord.gens.length>14",timeout=90000);await p.wait_for_timeout(1000)
        r=await ev("""()=>{const G=__j.bord.groupe(),L=[];G.updateMatrixWorld(true);const V=G.position.constructor;G.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.visible)return;const g=o.geometry;if(!g.attributes.position)return;g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);const w=b.max.x-b.min.x,h=b.max.y-b.min.y,d=b.max.z-b.min.z;if(h<1.5||w>16||d>16||w<.4&&d<.4)return;L.push([o.name||o.parent?.name||'',o.material.type?.replace('Mesh',''),[b.min.x-2400,b.max.x-2400,b.min.z,b.max.z,h].map(v=>+v.toFixed(1)).join(' '),g.attributes.position.count])});return L}""")
        for a in r:print(a)
        await b.close()
asyncio.run(main())
