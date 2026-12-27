exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8893,larg=900,haut=520);ev=p.evaluate
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(20,.05)}")
        await ev("()=>{const a=__j.bord.fete.autos[4];const P=__j.persos.dehors;P.g.position.set(2400+a.x,0,a.z+1.9);__j.avancer(2,.05);__j.bord.fete.embarquer(a)}");await p.wait_for_function("()=>__j.char_.actif()",timeout=20000)
        print(await ev("()=>{const L=[],g=__j.char_.objet();__j.touches.a=1;for(let i=0;i<12;i++){__j.avancer(6,.05);const x=g.position.x-2400,z=g.position.z;L.push([+x.toFixed(2),+z.toFixed(2),+__j.char_.vitesse().toFixed(2),+g.rotation.y.toFixed(2),[-2.6,-2.3,-1,0,1,2.3,2.6].map(d=>[-1,0,1].map(w=>__j.bord.permis(g.position.x+Math.sin(g.rotation.y)*d+Math.cos(g.rotation.y)*w,g.position.z+Math.cos(g.rotation.y)*d-Math.sin(g.rotation.y)*w)?1:0).join('')).join(' ')])}return L}"))
        print(await ev("()=>__j.bord.obst.filter(o=>Math.hypot(o[0]-19,o[1]-15)<9).map(o=>o.map(x=>+x.toFixed(1)))"))
        await b.close()
asyncio.run(main())
