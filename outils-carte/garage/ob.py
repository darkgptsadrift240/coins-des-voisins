exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev(A,1);await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;__j.allerPlace('observatoire').then(()=>window.f_=1).catch(e=>window.f_=String(e.stack))}");print(await att("()=>window.f_"),await ev("()=>window.f_"))
        await att("()=>0",4);await ev("()=>__j.montrer()");await p.wait_for_timeout(500);await photo(p,'ob_dehors')
        e=await ev("()=>{const e=__j.chemin.porteObs();return e&&[e.x,e.z,e.cap,e.porte]}");print(e)
        await ev("e=>{__j.voyager_(7000+e[3][0],e[3][1],e[2])}",e);await ev(A,4);print(await ev("()=>__j.chemin.actions(__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z).map(a=>a[0])"))
        await ev("()=>{window.f_=0;__j.obs.entrer({x:0,z:0,cap:0}).then(()=>window.f_=1)}");await att("()=>window.f_&&__j.obs.actif()",30);await ev(A,6)
        await ev("()=>{__j.montrer()}");await p.wait_for_timeout(700);await photo(p,'ob_1')
        T_=[('jup',2),('jup',3),('sat',2),('sat',3),('lune',0),('lune',2),('M42',0),('M31',0),('M45',0),('ven',2),('mar',3),('Albiréo',2)]
        for n,o in (T_ if len(sys.argv)<2 else []):
            r=await ev("([n,o])=>{const O=__j.obs;O.ouvrir(1);const t0=Date.now();for(let h=0;h<24;h+=.5){O.heure(h);const d=new Date(t0+h*36e5).getHours();if(d>=18||d<6){const a=O.voir(n);if(a&&a.alt>16){O.viser(n);O.tout();return[true,h,O.etat().cible]}}}return[false]}",[n,o]);print(n,r)
            if not r[0]:continue
            await ev("o=>{__j.obs.regarder();__j.obs.occ(o);__j.obs.foyer(.5)}",o);await ev(A,3);await p.wait_for_timeout(700);await ev(A,2);await p.screenshot(path=f'/tmp/im/ob_{n}{o}.jpg',type='jpeg',quality=88);await ev("()=>__j.obs.lacher()")
        await ev("()=>{const O=__j.obs;O.heure(8);O.viser('sat');O.ouvrir(1);O.tout();__j.voyager_(O.X0+1.2,2.9,-2.75);for(let i=0;i<20;i++)__j.avancer(1,.05);document.getElementById('obsp').hidden=true;__j.montrer()}");await p.wait_for_timeout(600);await photo(p,'ob_2');await ev("()=>{__j.obs.lune?.();__j.voyager_(__j.obs.X0-.4,-2.0,-1.6);for(let i=0;i<10;i++)__j.avancer(1,.05);__j.obs.panneau();__j.montrer()}");await p.wait_for_timeout(500);await photo(p,'ob_3')
        print(erreurs()[:6]);await b.close()
jouer(main)
