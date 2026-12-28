exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,960,540);ev=p.evaluate
        await ev("()=>{window.f_=0;__j.allerRoute('route').then(()=>window.f_=1)}")
        for c in (sys.argv[1] if len(sys.argv)>1 else 'vtt3sport,motosport').split(','):
            for _ in range(60):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(200)
                if await ev("()=>window.f_"): break
            await ev("c=>{const j=__j,p=j.persos.dehors.g.position;if(j.char_.actif())j.char_.debarquer();j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(p.x,0,p.z);g.rotation.y=j.persos.dehors.cap;j.choisir(null)}",c)
            await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=40000)
            await ev("()=>{const j=__j;j.char_.prendre(j.items.dehors.at(-1));for(let i=0;i<8;i++)j.avancer(1,.05);j.touches.a=1;for(let i=0;i<110;i++)j.avancer(1,.033);window.v0=j.char_.vitesse()*6.2;j.touches.g=1;for(let i=0;i<14;i++){j.avancer(1,.016);j.montrer()}}")
            print(await ev('()=>[v0,__j.char_.vitesse()*6.2]'))
            for v in(0,1):
                await ev("v=>{__j.voirC(v);for(let i=0;i<3;i++){__j.avancer(1,.008);__j.montrer()}}",v);await p.wait_for_timeout(300);await photo(p,f'pg_{c}_{v}')
            await ev("()=>{__j.touches.a=__j.touches.g=0}")
        print(erreurs()[:4]);await b.close()
jouer(main)
