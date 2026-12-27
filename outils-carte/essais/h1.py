exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8895,larg=1100,haut=640);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]));p.on('console',lambda m:print(m.type,m.text[:300]) if m.type in('error','warning') and 'GPU' not in m.text and '40' not in m.text else None);n=0
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad{visibility:hidden!important}')
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('jour');__j.avancer(20,.05)}")
        await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2400+19.4,0,19);__j.avancer(20,.05)}");await p.wait_for_timeout(2500);await ev("()=>__j.avancer(24,.05)");await p.wait_for_timeout(800)
        print(await ev("()=>__j.bord.fete.autos.map(a=>{let h=null;a.obj.traverse(q=>{if(q.userData.habitacle)h=q.userData.habitacle});return[a.cle,h&&h.niveau]})"))
        async def vise(a): 
            global n
            await ev("a=>{const c=__j.cam,g=__j.bord.groupe();__j.montrer();c.clearViewOffset();c.position.set(2400+a[0],a[1]+g.position.y,a[2]);c.lookAt(2400+a[3],a[4]+g.position.y,a[5]);c.fov=a[6];c.updateProjectionMatrix();__j.R.render(__j.persos.dehors.g.parent,c)}",a)
        i=0
        for a in([18.2,1.7,17,15,1.0,15.4,45],[17.6,1.6,20.6,15,.9,18.2,45],[21,1.6,13.6,23.9,.9,11.7,45]):
            await vise(a);await p.screenshot(path=f'/home/claude/drift/h{i}.png');i+=1
        for q in(0,1,2,3):
            await ev("i=>{const a=__j.bord.fete.autos[i];const P=__j.persos.dehors;P.g.position.set(2400+a.x,0,a.z+1.9);__j.avancer(2,.05);__j.bord.fete.embarquer(a)}",q);await p.wait_for_function("()=>__j.char_.actif()",timeout=20000)
            await ev("()=>{__j.voirC(4);__j.avancer(6,.05)}");await p.wait_for_timeout(1500);await ev("()=>{__j.touches.a=1;__j.touches.g=1;__j.avancer(9,.05);__j.touches.a=0;__j.touches.g=0;__j.montrer()}");await p.screenshot(path=f'/home/claude/drift/h{i}.png');i+=1;await ev("()=>{__j.voirC(0);__j.rendrePret();__j.avancer(4,.05)}")
        await b.close()
asyncio.run(main())
