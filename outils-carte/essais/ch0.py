exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8895,larg=1100,haut=640);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>__j.R.setAnimationLoop(null)");print(await ev("()=>[__j.persos.dehors.g.position.toArray(),document.body.className]"))
        await ev("()=>{__j.avancer(3,.05);__j.montrer()}");await p.screenshot(path='/tmp/ch_a.jpg',type='jpeg',quality=80)
        t=__import__('time').time();await ev("()=>__j.allerRue()");print('rue',__import__('time').time()-t)
        await ev("()=>{document.getElementById('bmarche');if(!document.body.classList.contains('marche'))__j.marcher();__j.avancer(20,.05);__j.montrer()}");await p.screenshot(path='/tmp/ch_b.jpg',type='jpeg',quality=80);print(await ev("()=>[__j.persos.dehors.g.position.toArray(),__j.voisinage?.chez?.()]"))
        # vue de haut
        await ev("()=>{const c=__j.cam,q=c.position.clone(),r=c.quaternion.clone();c.position.set(-599,26,22);c.lookAt(-599,0,-3);__j.R.render(__j.scenes?.dehors||__j.R.__s,c)}") if False else None
        await b.close()
asyncio.run(main())
