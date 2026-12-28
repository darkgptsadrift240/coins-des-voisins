exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,390,844,tel=True);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        await ev("()=>{__j.voyager_(-614.2,-14.9,1.43)}");await ev(A,40);await photo(p,'f0')
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/Entrer/.test(b.textContent)).click()");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.grand.actif()}",polling=120,timeout=40000)
        await ev("()=>{const q=__j.grand.places().find(p=>p.cle==='compacte');__j.voyager_(920+q.x+3.5,q.z+1.1,-1.7)}")
        for i in range(14): await ev(A,2);await p.wait_for_timeout(150)
        await photo(p,'f1');await ev("()=>{__j.grand.modifier(__j.grand.places().find(p=>p.cle==='compacte'))}");await ev(A,6);await photo(p,'f2')
        print(await ev("()=>{__j.montrer();const r=__j.R.info.render;return[r.calls,r.triangles,__j.grand.places().filter(p=>p.etat===2).length]}"),erreurs()[:4]);await b.close()
jouer(main)
