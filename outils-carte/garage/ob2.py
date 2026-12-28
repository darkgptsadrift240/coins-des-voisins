exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev(A,1);await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;__j.allerPlace('observatoire').then(()=>window.f_=1)}");await att("()=>window.f_")
        await ev("()=>{window.f_=0;__j.obs.entrer({x:0,z:0,cap:0}).then(()=>window.f_=1)}");await att("()=>window.f_&&__j.obs.actif()",30);await ev(A,6)
        for o in (1,2):
            r=await ev("([n,o])=>{const O=__j.obs;O.ouvrir(1);const t0=Date.now();for(let h=0;h<24;h+=.5){O.heure(h);const d=new Date(t0+h*36e5).getHours();if(d>=18||d<6){const a=O.voir(n);if(a&&a.alt>16){O.viser(n);O.tout();return[true,h,O.etat().cible]}}}return[false]}",['lune',o])
            await ev("o=>{__j.obs.regarder();__j.obs.occ(o);__j.obs.foyer(.5)}",o);await ev(A,3);await p.wait_for_timeout(900);await ev(A,2);await p.screenshot(path=f'/tmp/im/ob_L{o}.jpg',type='jpeg',quality=88);await ev("()=>__j.obs.lacher()")
        print(erreurs()[:6]);await b.close()
jouer(main)
