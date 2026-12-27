# les camions de trail : le choix, la p’tite vitesse, les cinq obstacles, la bouette qui colle, le winch, le retour du camion
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');TEL='tel' in sys.argv;PH='photo' in sys.argv;VIG='vignettes' in sys.argv;C=[a for a in sys.argv[1:] if a.startswith(('trail_','cote_')) or a in('auto','toutterrain','vus','quad')] or ['trail_tetu','trail_maringouin','vus']
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8720+int(SA)+(5 if TEL else 0)+(10 if VIG else 0),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=390 if TEL else 1280,haut=844 if TEL else 720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:print('C',m.text[:200]) if m.type in('error','warning') and 'trail' in m.text else None);K=SA+('t' if TEL else '')
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);J.avancer(4,.05);window.SC=()=>{let s=J.persos.dehors.g.parent;while(s.parent)s=s.parent;return s};window.PH=()=>{J.montrer();J.R.shadowMap.needsUpdate=true;J.R.render(SC(),J.cam);J.R.render(SC(),J.cam)}}")
        async def ph(n):
            for _ in range(6):await p.wait_for_timeout(250);await ev("()=>__j.avancer(1,.02)")
            await ev("()=>PH()");await p.screenshot(path=f'/tmp/w/tr_{n}{K}.jpg',type='jpeg',quality=90)
        # le choix à l'arrivée
        await ev("()=>{document.getElementById('btrail').click()}");await p.wait_for_selector('#choixtrail',timeout=8000);n=await p.locator('#choixtrail .c').count();await p.wait_for_timeout(700);await p.screenshot(path=f'/tmp/w/tr_choix{K}.jpg',type='jpeg',quality=90);ok('huit machines au choix',n==8,n)
        await ev("c=>document.querySelector(`#choixtrail [data-c=${c}]`).click()",C[0] if C[0].startswith(('trail_','cote_')) else 'non')
        if not C[0].startswith(('trail_','cote_')):await ev("c=>{window.__f=0;__j.allerTrail(c).then(()=>window.__f=1)}",C[0])
        await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.char_.actif()&&__j.persos.dehors.g.position.x>11400}",polling=300,timeout=200000)
        for _ in range(8):await p.wait_for_timeout(300);await ev("()=>__j.avancer(3,.04)")
        r=await ev("()=>({c:__j.char_.quel(),d:__j.char_.dim(),r:(()=>{const g=__j.char_.objet(),m=[];g.traverse(o=>{if(o.isMesh&&o.visible){const p=o.geometry.attributes.position;let a=0;for(let i=0;i<p.count;i++)a=Math.max(a,Math.abs(p.getX(i)));m.push([o.name||o.material.name,+a.toFixed(2)])}});return m.sort((a,b)=>b[1]-a[1]).slice(0,4)})(),e:__j.trail.etat})");print(r);ok('rendu dans le bois avec le bon camion',r['c']==C[0],r);await ph('depart')
        ROB="""([id,bas,max])=>{const J=__j,T=J.trail,o=T.lignes.find(q=>q.id===id),X0=13200,tt=J.touches;J.char_.placer(X0+o.x,o.z0-7,0);T.depart();if(bas)T.basculer();J.avancer(6,.04);let t=0,pen=0,rou=0,roue=0,ven=0,blo=0,av=0;while(t<max){const g=J.char_.objet(),x=g.position.x-X0,z=g.position.z,c=g.rotation.y,vx=o.x,a=Math.atan2(vx-x,7)-Math.atan2(Math.sin(c),Math.cos(c));tt.a=1;tt.g=a>.05?1:0;tt.d=a<-.05?1:0;J.avancer(1,.033);t+=.033;const I=g.userData.int;pen=Math.max(pen,Math.abs(I.rotation.x));rou=Math.max(rou,Math.abs(I.rotation.z));ven=Math.max(ven,T.ventre);const ys=(I.userData.roues||[]).map(r=>r.pivot.position.y);if(ys.length)roue=Math.max(roue,Math.max(...ys)-Math.min(...ys));if(g.position.z>o.z1+3)break;if(!Number.isFinite(g.position.z))return'NaN'}tt.a=tt.g=tt.d=0;const g=J.char_.objet();return{passe:g.position.z>o.z1+3,t:+t.toFixed(1),av:+(g.position.z-o.z0).toFixed(1),pen:+pen.toFixed(2),rou:+rou.toFixed(2),roue:+roue.toFixed(2),ven:+ven.toFixed(2)}}"""
        ids=await ev("()=>__j.trail.lignes.map(o=>o.id)");res={}
        for c in C:
            if c!=C[0]:
                await ev("c=>{window.__f=0;__j.allerTrail(c).then(()=>window.__f=1)}",c);await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__f}",polling=300,timeout=90000)
                for _ in range(5):await p.wait_for_timeout(250);await ev("()=>__j.avancer(3,.04)")
            q=await ev("()=>__j.char_.quel()");res[c]={}
            for i in ids:
                for bas in(1,0):
                    r=await ev(ROB,[i,bas,70]);res[c][f'{i}{"-bas" if bas else ""}']=r;print(q,i,'bas' if bas else 'haut',r)
                    if not c.startswith(('trail_','cote_')):break
        t0=res[C[0]]
        if C[0].startswith(('trail_','cote_')):
            ok('les cinq obstacles se passent à p’tite vitesse',all(t0[i+'-bas']['passe'] for i in ids),[i for i in ids if not t0[i+'-bas']['passe']]);ok('les essieux se tordent',t0['croise-bas']['roue']>.25,t0['croise-bas']);ok('le dévers penche pour vrai',t0['devers-bas']['rou']>.25,t0['devers-bas'])
        if 'vus' in res:ok('un VUS ordinaire reste pris dans le dur',sum(1 for r in res['vus'].values() if not r['passe'])>=2,res['vus'])
        # la bouette
        m=await ev("""()=>{const J=__j,tt=J.touches;J.char_.placer(13200+11.7,186,0);const g=J.char_.objet(),U=g.userData.int.userData.usure;U?.embouer?.(-1);const a=U?.etat().s;J.trail.depart();let t=0;for(;t<30;t+=.04){tt.a=1;J.avancer(1,.04);if(g.position.z>222)break}tt.a=0;return[a,U?.etat().s,g.position.z]}""");print('bouette',m);ok('la bouette colle après la tôle',m[1]>.05,m);await ph('bouette')
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
