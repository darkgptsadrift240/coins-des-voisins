exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8897,larg=1100,haut=640);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad{visibility:hidden!important}')
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('jour');__j.avancer(20,.05)}")
        i=0
        for q in(0,1,2,3):
            await ev("i=>{const a=__j.bord.fete.autos[i],P=__j.persos.dehors;P.g.position.set(2400+a.x+Math.sin(a.cap)*3.4,0,a.z+.9);__j.avancer(24,.05)}",q);await p.wait_for_timeout(1500);await ev("()=>__j.avancer(24,.05)");await p.wait_for_timeout(700)
            print(await ev("i=>{const o=__j.bord.fete.autos[i].obj;let q=null;o.traverse(x=>{if(x.userData.pentures)q=x.userData.pentures});if(!q)return 'rien';window.Q_=q;q.portes(1);q.capot(1);return 1}",q));await p.wait_for_timeout(900);await ev("()=>{__j.avancer(50,.05)}")
            for e in(0,1):
                await ev("([i,e])=>{const a=__j.bord.fete.autos[i],c=__j.cam,g=__j.bord.groupe(),P=__j.persos.dehors;P.g.visible=false;__j.montrer();P.g.visible=false;c.clearViewOffset();const s=Math.sin(a.cap),x=e?a.x+s*3.1:a.x+s*2.2,z=e?a.z+1.2:a.z+3.4;c.position.set(2400+x,(e?1.9:1.5)+g.position.y,z);c.lookAt(2400+a.x+s*(e?1.0:.1),.75+g.position.y,a.z+(e?0:.2));c.fov=e?46:52;c.updateProjectionMatrix();__j.R.render(P.g.parent,c)}",[q,e]);await p.screenshot(path=f'/home/claude/drift/d{i}.png');i+=1
        await b.close()
asyncio.run(main())
