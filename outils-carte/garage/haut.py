exec(open('/home/claude/drift/L.py').read())
# haut.py saison meteo x,z,h ... : vue d’en haut, pis le nom de ce qu’on voit
async def main():
    sa,me=sys.argv[1:3];lieux=[a.split(',') for a in sys.argv[3:]]
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1100,760,prep=f"localStorage.setItem('chezmoi_saison','{sa}');");ev=p.evaluate
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        await ev("m=>__j.meteo.choisir(m)",me)
        for i,q in enumerate(lieux):
            x,z,h=map(float,q[:3])
            await ev("([x,z])=>{window.f_=0;(async()=>{__j.voyager_(7000+x,z,0);await __j.chemin.preparer(x,z);window.f_=1})()}",[x,z]);await att("()=>window.f_",25)
            await ev("async n=>{for(let i=0;i<n;i++){__j.avancer(6,.05);await new Promise(r=>setTimeout(r,8))}}",60)
            u=await ev("""async([x,z,h])=>{const cam=__j.cam.clone();cam.fov=50;cam.aspect=1100/760;cam.near=.5;cam.far=900;cam.updateProjectionMatrix();const zz=0,sc=__j.scene_||(()=>{let o=__j.persos.dehors.g;while(o.parent)o=o.parent;return o})();const y=__j.persos.dehors.g.position.y+(__j.chemin.relief?.()||0);cam.up.set(0,0,-1);cam.position.set(7000+x,y+h,z+.01);cam.lookAt(7000+x,y,z);cam.updateMatrixWorld();const R=__j.R;R.setRenderTarget(null);R.setSize(1100,760,false);R.render(sc,cam);return R.domElement.toDataURL('image/jpeg',.9)}""",[x,z,h])
            import base64;open(f'/tmp/im/haut{i}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        print(erreurs()[:4]);await b.close()
jouer(main)
