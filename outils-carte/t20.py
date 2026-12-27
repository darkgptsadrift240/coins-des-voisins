exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8894,larg=1200,haut=680);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:500]));n=[0]
        async def photo(q=''): await ev("()=>{__j.montrer()}");await p.screenshot(path=f'/home/claude/drift/t20_{n[0]}.jpg',type='jpeg',quality=85);n[0]+=1
        av=lambda k:ev("k=>__j.avancer(k,.05)",k)
        await ev("()=>{__j.R.setAnimationLoop(null);if(__j.mode!=='dehors')__j.aller('dehors');if(!document.body.classList.contains('stick'))__j.marcher();__j.avancer(4,.05)}")
        # chaque animal : on le choisit, il suit, il rentre avec toi, on change
        L=await ev("()=>{document.getElementById('bchien').click();const r=[...document.querySelectorAll('#choixami .g button[data-c]')].map(b=>b.dataset.c);document.getElementById('bchien').click();return r}");ok('plein d’animaux',len(L)>=14,L)
        for c in L:
            r=await ev("async c=>{const J=__j;document.getElementById('bchien').click();const q=document.querySelector('#choixami .g button[data-c=\"'+c+'\"]');q.click();J.avancer(4,.05);await new Promise(r=>setTimeout(r,500));J.persos.dehors.cap=2.2;J.touches.a=1;J.avancer(50,.05);J.touches.a=0;J.avancer(40,.05);const p=J.persos.dehors.g.position,L=J.items.dehors.filter(g=>g.userData.cle===c||c==='chat'&&g.userData.cle==='chati');const d=L.map(g=>g.position.distanceTo(p));return[L.length,Math.min(...d),document.getElementById('bchien').textContent]}",c);ok(c+' suit',r[0]>=1 and r[1]<3.4,r)
            if c in('poule','oie','cheval','cochon','chat','vache'):await photo()
        r=await ev("()=>__j.items.dehors.filter(g=>g.userData.invite).length");ok('un seul invité dehors à la fois',r<=1,r)
        # le garder en entrant
        r=await ev("()=>{const J=__j;document.getElementById('bchien').click();document.querySelector('#choixami .g button[data-c=\"mouton\"]').click();J.avancer(4,.05);J.aller('dedans');J.avancer(2,.05);if(!document.body.classList.contains('stick'))J.marcher();J.avancer(30,.05);const p=J.persos.dedans.g.position;return[J.mode,J.items.dedans.filter(g=>g.userData.cle==='mouton').map(g=>g.position.distanceTo(p))]}");ok('il vient en dedans aussi',r[0]=='dedans' and len(r[1])>=1 and min(r[1])<4,r);await photo()
        await ev("()=>{__j.aller('dehors');__j.avancer(2,.05);if(!document.body.classList.contains('stick'))__j.marcher();__j.avancer(4,.05)}")
        await ev("()=>{document.getElementById('bchien').click();const q=[...document.querySelectorAll('#choixami button')].find(b=>/Tout seul/.test(b.textContent));q.click();__j.avancer(4,.05)}");ok('tout seul',await ev("()=>localStorage.getItem('chezmoi_chien')==='0'"))
        # le catalogue
        r=await ev("()=>{const L=__j.cats.dehors['🐔 Animaux'];let k=0;for(const c of L){const g0=__j.items.dehors.length;__j.ajouter(c);if(__j.items.dehors.length>g0)k++;const g=__j.items.dehors.at(-1);__j.choisir(null);g.removeFromParent();__j.items.dehors.pop()}return[L.length,k]}");ok('tous les animaux se placent',r[0]-r[1]<=1,r)
        # rester pris : on se met dans un char, dans un mur
        r=await ev("()=>{const J=__j;J.ajouter('auto');const g=J.items.dehors.at(-1);J.choisir(null);g.position.set(3.9,0,4);J.avancer(4,.05);const P=J.persos.dehors;P.g.position.set(3.9,0,4);J.avancer(60,.05);const d=Math.hypot(P.g.position.x-3.9,P.g.position.z-4);const x0=P.g.position.x,z0=P.g.position.z;J.touches.a=1;J.avancer(40,.05);J.touches.a=0;const m=Math.hypot(P.g.position.x-x0,P.g.position.z-z0);g.removeFromParent();J.items.dehors.pop();return[d,m]}");ok('pris dans un char : on en sort',r[0]>.6 and r[1]>.5,r)
        # échecs
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');const P=__j.persos.dehors;P.g.position.set(2400-8.8+1.2,0,2.7);P.cap=P.yaw=-2.4;__j.avancer(10,.05)}")
        await photo();r=await ev("()=>{const b=[...document.querySelectorAll('#ract button')].find(b=>/échecs/.test(b.textContent));b?.click();__j.avancer(10,.05);return !!b&&__j.bord.echecs.actif}");ok('s’asseoir aux échecs',r);await photo()
        await ev("()=>{const E=__j.bord.echecs;E.niveau(0);E.neuve('w')}")
        async def coup(d,a):
            await ev("([d,a])=>{const E=__j.bord.echecs,i=s=>'abcdefgh'.indexOf(s[0])+(8-+s[1])*8;E.toucher(i(d));E.toucher(i(a))}",[d,a])
        await coup('e2','e4');await p.wait_for_function("()=>__j.bord.echecs.etat().hist>=3",timeout=20000);await av(20);ok('elle répond',True);await photo()
        # une partie au complet, coups au hasard : va jusqu’au bout
        r=await ev("""async()=>{const E=__j.bord.echecs,m=await import('/jeu-essai/echecs.js');const t0=performance.now();E.neuve('w');while(performance.now()-t0<150000){const s=E.etat();if(s.fin)break;if(s.S.t===s.moi&&!s.pense){const L=m.coups(s.S);const q=L[Math.floor(Math.random()*L.length)];E.toucher(q.d);E.toucher(q.a);if(q.p){[...document.querySelectorAll('#ech button')].find(b=>b.offsetParent&&/Dame|♛|♕/.test(b.textContent+(b.getAttribute('aria-label')||'')))?.click()}}await new Promise(r=>setTimeout(r,30));__j.avancer(1,.05)}const s=E.etat();return[s.fin,s.hist]}""");ok('partie jusqu’au bout',bool(r[0]),r);await av(20);await photo()
        r=await ev("()=>{document.getElementById('echneuf').click();__j.avancer(5,.05);return __j.bord.echecs.etat().hist}");ok('nouvelle partie',r==1,r)
        await coup('d2','d4');await p.wait_for_function("()=>__j.bord.echecs.etat().hist>=3",timeout=20000);await ev("()=>document.getElementById('echretour').click()");ok('reprendre un coup',await ev("()=>__j.bord.echecs.etat().hist")==1)
        await p.set_viewport_size({'width':390,'height':780});await p.wait_for_timeout(300);await av(4);await photo();await p.set_viewport_size({'width':1200,'height':680})
        await ev("()=>{__j.bord.echecs.fermer();__j.avancer(10,.05)}");r=await ev("()=>{const P=__j.persos.dehors.g.position,x=P.x,z=P.z;__j.touches.a=1;__j.avancer(20,.05);__j.touches.a=0;return Math.hypot(P.x-x,P.z-z)}");ok('se lever pis marcher',r>.5,r)
        # le titre de la chanson
        r=await ev("""()=>{const M=__j.bord.musique;M.poste={n:'Poste d’essai',u:'https://exemple.test/a',s:'dance'};M.veut=true;M.son={paused:false,src:'x',volume:.5,pause(){},play(){return Promise.resolve()},addEventListener(){}};const f=window.fetch;window.fetch=async u=>{if(!String(u).includes('exemple.test'))return f(u);const mi=64,t="StreamTitle='Les Voisins – Une bien belle chanson qui a un très long titre';",n=Math.ceil(t.length*1.1/16),by=new TextEncoder().encode(t),a=new Uint8Array(mi+1+n*16);a[mi]=n;a.set(by,mi+1);return new Response(a,{headers:{'icy-metaint':''+mi}})};__j.avancer(80,.05);return 1}""");await p.wait_for_timeout(400);await av(30);r=await ev("()=>document.getElementById('onde').innerText");ok('poste pis titre affichés','Poste d’essai' in r and 'belle chanson' in r,r);await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2400+6.8,0,-1);P.cap=P.yaw=0;__j.avancer(20,.05)}");await photo();await p.set_viewport_size({'width':390,'height':780});await p.wait_for_timeout(300);await av(4);await photo()
        r=await ev("()=>{__j.bord.musique.son.paused=true;__j.avancer(20,.05);return document.getElementById('onde').hidden}");ok('disparaît quand ça arrête',r)
        ok('aucune erreur',not er,er[:4]);print(f'{sum(B)}/{len(B)}',n[0],'photos');await b.close()
asyncio.run(main())
