exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8952);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:m.type in('warning','error') and 'GL' not in m.text and 'Failed to load' not in m.text and er.append(m.text[:300]))
        async def ecran(n):
            await ev("()=>__j.montrer()");await p.screenshot(path=f'/tmp/bar_{n}.jpg',type='jpeg',quality=82)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.ajouter('coupe');window.G=__j.items.dehors.at(-1);__j.choisir(null);__j.allerRive('x');__j.bord.choisirMoment('soir')}");await p.wait_for_function("()=>__j.bord.bar?.perso&&__j.bord.gens.length>14",timeout=90000);await ev("()=>__j.avancer(60,.05)");await p.wait_for_timeout(1500);await ev("()=>__j.avancer(40,.05)");await ev("()=>{const J=__j;window.B_=J.bord.bar;window.P_=()=>J.persos.dehors.g.position;window.act=t=>{const x=J.bord.boutons?J.bord.boutons(P_()):null;const b=[...document.querySelectorAll('#ract button')].find(e=>e.textContent.includes(t));if(b)b.click();return!!b};J.voyager(2400-17.2,-3.5,Math.PI);J.avancer(20,.05)}")
        a=await ev("()=>[...document.querySelectorAll('#ract button')].map(e=>e.textContent)");ok('au bar, le bouton Parler à Jess',any('Jess' in x for x in a),a)
        await ev("()=>act('Jess')");await ev("()=>__j.avancer(20,.05)");await ecran('menu');r=await ev("()=>({ouvert:!B_.panneau.hidden,n:B_.panneau.querySelectorAll('.g button').length,h:B_.panneau.getBoundingClientRect().toJSON(),t:B_.panneau.innerText.slice(0,90)})");ok('le menu s’ouvre : 15 choix',r['ouvert'] and r['n']==15,r)
        async def boire(q,n=0):
            await ev("()=>{if(B_.panneau.hidden)B_.ouvrir()}");await ev("q=>document.querySelector(`[data-verre=${q}]`).click()",q)
        await boire('biere');await ev("()=>__j.avancer(26,.05)");await ecran('verse');await ev("()=>__j.avancer(18,.05)");await ecran('glisse');await ev("()=>__j.avancer(20,.05)")
        r=await ev("()=>({s:!!B_.service,t:B_.taux,c:B_.cible,m:[...document.querySelectorAll('#ract button')].map(e=>e.textContent)})");ok('elle sert la bière, je l’ai en main',not r['s'] and any('Déposer' in x for x in r['m']),r)
        await ev("()=>__j.avancer(30,.05)");await ecran('main');await ev("()=>__j.avancer(700,.05)");r=await ev("()=>[B_.taux,B_.cible,__j.bord.tropBu()]");ok('une bière bue : ça monte, pas de volant',r[1]>.4 and r[2],r)
        for q in('rousse','pagaie','erable','bleuet'):
            await boire(q);await ev("()=>__j.avancer(75,.05)");await ev("()=>__j.avancer(560,.05)")
            print(q,await ev("()=>[+B_.taux.toFixed(2),+B_.cible.toFixed(2),__j.R.domElement.style.filter]"))
        await ev("()=>__j.avancer(300,.05)");await ecran('ivre');r=await ev("()=>[B_.taux,__j.R.domElement.style.filter,document.getElementById('ivresse')?.style.opacity]");ok('la vue devient floue',r[0]>2.2 and 'blur' in r[1],r)
        await ev("()=>B_.poserTaux(5)");await boire('pagaie');r=await ev("()=>[!!B_.service,B_.cible]");ok('trop bu : Jess refuse',not r[0],r)
        await boire('eau');await ev("()=>__j.avancer(75,.05)");c0=await ev("()=>B_.cible");await ev("()=>__j.avancer(560,.05)");c1=await ev("()=>B_.cible");ok('l’eau dégrise plus vite',c0-c1>1.1,[c0,c1])
        await ev("()=>B_.ouvrir()");r=await ev("()=>!!document.getElementById('jlift')");ok('elle offre un lift',r);await ev("()=>document.getElementById('jlift').click()");await p.wait_for_timeout(600);await ecran('lift');print('lift',await ev("()=>[...document.querySelectorAll('body>div')].filter(e=>!e.hidden&&/raccomp|lift|bénévole/i.test(e.textContent)).map(e=>e.id)"))
        # debout, on marche croche ; pis ça revient
        r=await ev("""async()=>{const J=__j,P=J.persos.dehors,p=P.g.position,L=[];for(const t of[0,2.2,4.4]){let m=0,pn=0;for(let e=0;e<3;e++){B_.poserTaux(t);J.voyager(2400-14.5,7,Math.PI/2);J.avancer(4,.05);J.touches.a=1;let k=0;for(let i=0;i<46;i++){B_.poserTaux(t);J.avancer(1,.05);await new Promise(r=>setTimeout(r,14));m=Math.max(m,Math.abs(p.z-7));pn=Math.max(pn,Math.abs(P.g.rotation.z))}J.touches.a=0}L.push([t,+m.toFixed(2),+pn.toFixed(3)])}return L}""");ok('à jeun droit, un peu chaud ça dévie, ben chaud ça zigzague',r[0][1]<.05 and r[0][2]<.05 and r[1][1]>.12 and r[2][1]>r[1][1]*.9 and r[2][2]>.05,r);print('   démarche (taux, écart m, penché rad)',r)
        await ev("()=>{B_.poserTaux(4.2);__j.voyager(2400-16.2,-3.2,Math.PI);__j.avancer(20,.05)}");a=await ev("()=>act('asseoir au bar')");await ev("()=>__j.avancer(30,.05)");await ecran('assis');r=await ev("()=>[!!B_.siege,P_().z,[...document.querySelectorAll('#ract button')].map(e=>e.textContent)]");ok('je m’assois au bar, pis je peux commander assis',a and r[0] and any('lever' in x for x in r[2]) and any('Jess' in x for x in r[2]),r)
        await ev("()=>{const J=__j,c=J.cam,p=P_(),g=J.bord.groupe().position.y;J.montrer();c.clearViewOffset();c.position.set(p.x-2.6,1.35,p.z+1.7);c.lookAt(p.x+.3,.75,p.z-.5);c.fov=46;c.updateProjectionMatrix();J.R.render(J.persos.dehors.g.parent,c)}");await p.screenshot(path='/tmp/bar_banc.jpg',type='jpeg',quality=88)
        await ev("()=>{act('lever');__j.avancer(6,.05)}");r=await ev("()=>[!!B_.siege,__j.bord.permis(P_().x,P_().z)]");ok('je me lève, pis je suis pas pogné dans le banc',not r[0] and r[1],r)
        # pas de volant
        r=await ev("()=>{const J=__j;J.char_.monter(G);J.avancer(2,.05);return J.char_.actif()}");ok('pas de volant après avoir bu',not r,r)
        await ev("()=>__j.allerCircuit('montmagny','pratique')");await ev("()=>__j.avancer(3,.05)");r=await ev("()=>P_().x");ok('pas de piste non plus',r<3000,r)
        await ev("()=>{B_.poserTaux(1);__j.avancer(2400,.05)}");r=await ev("()=>[B_.taux,__j.bord.tropBu(),__j.R.domElement.style.filter,document.getElementById('ivresse')?.style.opacity]");ok('ça finit par passer : vue claire',r[0]<.1 and not r[1] and r[2]=='' and float(r[3] or 0)==0,r)
        r=await ev("()=>{const J=__j,p=P_();G.position.set(p.x+1.6,0,p.z+2.4);J.char_.monter(G);J.avancer(60,.05);return J.char_.actif()}");ok('à jeun, je reprends mon char',r,r)
        ok('aucune erreur',not er,er[:4]);await b.close();print(sum(B),'/',len(B))
asyncio.run(main())
