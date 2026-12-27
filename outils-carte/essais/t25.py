exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
QUI=[a for a in sys.argv[1:] if a in('ovale1','ovale2','montmagny','croix','mirabel')] or ['montmagny']
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8951);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:m.type in('warning','error') and 'GL' not in m.text and 'Failed to load' not in m.text and er.append(m.text[:300]))
        import base64
        async def photo(n):
            open(f'/tmp/pe_{n}.jpg','wb').write(await image(p))
        async def ecran(n):
            await ev("()=>__j.montrer()");await p.screenshot(path=f'/tmp/pe_{n}.jpg',type='jpeg',quality=80)
        await ev("()=>{__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);__j.choisir(null)}");await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);G.position.set(3.9,0,7.7);__j.voyager(3.9,7.7,0);__j.char_.prendre(G);window.P_=()=>__j.persos.dehors.g.position}")
        for c in QUI:
            print('==',c);await ev("c=>__j.allerCircuit(c,'stand')",c);await ev("()=>__j.avancer(20,.04)")
            await ev("()=>document.querySelector('[data-ph=pied]').click()");await ev("()=>__j.avancer(20,.04)")
            r=await ev("()=>{const J=__j,p=P_();return{actif:J.char_.actif(),permis:J.pistes.permis(p.x,p.z),b:J.pistes.vie.boutons(),char:Math.hypot(G.position.x-J.pistes.X()-J.pistes.T.boites[2].x,G.position.z-J.pistes.T.boites[2].z)}}")
            ok(c+' : débarqué à pied dans le paddock, le char reste dans sa boîte',not r['actif'] and r['permis'] and r['char']<1 and len(r['b'])>=3,r);await photo(c+'_pied')
            # marcher
            d=await ev("()=>{const J=__j,a=P_().clone();J.touches.a=1;J.avancer(60,.04);J.touches.a=0;J.avancer(2,.04);return a.distanceTo(P_())}");ok('je marche',d>2,d)
            # tous les coins : se promener au hasard sans jamais sortir ni rester pogné
            r=await ev("""()=>{const J=__j,V=J.pistes,D=V.vie.D,T=V.T,R=T.pad.R,X=V.X();let n=0,mal=0;for(let a=-14;a<T.pad.pr+4;a+=.5)for(let b=-28;b<28;b+=.5){const[x,z]=R.m(a,b);if(V.permis(X+x,z)){n++;if(T.pre(x,z)<2.5)mal++}}
              const g=T.garage.R,F=(u,w)=>{const c=Math.cos(g.a),s=Math.sin(g.a);return[g.ox+u*c+w*s,g.oz-u*s+w*c]};let porte=true;for(let u=-6;u<9;u+=.2){const[x,z]=F(u,3.1);if(!V.permis(X+x,z)){porte=u;break}}return{n,mal,porte}}""")
            ok('le terrain à pied : grand, jamais sur la piste, la porte du garage passe',r['n']>1500 and r['mal']==0 and r['porte'] is True,r)
            # le DJ
            r=await ev("()=>{const J=__j,V=J.pistes,D=V.vie.D,[x,z]=V.T.pad.R.m(D.dj[0],D.dj[1]);J.voyager(V.X()+x,z,0);J.avancer(3,.04);const b=V.vie.boutons();document.getElementById('pdanse').click();J.avancer(20,.04);const d=V.vie.boutons();J.touches.a=1;J.avancer(3,.04);J.touches.a=0;J.avancer(3,.04);return[b,d,V.vie.boutons(),V.permis(V.X()+x,z)]}")
            ok('le coin DJ : musique et danse, bouger arrête la danse',any('musique' in x for x in r[0]) and any('Arrêter' in x for x in r[1]) and any('🕺' in x for x in r[2]) and r[3],r);await photo(c+'_dj')
            # les estrades
            await ev("()=>{document.getElementById('pest').click();__j.avancer(60,.05)}");await ecran(c+'_estrade');r=await ev("()=>[!!__j.pistes.vie.assis,__j.pistes.vie.boutons(),__j.cam.position.y]");ok('assis dans les estrades',r[0] and r[2]>3,r)
            await ev("()=>{document.getElementById('pvague').click();document.getElementById('pgr').click();__j.avancer(10,.04);document.getElementById('pdes').click();__j.avancer(3,.04)}");ok('redescendu',not await ev("()=>!!__j.pistes.vie.assis"))
            # le lac
            await ev("()=>{document.getElementById('plac').click();__j.avancer(20,.04)}");await photo(c+'_lac');r=await ev("()=>{const p=P_();return[__j.pistes.vie.boutons(),__j.pistes.permis(p.x,p.z)]}");ok('la navette mène au lac',r[1] and any('Retour' in x for x in r[0]),r)
            # on peut marcher du bord jusqu'au bout du quai et jusqu'aux enclos
            r=await ev("""()=>{const V=__j.pistes,D=V.vie.D,X=V.X(),L=V.T.lac;let q=true,f=true,ea=0;for(let z=D.quai[1];z<D.navLac[1]+1;z+=.2)if(!V.permis(X+D.quai[0],z)){q=z-D.quai[1];break}for(let x=D.pas[0]-2;x<D.pas[1]-.3;x+=.2)if(!V.permis(X+x,D.pas[2])){f=x-D.pas[0];break}for(let a=0;a<6.28;a+=.05)for(let e=.1;e<1;e+=.1)if(V.permis(X+L.x+Math.cos(a)*24*e,L.z+Math.sin(a)*18*e))ea++;return{q,f,ea}}""");ok('quai et passerelle : on peut s’y rendre, pas marcher sur l’eau',r['q'] is True and r['f'] is True and r['ea']<32,r)
            await ev("()=>{const V=__j.pistes,D=V.vie.D;__j.voyager(V.X()+D.enclos[0][0]+1,D.pas[2],Math.PI);__j.avancer(3,.04);document.getElementById('pnour').click();__j.avancer(22,.04)}");await photo(c+'_nourrir');r=await ev("()=>__j.pistes.vie.D.truites.userData.f.filter(f=>f.s).length");ok('les truites sautent quand on les nourrit',r>1,r)
            await ev("()=>{const V=__j.pistes,D=V.vie.D;__j.voyager(V.X()+D.quai[0],D.quai[1]+.4,Math.PI);__j.avancer(3,.04);document.getElementById('ppeche').click()}")
            await p.wait_for_function("()=>__j.truites.actif()",timeout=30000);await ev("()=>__j.avancer(20,.04)");await ecran(c+'_peche')
            r=await ev("""()=>{const J=__j,V=J.pistes,E=()=>J.truites.etat(),pris=new Set();let casse=0,nan=0;const g=document.getElementById('pecb');const t=v=>{J.touches.a=v?1:0};
              for(let k=0;k<40&&pris.size<4;k++){J.truites.choisir(['ver','cuillere','mene','mouche'][k%4]);t(1);J.avancer(22,.04);t(0);J.avancer(2,.04);let n=0,av=0;while(E()&&!['pret','prise'].includes(E().etape)&&n++<1600){const e=E();if(!Number.isFinite(e.dist))nan++;if(e.etape==='touche')t(av=!av);else if(e.etape==='combat')t(e.tension<.62);else t(0);J.avancer(1,.04)}t(0);J.avancer(2,.04);if(E().etape==='prise'){pris.add(E().pris.c);window.der=E().pris.c;if(pris.size<4)document.getElementById('pecremet').click()}J.avancer(3,.04)}return{pris:[...pris],nan,et:E().etape}}""");ok('la pêche au lac : plusieurs espèces',len(r['pris'])>=3 and r['nan']==0,r)
            await ev("()=>__j.avancer(40,.04)");await photo(c+'_prise');await ev("()=>{document.getElementById('pecremet')?.click();__j.avancer(2,.04);document.getElementById('pecq').click();__j.avancer(3,.04)}")
            r=await ev("()=>{const p=P_();return[__j.truites.actif(),__j.pistes.permis(p.x,p.z)]}");ok('ranger la canne, debout sur le quai',not r[0] and r[1],r)
            await ev("()=>{document.getElementById('pnav').click();__j.avancer(6,.04)}");r=await ev("()=>{const p=P_();return[__j.pistes.permis(p.x,p.z),__j.pistes.vie.boutons()]}");ok('retour au paddock',r[0] and any('Mon char' in x for x in r[1]),r)
            await ev("()=>document.getElementById('pchar').click()");await p.wait_for_timeout(300);await ev("()=>__j.avancer(6,.04)");r=await ev("()=>[__j.char_.actif(),__j.pistes.jeu.phase,__j.pistes.vie.boutons().length,__j.pistes.vie.gens.length]");ok('de retour dans mon char',r[0] and r[1]=='stand' and r[2]==0 and r[3]==0,r)
        # de la marche directement à la maison
        await ev("()=>{document.querySelector('[data-ph=pied]').click();__j.avancer(5,.04);__j.retourMaison();__j.avancer(6,.04)}");r=await ev("()=>[P_().x,G.position.x,__j.pistes.la(),document.body.className]");ok('rentrer à pied : moi pis mon char à la maison',abs(r[0])<30 and abs(r[1])<30 and not r[2] and 'apied' not in r[3],r)
        await ev("()=>__j.allerRive('x')");await ev("()=>__j.truites.charger()");await ev("()=>{__j.voyager(2400-12.2,-12.2,Math.PI);__j.avancer(4,.04);__j.truites.partir()}");await p.wait_for_timeout(500);await ev("()=>__j.avancer(20,.04)");r=await ev("()=>[__j.truites.actif(),P_().x,P_().z,!!__j.truites.site,__j.truites.obj.poissons.map(p=>p.userData.espece),__j.truites.obj.canne.getWorldPosition(P_().clone()).x]");ok('la pêche de la rivière marche encore pareil',r[0] and abs(r[1]-2387.8)<.1 and abs(r[2]+12.6)<.1 and not r[3] and 'brochet' not in r[4] and abs(r[5]-2387.8)<1,r)
        ok('aucune erreur',not er,er[:4]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())
