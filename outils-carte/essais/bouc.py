exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8985);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>__j.allerRive('x')");await p.wait_for_timeout(1500);await ev("()=>{__j.R.setAnimationLoop(null)}")
        for m in('jour','soir','nuit'):
            await ev("m=>{__j.bord.choisirMoment(m);__j.voyager(2400+6.8,7.3,Math.PI);__j.avancer(6,.04)}",m)
            r=await ev("()=>{const L=[...document.querySelectorAll('#ract button')].map(b=>b.textContent);const b=[...document.querySelectorAll('#ract button')].find(b=>/Boucane/.test(b.textContent));b?.click();return[L,!!b]}");print(m,r)
            for i,t in enumerate((25,40)):
                await ev("n=>{__j.avancer(n,.04)}",t)
                await ev("()=>{__j.montrer();const c=__j.cam;c.clearViewOffset();c.position.set(2400+6.8,2.2,-7);c.lookAt(2400+6.8,1.6,6);c.fov=60;c.updateProjectionMatrix();__j.R.render(__j.persos.dehors.g.parent,c);window.dd=__j.R.domElement.toDataURL('image/jpeg',.85)}")
                import base64;d=await ev('()=>dd');open(f'/tmp/b_{m}{i}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        print(er);await b.close()
asyncio.run(main())
