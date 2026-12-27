exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8961);ev=p.evaluate
        await ev("()=>{__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);__j.choisir(null)}");await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);G.position.set(3.9,0,7.7);__j.voyager(3.9,7.7,0);__j.char_.prendre(G)}")
        await ev("()=>__j.pistes.poserO({autres:5})")
        for c in('montmagny','mirabel'):
            await ev("c=>__j.allerCircuit(c,'course')",c);r=await ev("()=>{const J=__j;J.avancer(20,.04);J.montrer();const i=J.R.info.render,o=[i.calls,i.triangles];const t=performance.now();J.avancer(300,.016);return[...o,(performance.now()-t)/300]}");print(await ev("()=>{const o={};__j.pistes.vie.D.gouttes.parent.traverse(m=>{if(m.isMesh){const g=m.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);if(n>9000)o[(m.material.type+m.id)]=Math.round(n)}});return o}"));print(c,'dessins, triangles, ms de calcul par image',r)
        await ev("()=>__j.pistes.choisirMoment('nuit')");await ev("()=>__j.allerCircuit('montmagny','stand')");await ev("()=>{__j.avancer(10,.04);document.querySelector('[data-ph=pied]').click()}")
        await p.wait_for_function("()=>__j.pistes.vie.gens.length>=8",timeout=40000)
        await ev("()=>{const V=__j.pistes,[x,z]=V.T.pad.R.m(V.vie.D.dj[0]-5,V.vie.D.dj[1]-1);__j.voyager(V.X()+x,z,V.T.pad.R.a+Math.PI/2);__j.persos.dehors.yaw=V.T.pad.R.a+Math.PI/2;__j.avancer(40,.04)}");open('/tmp/n1.jpg','wb').write(await image(p))
        for i,js in enumerate(["document.getElementById('pest')?.click()","document.getElementById('pvague').click()"]):
            await ev("j=>{eval(j);__j.avancer(40,.04)}",js);open(f'/tmp/n{i+2}.jpg','wb').write(await image(p))
        await ev("()=>{document.getElementById('pdes').click();__j.avancer(2,.04);document.getElementById('plac').click();__j.avancer(20,.04)}");open('/tmp/n4.jpg','wb').write(await image(p));await b.close()
asyncio.run(main())
