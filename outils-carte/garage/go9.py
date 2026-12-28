exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate
        p.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and 'GET' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'GPU' not in m.text and 'google' not in m.text else None)
        async def att(f,s=40,dt=.05):
            for _ in range(int(s/.3)):
                await ev("d=>__j.avancer(1,d)",dt);await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;Promise.resolve(__j.allerGolf()).then(()=>window.f_=1).catch(e=>window.f_=String(e))}");print(await att("()=>window.f_",50),await ev("()=>window.f_"))
        await ev("()=>__j.golf.allerTrou(8)");await att("()=>0",5)
        await ev("()=>{const c=__j.cam;__j.avancer(1,.01);let o=__j.golf.kart;while(o.parent)o=o.parent;const h=__j.golf.charger1(),v=h.vert,GX=__j.persos.dehors.g.position.x;const gx=Math.round((GX)/1000)*1000;window.h_=[v[0],v[1],GX];const X=__j.golf.kart.parent.position.x;c.position.set(X+v[0]-14,h.haut(v[0]-14,v[1]-16)+5,v[1]-16);c.lookAt(X+v[0]+30,h.haut(v[0]+30,v[1]+20)+4,v[1]+20);c.fov=60;c.updateProjectionMatrix();c.updateMatrixWorld();__j.R.render(o,c);window.im_=__j.R.domElement.toDataURL('image/jpeg',.88)}")
        import base64;open('/tmp/im/go9.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]));print(await ev("()=>h_"),erreurs()[:4]);await b.close()
jouer(main)
