exec(open('/home/claude/drift/t.py').read().split("async def main")[0].replace("8861 if not IMG else 8862","8853"))
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8853);ev=p.evaluate
        for c in('panda','turbo'): await ev("c=>{__j.ajouter(c);window.G=__j.items.dehors.at(-1);__j.choisir(null)}",c);await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
        await ev("()=>{__j.voyager(3,11,0)}");await ev("()=>__j.allerRue()");await p.wait_for_timeout(2000)
        print(await ev("""()=>{const J=__j,a=J.items.dehors.find(g=>g.userData.cle==='panda'),b=J.items.dehors.find(g=>g.userData.cle==='turbo');J.voyager(-613.9,-8,0);b.position.set(-613.9,0,-8);b.rotation.y=0;a.position.set(-613.7,0,2);a.rotation.y=1.2;J.char_.prendre(b);J.touches.a=1;const L=[];for(let i=0;i<300;i++){J.avancer(1,.02);if(i%12==0)L.push([+J.persos.dehors.g.position.x.toFixed(1)+613.9,+J.persos.dehors.g.position.z.toFixed(2),+J.char_.vitesse().toFixed(1),+(a.position.x+613.9).toFixed(1),+a.position.z.toFixed(2),+a.rotation.y.toFixed(2)].join(' '))}J.touches.a=0;return L.join('\\n')}"""))
        await b.close()
asyncio.run(main())
