exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8993);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(10,.05)}")
        await ev("()=>{__j.voyager(3,11.5,0);__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);G.position.set(6,0,11.5);__j.choisir(null)}");await p.wait_for_timeout(4000)
        await ev("()=>{__j.char_.prendre(G);__j.avancer(2,.03)}")
        await ev("()=>__j.allerRoute('rue')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x<-400}",polling=300,timeout=90000);await p.wait_for_timeout(1500);await ev("()=>__j.avancer(10,.05)")
        # l'endroit exact où Fred est resté pris
        await ev("()=>{__j.char_.placer(-619.06,163.36,.9365);__j.avancer(2,.03)}")
        async def pousse(t,n=120):return await ev("([t,n])=>{const T=__j.touches,p=__j.persos.dehors.g.position,a=[p.x,p.z];T[t]=1;let m=0;for(let i=0;i<n;i++){__j.avancer(1,.03);m=Math.max(m,Math.hypot(p.x-a[0],p.z-a[1]))}T[t]=0;return[m,p.x,p.z]}",[t,n])
        r=await pousse('r');ok('à reculons, je sors du banc de neige',r[0]>1.2,r)
        # plein de places prises, au hasard, le long de la clôture : gaz ou recul, on sort toujours
        r=await ev("""()=>{const J=__j,T=J.touches,p=J.persos.dehors.g.position;let g=7;const R=()=>(g=(g*48271)%2147483647)/2147483647;let pris=0,rec=0,L=[];for(let k=0;k<60;k++){const c=R()<.5?-1:1;J.char_.placer(-613.9+c*(4+R()*5),-30+R()*220,R()*6.28);J.avancer(1,.03);const a=[p.x,p.z];let m=0;T.r=1;for(let i=0;i<45;i++){J.avancer(1,.04);m=Math.max(m,Math.hypot(p.x-a[0],p.z-a[1]))}T.r=0;if(m<.6){T.a=1;for(let i=0;i<60;i++){J.avancer(1,.04);m=Math.max(m,Math.hypot(p.x-a[0],p.z-a[1]))}T.a=0}if(m<.6){pris++;L.push([a[0].toFixed(1),a[1].toFixed(1)])}}return[pris,L]}""");ok('60 places au hasard : jamais pogné',r[0]==0,r)
        # le bouton
        await ev("()=>{__j.char_.placer(-619.06,163.36,.9365);__j.touches.a=1;for(let i=0;i<200&&document.getElementById('broute').hidden;i++)__j.avancer(1,.03);__j.touches.a=0;__j.avancer(1,.03)}")
        r=await ev("()=>{const b=document.getElementById('broute');return[b.hidden,b.textContent]}");ok('le bouton paraît quand ça bloque',not r[0],r)
        await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/f_route0.jpg',type='jpeg',quality=80)
        r=await ev("()=>{document.getElementById('broute').click();__j.avancer(3,.03);const p=__j.persos.dehors.g.position;return[p.x+613.9,p.z,__j.persos.dehors.cap]}");ok('il me remet dans ma voie',abs(r[0])<1.6 and abs(r[1]-163)<14,r)
        await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/f_route1.jpg',type='jpeg',quality=80)
        # avec la barre d'espace
        r=await ev("()=>{__j.char_.placer(-619.06,163.36,.9365);__j.touches.a=1;let n=0;for(;n<400&&document.getElementById('broute').hidden;n++)__j.avancer(1,.03);__j.touches.a=0;for(let i=0;i<60&&Math.abs(__j.char_.vitesse())>.5;i++)__j.avancer(1,.03);__j.touches.frein=1;__j.avancer(2,.03);__j.touches.frein=0;const p=__j.persos.dehors.g.position;return p.x+613.9}");ok('Espace fait pareil quand t’es pogné',abs(r)<1.6,r)
        r=await ev("()=>{for(const z of[-40,-10,20,60,100,140,190])for(const c of[0,3.1]){__j.char_.placer(-613.9,z,c);if(!__j.char_.remettre())return z}return 'bon'}");ok('toute la rue est bonne',r=='bon',r)
        # le village
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000);await p.wait_for_timeout(1500);await ev("()=>__j.avancer(6,.05)")
        r=await ev("""()=>{const J=__j,T=J.touches,p=J.persos.dehors.g.position,V=J.chemin.voies();let g=11;const R=()=>(g=(g*48271)%2147483647)/2147483647;let pris=0,L=[],hors=0;for(let k=0;k<40;k++){const v=V[R()*V.length|0],q=v.p[R()*v.p.length|0];J.char_.placer(7000+q[0]+(R()-.5)*22,q[1]+(R()-.5)*22,R()*6.28);J.avancer(1,.03);const a=[p.x,p.z];let m=0;for(const t of['r','a']){T[t]=1;for(let i=0;i<50&&m<.7;i++){J.avancer(1,.04);m=Math.max(m,Math.hypot(p.x-a[0],p.z-a[1]))}T[t]=0}if(m<.6){pris++;L.push(a)}if(!J.char_.remettre())hors++}return[pris,hors,L]}""");ok('au village : jamais pogné, pis le bouton marche partout',r[0]==0 and r[1]==0,r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
