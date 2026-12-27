exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8890,larg=960,haut=600);ev=p.evaluate;n=[0]
        async def vise(px,py,pz,tx,ty,tz,f=45): await ev("a=>{const c=__j.cam,g=__j.bord.groupe();__j.montrer();c.clearViewOffset();c.position.set(2400+a[0],a[1]+g.position.y,a[2]);c.lookAt(2400+a[3],a[4]+g.position.y,a[5]);c.fov=a[6];c.updateProjectionMatrix();__j.R.render(__j.persos.dehors.g.parent,c)}",[px,py,pz,tx,ty,tz,f]);await p.screenshot(path=f'/home/claude/drift/vz{n[0]}.png');n[0]+=1
        await p.add_style_tag(content='body>*:not(canvas):not(#jeu3d){visibility:hidden!important}canvas{visibility:visible!important}')
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.avancer(20,.05)}");await p.wait_for_function("()=>__j.bord.vie&&__j.bord.tatou?.ruby",timeout=60000)
        await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2400-17,0,18);__j.avancer(20,.05);const r=__j.bord.tatou.ruby;r.jouer('f_idle_neutral_01',{fondu:.01});r.prochain=99;r.racine.rotation.y=Math.PI;__j.avancer(4,.05)}")
        await vise(-14.25,1.45,14.2,-14.25,1.0,16.2,50);await vise(-14.25,1.45,15.1,-14.25,1.4,16.2,40);await ev("()=>{const r=__j.bord.tatou.ruby;r.racine.rotation.y=0;__j.avancer(1,.01)}");await vise(-14.25,1.45,14.6,-14.25,1.1,16.2,50)
        await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2400+2,0,7);__j.avancer(24,.05)}");await vise(2.6,1.6,6.2,.7,1.6,3.2,60)
        await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2400-4,0,12);P.cap=0;__j.avancer(24,.05);__j.bord.prendre('biere');__j.avancer(6,.05)}");await vise(-3.6,1.55,13.2,-4,1.35,12,40);await ev("()=>__j.avancer(30,.05)");await vise(-3.6,1.55,13.2,-4,1.35,12,40);await ev("()=>{__j.bord.prendre('epi');__j.avancer(20,.05)}");await vise(-3.6,1.55,13.2,-4,1.35,12,40);await ev("()=>__j.avancer(40,.05)");await vise(-3.6,1.55,13.2,-4,1.35,12,40)
        await vise(-10,2.2,9.5,-14.5,1.6,14.8,52)
        await b.close()
asyncio.run(main())
