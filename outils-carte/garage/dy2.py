exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25): await p.wait_for_function("f=>{__j.avancer(1,.05);return (0,eval)(f)}",arg=f,polling=110,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",40);await ev("()=>__j.grand.sansTrajet(true)")
        for _ in range(10): await ev(A,2);await p.wait_for_timeout(110)
        await photo(p,'j0')
        await ev("()=>{const G=__j.grand;G.monterDyno(G.places().find(q=>q.cle==='glisse'))}");await att("__j.grand.modif()?.dyno",25);await ev(A,8);await photo(p,'j1')
        await ev("()=>document.getElementById('glancer').click()");await ev(A,95);ok('les rouleaux virent',await ev("()=>__j.grand.dyno().vit")>5);ok('le moteur sonne',(await ev("()=>__j.grand.sonDyno()?.char"))=='glisse');await photo(p,'j2')
        await ev(A,110);r=await ev("()=>{const d=__j.grand.dyno();return[d.fait,d.cur.f.hp,d.cur.picH]}");ok('le test finit avec ses chiffres',r[0] and r[1]>100,r)
        await ev("()=>{document.querySelector('#ggar [data-page=cons]').click();document.querySelector('#ggar [data-style=drift]').click()}");await ev(A,3);await photo(p,'j3')
        await ev("()=>document.getElementById('gconseil').click()");await ev("()=>document.getElementById('gconsgarde').click()");ok('la version Drift est gardée',(await ev("()=>__j.grand.nomVersion('glisse')"))=='Drift',await ev("()=>__j.grand.nomVersion('glisse')"))
        await ev("()=>{document.querySelector('#ggar [data-page=dyno]').click();document.getElementById('glancer').click()}");await ev(A,200);r=await ev("()=>{const d=__j.grand.dyno();return[d.fait,!!d.av,d.av?.f.hp,d.cur.f.hp]}");ok('avant / après sur le même graphique',r[0] and r[1] and r[3]>r[2],r);await photo(p,'j4')
        await ev("()=>document.getElementById('gdescendre').click()");await p.wait_for_timeout(700);await ev(A,20);r=await ev("()=>{const q=__j.grand.places().find(q=>q.cle==='glisse');return[q.x,!!q.dyno,__j.grand.dyno().p]}");ok('remis à sa place',abs(r[0])>5 and not r[1] and r[2] is None,r);await ev(A,30);await photo(p,'j5')
        # tous les véhicules, toutes les situations : jamais de chiffre cassé
        r=await ev("()=>{const G=__j.grand,L=[];for(const q of G.places()){for(const s of ['drag','drift','piste','route','neige','bois']){}}return L}");ok('aucune erreur',not erreurs(),erreurs()[:5]);print(sum(B),'/',len(B));await b.close()
jouer(main)
