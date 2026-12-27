exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8896,larg=1000,haut=1000);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>__j.R.setAnimationLoop(null)");await ev("()=>__j.allerRue()")
        await ev("()=>{__j.avancer(20,.05);const c=__j.cam,A=__j.R;__j.montrer();c.position.set(-600,34,4);c.up.set(0,0,-1);c.lookAt(-600,0,4);const sc=__j.persos.dehors.g.parent;c.fov=50;c.aspect=1;c.updateProjectionMatrix();c.updateMatrixWorld(true);A.render(sc,c)}");await p.wait_for_timeout(100)
        await ev("()=>{const c=document.querySelector('canvas');window.U=c.toDataURL('image/jpeg',.85)}")
        import base64;open('/tmp/haut.jpg','wb').write(base64.b64decode((await ev("()=>{const sc=__j.persos.dehors.g.parent;__j.R.render(sc,__j.cam);return document.querySelector('canvas').toDataURL('image/jpeg',.85)}")).split(',')[1]))
        r=await ev("()=>{const L=[];for(let z=-14;z<=16;z+=1){let s='';for(let x=-18;x<=16;x+=1){const X=-600+x;const a=__j.rue.permisAuto(X,z),n=__j.rue.neige(X,z);s+=!a?'#':n>.35?'n':n>.06?'~':'.'}L.push(String(z).padStart(4)+' '+s)}return L}");print('\n'.join(r))
        await b.close()
asyncio.run(main())
