exec(open('/home/claude/drift/L.py').read())
import base64
# le nouveau garage : on y va avec son char, on rentre, on lave
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720,prep="localStorage.setItem('chezmoi_saison','%s');"%(sys.argv[1] if len(sys.argv)>1 else '2'));ev=p.evaluate
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        await ev("()=>{const j=__j;j.ajouter('coupe')}");await p.wait_for_timeout(1500)
        r=await ev("""async()=>{const j=__j,g=j.items.dehors.at(-1);j.char_.prendre(g);await j.chemin.preparer(598,-3086);return 1}""")
        await ev("()=>{const j=__j;j.char_.placer(7000+600.5,-3081,-2.65+Math.PI);j.avancer(10,.05)}");await att("()=>false",6)
        print('actions',await ev("()=>{const P=__j.persos.dehors.g.position;return __j.chemin.actionsChar(P.x,P.z).map(a=>a[0])}"),await ev("()=>{const P=__j.persos.dehors.g.position;return[P.x-7000,P.z]}"))
        await ev("()=>{const s=document.createElement('style');s.textContent='#aide,#dire{display:none!important}';document.head.append(s)}")
        await photo(p,'g2_rue')
        await ev("()=>{const P=__j.persos.dehors.g.position;const a=__j.chemin.actionsChar(P.x,P.z)[0];a&&a[1]()}");await att("()=>document.body.classList.contains('atelier')||/Mécanique du Village/.test(document.body.innerText)",20);await att("()=>false",3)
        print('titre',await ev("()=>/Mécanique du Village/.test(document.body.innerText)"));await photo(p,'g2_dedans')
        await ev("()=>document.getElementById('alav')?.click()");await att('()=>false',5);await photo(p,'g2_lave')
        print(erreurs()[:4]);await b.close()
jouer(main)
