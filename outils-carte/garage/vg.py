exec(open('/home/claude/drift/L.py').read())
async def main():
    sa,mo=(sys.argv+['2','jour'])[1:3]
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720,prep=f"localStorage.setItem('chezmoi_saison','{sa}');localStorage.setItem('chezmoi_heure','{mo}');");ev=p.evaluate
        p.on('console',lambda m:print('C',m.text[:500]) if m.type in('error','warning') and 'GET' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'GPU' not in m.text and 'google' not in m.text else None)
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        await ev("()=>{window.f_=0;(async()=>{__j.voyager_(7000-198,-1650,0);await __j.chemin.preparer(-198,-1650);window.f_=1})()}");await att("()=>window.f_",25)
        await ev("async n=>{for(let i=0;i<n;i++){__j.avancer(6,.05);await new Promise(r=>setTimeout(r,10))}}",60)
        q=await ev("()=>{const L=__j.places.liste.find(o=>(o.l.style||o.l.sorte)==='golf');return L&&[L.l.x,L.l.z,L.l.t,L.l.w,L.l.d,L.l.prof,L.etat]}");print(q)
        if q:
            x,z,t,w,d,pr,_=q;import math
            for i,(u,v,c) in enumerate(((3,d/2+17,.12),(16,d/2+9,.75),(-15,d/2+10,-.55))):
                X=x+u*math.cos(t)+v*math.sin(t);Z=z-u*math.sin(t)+v*math.cos(t)
                await ev("([x,z,cap])=>{__j.voyager_(7000+x,z,cap);for(let i=0;i<30;i++)__j.avancer(1,.05)}",[X,Z,t+math.pi+c]);await p.wait_for_timeout(700)
                for _ in range(3): await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.wait_for_timeout(300)
                await ev("()=>{__j.pente_?.(.12)}");await photo(p,f'vg{sa}{i}')
        print(erreurs()[:4]);await b.close()
jouer(main)
