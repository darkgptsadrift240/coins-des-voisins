exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720,prep=f"localStorage.setItem('chezmoi_saison','2');");ev=p.evaluate
        p.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and 'GET' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'GPU' not in m.text and 'google' not in m.text else None)
        async def att(f,s=40,dt=.05):
            for _ in range(int(s/.3)):
                await ev("d=>__j.avancer(1,d)",dt);await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        await ev("()=>{window.f_=0;__j.depan.entrer({x:0,z:0,cap:0}).then(()=>window.f_=1)}");print(await att("()=>window.f_&&__j.depan.actif()",30));await att("()=>0",5)
        X=await ev("()=>__j.depan.X0")
        CAM="""([a,b,o,f])=>{const c=__j.cam;__j.avancer(1,.01);let s=__j.persos.dehors.g;while(s.parent)s=s.parent;const v=__j.persos.dehors.g.visible;__j.persos.dehors.g.visible=false;c.position.set(...a);c.lookAt(...b);c.fov=f;if(o)c.aspect=o;c.updateProjectionMatrix();c.updateMatrixWorld();__j.R.render(s,c);window.im_=__j.R.domElement.toDataURL('image/jpeg',.9);__j.persos.dehors.g.visible=v;c.aspect=1280/720;c.updateProjectionMatrix()}"""
        import base64
        for i,(a,l,f) in enumerate((((X-3.6,1.7,3.3),(X+1,1.0,-2),70),((X+.2,1.65,1.4),(X-4.8,1.2,1.6),66),((X+3.4,1.7,-2.4),(X-3,1.0,-1.6),66),((X-.75,1.6,2.6),(X-.75,.95,.6),60))):
            await ev(CAM,[a,l,None,f]);open(f'/tmp/im/dp{i}.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]))
        await ev(CAM,[(X-.2,1.55,3.6),(X-.4,1.15,-2),None,78]);open('/tmp/im/dp_vit.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]))
        for x,z in((-.75,1.5),(-3.6,2.3),(-.1,-1.8),(-4,-.5),(-1.9,.1)): print((x,z),await ev("([x,z])=>[__j.depan.permis(x+4180,z),__j.depan.actions(x+4180,z).map(a=>a[0])]",[x,z]))
        print(erreurs()[:5]);await b.close()
jouer(main)
