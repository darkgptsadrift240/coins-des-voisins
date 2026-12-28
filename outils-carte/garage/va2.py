exec(open('/home/claude/drift/L.py').read())
# conduire pour vrai dans une section, le valet, le retour, le stationnement
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25,pas=1): await p.wait_for_function("([f,n])=>{__j.avancer(n,.05);return (0,eval)(f)}",arg=[f,pas],polling=60,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",40)
        await ev("()=>{const q=__j.grand.places().find(p=>p.cle==='coupe');__j.voyager_(920+q.x,q.z-4,0)}");await ev(A,10)
        await att("__j.grand.places().find(p=>p.cle==='coupe').etat===2",30)
        await ev("()=>{const G=__j.grand;G.embarquer(G.places().find(p=>p.cle==='coupe'))}");await att("__j.char_.actif()",30);ok('embarqué',True)
        # robot : vise le milieu de la section, rentre, arrête
        await ev("""()=>{window.va=(tx,tz,arr,n)=>{const J=__j,T=J.touches,o=J.char_.objet().position;let i=0;for(;i<n;i++){const x=o.x-920,z=o.z,c=J.char_.objet().rotation.y,v=J.char_.vitesse(),d=Math.hypot(tx-x,tz-z);if(d<(arr?.5:2.2)){break}let e=Math.atan2(tx-x,tz-z)-c;e=Math.atan2(Math.sin(e),Math.cos(e));const vm=arr?Math.min(2.2,.5+d*.5):2.6;T.a=v<vm?1:0;T.r=v>vm+.7?1:0;T.g=e>.06?1:0;T.d=e<-.06?1:0;J.avancer(1,.05)}T.a=T.r=T.g=T.d=0;T.frein=arr?1:0;if(arr)J.avancer(12,.05);T.frein=0;return[+(o.x-920).toFixed(2),+o.z.toFixed(2),+J.char_.objet().rotation.y.toFixed(2),i]}}""")
        D=await ev("()=>__j.grand.D");print('D',D)
        r=await ev("D=>{const o=__j.char_.objet(),c=o.rotation.y,k=(D-10.5-o.position.z)/Math.cos(c);return[va(o.position.x-920+Math.sin(c)*k,D-10.5,0,400),va(8,D-9.4,0,400),va(-6,D-9.4,0,400)]}",D);print(r);await photo(p,'v0')
        r=await ev("D=>[va(-26.4,D-9.6,0,500),va(-27.5,-D+17,0,400),va(-28,-D+12,0,200)]",D);print(r);await photo(p,'v1')
        r=await ev("D=>va(-28,-D+5.3,1,300)",D);print(r);q=await ev("()=>__j.grand.posteIci()");ok('dans le lave-auto, bien placé',q and q['bon'],q);await ev(A,3);t=await ev("()=>document.getElementById('vact').textContent");ok('le bouton pour laver','Laver mon char ici' in t,t);await photo(p,'v2')
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/Laver mon/.test(b.textContent)).click()");await att("__j.grand.modif()?.poste==='lave'",25);await ev(A,30);await photo(p,'v3');ok('au lavage sans coupure',True)
        await ev("()=>__j.grand.SE.laver('vite')");await ev(A,60);await photo(p,'v4');await ev(A,90)
        # de là, direct au dyno, avec le valet
        await ev("()=>{document.querySelector('#ggar [data-page=dyno]').click();document.getElementById('gmonter').click()}");await att("!!__j.grand.trajet()",20)
        n=0
        while n<9:
            await ev(A,28);await photo(p,f'w{n}');n+=1
            if not await ev("()=>!!__j.grand.trajet()"): break
        await att("__j.grand.modif()?.dyno",30,3);await ev(A,40);await photo(p,'v5');ok('rendu sur le dyno',True)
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
