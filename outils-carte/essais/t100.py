# côte à côte, chenilles, camions de trail : partout sur la carte (hors-piste, neige, p’tite vitesse, winch), les chars des autres gardent leurs réglages
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');TEL='tel' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8760+int(SA)+(5 if TEL else 0),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=390 if TEL else 1280,haut=844 if TEL else 720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));K=SA+('t' if TEL else '')
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);J.avancer(4,.05);window.SC=()=>{let s=J.persos.dehors.g.parent;while(s.parent)s=s.parent;return s};window.PH=()=>{J.montrer();J.R.shadowMap.needsUpdate=true;J.R.render(SC(),J.cam);J.R.render(SC(),J.cam)}}")
        async def ph(n):
            for _ in range(6):await p.wait_for_timeout(300);await ev("()=>__j.avancer(1,.02)")
            await ev("()=>PH()");await p.screenshot(path=f'/tmp/w/hp_{n}{K}.jpg',type='jpeg',quality=90)
        # les réglages d'un autre
        r=await ev("""async()=>{const J=__j,v=J.creerVehicule('trail_tetu',{c:3,p:1}),w=J.creerVehicule('cote_castor',{ch:1});await new Promise(r=>setTimeout(r,2500));let col='',ch=0;v.obj.traverse(o=>{if(o.isMesh&&o.material.name==='peinture')col='#'+o.material.color.getHexString()});w.obj.traverse(o=>{if(o.isInstancedMesh)ch++});return[col,ch,J.reglages.trail_tetu||null]}""");ok('le char d’un autre garde sa couleur pis ses chenilles',r[0]=='#eeeeec' and r[1]==4 and r[2] is None,r)
        await ev("()=>{window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok&&__j.chemin.pret()}",polling=300,timeout=200000)
        # un coin de bois : le terrain le plus mou pas loin de la maison, sans tronc
        P=await ev("""()=>{const C=__j.chemin,X=C.X;let m=null;for(let r=90;r<420&&!m;r+=12)for(let a=0;a<6.28;a+=.2){const x=Math.cos(a)*r,z=Math.sin(a)*r;let ok=true;for(let k=0;k<26&&ok;k+=2)if(C.mou(X+x,z+k)<.6||!C.permis(X+x,z+k,1.1))ok=false;if(ok){m=[X+x,z];break}}return m}""");print('bois',P);ok('un bout de bois libre',bool(P))
        res={}
        for c,vc in(('trail_sauterelle',{}),('cote_carcajou',{}),('cote_castor',{'ch':1}),('vttsport',{'ch':1}),('vttsport',{}),('berline',{})):
            n=c+('+ch' if vc else '')
            await ev("([c,vc,x,z])=>{window.__f=0;__j.preter(c,vc,x,z,0).then(()=>window.__f=1)}",[c,vc,P[0],P[1]]);await p.wait_for_function("()=>window.__f",timeout=30000)
            r=await ev("""([x,z])=>{const J=__j,g=J.items.dehors.find(o=>o.userData.pret);J.voyager(x,z,0);if(!J.char_.actif())J.char_.prendre(g);J.char_.placer(x,z,0);J.avancer(20,.04);const z0=g.position.z;J.touches.a=1;let vm=0;for(let i=0;i<110;i++){J.avancer(1,.04);vm=Math.max(vm,Math.abs(J.char_.vitesse()))}J.touches.a=0;const d=Math.hypot(g.position.x-x,g.position.z-z);return{d:+d.toFixed(1),vm:+vm.toFixed(1),q:J.char_.quel(),y:J.persos.dehors.g.position.y,vis:J.persos.dehors.g.visible}}""",P);res[n]=r;print(n,r);
            if c!='berline':await ph(n.replace('+','_'))
        ok('les machines passent dans le bois',all(res[k]['d']>12 for k in res if k!='berline'),res);ok('l’auto, elle, reste sur la rue',res['berline']['d']<9,res['berline'])
        # p’tite vitesse au clavier
        await ev("([x,z])=>{window.__f=0;__j.preter('trail_tetu',{},x,z,0).then(()=>window.__f=1)}",P);await p.wait_for_function("()=>window.__f",timeout=30000)
        await ev("([x,z])=>{const J=__j,g=J.items.dehors.find(o=>o.userData.pret);J.voyager(x,z,0);if(!J.char_.actif())J.char_.prendre(g);J.char_.placer(x,z,0);J.avancer(20,.04)}",P);await p.keyboard.press('g');await p.wait_for_timeout(200)
        v=await ev("()=>{const J=__j;J.touches.a=1;let m=0;for(let i=0;i<90;i++){J.avancer(1,.04);m=Math.max(m,J.char_.vitesse())}J.touches.a=0;return[m,!document.getElementById('bpetite').hidden,document.getElementById('bpetite').textContent]}");ok('la p’tite vitesse (touche G) tient au pas',v[0]<3.2 and v[1],v);await ph('petite')
        await ev("()=>{__j.char_.debarquer();for(let i=0;i<20;i++)__j.avancer(1,.05)}");r=await ev("()=>{const r=__j.persos.dehors.g.rotation;return[r.x,r.z,__j.persos.dehors.g.position.y]}");ok('debout drette en débarquant',abs(r[0])+abs(r[1])<.02,r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
