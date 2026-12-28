exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        tel=len(sys.argv)>1
        b,p=await chezmoi(pw,1280,720,prep="localStorage.setItem('chezmoi_rive',JSON.stringify({m:'nuit'}));");ev=p.evaluate
        p.on('console',lambda m:print('C',m.text[:700]) if m.type in('error','warning') and 'GET' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'GPU' not in m.text and 'google' not in m.text else None)
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;__j.allerRive().then(()=>window.f_=1).catch(e=>window.f_=String(e))}");print(await att("()=>window.f_",60),await ev("()=>window.f_"))
        await att("()=>0",4)
        print(await ev("()=>{const p=__j.persos.dehors.g.position;return [p.x,p.z,!!__j.bord.feux]}"))
        await ev("()=>{const X=Math.round(__j.persos.dehors.g.position.x/100)*100;window.X_=X;__j.voyager_(X+5,-6,Math.PI);for(let i=0;i<20;i++)__j.avancer(1,.05);__j.bord.feux.spectacle(true)}")
        t=0
        for i,a in enumerate((2.3,7.0,10.2,14.6,20.6,23.2,27.2,30.2,32.2)):
            await ev("n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}",int((a-t)/.05));t=a
            await ev("()=>{const c=__j.cam,k=[c.position.clone(),c.quaternion.clone(),c.fov];__j.avancer(1,.001);c.position.set(X_+5,3.2,2);c.lookAt(X_+5,13,-52);c.fov=62;c.updateProjectionMatrix();c.updateMatrixWorld();let o=__j.persos.dehors.g;while(o.parent)o=o.parent;__j.R.render(o,c);window.im_=__j.R.domElement.toDataURL('image/jpeg',.86);c.position.copy(k[0]);c.quaternion.copy(k[1]);c.fov=k[2];c.updateProjectionMatrix()}")
            import base64;open(f'/tmp/im/fx{i}.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]))
        print(erreurs()[:4]);await b.close()
jouer(main)
