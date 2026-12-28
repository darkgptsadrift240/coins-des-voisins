exec(open('/home/claude/drift/L.py').read())
# pluie.py saison moment meteo x,z,cap ...   : le village sous la pluie
async def main():
    sa=sys.argv[1];mo='jour';NU=len(sys.argv)>2;COMB=[[('nuit','beau'),('nuit','pluie')],[('soir','beau')]] if NU else [[('jour','beau'),('soir','beau')],[('jour','brume'),('nuit','beau')],[('jour','nuage'),('nuit','pluie')]]
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720,prep=f"localStorage.setItem('chezmoi_saison','{sa}');localStorage.setItem('chezmoi_heure','{mo}');");ev=p.evaluate
        p.on('console',lambda m:print('C',m.text[:600]) if m.type=='error' and 'GET' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        L_=[(634,-3124,.6),(519,-3036,-1.0)] if NU else [(634,-3124,.6),(600,-3040,2.2),(-60,-2300,1.0)]
        for i,(x,z,cap) in enumerate(L_):
            await ev("([x,z,cap])=>{window.f_=0;(async()=>{__j.voyager_(7000+x,z,cap);await __j.chemin.preparer(x,z);window.f_=1})()}",[x,z,cap]);await att("()=>window.f_",25)
            await ev("async n=>{for(let i=0;i<n;i++){__j.avancer(6,.05);await new Promise(r=>setTimeout(r,8))}}",70)
            for mo_,me_ in COMB[i]:
                await ev("([a,b])=>{__j.heure.choisir(a);__j.meteo.choisir(b);__j.incliner_?.(-.12);for(let i=0;i<260;i++)__j.avancer(1,.05)}",[mo_,me_])
                for _ in range(3): await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.wait_for_timeout(250)
                await photo(p,f'sa{sa}_{i}{mo_[0]}{me_[0]}')
        print(erreurs()[:4]);await b.close()
jouer(main)
