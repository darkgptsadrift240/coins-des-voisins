exec(open('/home/claude/drift/L.py').read())
# essaie des machines pour vrai : embarque, roule, photo dehors
QUI=(sys.argv[1] if len(sys.argv)>1 else 'vtt3sport,vtt3travail,trail_tarentule,trail_grosjean').split(',')
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,960,540);ev=p.evaluate
        for c in QUI:
            await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",c)
            await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=40000)
            await ev("()=>{const j=__j;j.char_.prendre(j.items.dehors.at(-1));j.voirC(0);for(let i=0;i<10;i++)j.avancer(1,.05);j.montrer()}");await p.wait_for_timeout(500)
            r=await ev("()=>{const j=__j,t=j.touches;t.a=1;let m=0;for(let i=0;i<70;i++){j.avancer(1,.033);m=Math.max(m,j.char_.vitesse())}t.g=1;for(let i=0;i<14;i++)j.avancer(1,.033);t.a=t.g=0;j.montrer();const o=j.char_.objet();return[+(m*6.2).toFixed(0),j.char_.dim().map(v=>+v.toFixed(2)),j.persos.dehors.g.visible,!!j.persos.dehors.monte,j.char_.phys()?.hp,j.char_.phys()?.kg]}")
            print(c,r);await p.wait_for_timeout(500);await photo(p,'mo_'+c)
            await ev("()=>{__j.voirC(5);for(let i=0;i<6;i++)__j.avancer(1,.04);__j.montrer()}");await p.wait_for_timeout(300);await photo(p,'mo5_'+c)
            await ev("()=>{const j=__j,g=j.char_.objet();j.char_.debarquer();g.parent?.remove(g);j.items.dehors.splice(j.items.dehors.indexOf(g),1)}")
        print(erreurs()[:5]);await b.close()
jouer(main)
