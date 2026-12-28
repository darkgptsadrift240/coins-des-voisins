exec(open('/home/claude/drift/L.py').read())
# le garage au téléphone : entrer, trajet du valet, section
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,390,780,tel=True);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25,pas=1): await p.wait_for_function("([f,n])=>{__j.avancer(n,.05);return (0,eval)(f)}",arg=[f,pas],polling=60,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",60);await p.wait_for_timeout(800);await ev(A,20);await photo(p,'t0')
        print(await ev("()=>{const r=__j.R.info.render;return[r.calls,r.triangles]}"))
        await ev("()=>{const G=__j.grand;G.amener(G.places().find(p=>p.cle==='turbo'),'pein')}");await att("!!__j.grand.trajet()",40);await ev(A,110);await photo(p,'t1');await att("__j.grand.modif()?.poste==='pein'",50,3);await ev(A,40);await photo(p,'t2')
        await ev("()=>{const G=__j.grand;G.modif()&&document.getElementById('gembarquer').click()}");await att("__j.char_.actif()",30);await ev(A,20);await photo(p,'t3')
        print(erreurs()[:5]);await b.close()
jouer(main)
