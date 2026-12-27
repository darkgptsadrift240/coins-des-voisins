exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
PIL="""window.PILOTE=(max,seuil)=>{const J=__j,P=J.pistes,T=P.T;let t=0,sort=0,mal=0,ch=0,drift=0;for(;t<max;t+=.04){const e=P.etat(),D=J.char_.derive(),V=D.vit,g=G.position,j=(e.av+Math.round(3+V*.34))%T.n,x=P.X()+T.p[j].x+T.d[j].z*T.o[j],z=T.p[j].z-T.d[j].x*T.o[j],th=V>2?Math.atan2(D.vx,D.vz):G.rotation.y;let c=Math.atan2(x-g.x,z-g.z)-th;c=Math.atan2(Math.sin(c),Math.cos(c));let v=1e9;for(let q=2;q<14;q+=2)v=Math.min(v,Math.sqrt(T.vm[(e.av+q)%T.n]**2+q*T.pas*8));J.touches.a=V<v*seuil?1:0;J.touches.r=V>v*1.1*seuil?1:0;J.touches.g=c>.045;J.touches.d=c<-.045;J.avancer(1,.04);const q=T.proche(g.x-P.X(),g.z);if(!q||q.d>T.large/2+1.2)sort+=.04;if(![g.x,g.z,P.etat().prog,...P.autos.map(a=>a.x+a.z)].every(Number.isFinite))mal++;if(P.jeu.fini)break}J.touches.a=J.touches.r=J.touches.g=J.touches.d=0;return{t:+t.toFixed(0),fini:P.jeu.fini,sort:+sort.toFixed(1),mal,prog:P.etat().prog|0,L:T.L|0,autos:P.autos.map(a=>a.s|0),pen:P.jeu.pen,pneu:+(P.E.pneus.reduce((a,b)=>a+b)/4).toFixed(3),txt:document.getElementById('cirf').innerText.slice(0,120)}};0"""
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8882);ev=p.evaluate
        await ev("()=>{__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);__j.choisir(null)}");await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);G.position.set(3.9,0,7.7);__j.voyager(3.9,7.7,0);__j.char_.prendre(G)}");await ev(PIL)
        await ev("()=>__j.pistes.poserO({autres:0})");await ev("()=>__j.allerCircuit('croix','essai')")
        r=await ev("""()=>{const J=__j,P=J.pistes,T=P.T,o=[];for(let n=0;n<1700;n++){PILOTE(.03,1);const e=P.etat(),D=J.char_.corps(),q=T.proche(G.position.x-P.X(),G.position.z);if(n%8===0)o.push([e.av,+(q?.l||99).toFixed(1),+T.o[e.av].toFixed(1),+D.vit.toFixed(1),+T.vm[e.av].toFixed(1),+(T.k[e.av]*1000).toFixed(0),+J.char_.effort().sous.toFixed(2),+(D.beta).toFixed(2),D.herbe])}return o}""")
        for x in r: print(x)
        await b.close()
asyncio.run(main())
