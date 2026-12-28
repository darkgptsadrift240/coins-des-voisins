exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720,prep="localStorage.setItem('chezmoi_saison','"+(sys.argv+['0'])[1]+"');");ev=p.evaluate;import base64
        await ev("()=>{for(let i=0;i<20;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(2500)
        CAM="""([a,b,f])=>{__j.avancer(1,.01);__j.montrer();const c=__j.cam;let s=__j.persos.dehors.g;while(s.parent)s=s.parent;c.position.set(...a);c.lookAt(...b);c.fov=f;c.far=900;c.updateProjectionMatrix();c.updateMatrixWorld();__j.R.render(s,c);window.im_=__j.R.domElement.toDataURL('image/jpeg',.9)}"""
        X=-600
        if len(sys.argv)>2:
            await ev("m=>{__j.meteo.choisir(m);for(let i=0;i<400;i++)__j.avancer(1,.05)}",sys.argv[2])
        for i,(a,l,f) in enumerate((((X,62,95),(X-16,0,40),64),((X-14,9,30),(X-14,2,-25),62),((X-14,9,60),(X-14,2,110),62),((X-60,14,16),(X+20,0,16),62),((X+70,14,16),(X-20,0,16),62),((X-36,20,150),(X-36,2,215),62))):
            await ev(CAM,[a,l,f]);open(f'/tmp/im/mr{i}.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]))
        await ev("()=>{const p=__j.persos.dehors.g.position;__j.montrer()}");await p.wait_for_timeout(300);await photo(p,'mr_moi')
        await ev("()=>{__j.allerCour()}");await p.wait_for_timeout(3000);await ev("()=>{for(let i=0;i<40;i++)__j.avancer(1,.05);__j.montrer()}");await p.wait_for_timeout(500);await photo(p,'mr_cour')
        print(erreurs()[:3]);await b.close()
jouer(main)
