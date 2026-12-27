exec(open('/home/claude/drift/t22.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        servir(8902);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);er=[]
        A=await joueur(b,'u-a',er);B_=await joueur(b,'u-b',er);T=lambda p,n=10:p.evaluate("n=>{__j.R.setAnimationLoop(null);__j.avancer(n,.05)}",n)
        async def laisse(ms=1500):
            for _ in range(int(ms/250)):
                await T(A,4);await T(B_,4);await A.wait_for_timeout(120)
        for p in(A,B_):
            await p.route('**/json/stations/search**',lambda r:r.fulfill(json=[{'name':'Radio Essai FM','url_resolved':'https://essai.fm/a.mp3','codec':'MP3','hls':0,'tags':'disco,funk'},{'name':'Autre','url_resolved':'https://essai.fm/b.mp3','codec':'MP3','hls':0,'tags':'rock'}]));await p.route('https://essai.fm/**',lambda r:r.fulfill(path='/home/claude/drift/essai_son.wav',content_type='audio/wav',headers={'access-control-allow-origin':'*'}))
            await p.evaluate("()=>{document.getElementById('bvoisins').click();document.getElementById('vmontrer')?.click()}")
        await laisse(3000);t=await A.evaluate("()=>document.getElementById('vposte')?.textContent");ok('partager son poste est fermé au départ',t and 'Montrer' in t,t)
        for p in(A,B_): await p.evaluate("()=>document.getElementById('vxfermer').click()")
        ok('les deux se voient',await A.evaluate("()=>__j.voisinage.etat().gens.length")==1 and await B_.evaluate("()=>__j.voisinage.etat().gens.length")==1)
        for p in(A,B_): await p.evaluate("()=>__j.allerRive('x')")
        for p in(A,B_): await p.wait_for_function("()=>__j.bord.bar?.perso&&__j.bord.gens.length>14",timeout=120000)
        await laisse(2500)
        r=await A.evaluate("async()=>{const J=__j;J.bord.jouerPoste({n:'Radio Essai FM',u:'https://essai.fm/a.mp3',s:'disco'});J.voyager(2400+6.2,1.2,Math.PI);J.avancer(20,.05);await new Promise(r=>setTimeout(r,900));J.avancer(20,.05);J.bord.dansons(true);J.avancer(10,.05);return[J.bord.maDanse(),J.bord.style]}");ok('Alice danse le disco',r[0]=='disco',r)
        await B_.evaluate("()=>{const J=__j;J.voyager(2400+6.2,-1.6,0);J.avancer(10,.05)}");await laisse(2500)
        g=await B_.evaluate("()=>__j.voisinage.pres(__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z,5)");ok('Bruno voit qu’elle danse, pis pas le poste',len(g)==1 and g[0]['da']=='disco' and not g[0]['po'],g)
        m=await B_.evaluate("async()=>{const J=__j,v=[];for(let i=0;i<14;i++){J.avancer(2,.05);let h=null;J.persos.dehors.g.parent.traverse(o=>{});const G=J.voisinage.obj?.('u-a');G?.updateWorldMatrix(true,true);G?.traverse(o=>{if(/R_?Hand$/i.test(o.name)&&!h)h=o});if(h){const e=h.matrixWorld.elements;v.push([e[12],e[13],e[14]])}}let d=0;for(let i=1;i<v.length;i++)d+=Math.hypot(v[i][0]-v[i-1][0],v[i][1]-v[i-1][1],v[i][2]-v[i-1][2]);return[v.length,d]}");ok('ses bras bougent pour vrai chez Bruno',m[0]>5 and m[1]>.3,m)
        b_=await B_.evaluate("()=>[...document.querySelectorAll('#ract button')].map(e=>e.textContent)");ok('bouton « Danser avec Alice »',any('Danser avec Alice' in x for x in b_),b_)
        await B_.evaluate("()=>[...document.querySelectorAll('#ract button')].find(e=>e.textContent.includes('Danser avec Alice')).click()");await laisse(1200);r=await B_.evaluate("()=>{const g=__j.voisinage.pres(__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z,5)[0],p=__j.persos.dehors.g.position;return[__j.bord.maDanse(),Math.hypot(p.x-g.x,p.z-g.z)]}");ok('Bruno danse le même style, en face d’elle',r[0]=='disco' and .6<r[1]<1.6,r)
        await B_.evaluate("()=>{const J=__j,c=J.cam,p=J.persos.dehors.g.position;J.montrer();c.clearViewOffset();const g=J.bord.groupe().position.y;c.position.set(p.x-3.4,g+1.5,p.z-1.4);c.lookAt(p.x,g+1.05,p.z+.4);c.fov=42;c.updateProjectionMatrix();J.R.render(J.persos.dehors.g.parent,c)}");await B_.screenshot(path='/tmp/deux_danse.jpg',type='jpeg',quality=88)
        # elle accepte de montrer son poste
        await A.evaluate("()=>{document.getElementById('bvoisins').click();document.getElementById('vposte').click();document.getElementById('vxfermer').click();__j.bord.dansons(true)}");await B_.evaluate("()=>__j.bord.dansons(false)");await laisse(2500);g=await B_.evaluate("()=>__j.voisinage.pres(__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z,5)");ok('elle le montre : Bruno voit le nom du poste',g and g[0]['po'] and g[0]['po']['n']=='Radio Essai FM',g)
        await B_.evaluate("()=>{__j.bord.jouerPoste({n:'Autre',u:'https://essai.fm/b.mp3',s:'rock'});__j.avancer(6,.05)}")
        await B_.evaluate("()=>[...document.querySelectorAll('#ract button')].find(e=>e.textContent.includes('Écouter comme')).click()");await laisse(1500);r=await B_.evaluate("()=>__j.bord.musique.poste");ok('il écoute la même chose, trouvée dans l’annuaire',r and r['n']=='Radio Essai FM' and r['u']=='https://essai.fm/a.mp3',r)
        r=await A.evaluate("()=>[__j.bord.feux.actif||__j.bord.feux.T>0]");await A.evaluate("()=>__j.voisinage.etat()")
        await A.evaluate("()=>{__j.bord.dansons(false);__j.avancer(5,.05)}");await laisse(1500);g=await B_.evaluate("()=>__j.voisinage.pres(__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z,5)");ok('elle arrête, il le voit',g and not g[0]['da'],g)
        e=[x for x in er if 'ERR_' not in x and '404' not in x];ok('aucune erreur',not e,e[:4]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())
