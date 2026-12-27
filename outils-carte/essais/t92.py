# le hors-piste sur la grande carte : bouette au même endroit pour l’œil pis pour les roues, on pogne, le winch sort le char, les côtes tirent
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'1')
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8843+int(SA),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=1280,haut=720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);J.voyager(3,11.5,0);J.ajouter('toutterrain');window.G=J.items.dehors.at(-1);J.choisir(null);await new Promise(r=>setTimeout(r,2500));J.avancer(3,.05);J.char_.prendre(G);await J.allerRoute('route','x');J.avancer(6,.05);window.H=await import([...performance.getEntriesByType('resource')].map(e=>e.name).find(n=>/horsroute\\.js/.test(n)))}")
        # un trou de bouette, avec un arbre pas loin, où on a le droit d’aller
        q=await ev("""async()=>{const J=__j,C=J.chemin,X=C.X;const L=[];for(let x=-1800;x<2600;x+=7)for(let z=-3600;z<2600;z+=7){const b=H.boueA(x,z);if(b>.93)L.push([x,z,Math.hypot(x-560,z+2600)])}L.sort((a,b)=>a[2]-b[2]);window.BL=L;return[L.length,L.slice(0,3)]}""");print(q);
        if SA=='0':ok('l’hiver, la bouette est gelée',q[0]==0,q)
        else:
            ok('il y a des trous de bouette',q[0]>50,q[0])
            bon=None
            for i in range(0,60,3):
                r=await ev("""async i=>{const J=__j,C=J.chemin,X=C.X,[x,z]=BL[i];J.voyager(X+x,z,0);await C.preparer(X+x,z);for(let k=0;k<4;k++){J.avancer(3,.05);await new Promise(r=>setTimeout(r,120))}const T=C.troncs(x,z,26).filter(o=>Math.hypot(o.x-x,o.z-z)>8);for(const o of T){const c=Math.atan2(o.x-x,o.z-z);let l=1;for(let u=-3;u<Math.hypot(o.x-x,o.z-z)-4;u+=.7)for(const e of[-1.1,0,1.1])if(!C.permisAuto(X+x+Math.sin(c)*u+Math.cos(c)*e,z+Math.cos(c)*u-Math.sin(c)*e,2)){l=0;break}if(l){G.position.set(X+x,0,z);G.rotation.y=c;J.char_.poser(X+x,z,c);J.avancer(2,.05);return[x,z,c,Math.hypot(o.x-x,o.z-z)]}}return null}""",i)
                if r:bon=r;break
            ok('une place dans la bouette avec un arbre en avant',bool(bon),bon)
            await ev("()=>{const J=__j;let sc=G.parent;while(sc.parent)sc=sc.parent;window.PH=()=>{J.montrer();J.R.shadowMap.needsUpdate=true;J.R.render(sc,J.cam);J.R.render(sc,J.cam)};__j.touches.a=1}")
            r=await ev("()=>{const J=__j,L=[];for(let i=0;i<150;i++){J.avancer(1,.04);const e=J.hr.etat;L.push([J.char_.vitesse(),e.b,e.colle?1:0]);if(e.colle)break}J.touches.a=0;return[L.length,L.at(-1),J.hr.etat,document.querySelector('#hrbar button').hidden]}");print(r);col=r[2]['colle']
            await ev("()=>{const J=__j;J.touches.a=1;J.avancer(10,.04);PH();J.touches.a=0}");await p.screenshot(path=f'/tmp/hr_boue{SA}.jpg',type='jpeg',quality=92)
            if not col:await ev("()=>{const J=__j;for(let i=0;i<100;i++){J.char_.poser(G.position.x,G.position.z,G.rotation.y);J.touches.a=1;J.avancer(1,.04)}J.touches.a=0}")
            r=await ev("()=>{const J=__j,a=[G.position.x,G.position.z];if(document.querySelector('#hrbar button').hidden)J.hr.treuil();else document.querySelector('#hrbar button').click();const w=J.hr.etat.winch;for(let i=0;i<40;i++)J.avancer(1,.04);PH();return[w,Math.hypot(G.position.x-a[0],G.position.z-a[1])]}");ok('le câble tire',r[0] and r[1]>.8,r);await p.screenshot(path=f'/tmp/hr_winch{SA}.jpg',type='jpeg',quality=92)
            r=await ev("()=>{const J=__j;for(let i=0;i<500&&J.hr.etat.winch;i++)J.avancer(1,.04);return J.hr.etat}");ok('le winch finit par lâcher',not r['winch'] and not r['colle'],r)
        # une côte : à fond, un 4x4 monte ; roue libre, ça descend
        r=await ev("""async()=>{const J=__j,C=J.chemin,X=C.X,R=await import([...performance.getEntriesByType('resource')].map(e=>e.name).find(n=>/relief\\.js/.test(n)));let m=null;const V=C.voies?.();for(let x=-1500;x<2400&&!m;x+=11)for(let z=-3200;z<2400;z+=11){const p=C.mou(X+x,z);if(p!==0)continue;const q=C.surLaRoute(X+x,z,0);if(!q)continue;const s=Math.sin(q.cap),c=Math.cos(q.cap),pe=R.pente(q.x-X,q.z,s,c,3);if(Math.abs(pe)>.10&&Math.abs(pe)<.2){m=[q.x,q.z,pe>0?q.cap:q.cap+Math.PI,Math.abs(pe)];break}}if(!m)return null;await C.preparer(m[0],m[1]);J.char_.poser(m[0],m[1],m[2]);J.avancer(2,.05);const f=(n,a)=>{J.char_.poser(m[0],m[1],m[2]+(a?0:Math.PI));J.touches.a=1;for(let i=0;i<n;i++)J.avancer(1,.03);J.touches.a=0;return J.char_.vitesse()};const mo=f(45,1),de=f(45,0);return[m[3],mo,de]}""");print(r);ok('la côte tire : plus vite en descendant',r and r[2]>r[1]+.4,r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
