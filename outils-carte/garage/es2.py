exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        p.on('console',lambda m:print('LOG',m.text[:300]) if m.type in('error','warning') else None)
        async def att(f,s=25): await p.wait_for_function("f=>{__j.avancer(1,.05);return (0,eval)(f)}",arg=f,polling=110,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(60,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",50);await ev("()=>__j.grand.sansTrajet(true)")
        await ev("()=>{const G=__j.grand;G.modifier(G.places().find(p=>p.cle==='turbo'),'essai')}");await ev(A,3);await ev("()=>document.querySelector('#ggar [data-essai=croix]').click()")
        for i in range(12):
            await p.wait_for_timeout(1500);await ev(A,6);print(await ev("()=>[__j.grand.actif(),!!__j.char?.actif?.(),document.getElementById('bretgar').hidden,Math.round(__j.persos.dehors.g.position.x),document.getElementById('dire')?.textContent||document.querySelector('#toast,#mot')?.textContent]"))
        print(erreurs()[:5]);await b.close()
jouer(main)
