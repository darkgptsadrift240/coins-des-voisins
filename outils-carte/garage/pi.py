exec(open('/home/claude/drift/L.py').read())
# le chauffeur : dedans, volant tourné, en changeant de vitesse, vu de dehors
C=sys.argv[1] if len(sys.argv)>1 else 'turbo'
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate
        async def att(f,s=25,pas=1): await p.wait_for_function("([f,n])=>{__j.avancer(n,.05);return (0,eval)(f)}",arg=[f,pas],polling=60,timeout=s*1000)
        await ev("()=>{const s=document.createElement('style');s.textContent='body>*:not(canvas):not(script){visibility:hidden!important}';document.head.append(s)}")
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",40);await ev("()=>__j.grand.sansTrajet(true)")
        for c in C.split(','):
            await ev("()=>{if(__j.char_.actif())__j.grand.stationner()}");await att("!__j.char_.actif()",20);await ev("()=>__j.avancer(6,.05)");await pres(ev,c,1.6);await att("__j.grand.places().find(p=>p.cle==='%s').etat===2"%c,30)
            await ev("c=>{const G=__j.grand;G.embarquer(G.places().find(p=>p.cle===c))}",c);await att("__j.char_.actif()",40);await ev("()=>{__j.char_.placer(920,6,Math.PI);__j.voirC(4)}")
            for _ in range(12): await ev("()=>{__j.avancer(1,.05);__j.montrer()}");await p.wait_for_timeout(70)
            await p.screenshot(path=f'/tmp/im/pi_{c}_0.jpg',type='jpeg',quality=86)
            await ev("()=>{const T=__j.touches;T.a=1;T.g=1;__j.avancer(14,.033);__j.montrer()}");await p.screenshot(path=f'/tmp/im/pi_{c}_1.jpg',type='jpeg',quality=86)
            await ev("()=>{const T=__j.touches;T.g=0;T.a=0;T.frein=0;__j.char_.placer(890,10,1.5708);__j.avancer(6,.05)}")
            # change de vitesse
            print(await ev("()=>{const T=__j.touches;T.a=1;let r=__j.char_.tableau().rapport;__j.avancer(60,.02);__j.char_.moteur.passer(1);__j.avancer(1,.02);const r1=__j.char_.tableau().rapport;__j.avancer(11,.02);T.a=0;__j.montrer();return[r,r1,__j.char_.vitesse()*6.2]}"));await p.screenshot(path=f'/tmp/im/pi_{c}_2.jpg',type='jpeg',quality=86)
            print(await ev("()=>{__j.char_.placer(920,6,Math.PI);__j.avancer(10,.05);const c=__j.cam,o=__j.char_.objet().position,P=__j.persos.dehors;c.position.set(o.x-2.3,1.25,o.z-1.7);c.fov=42;c.near=.05;c.updateProjectionMatrix();c.lookAt(o.x+.1,1.0,o.z);c.updateMatrixWorld();P.reel.mailles.forEach(m=>m.visible=true);if(P.reel.acc)P.reel.acc.visible=true;__j.R.render(P.g.parent,c);return 0}"));await p.wait_for_timeout(900);await ev("()=>__j.R.render(__j.persos.dehors.g.parent,__j.cam)");await p.screenshot(path=f'/tmp/im/pi_{c}_3.jpg',type='jpeg',quality=86)
        print(erreurs()[:5]);await b.close()
jouer(main)
