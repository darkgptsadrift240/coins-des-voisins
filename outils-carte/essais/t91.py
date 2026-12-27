# les pièces : la fiche avant/après, le turbo qui prend son temps, le nitro, au doigt aussi ; les courses gardent leur équilibre
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8848,prep="localStorage.setItem('chezmoi_saison','2');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:3,n:3}));if(!localStorage.chezmoi_bourse)localStorage.setItem('chezmoi_bourse',JSON.stringify({a:200000,p:{},k:{}}))",larg=1280,haut=720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);J.voyager(3,11.5,0);J.ajouter('panda');window.G=J.items.dehors.at(-1);J.choisir(null);await new Promise(r=>setTimeout(r,2500));J.avancer(3,.05)}")
        await ev("()=>{__j.monG.ouvrir('panda');__j.avancer(2,.05);__j.montrer()}");await p.wait_for_timeout(1200);L="()=>[...document.querySelectorAll('#gfiche div')].map(d=>[d.children[0].textContent,d.querySelector('b').textContent,d.querySelector('em').textContent,d.querySelector('em').className])"
        f0=await ev(L);print(f0);ok('la fiche est là',len(f0)==7 and 'ch' in f0[0][1],f0);await p.screenshot(path='/tmp/g0.jpg',type='jpeg',quality=90)
        clic="k=>{const b=document.querySelector('#garage [data-piece=\"'+k+'\"]');const d=b.disabled;b.click();return d}"
        ok('échangeur barré sans turbo',await ev(clic,'e'));await ev(clic,'t');f1=await ev(L);print(f1);ok('le turbo donne des chevaux',f1[0][3]=='bon' and f1[0][2].startswith('+'),f1[0]);await ev(clic,'w');f2=await ev(L);ok('l’allègement baisse le poids',f2[2][2].startswith('−') and f2[2][3]=='bon',f2[2])
        for k in'taliekkwwgfuqznn':await ev(clic,k)
        await p.wait_for_timeout(300);f3=await ev(L);print(f3);await ev("()=>{__j.avancer(2,.05);__j.montrer()}");await p.screenshot(path='/tmp/g1.jpg',type='jpeg',quality=90);await ev("()=>document.getElementById('gfermer').click()")
        await ev("async()=>{const J=__j;if(!J.marche?.())0;J.avancer(2,.05);J.char_.prendre(G);await J.allerRoute('route','x');J.avancer(6,.05);window.P0=G.position.clone();window.C0=G.rotation.y;window.PAS=(n,dt)=>{const L=[];for(let i=0;i<n;i++){J.avancer(1,dt);const t=J.char_.tableau();L.push([t.kmh,t.nitro,t.nitOn?1:0]);if(G.position.distanceTo(P0)>9){G.position.x=P0.x;G.position.z=P0.z;J.persos.dehors.g.position.set(P0.x,0,P0.z);G.rotation.y=C0}}return L}}")
        r=await ev("()=>{const T=__j.touches;T.a=1;let L=PAS(90,1/30);const a=L.at(-1)[0];T.nitro=1;L=PAS(45,1/30);const n=L.filter(q=>q[2]).length,b=L.at(-1);T.nitro=0;const c=PAS(200,1/30).at(-1);T.nitro=1;__j.avancer(1,.03);__j.montrer();return{a,n,b,c}}");print(r);ok('le nitro pousse pis se vide',r['n']>30 and r['b'][1]<.85,r);await p.screenshot(path='/tmp/g2.jpg',type='jpeg',quality=90);await ev("()=>{__j.touches.nitro=0;__j.touches.a=0}")
        r=await ev("()=>PAS(300,1/30).at(-1)");ok('le nitro se remplit',r[1]>.6,r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
