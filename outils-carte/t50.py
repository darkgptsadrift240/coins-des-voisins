# ce qui revole, Noël selon la date, pompes solides, cote
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8874,larg=1100,haut=640);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:400])))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.voyager(3,11.5,0);__j.ajouter('panda');const g=__j.items.dehors.at(-1);g.position.set(-4.6,0,6);g.rotation.y=Math.PI;__j.choisir(null);window.G=g}")
        await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
        # le bonhomme de ma cour
        r=await ev("()=>{__j.char_.prendre(G);const b=__j.items.dehors.find(o=>o.userData.cle==='bonhomme');if(!b)return'pas de bonhomme';G.position.set(b.position.x,0,b.position.z+4.6);G.rotation.y=Math.PI;__j.touches.a=1;let g=0;while(b.visible&&g++<60)__j.avancer(1,.04);__j.touches.a=0;const n=__j.debris.nombre();__j.avancer(6,.04);__j.montrer();return[b.visible,n,document.getElementById('toast').textContent,G.position.z-b.position.z]}");print(r);ok('le bonhomme de neige de la cour éclate',r[0] is False and r[1]>10 and 'Pouf' in r[2],r);await p.screenshot(path='/tmp/b1.jpg',type='jpeg',quality=84)
        # le village
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.chemin.pret()&&__j.persos.dehors.g.position.x>2900}",timeout=90000,polling=300);await ev("()=>__j.avancer(20,.05)")
        r=await ev("()=>{const c={};for(const q of __j.chemin.village().cassables())c[q.nom]=(c[q.nom]||0)+1;return c}");print(r);ok('le village a des bonhommes, des boîtes, des bacs, des pancartes',all(r.get(k,0)>5 for k in('bonhomme','boite','bac','panneau')),r)
        i=2
        for nom in('bonhomme','boite','bac','panneau'):
            r=await ev("""nom=>{const V=__j.chemin.village(),L=V.cassables().filter(q=>q.nom===nom&&!q.casse);const x0=__j.chemin.X;let m=null;for(const q of L){for(let a=0;a<12&&!m;a++){const c=a*.5236,X=q.x-Math.sin(c)*7,Z=q.z-Math.cos(c)*7;let ok=true;for(let d=7;d>1.6&&ok;d-=.5)for(const l of[-.7,0,.7])if(!__j.chemin.permisAuto(x0+q.x-Math.sin(c)*d+Math.cos(c)*l,q.z-Math.cos(c)*d-Math.sin(c)*l))ok=false;if(ok)m={q,c,X,Z}}if(m)break}if(!m)return null;window.CIB=m.q;__j.char_.poser(x0+m.X,m.Z,m.c);return[x0+m.X,m.Z,m.c]}""",nom)
            if not r:ok(nom+' : trouvé un chemin',False);continue
            await ev("()=>{for(let i=0;i<30;i++)__j.avancer(1,.05)}");r2=await ev("()=>{const c0=__j.passants.cote,x=G.position.x,z=G.position.z;__j.touches.a=1;let g=0;while(!CIB.casse&&g++<70)__j.avancer(1,.04);__j.avancer(5,.04);__j.montrer();__j.touches.a=0;return[CIB.casse,g,__j.debris.nombre(),__j.char_.vitesse(),__j.passants.cote-c0,document.getElementById('toast').textContent,Math.hypot(G.position.x-x,G.position.z-z)]}");print(nom,r2);ok(nom+' : ça revole, pis le char continue',r2[0] and r2[2]>0 and r2[3]>2,r2);await p.screenshot(path=f'/tmp/b{i}.jpg',type='jpeg',quality=84);i+=1
        # les pompes
        r=await ev("()=>{const V=__j.chemin.village(),l=__j.chemin.lots?0:0;const x0=__j.chemin.X;const s=(__j.chemin.lots2?.()||[]).find(q=>q.pompes);return s?[s.pompes,s.x,s.z,s.t]:null}")
        r=await ev("()=>{const P=__j.chemin.station?.();if(!P)return null;const[a,b]=P.pompes[0],x0=__j.chemin.X;return[P.pompes,__j.chemin.permisAuto(x0+a,b),__j.chemin.permis(x0+a,b),x0]}");print(r);ok('les pompes sont solides, en char pis à pied',r and not r[1] and not r[2],r)
        if r:
            r2=await ev("""P=>{const[a,b]=P,x0=__j.chemin.X;let best=null;for(let k=0;k<12&&!best;k++){const c=k*.5236;let ok=true;for(let d=7;d>2.6;d-=.5)for(const l of[-.7,0,.7])if(!__j.chemin.permisAuto(x0+a-Math.sin(c)*d+Math.cos(c)*l,b-Math.cos(c)*d-Math.sin(c)*l))ok=false;if(ok)best=c}if(best===null)return'pas de chemin';__j.char_.poser(x0+a-Math.sin(best)*7,b-Math.cos(best)*7,best);__j.avancer(20,.05);__j.touches.a=1;let m=9;for(let i=0;i<70;i++){__j.avancer(1,.04);m=Math.min(m,Math.hypot(G.position.x-x0-a,G.position.z-b))}__j.touches.a=0;__j.montrer();return m}""",r[0][0]);print('distance min du char à la pompe',r2);ok('le char arrête sur la pompe',isinstance(r2,(int,float)) and r2>1.2,r2);await p.screenshot(path='/tmp/b6.jpg',type='jpeg',quality=84)
        # la cote remonte toute seule
        r=await ev("()=>{const P=__j.passants;P.mal(60,'essai');const a=P.cote;window.VIT=15;for(let i=0;i<400;i++)P.maj(.1,true);delete window.VIT;const b=P.cote;document.getElementById('citoyen').click();return[a,b,document.getElementById('cotex').hidden,document.getElementById('cotex').textContent.length]}");ok('la cote remonte en roulant, pis elle s’explique',r[1]>r[0]+3 and not r[2] and r[3]>100,r);await ev("()=>document.getElementById('citoyen').click()")
        # hors saison : pas de Noël
        await p.goto('http://127.0.0.1:8874/jeu-essai/index.html?date=2027-02-10',wait_until='domcontentloaded');await p.wait_for_function('!!window.__j && __j.items.dehors.length>5',timeout=90000);await ev("()=>{__j.R.setAnimationLoop(null);return __j.allerRoute('route')}");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.chemin.pret()}",timeout=90000,polling=300)
        r=await ev("()=>{const m=__j.chemin.village().parModele();return Object.keys(m)}");ok('le 10 février : pus rien de Noël au village',not any(k in r for k in('guirc','guirb','guirf','sapinlum','renne','couronne')) and 'bonhomme' in r,r)
        ok('aucune erreur',not err,err[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
