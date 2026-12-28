exec(open('/home/claude/drift/L.py').read())
QUOI=sys.argv[1:] or ['freav','moteur','huile','echap']
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25): await p.wait_for_function("f=>{__j.avancer(1,.05);return (0,eval)(f)}",arg=f,polling=110,timeout=s*1000)
        await ev("()=>localStorage.setItem('chezmoi_mecanique',JSON.stringify({coupe:{huile:.8,freav:.9,frear:.7,moteur:.5,pneus:.75,susp:.62,echap:.55,batterie:.3,bougies:.45,embr:.4},vttsport:{pneus:.8,freav:.7,huile:.9},motoneige:{pneus:.7}}))")
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(60,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",50);await ev("()=>__j.grand.sansTrajet(true)")
        n=0;cle=None
        for q in QUOI:
            c='coupe'
            if ':' in q:c,q=q.split(':')
            if c!=cle:
                await ev("c=>{document.getElementById('gfini')?.click();const G=__j.grand;G.monterLift(G.places().find(p=>p.cle===c))}",c);await att("__j.grand.modif()?.lift&&__j.grand.modif().cle==='%s'"%c,40);await p.wait_for_timeout(300);await ev(A,20);cle=c
                if n==0:await photo(p,'e0')
            await ev("k=>document.querySelector('#ggar [data-piece='+k+']').click()",q)
            T={'moteur':[60,40,80],'huile':[66,40,60],'batterie':[45,30,70]}.get(q,[64,34,110])
            for i in (0,1):
                await ev(A,T[i]);n+=1;await photo(p,'e%d'%n)
            await ev(A,T[2]+40);u=await ev("([c,k])=>JSON.parse(JSON.stringify(__j.grand.ME.actif()?1:0))",[c,q]);await p.wait_for_timeout(50);ok('fini : '+c+' '+q,u==0)
        # BILAN
        ok('bilan affiché',await ev("()=>{const b=document.getElementById('bilanm');return !!b&&!b.hidden}"));await photo(p,'e_bilan');await ev("()=>{document.querySelector('#bilanm button')?.click()}")
        ok('roues à leur place',await ev("()=>__j.grand.modif().g.userData.int.userData.roues.every(r=>r.pivot.visible!==false)"))
        ok('aucune erreur',not erreurs(),erreurs()[:5]);print(sum(B),'/',len(B));print('N',n);await b.close()
jouer(main)
