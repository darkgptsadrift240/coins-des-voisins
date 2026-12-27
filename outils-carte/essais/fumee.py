# passe de sécurité : la maison, la rue, le char, le village, les boutiques, aucune erreur
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        E=[];b,p=await ouvrir(pw,int(os.environ.get('PORT','8995')),larg=1000,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:E.append(str(e)[:300]));p.on('console',lambda m:m.type=='error' and 'GPU' not in m.text and '404' not in m.text and E.append('C '+m.text[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null);for(let i=0;i<20;i++)__j.avancer(1,.05);__j.montrer()}");ok('chez nous s’affiche',not E,E)
        await ev("async()=>{await __j.allerRoute('route');__j.avancer(20,.05);__j.montrer();__j.avancer(5,.05);__j.montrer()}");ok('le village charge pis s’affiche',not E,E);X=await ev("()=>__j.chemin.X")
        L=await ev("()=>__j.chemin.lots().filter(l=>l.vrai).map(l=>[l.style,Math.round(l.x),Math.round(l.z)])");print(L);ok('trois postes à gaz, dont celui du 247',sum(1 for l in L if l[0] in('coin','express','domaine'))==3,L)
        P=[l[0] for l in L if l[0] in('pharmacie','sousmarin','veterinaire','dentiste')];ok('la plaza dans le bon ordre',P==['pharmacie','sousmarin','veterinaire','dentiste'],P)
        # à pied : on marche vraiment
        r=await ev("async()=>{const J=__j,X=J.chemin.X;J.voyager(X-60,-210,0);await J.chemin.preparer(X-60,-210);J.avancer(4,.05);const p=J.persos.dehors.g.position,a=[p.x,p.z];J.touches.a=1;J.avancer(60,.05);J.touches.a=0;return Math.hypot(p.x-a[0],p.z-a[1])}");ok('on marche dans la rue',r>2,r)
        # en char, 20 secondes
        r=await ev("async()=>{const J=__j,X=J.chemin.X;J.ajouter('coupe');const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2500));J.avancer(3,.05);J.char_.prendre(g);const s=J.chemin.surLaRoute(X-60,-210,0);J.char_.placer(s.x,s.z,s.cap);J.avancer(2,.05);const p=J.persos.dehors.g.position,a=[p.x,p.z];J.touches.a=1;let m=0;for(let i=0;i<200;i++){J.avancer(1,.05);m=Math.max(m,J.char_.vitesse())}J.touches.a=0;J.montrer();return[Math.hypot(p.x-a[0],p.z-a[1]),m]}");ok('on roule en char',r[0]>20 and r[1]>5,r);ok('aucune erreur en char',not E,E)
        for n in('eglise','epicerie','station'):
            await ev("async n=>{const J=__j;J.char_.actif()&&J.char_.debarquer();const q=J.chemin.place(n,false);J.voyager(q.x,q.z,q.cap);await J.chemin.preparer(q.x,q.z);J.avancer(10,.05);J.montrer()}",n);ok(n+' s’affiche',not E,E)
        for m in('soir','nuit','jour'):
            await ev("m=>{__j.heure.choisir(m);__j.avancer(4,.05);__j.montrer()}",m)
        ok('soir, nuit, jour',not E,E);await ev("()=>{__j.voyager(3,11.5,0);__j.avancer(10,.05);__j.montrer()}");ok('retour chez nous',not E,E)
        print(sum(B),'/',len(B));await b.close()
import os;asyncio.run(main())
