exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,844,390,tel=True);ev=p.evaluate
        await ev("()=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter('panda');const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}")
        await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}")
        async def va(js):
            await ev("()=>{window.fini_=0}");await ev(js)
            for _ in range(80):
                await p.wait_for_timeout(300);await ev("()=>{__j.avancer(1,.05)}")
                if await ev("()=>window.fini_"):break
        async def ph(n):
            for _ in range(2): await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.wait_for_timeout(300)
            await p.screenshot(path=f"/tmp/im/tc_{n}.jpg",type="jpeg",quality=86);print(n,await ev("()=>[__j.R.info.render.calls,__j.R.info.render.triangles]"))
        await va("()=>{__j.allerCircuit('derby').then(()=>window.fini_=1)}")
        for _ in range(10): await ev("()=>{__j.avancer(1,.05)}");await p.wait_for_timeout(80)
        await ph('derby0');await ev("()=>{window.pp=0;__j.derby.partir().then(()=>window.pp=1)}");await p.wait_for_function("()=>window.pp",timeout=60000)
        await ev("()=>{for(let i=0;i<190;i++)__j.avancer(1,.033)}");await ph('derby1');await ev("()=>__j.voirC(4)");await ph('derby2');await ev("()=>__j.voirC(0)")
        await va("()=>{__j.pistes.poserO({meteo:2,degats:2,autres:3,tours:2,grille:'dernier'});__j.allerCircuit('croix','course').then(()=>window.fini_=1)}")
        await ev("()=>{for(let i=0;i<230;i++)__j.avancer(1,.033)}");await ph('course1');await ev("()=>__j.voirC(4)");await ph('course2');await ev("()=>__j.voirC(0)")
        await va("()=>{__j.pistes.partirTele().then(()=>window.fini_=1)}");await ev("()=>{for(let i=0;i<330;i++)__j.avancer(1,.033)}");await ph('tele')
        await ev("()=>{__j.pistes.auxPuits()}");await p.wait_for_timeout(600);await ph('stand')
        print(erreurs()[:6]);await b.close()
jouer(main)
