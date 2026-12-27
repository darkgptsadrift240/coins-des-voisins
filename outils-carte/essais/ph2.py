exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8871,larg=1180,haut=660);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.voyager(3,11.5,0);__j.ajouter('panda');const g=__j.items.dehors.at(-1);__j.choisir(null);window.G=g}");await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
        await ev("()=>document.getElementById('bmarue').click()");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x<-400}",timeout=60000,polling=300)
        print(await ev("()=>{const p=__j.persos.dehors.g.position;__j.char_.prendre(G);__j.avancer(4,.05);return[p.x,p.z,G.position.x,G.position.z,G.rotation.y]}"))
        # la plus longue ligne droite de la rue, trouvée à tâtons
        print(await ev("""()=>{const C=__j.char_;let R=[];for(const[x,z]of[[-614.5,-38],[-614.5,0],[-614.5,60]])for(let a=0;a<16;a++){const c=a*Math.PI/8;C.poser(x,z,c);__j.touches.a=1;let m=0,t=null,i=0;for(;i<150;i++){__j.avancer(1,.05);const k=C.tableau().kmh;if(k>m)m=k;if(k<m*.5&&m>40)break}__j.touches.a=0;__j.avancer(1,.05);R.push([Math.round(m),x,z,a,+(i*.05).toFixed(1)])}return R.sort((a,b)=>b[0]-a[0]).slice(0,5)}"""))
        await b.close()
asyncio.run(main())
