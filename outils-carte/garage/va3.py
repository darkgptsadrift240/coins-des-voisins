exec(open('/home/claude/drift/L.py').read())
# conduire pour vrai dans une section, le valet, le retour, le stationnement
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25,pas=1): await p.wait_for_function("([f,n])=>{__j.avancer(n,.05);return (0,eval)(f)}",arg=[f,pas],polling=60,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",40)
        await ev("()=>{const G=__j.grand;G.sansTrajet(true);G.monterDyno(G.places().find(p=>p.cle==='coupe'))}");await att("__j.grand.modif()?.dyno",40);await ev("()=>{__j.grand.sansTrajet(false)}");await ev(A,20)
        await ev("()=>{__j.grand.amener(__j.grand.modif(),'lave')}");await att("__j.grand.modif()?.poste==='lave'",50,3);await ev(A,30);await ev("()=>__j.grand.SE.laver()");await ev(A,40);await photo(p,'x0');await ev(A,70);await photo(p,'x1');await ev(A,70);await photo(p,'x2');await ev(A,160)
        # le remettre : il s’en va tout seul
        await ev("()=>{__j.grand.remettre(__j.grand.modif())}");await ev(A,60);await photo(p,'v6');await att("!__j.grand.trajet()",40,4);r=await ev("()=>{const q=__j.grand.places().find(p=>p.cle==='coupe');return[q.x,q.z,q.cap,q.base,q.va]}");ok('revenu à sa place',not r[3] and not r[4],r)
        # peinture
        await ev("()=>{const G=__j.grand;G.amener(G.places().find(p=>p.cle==='rotor'),'pein')}");await att("!!__j.grand.trajet()",25);await ev(A,150);await photo(p,'v7');await att("__j.grand.modif()?.poste==='pein'",40,3);await ev(A,40);await photo(p,'v8')
        # moteur sur le lift, char nez au fond
        await ev("()=>{const G=__j.grand;G.monterLift(G.places().find(p=>p.cle==='turbo'))}");await att("__j.grand.modif()?.lift",50,3);await ev(A,40);await photo(p,'v9')
        await ev("()=>{const G=__j.grand;G.ME.changer(G.lift().p,'moteur')}");await ev(A,90);await photo(p,'v10')
        await ev(A,200);await ev("()=>{const G=__j.grand;G.amener(G.places().find(p=>p.cle==='panda'),'montre')}");await att("__j.grand.modif()?.poste==='montre'",50,3);await ev(A,60);await photo(p,'v11')
        ok('aucune erreur',not erreurs(),erreurs()[:6]);print(sum(B),'/',len(B));await b.close()
jouer(main)
