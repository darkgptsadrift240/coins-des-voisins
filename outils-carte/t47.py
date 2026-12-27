# boîte de vitesses, moteur qui saute, réparation, maison de départ
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import sys
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8870,larg=1100,haut=640);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:400])));p.on('console',lambda m:print('CON',m.text[:300]) if m.type in('error','warning') and '404' not in m.text and 'Failed' not in m.text and 'GL Driver' not in m.text else None)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.voyager(3,11.5,0);__j.ajouter('panda');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2;__j.choisir(null);window.G=g}")
        await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
        await ev("()=>__j.allerRoute('route')");await ev("()=>{const D=__j.persos.dehors;__j.char_.prendre(G);__j.avancer(4,.05)}")
        # plein gaz sur la piste du lac : large et plat
        await ev("()=>__j.allerCircuit('croix','essai')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.pistes.la()&&!!__j.pistes.T}",timeout=60000,polling=300);await ev("()=>{__j.avancer(120,.05)}")
        print(await ev("()=>[__j.pistes.jeu?.phase,__j.char_.actif(),__j.char_.tableau()]"))
        print(await ev("()=>{const T=__j.pistes.T;let best=0,bi=0;for(let i=0;i<T.n;i+=2){let q=0;while(q<T.n&&Math.abs(T.k[(i+q)%T.n])<.004)q++;if(q>best){best=q;bi=i}}window.LIGNE=()=>{const a=T.p[bi],b=T.p[(bi+4)%T.n];__j.char_.poser(__j.pistes.X()+a.x,a.z,Math.atan2(b.x-a.x,b.z-a.z));__j.avancer(1,.02)};LIGNE();return[best*T.pas,bi]}"))
        r=await ev("()=>{const C=__j.char_,L=[];let rm=0,mx=0;__j.pistes.poserO({aide:0});__j.touches.a=1;for(let i=0;i<150;i++){__j.avancer(1,.04);const t=C.tableau();mx=Math.max(mx,t.tours);rm=Math.max(rm,t.rapport);if(i%15===0)L.push([Math.round(t.kmh),t.rapport,+t.tours.toFixed(2),+C.son().part.toFixed(2)])}__j.touches.a=0;return[L,rm,mx]}");print(r[0]);ok('automatique : ça monte les vitesses, jamais au rupteur',r[1]>=3 and r[2]<.93,r[1:])
        # chez nous sur la rue : la même vitesse tenue, le son descend
        await ev("()=>__j.reglages.panda={}");
        r=await ev("()=>{const C=__j.char_,A=__j.pistes.T;let L=[];C.boite;__j.touches.a=1;for(let i=0;i<60;i++)__j.avancer(1,.04);const a=C.son();__j.touches.a=0;return[a.part,a.gaz,a.coupe]}");print('stable',r)
        # manuelle dans le rouge : ça chauffe, ça avertit, ça saute
        r=await ev("()=>{const C=__j.char_;__j.reglages.panda={bt:1};LIGNE();C.moteur.debut('panda');__j.touches.a=1;let sauteA=null,L=[],txt=new Set();const P0=G.position.clone(),R0=G.rotation.y;for(let i=0;i<520&&sauteA===null;i++){__j.avancer(1,.04);if(G.position.distanceTo(P0)>45){G.position.copy(P0);G.rotation.y=R0}const t=C.tableau();if(i%40===0)L.push([t.rapport,+t.tours.toFixed(2),+t.chaud.toFixed(2)]);const q=document.getElementById('toast')?.textContent;if(q)txt.add(q.slice(0,40));if(t.mort)sauteA=i*.04}__j.touches.a=0;return[sauteA,L,[...txt],__j.panne.flaques()]}");print(r);ok('manuelle au fond en 1re : le moteur saute après 10 à 18 s, avec avertissement',r[0] and 10<r[0]<18 and any('chauffe' in t for t in r[2]),r);ok('une flaque d’huile',r[3]>=1,r[3])
        await ev("()=>{__j.voirC(0);__j.avancer(10,.05);__j.montrer()}");await p.screenshot(path='/tmp/m1.jpg',type='jpeg',quality=84)
        r=await ev("()=>{const C=__j.char_,x=G.position.x,z=G.position.z;__j.touches.a=1;__j.avancer(120,.05);__j.touches.a=0;return[Math.hypot(G.position.x-x,G.position.z-z),C.vitesse(),C.tableau().tours,C.son().mort,document.getElementById('bauto').textContent,document.getElementById('bdebarquer').hidden]}");ok('moteur mort : les gaz répondent plus, bouton réparer',r[1]<.2 and r[2]<.05 and r[3] and 'Réparer' in r[4] and not r[5],r)
        await ev("()=>{document.getElementById('bauto').click();__j.avancer(50,.05);__j.montrer()}");await p.wait_for_timeout(600);await ev("()=>{__j.avancer(6,.05);__j.montrer()}");r=await ev("()=>[__j.panne.repare(),document.getElementById('bauto').textContent,__j.persos.dehors.g.visible]");ok('on répare, le bonhomme est dehors',r[0] and 's' in r[1] and r[2],r);await p.screenshot(path='/tmp/m2.jpg',type='jpeg',quality=84)
        r=await ev("()=>{__j.avancer(110,.05);const C=__j.char_;return[__j.panne.repare(),C.moteur.mort(),C.actif(),__j.persos.dehors.g.visible]}");ok('réparé, prêt à repartir',not r[0] and not r[1] and r[2] and not r[3],r)
        r=await ev("()=>{const C=__j.char_;LIGNE();__j.touches.a=1;__j.avancer(30,.05);__j.touches.a=0;return C.vitesse()}");ok('ça roule encore',r>3,r)
        # sur place : gaz et frein à bras
        r=await ev("()=>{const C=__j.char_;__j.reglages.panda={};C.poser(G.position.x,G.position.z,G.rotation.y);const x=G.position.x,z=G.position.z;__j.touches.a=1;__j.touches.frein=1;__j.avancer(24,.05);const t=C.tableau(),d=C.derive();__j.montrer();return[Math.hypot(G.position.x-x,G.position.z-z),t.tours,d.brule,C.son().glisse]}");ok('gaz et frein à bras : ça boucane sur place',r[0]<.05 and r[1]>.9 and r[2],r);await p.screenshot(path='/tmp/m3.jpg',type='jpeg',quality=84);await ev("()=>{__j.touches.a=0;__j.touches.frein=0;__j.avancer(3,.05)}")
        # moteur incassable
        await ev("()=>document.getElementById('bfragile').click()");r=await ev("()=>{const M=__j.char_.moteur;for(let i=0;i<900;i++)M.maj(.04,{v:0,ref:29.7,max:20,gaz:1,frein:0,man:true,sport:false,gl:0,surPlace:true});const r=[M.mort(),M.chaud];return r}");ok('réglage incassable',not r[0],r);await ev("()=>document.getElementById('bfragile').click()")
        # la maison de départ
        await ev("()=>{__j.char_.debarquer();localStorage.setItem('chezmoi_depart','rue')}");await p.reload();await p.wait_for_function('!!window.__j && __j.items.dehors.length>5',timeout=90000);
        for _ in range(60):
            q=await ev("()=>[Math.round(__j.persos.dehors.g.position.x*10)/10,Math.round(__j.persos.dehors.g.position.z*10)/10,!!document.getElementById('ouverture')]")
            if q[0]<-500 and not q[2]:break
            await p.wait_for_timeout(500)
        ok('le jeu ouvre dans sa vraie entrée',abs(q[0]+599.2)<1 and abs(q[1]-1.2)<1 and not q[2],q)
        r=await ev("()=>__j.items.dehors.filter(g=>['panda','coupe'].includes(g.userData.cle)).map(g=>[Math.round(g.position.x),Math.round(g.position.z)])");ok('son char l’attend dans l’entrée',any(abs(a[0]+606)<=1 for a in r),r)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(20,.05);__j.montrer()}");await p.wait_for_timeout(300);await p.screenshot(path='/tmp/m4.jpg',type='jpeg',quality=84)
        r=await ev("()=>{document.getElementById('brue').click();__j.avancer(4,.05);const a=__j.persos.dehors.g.position.x;document.getElementById('bmaison').click();__j.avancer(4,.05);return[a,__j.persos.dehors.g.position.x]}");ok('ma cour, pis retour à ma vraie maison',abs(r[0])<10 and abs(r[1]+599.2)<2,r)
        r=await ev("()=>{document.getElementById('bdedans').click();__j.avancer(4,.05);const a=__j.mode;document.getElementById('bdehors').click();__j.avancer(4,.05);return[a,__j.mode,__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z]}");ok('sortir de la maison : devant sa vraie porte',r[0]=='dedans' and r[1]=='dehors' and abs(r[2]+604.9)<2,r)
        r=await ev("()=>{const g=__j.items.dehors.find(g=>g.userData.cle==='panda');__j.char_.prendre(g);__j.avancer(3,.05);const x=g.position.x,z=g.position.z;__j.touches.a=1;__j.avancer(30,.05);__j.touches.a=0;return[g.position.x-x,g.position.z-z]}");ok('le char sort de l’entrée',abs(r[1])>3,r)
        ok('aucune erreur',not err,err[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
