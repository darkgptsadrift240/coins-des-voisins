exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64
# les Glissades Deux-Bosses : on monte, on choisit, on descend, on recommence ; pis le chalet
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'0');IMG='img' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8990,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=960 if IMG else 500,haut=540 if IMG else 300);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:900]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text else None)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        await ev("()=>{const q=__j.chemin.place('glissades');__j.voyager(q.x,q.z,q.cap);__j.avancer(4,.05)}")
        for _ in range(8):await p.wait_for_timeout(700);await ev("()=>__j.avancer(12,.05)")
        async def photo(n,s,w,h,s2,w2,h2,fov=60,cache=True):
            if not IMG:return
            d=await ev("""([s,w,h,s2,w2,h2,fov,cache])=>{const J=__j,X=J.chemin.X,T=J.chemin.tripes(),c=J.cam,D=(a,b)=>J.chemin.dy(X+a,b);let sc=J.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const[a,b]=T.vers(s,w),[e,f]=T.vers(s2,w2),o=c.position.clone(),r=c.quaternion.clone(),fo=c.fov;J.montrer();if(cache)J.persos.dehors.g.visible=false;c.fov=fov;c.updateProjectionMatrix();c.position.set(X+a,h+D(a,b),b);c.lookAt(X+e,h2+D(e,f),f);c.updateMatrixWorld();J.R.shadowMap.needsUpdate=true;J.R.setPixelRatio(1);J.R.render(sc,c);J.R.render(sc,c);const u=J.R.domElement.toDataURL('image/jpeg',.94);c.position.copy(o);c.quaternion.copy(r);c.fov=fo;c.updateProjectionMatrix();J.persos.dehors.g.visible=true;return u}""",[s,w,h,s2,w2,h2,fov,cache]);open(f'/tmp/ul_gl_{n}_{SA}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        await photo('ensemble',-26,-70,9,70,0,3,62);await photo('chalet',-34,-52,2.2,4,-43,2.5,64);await photo('bas',20,-6,2.0,110,0,2,62)
        e=await ev("()=>{const p=__j.persos.dehors.g.position;return __j.chemin.actions(p.x,p.z).map(a=>a[0])}");ok('en bas du tapis, on peut prendre une tripe',any('tripe' in x for x in e),e)
        await ev("()=>{const p=__j.persos.dehors.g.position;__j.chemin.actions(p.x,p.z).find(a=>/tripe/.test(a[0]))[1]()}");r=await ev("()=>{for(let i=0;i<60;i++)__j.avancer(4,.05);const T=__j.chemin.tripes(),p=__j.persos.dehors.g.position;return[T.pas(p.x-__j.chemin.X,p.z).map(Math.round),T.actif()]}");
        for _ in range(12):
            if not r[1]:break
            r=await ev("()=>{for(let i=0;i<60;i++)__j.avancer(4,.05);const T=__j.chemin.tripes(),p=__j.persos.dehors.g.position;return[T.pas(p.x-__j.chemin.X,p.z).map(Math.round),T.actif()]}")
        ok('le tapis m’amène en haut, sur le quai',not r[1] and 208<r[0][0]<220,r)
        await p.wait_for_timeout(1200);await photo('quai',216,-3,2.0,150,-2,-2,66);await photo('haut',222,14,7,120,-3,-6,62)
        # chaque couloir a son bouton
        q=await ev("()=>{const T=__j.chemin.tripes(),X=__j.chemin.X,L=[];for(let i=0;i<6;i++){const[a,b]=T.vers(T.FIN+2,(i-2.5)*4.4);L.push(__j.chemin.actions(X+a,b).map(x=>x[0]).join())}return L}");ok('six couloirs, six boutons',all(f'couloir {i+1}' in q[i] for i in range(6)),q)
        # la descente
        await ev("()=>{const T=__j.chemin.tripes(),[a,b]=T.vers(T.FIN+2,2.2);__j.voyager(__j.chemin.X+a,b,0);__j.avancer(3,.05);T.embarquer(3)}")
        L=[];vm=0
        for k in range(160):
            s=await ev("()=>{const T=__j.chemin.tripes();__j.avancer(4,.05);const e=T.etat();if(!e.e)return null;const p=__j.persos.dehors.g;return[e.e.e,+e.e.s.toFixed(1),+e.e.vit.toFixed(1),+e.e.off.toFixed(2),+(e.e.h||0).toFixed(2),e.e.fin||0,+p.position.y.toFixed(2),e.gens.map(g=>g[1])]}")
            if not s:break
            L.append(s);vm=max(vm,s[2])
            if k==26:await photo('descente',s[1]+7,2.2,2.6,s[1]-14,2.2,-1.4,66,False)
            if k%4==0:await p.wait_for_timeout(30)
        fin=[x for x in L if x[5]];ok('on descend jusqu’en bas pis on arrête',len(fin)>0 and L[-1][1]<40,L[-3:]);ok(f'la vitesse a du bon sens ({vm*3.6:.0f} km/h, {fin[0][5] if fin else 0:.1f} s)',8<vm<20 and 9<(fin[0][5] if fin else 0)<32,(vm,fin[:1]));ok('on décolle sur les bosses',max(x[4] for x in L)>.12,max(x[4] for x in L));ok('jamais hors du couloir',max(abs(x[3]) for x in L)<=1.76)
        g=[x[7] for x in L];ok('les autres descendent aussi',not g or not g[-1] or min(g[-1])<120,g[-1:])
        r=await ev("()=>{const T=__j.chemin.tripes(),g=__j.persos.dehors.g;__j.avancer(6,.05);return[T.actif(),+g.position.y.toFixed(3),+g.rotation.x.toFixed(3),+g.rotation.z.toFixed(3),!!__j.persos.dehors.assis,document.getElementById('tripes').hidden,T.etat().record]}");ok('debout, droit, record gardé',r[0] is False and abs(r[1])<.02 and r[2]==0 and r[3]==0 and not r[4] and r[5] and r[6]>5,r)
        # parti ailleurs en pleine descente : rien reste pris
        await ev("()=>{const T=__j.chemin.tripes(),[a,b]=T.vers(T.FIN+2,2.2);__j.voyager(__j.chemin.X+a,b,0);__j.avancer(3,.05);T.embarquer(1);for(let i=0;i<20;i++)__j.avancer(4,.05);__j.voyager(__j.chemin.X+515,-2935,0);__j.avancer(6,.05)}");r=await ev("()=>[__j.chemin.tripes().actif(),!!__j.persos.dehors.assis,+__j.persos.dehors.g.position.y.toFixed(2)]");ok('partir ailleurs remet tout debout',r==[False,False,0],r)
        # le chalet
        r=await ev("()=>{const P=__j.chemin.tripes().porte();return[__j.chemin.actions(__j.chemin.X+P.x,P.z).map(a=>a[0]),__j.chemin.permis(__j.chemin.X+P.x,P.z)]}");ok('la porte du bar-resto s’ouvre',any('Entrer' in x for x in r[0]) and r[1],r)
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
