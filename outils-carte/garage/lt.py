exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,390,780,tel=True);ev=p.evaluate
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.4);__j.avancer(10,.05);__j.grand.entrer({x:-612,z:-15.4,cap:-1.71,vx:-611,vz:-15.7,cx:-613,cz:-15,ccap:-.9},false)}")
        await p.wait_for_function("()=>__j.grand.actif()",timeout=60000)
        for i in range(16):
            await ev("()=>__j.avancer(1,.12)");await p.wait_for_timeout(120)
        c=(sys.argv+['turbo'])[1]
        await ev("c=>{const G=__j.grand;G.modifier(G.places().find(p=>p.cle===c));for(let i=0;i<8;i++)__j.avancer(1,.05)}",c);await p.wait_for_timeout(1500)
        await ev("()=>{document.querySelector('#ggar [data-page=des]').click();for(let i=0;i<8;i++)__j.avancer(1,.05)}");
        for z in range(40):
            await ev("()=>__j.avancer(2,.05)");await p.wait_for_timeout(300)
            if await ev("()=>!!document.querySelector('#ggar [data-kit]')"):break
        print(z,await ev("()=>document.querySelector('#ggar .corps')?.textContent.slice(0,120)"),erreurs()[:2])
        await photo(p,'lt0')
        await ev("()=>{document.querySelector('#ggar [data-kit=\"0\"]').click();__j.avancer(4,.05)}");await photo(p,'lt1')
        await ev("()=>{document.querySelector('#livplus').click();__j.avancer(4,.05)}");await photo(p,'lt2')
        await ev("()=>{document.querySelector('#ggar [data-forme=lys]').click();__j.avancer(4,.05)}");await photo(p,'lt3')
        # glisser avec la souris
        r=await ev("()=>{const r=document.getElementById('livcv').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]}")
        await p.mouse.move(r[0],r[1]);await p.mouse.down();await p.mouse.move(r[0]-r[2]*.22,r[1]-6,steps=4);await p.mouse.up();print('pose',await ev("c=>JSON.stringify(__j.livrees.liste(c).at(-1))",c))
        await photo(p,'lt4');print(await ev("()=>localStorage.getItem('chezmoi_livrees').length"));print(erreurs()[:5]);await b.close()
jouer(main)
