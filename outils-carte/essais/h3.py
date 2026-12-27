exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8899,larg=1000,haut=600);ev=p.evaluate
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad{visibility:hidden!important}')
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('jour');__j.avancer(20,.05)}");i=0
        for q,cle in((0,'glisse'),(1,'panda'),(2,'rotor'),(3,'turbo')):
            await ev("([i,c])=>{const f=__j.bord.fete,a=f.autos[i];a.vc={...a.vc,la:1,c:4};a.sig='z';a.occ={id:'moi2',cle:c,vc:a.vc,nom:'x'};}",[q,cle]);
            await ev("i=>{const a=__j.bord.fete.autos[i],P=__j.persos.dehors;P.g.position.set(2400+a.x+Math.sin(a.cap)*3.4,0,a.z+.9);a.obj.traverse(o=>{if(o.userData.habiller)window.HA=o});}",q)
            await ev("([i,c])=>{const a=__j.bord.fete.autos[i];const L={...(__j.reglages[c]||{})};a.occ=null;__j.reglages[c]={...a.vc,la:1,c:2};HA.userData.habiller();__j.avancer(14,.05)}",[q,cle])
            for e in(0,1):
                await ev("([i,e])=>{const a=__j.bord.fete.autos[i],c=__j.cam,g=__j.bord.groupe(),P=__j.persos.dehors;P.g.visible=false;__j.montrer();P.g.visible=false;c.clearViewOffset();const s=Math.sin(a.cap);c.position.set(2400+a.x+s*(e?-1.9:2.3),.9+g.position.y,a.z+2.1);c.lookAt(2400+a.x+s*(e?-1.15:1.15),.45+g.position.y,a.z+.8);c.fov=46;c.updateProjectionMatrix();__j.R.render(P.g.parent,c)}",[q,e]);await p.screenshot(path=f'/home/claude/drift/e{i}.png');i+=1
        await b.close()
asyncio.run(main())
