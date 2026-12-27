exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8874,larg=1280,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.voyager(3,11.5,0);__j.ajouter('panda');window.G=__j.items.dehors.at(-1);__j.choisir(null)}");await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
        await ev("()=>{__j.char_.prendre(G);__j.avancer(3,.05);for(let i=0;i<30;i++){__j.char_.moteur.chauffer(.6);__j.avancer(1,.05)}__j.montrer()}");await p.screenshot(path='/tmp/d0.jpg',type='jpeg',quality=88,clip={'x':780,'y':480,'width':500,'height':240})
        for n in (4,5,6,7):
            await ev(f"()=>{{__j.voirC({n});__j.avancer(20,.05);__j.montrer()}}");await p.screenshot(path=f'/tmp/d{n}.jpg',type='jpeg',quality=86)
        await b.close()
asyncio.run(main())
