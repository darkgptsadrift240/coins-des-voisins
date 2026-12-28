exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}")
        await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.grand.actif()}",polling=120,timeout=40000);D=await ev("()=>__j.grand.D")
        print('D',D,await ev("()=>__j.grand.places().length"))
        async def va(c,n=12):
            await ev("c=>{const G=__j.grand,q=G.places().find(p=>p.cle===c),s=Math.sin(q.cap),k=Math.cos(q.cap);__j.voyager_(920+q.x+s*(q.d[1]+1.6),q.z+k*(q.d[1]+1.6),Math.atan2(-s,-k))}",c)
            for _ in range(n): await ev(A,2);await p.wait_for_timeout(120)
        await va('motoneige',16);await photo(p,'i0');await vue(p,[920,2.2,-D+24],[920,1.2,-D+4],'/tmp/im/i1.jpg');await vue(p,[919,1.7,-D+12.5],[912,1.1,-D+6.2],'/tmp/im/i2.jpg');await vue(p,[921,1.8,-D+13],[927.5,.8,-D+7.5],'/tmp/im/i3.jpg')
        await va('glisse',14);await photo(p,'i4')
        # cliquer sur le char, au milieu de l'écran
        r=await ev("()=>{const G=__j.grand,q=G.places().find(p=>p.cle==='glisse');const c=__j.cam;c.updateMatrixWorld();const v={x:920+q.x,y:.7,z:q.z};const V=c.position.clone();V.set(v.x,v.y,v.z);V.project(c);return[(V.x*.5+.5)*innerWidth,(-V.y*.5+.5)*innerHeight]}");await p.mouse.click(r[0],r[1]-6);await p.wait_for_timeout(200);await ev(A,4);ok('un clic sur le char ouvre ses versions',await ev("()=>!document.getElementById('ggar').hidden&&__j.grand.modif()?.cle")=='glisse',r)
        await ev("()=>{document.querySelector('#ggar [data-page=pein]').click();document.querySelector('#ggar [data-c=\"#ff8c1a\"]').click();document.querySelector('#ggar [data-page=mod]').click()}");await ev("()=>{document.querySelector('#ggar [data-piece=t]').click();document.querySelector('#ggar [data-piece=t]').click()}")
        ok('modifiée, pas gardée',(await ev("()=>__j.grand.nomVersion('glisse')"))=='modifiée, pas gardée')
        await ev("()=>{document.querySelector('#ggar [data-page=ver]').click();document.getElementById('gnom').value='Drift orange';document.getElementById('ggarder').click()}");ok('la version est gardée',(await ev("()=>__j.grand.nomVersion('glisse')"))=='Drift orange',await ev("()=>localStorage.getItem('chezmoi_versions')"));await ev(A,4);await photo(p,'i5')
        await ev("()=>document.querySelector('#ggar [data-version=\"D’origine\"]').click()");r=await ev("()=>[__j.grand.nomVersion('glisse'),JSON.stringify(__j.reglages.glisse||{}),__j.bourse.niveau('glisse','t')]");ok('retour à l’origine, couleur pis turbo compris',r[0]=='d’origine' and r[1]=='{}' and r[2]==0,r)
        await ev("()=>document.querySelector('#ggar [data-version=\"Drift orange\"]').click()");r=await ev("()=>[__j.reglages.glisse.pc,__j.bourse.niveau('glisse','t')]");ok('un clic remet ma version au complet',r[0]==0xff8c1a+1 and r[1]==2,r)
        await ev("()=>document.getElementById('gfini').click()")
        # déco
        await ev("()=>{__j.grand.ouvrirPano('deco');document.querySelector('#ggar [data-theme=Chalet]').click();const i=document.querySelector('#ggar [data-texte=nom]');i.value='CHEZ FRED';i.oninput();__j.voyager_(921,-__j.grand.D+15,Math.PI);__j.avancer(10,.05)}");await photo(p,'i6');await ev("()=>__j.grand.fermerPano()")
        ok('la déco est gardée',(await ev("()=>JSON.parse(localStorage.getItem('chezmoi_garage')).nom"))=='CHEZ FRED')
        # la visite
        d=await ev("()=>JSON.stringify(__j.grand.donner())");print('   invitation :',len(d),'lettres')
        await ev("()=>{__j.voyager_(920,__j.grand.D-2,0);__j.avancer(8,.05);__j.grand.sortir()}");await p.wait_for_function("()=>{__j.avancer(1,.05);return !__j.grand.actif()}",polling=120,timeout=20000)
        await ev("d=>{__j.bourse.quiEstPatron(()=>false);const o=JSON.parse(d);o.veh.glisse.zzzz=9;o.veh.pirate={a:1};o.deco.mur='url(x)';window.__e=0;__j.grand.visiter(o,'<b>Fred</b>').then(()=>window.__e=1)}",d);await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__e&&__j.grand.actif()}",polling=120,timeout=30000)
        for _ in range(10): await ev(A,2);await p.wait_for_timeout(120)
        r=await ev("()=>{const G=__j.grand,q=G.places().find(p=>p.cle==='auto');const s=Math.sin(q.cap),k=Math.cos(q.cap);__j.voyager_(920+q.x+s*(q.d[1]+1.5),q.z+k*(q.d[1]+1.5),Math.atan2(-s,-k));__j.avancer(8,.05);G.modifier(q);return[document.getElementById('vact').textContent,document.getElementById('ggar').hidden,Object.keys(G.visite().veh),G.visite().veh.glisse,G.visite().deco.mur]}");ok('le visiteur regarde, touche à rien','Embarquer' not in r[0] and r[1],r);ok('les données croches sont jetées','pirate' not in r[2] and 'zzzz' not in r[3] and r[4]=='#ffffff',r)
        await ev("()=>{__j.grand.sortir()}");await p.wait_for_function("()=>{__j.avancer(1,.05);return !__j.grand.actif()}",polling=120,timeout=20000);await ev(A,10);ok('sorti, il peut plus rentrer',(await ev("()=>document.getElementById('vact').textContent")).find('garage')<0)
        i=await ev("()=>__j.R.info.memory");print('   mémoire',i);ok('aucune erreur',not erreurs(),erreurs()[:5]);print(sum(B),'/',len(B));await b.close()
jouer(main)
