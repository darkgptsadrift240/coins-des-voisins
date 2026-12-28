exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate
        await ev("()=>{window.f_=0;__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(60):
            await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
            if await ev("()=>window.f_"): break
        for i,(u,w,a) in enumerate([(0,11,0),(5,7,.5),(-3,9,-.3)]):
            await ev("([u,w,a])=>{const X=260.3,Z=-694,C=-1.792,c=Math.cos(C),s=Math.sin(C);__j.voyager(7000+X+u*c+w*s,Z-u*s+w*c,C+Math.PI+a)}",[u,w,a])
            for _ in range(8): await ev("()=>__j.avancer(3,.05)");await p.wait_for_timeout(300)
            await ev("()=>__j.montrer()");await p.wait_for_timeout(500);await photo(p,f'en_{i}')
        print(await ev("()=>document.getElementById('enclos').hidden"),erreurs()[:4]);await b.close()
jouer(main)
