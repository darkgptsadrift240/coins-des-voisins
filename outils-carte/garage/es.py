exec(open('/home/claude/drift/L.py').read())
QUOI=sys.argv[1:] or ['turbo:croix','motoneige:lac','trail_tetu:trail']
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25): await p.wait_for_function("f=>{__j.avancer(1,.05);return (0,eval)(f)}",arg=f,polling=110,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(60,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",50);await ev("()=>__j.grand.sansTrajet(true)")
        n=0
        for q in QUOI:
            c,l=q.split(':');await ev("c=>{document.getElementById('gfini')?.click();const G=__j.grand;G.modifier(G.places().find(p=>p.cle===c),'essai')}",c);await ev(A,3);await photo(p,'t%d'%n);n+=1
            await ev("l=>document.querySelector('#ggar [data-essai='+l+']').click()",l);await att("!__j.grand.actif()&&!document.getElementById('bretgar').hidden&&__j.persos.dehors.g.position.x>1150",70);await p.wait_for_timeout(1500);await ev(A,30);await photo(p,'t%d'%n);n+=1
            ok(q+' : arrivé',await ev("()=>Math.round(__j.persos.dehors.g.position.x)")>1150,await ev("()=>__j.persos.dehors.g.position.x"))
            await p.keyboard.down('ArrowUp');await ev(A,60);await p.keyboard.up('ArrowUp');v=await ev("()=>__j.persos.dehors.g.position.toArray()");await photo(p,'t%d'%n);n+=1
            await ev("()=>{const j=__j.pistes?.jeu;if(j)j.mt=71.234}");await ev(A,2)
            await ev("()=>document.getElementById('bretgar').click()");await att("__j.grand.actif()&&__j.grand.modif()",50);await ev(A,8)
            ok(q+' : revenu, le char à sa place',await ev("c=>__j.grand.modif().cle===c&&__j.grand.places().find(p=>p.cle===c).occ",c))
        await photo(p,'t%d'%n);ok('aucune erreur',not erreurs(),erreurs()[:5]);print(sum(B),'/',len(B));print('N',n);await b.close()
jouer(main)
