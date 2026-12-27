exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# jaser dans les commerces, pis le service à l'auto pour vrai
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');IMG='img' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8946,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=1280 if IMG else 640,haut=720 if IMG else 400);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:500]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text else None)
        async def photo(n):
            if not IMG:return
            await ev("()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.montrer();__j.R.shadowMap.needsUpdate=true;__j.R.render(sc,__j.cam);__j.R.render(sc,__j.cam)}");await p.wait_for_timeout(300);await p.screenshot(path=f'/tmp/ul_ja_{n}_{SA}.jpg',type='jpeg',quality=92)
        async def attendre(c,t=90000):await p.wait_for_function("()=>{__j.avancer(1,.05);return "+c+"}",polling=120,timeout=t)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await attendre("window.__ok",240000)
        await ev("()=>__j.bourse.gagner(120)");mal=[]
        for id_,qui in(('pharmacie','pharmacienne'),('epicerie','Francine'),('sousmarin','Kevin'),('resto','Ginette'),('casse','Lulu'),('quincaillerie','Marcel'),('moto','Steeve'),('poste','Monique'),('salon','Josiane'),('mairie','mairesse'),('caserne','chef'),('eglise','curé')):
            await ev("id=>{const p=__j.persos.dehors.g.position;window.__ok=0;__j.salles.entrer(id,{x:p.x,z:p.z,cap:0}).then(()=>window.__ok=1)}",id_);await attendre("window.__ok");await p.wait_for_timeout(1100);await ev("()=>__j.avancer(4,.05)");r=await ev("()=>[__j.jase.ouvert(),document.querySelector('#dialogue_ b').textContent,__j.jase.texte(),__j.jase.choix()]")
            if not r[0] or qui not in r[1] or len(r[3])<3:mal.append([id_,r])
            if id_=='pharmacie':
                await photo('pharmacie');await p.keyboard.press('1');r=await ev("()=>[__j.jase.ou(),__j.jase.texte()]");ok('la touche 1 répond (le rhume)',r[0]=='rhume',r);await ev("()=>__j.jase.choisir(0)");await ev("()=>__j.jase.choisir(0)");r=await ev("()=>[__j.jase.ou(),__j.salles.panier()]");ok('le sirop est dans le panier',r[1]==['sirop'],r)
                await ev("()=>__j.jase.choisir(0)");r=await ev("()=>[__j.salles.panier(),__j.jase.ouvert(),document.getElementById('toast')?.textContent]");ok('payer dans la conversation vide le panier',r[0]==[] ,r)
            if id_=='sousmarin':
                for i in(1,2,0,0,0):await ev("i=>__j.jase.choisir(i)",i)
                r=await ev("()=>[__j.jase.ou(),__j.salles.panier()]");ok('un douze pouces tout garni en trio : trois affaires',r[1]==['sm12','liq2','biscuit'],r)
            if id_=='epicerie':await photo('epicerie')
            await ev("()=>{__j.jase.fermer(true);__j.salles.quitter();__j.avancer(2,.05)}")
        ok('douze commerces : chacun jase avec des choix',not mal,mal[:2])
        # le service à l'auto
        l=await ev("()=>{const l=__j.chemin.lots().find(l=>l.sorte==='casse');return{x:l.x,z:l.z,t:l.t,w:l.w,d:l.d}}")
        await ev("""l=>{const X=__j.chemin.X,m=(u,v)=>{const s=Math.sin(l.t),c=Math.cos(l.t),a=u+l.w/2;return[X+l.x+a*c+v*s,l.z-a*s+v*c]};window.__m=m;const[x,z]=m(3.1,l.d/2+9);__j.voyager(x,z,l.t+Math.PI);__j.avancer(3,.05)}""",l);await p.wait_for_timeout(2500);await ev("()=>__j.avancer(6,.05)")
        r=await ev("""async l=>{__j.ajouter('auto');const g=__j.items.dehors.at(-1);__j.choisir(null);const[x,z]=__m(3.1,l.d/2+9);g.position.set(x,0,z);g.rotation.y=l.t+Math.PI;__j.char_.prendre(g);__j.voyager(x,z,l.t+Math.PI);__j.avancer(6,.05);return[g.userData.cle,!!__j.char_.actif(),__j.serv.etat()]}""",l);ok('dans mon char, dans la ruelle',r[1],r)
        await ev("l=>{const[x,z]=__m(3.0,l.d/2-4.2);__j.voyager(x,z,l.t+Math.PI);__j.avancer(6,.05)}",l);await attendre("__j.jase.ouvert()",20000);r=await ev("()=>[__j.jase.texte(),__j.serv.etat()]");ok('au micro, on me parle tout seul','grésillement' in r[0] and r[1]['zone']=='micro',r);await photo('micro')
        for i in(0,1,1,0,3,0):await ev("i=>__j.jase.choisir(i)",i)
        r=await ev("()=>[__j.jase.ou(),__j.serv.etat()]");ok('café, beigne et café glacé notés',len(r[1]['L'])==3,r)
        await ev("()=>__j.jase.choisir(4)");r=await ev("()=>__j.jase.texte()");ok('elle répète la commande et le total','13 points' in r,r);await ev("()=>__j.jase.choisir(0)")
        await ev("l=>{const[x,z]=__m(2.9,-l.d*.10);__j.voyager(x,z,l.t+Math.PI);__j.avancer(6,.05)}",l);await p.wait_for_timeout(2500);await attendre("__j.jase.ouvert()",20000);r=await ev("()=>[__j.jase.ou(),__j.serv.etat()]");ok('au guichet, Lulu m’attend',r[0]=='guichet' and r[1]['lulu'],r);await photo('guichet')
        s=await ev("()=>{__j.bourse.gagner(50);const a=__j.bourse.solde();__j.jase.choisir(1);return[a,__j.bourse.solde(),__j.jase.ou(),__j.serv.etat().sac]}");ok('payé avec pourboire, le sac est à moi',s[0]-s[1]==15 and s[2]=='donne' and len(s[3])==3,s)
        await ev("()=>__j.avancer(22,.05)");await photo('sac');await ev("()=>{__j.jase.choisir(0);__j.avancer(4,.05)}")
        # repartir et boire
        await ev("l=>{const[x,z]=__m(3.1,-l.d/2-26);__j.voyager(x,z,l.t+Math.PI);__j.avancer(30,.05)}",l);r=await ev("()=>{const a=__j.serv.actions(),n=__j.serv.sac()[0].n;a[0][1]();return[a.map(q=>q[0]),n,__j.serv.sac()[0].n]}");ok('en roulant, je prends une gorgée','gorgée' in r[0][0] and r[2]==r[1]-1,r)
        r=await ev("()=>{let i=0;while(__j.serv.sac().length&&i++<20)__j.serv.actions()[0][1]();return[__j.serv.sac().length,localStorage.getItem('chezmoi_sac')]}");ok('tout mangé, le sac est vide',r==[0,'[]'],r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
