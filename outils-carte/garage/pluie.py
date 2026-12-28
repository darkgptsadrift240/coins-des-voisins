exec(open('/home/claude/drift/L.py').read())
# pluie.py saison moment meteo x,z,cap ...   : le village sous la pluie
async def main():
    sa,mo,me=sys.argv[1:4];lieux=[a.split(',') for a in sys.argv[4:]]
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720,prep=f"localStorage.setItem('chezmoi_saison','{sa}');localStorage.setItem('chezmoi_heure','{mo}');");ev=p.evaluate
        p.on('console',lambda m:print('C',m.text[:600]) if m.type=='error' and 'GET' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        await ev("m=>__j.meteo.choisir(m)",me)
        for i,q in enumerate(lieux):
            x,z,cap=map(float,q[:3]);pe=float(q[3]) if len(q)>3 else .16
            await ev("([x,z,cap])=>{window.f_=0;(async()=>{__j.voyager_(7000+x,z,cap);await __j.chemin.preparer(x,z);window.f_=1})()}",[x,z,cap]);await att("()=>window.f_",25)
            await ev("async n=>{for(let i=0;i<n;i++){__j.avancer(6,.05);await new Promise(r=>setTimeout(r,8))}}",90)
            await ev("p=>{__j.vue_?.(p)}",pe)
            for _ in range(3): await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.wait_for_timeout(350)
            await photo(p,f'pl_{sa}{mo[0]}{i}')
        print(await ev("()=>__j.meteo.etat()"),erreurs()[:4]);await b.close()
jouer(main)
