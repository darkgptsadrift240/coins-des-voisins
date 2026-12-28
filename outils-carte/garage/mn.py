exec(open('/home/claude/drift/L.py').read())
# skidoos, 4 roues : la vitesse pis les tours, pour vrai, dans la rue
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,700,420);ev=p.evaluate
        for c in sys.argv[1].split(','):
            await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager_(-600,18,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(-600+3.1,0,18);j.choisir(null)}",c);await p.wait_for_timeout(1200)
            await ev("()=>{const j=__j;j.char_.prendre(j.items.dehors.at(-1));j.char_.placer(-600+1.6,40,Math.PI);j.avancer(12,.05)}")
            L=[]
            for i in range(14):
                await ev("g=>{__j.touches.a=g;for(let k=0;k<10;k++)__j.avancer(1,.05)}",i<9)
                L.append(await ev("()=>{const t=__j.char_.tableau();return[Math.round(t.kmh),+t.tours.toFixed(2),t.rapport]}"))
            print(c,L);await ev("()=>{__j.touches.a=false;const j=__j,g=j.char_.objet();j.char_.debarquer();g.parent?.remove(g);j.items.dehors.splice(j.items.dehors.indexOf(g),1)}")
        print(erreurs()[:4]);await b.close()
jouer(main)
