exec(open('/home/claude/drift/t.py').read().split("async def main")[0].replace("8861 if not IMG else 8862","8855"))
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8855);ev=p.evaluate
        for c in('glisse','panda','rotor','turbo'):
            await ev("c=>{for(const g of __j.items.dehors.filter(g=>/^(glisse|panda|rotor|turbo)$/.test(g.userData.cle)))g.position.z=-200;__j.ajouter(c);const g=__j.items.dehors.at(-1);window.G=g;__j.choisir(null);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2}",c)
            await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
            s=await ev("c=>new THREE_T(c)",c) if 0 else None
        await ev("()=>{document.getElementById('blac').click()}");await p.wait_for_function("()=>__j.lac.enDefi()",timeout=60000);k=await ev("()=>__j.char_.quel()")
        await ev("()=>{for(let i=0;i<75;i++)__j.avancer(1,.05)}")
        # accélération : automatique, manuelle sans passer, manuelle bien passée
        A="([r,mode])=>{const k=__j.char_.quel();__j.reglages[k]=r;const J=__j,a=J.lac.axe[8],q=J.lac.axe[12];J.char_.placer(1600+a.x,a.z,Math.atan2(q.x-a.x,q.z-a.z));for(let i=0;i<5;i++)J.char_.boite(-1);J.touches.a=1;let d=0,x=J.persos.dehors.g.position.x,z=J.persos.dehors.g.position.z;for(let i=0;i<150;i++){J.avancer(1,.02);if(mode){const t=J.char_.tableau();if(t.tours>.9)J.char_.boite(1)}}J.touches.a=0;const t=J.char_.tableau();return[+J.char_.vitesse().toFixed(2),t.rapport,Math.round(t.kmh)]}"
        a=await ev(A,[{},0]);m0=await ev(A,[{'bt':1},0]);m1=await ev(A,[{'bt':1},1]);pu=await ev(A,[{'pu':3},0]);co=await ev(A,[{'rp':1},0]);lo=await ev(A,[{'rp':2},0]);print('  auto',a,'manuelle 1re seulement',m0,'manuelle passée',m1,'+60 %',pu,'courts',co,'longs',lo)
        ok('manuelle : pogné en première si tu passes pas',m0[0]<a[0]*.6 and m0[1]==1);ok('manuelle bien passée : ça avance',m1[0]>=a[0]*.9 and m1[1]>=3,[a,m1]);ok('plus de puissance = plus vite',pu[0]>a[0]);ok('l’automatique passe toute seule',a[1]>=3,a)
        # usure
        await ev("()=>{const k=__j.char_.quel();window.U=__j.items.dehors.find(g=>g.userData.cle===k).userData.int.userData.usure;U.laver()}")
        await ev("()=>{const J=__j;J.voyager(3,11.5,0);J.char_.placer(-2.2,2.6,Math.PI);J.touches.a=1;for(let i=0;i<200;i++)J.avancer(1,.02);J.touches.a=0}");e=await ev("()=>U.etat()");ok('cogner fait une bosse',len(e['d'])>=1,e);ok('rouler salit',e['s']>0,e);print('   ',e)
        await p.wait_for_timeout(1700);ok('l’usure est gardée',await ev("()=>JSON.parse(localStorage.getItem('chezmoi_usure'))[__j.char_.quel()].d.length>0"))
        # boutons
        await ev("()=>{__j.reglages[__j.char_.quel()]={bt:1};__j.avancer(1,.02)}");ok('au clavier, la manuelle est manuelle',await ev("()=>__j.char_.tableau().manuelle"));ok('au doigt, ça reste automatique pis les boutons s’enlèvent',await ev("()=>{document.body.classList.add('touche')}") is None and await ev("()=>getComputedStyle(document.getElementById('pv')).display==='none'"));await p.screenshot(path='/home/claude/drift/hud.jpg',type='jpeg')
        await ev("()=>{__j.char_.debarquer();__j.avancer(2,.02)}");ok('à pied : compteur caché',await ev("()=>document.getElementById('cpt').hidden"))
        # partout : rue et route
        await ev("()=>{const g=__j.items.dehors.find(g=>g.userData.cle==='turbo');g.position.set(3.9,0,7.7);__j.voyager(3.9,7.7,0);__j.char_.prendre(g)}");await ev("()=>__j.allerRue()");await p.wait_for_timeout(2500);await ev("()=>{__j.voyager(-613.9,-10,0);__j.touches.a=1;for(let i=0;i<150;i++)__j.avancer(1,.03);__j.touches.a=0}");z=await ev("()=>__j.persos.dehors.g.position.z");ok('roule sur la rue',z>5,z)
        await ev("()=>__j.allerRoute('route','')");await p.wait_for_timeout(6000);x0=await ev("()=>[__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z]");await ev("()=>{__j.touches.a=1;for(let i=0;i<120;i++)__j.avancer(1,.03);__j.touches.a=0}");x1=await ev("()=>[__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z]");ok('roule sur la route du village',x0[0]>3000 and abs(x1[0]-x0[0])+abs(x1[1]-x0[1])>10,[x0,x1])
        # lumières, porte, char qui reste
        await ev("()=>{__j.char_.phares();__j.avancer(2,.02)}");ok('phares',await ev("()=>__j.char_.pharesOn()"))
        await ev("()=>__j.char_.debarquer()");c0=await ev("()=>{const g=__j.items.dehors.find(g=>g.userData.cle==='turbo');return[g.position.x,g.position.z]}")
        await ev("()=>{__j.touches.a=1;for(let i=0;i<60;i++)__j.avancer(1,.05);__j.touches.a=0}");c1=await ev("()=>{const g=__j.items.dehors.find(g=>g.userData.cle==='turbo'),p=__j.persos.dehors.g.position;return[g.position.x,g.position.z,Math.hypot(p.x-g.position.x,p.z-g.position.z)]}");ok('le char reste où on le laisse, le bonhomme part à pied',c0==c1[:2] and c1[2]>3,[c0,c1])
        await ev("()=>{const g=__j.items.dehors.find(g=>g.userData.cle==='turbo'),p=__j.persos.dehors.g.position,c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);p.x=g.position.x+1.5*c-1.6*s;p.z=g.position.z-1.5*s-1.6*c;__j.avancer(2,.02);document.getElementById('bauto').click()}");e0=await ev("()=>__j.char_.actif()")
        await ev("()=>{for(let i=0;i<120;i++)__j.avancer(1,.03)}");await p.wait_for_timeout(2800);ok('il marche à la porte, puis il embarque',not e0 and await ev("()=>__j.char_.actif()"),e0)
        # tasser un char
        await ev("()=>{__j.char_.debarquer();const J=__j,a=J.items.dehors.find(g=>g.userData.cle==='panda'),b=J.items.dehors.find(g=>g.userData.cle==='turbo');J.voyager(-613.9,-8,0);b.position.set(-613.9,b.position.y,-8);b.rotation.y=0;a.position.set(-613.7,b.position.y,2);a.rotation.y=1.2;J.char_.prendre(b);J.touches.a=1;for(let i=0;i<260;i++)J.avancer(1,.02);J.touches.a=0;window.A=a}");q=await ev("()=>[A.position.z,A.rotation.y,__j.persos.dehors.g.position.z,A.userData.int.userData.usure.etat().d.length]");ok('un char dans le chemin se fait tasser',q[0]>3.5 and q[0]>q[2] and q[3]>0,q);print('   ',q)
        await ev("()=>{__j.char_.debarquer();__j.retourMaison();document.getElementById('bramener').click()}");x=await ev("()=>__j.items.dehors.find(g=>g.userData.cle==='turbo').position.x");ok('ramener le char chez nous',abs(x)<20,x)
        await ev("()=>document.getElementById('blac').click()");await p.wait_for_function("()=>__j.lac.enDefi()",timeout=60000);await ev("()=>{__j.touches.a=1;for(let i=0;i<50;i++)__j.avancer(1,.05)}");v0=await ev("()=>__j.char_.vitesse()");g0=await ev("()=>document.querySelector('#drift b').textContent");await ev("()=>{for(let i=0;i<40;i++)__j.avancer(1,.05);__j.touches.a=0}");v1=await ev("()=>__j.char_.vitesse()");ok('3, 2, 1 : le char attend, puis part',v0==0 and v1>2 and g0 in '321',[v0,v1,g0])
        # administrateur
        await ev("()=>{localStorage.removeItem('chezmoi_bourse');__j.bourse.relire()}");n=await ev("()=>[__j.bourse.estPatron(),__j.bourse.aPiece('panda','ai',1)]");await ev("()=>{__j.bourse.quiEstPatron(()=>true)}");o=await ev("()=>[__j.bourse.aPiece('panda','ai',1),__j.bourse.prix('panda','t'),__j.bourse.acheter('panda','t'),__j.bourse.solde()]");ok('voisin : rien de gratis ; administrateur : tout',n==[False,False] and o==[True,0,True,0],[n,o])
        print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())
