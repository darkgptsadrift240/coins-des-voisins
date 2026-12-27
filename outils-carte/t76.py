exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import math
PH='img' in sys.argv
# le vieux stock : on en trouve au chemin, on ramasse, on dépose, ça paye, ça revient pas le même jour
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8977,larg=1100,haut=620);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.voyager(3,11.5,0);__j.ajouter('camion');window.G=__j.items.dehors.at(-1);G.position.set(6,0,11.5);__j.choisir(null)}");await p.wait_for_timeout(2500)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        await ev("()=>{if(__j.char_.actif())__j.char_.debarquer();__j.stock.vider()}")
        n=0;ou=None
        for x,z in((515,-2911),(-300,1600),(200,300),(-120,900),(420,-2400)):
            await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(4,.05)}",[x,z]);await p.wait_for_timeout(1800);await ev("()=>__j.avancer(30,.05)")
            q=await ev("()=>__j.stock.objets().map(o=>[o.n,+o.x.toFixed(1),+o.z.toFixed(1)])");print(x,z,len(q),q[:5]);n+=len(q)
            if len(q) and (not ou or len(q)>ou[0]): ou=(len(q),x,z)
        ok('y en a au chemin',n>=4,n)
        await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(4,.05)}",ou[1:]);await p.wait_for_timeout(1200);await ev("()=>__j.avancer(30,.05)")
        o=await ev("()=>{const o=__j.stock.objets()[0];return[o.n,o.x,o.z,o.id]}")
        if PH: await vue(p,[7000+o[1]+1.6,1.5,o[2]+1.8],[7000+o[1],.3,o[2]],'/tmp/st_sol.jpg')
        await ev("([x,z])=>{__j.persos.dehors.g.position.set(__j.chemin.X+x+1,0,z+.6);__j.avancer(6,.05)}",o[1:3]);a=await ev("()=>[...document.querySelectorAll('#vact button')].map(b=>b.textContent)");ok('le bouton paraît',any('Ramasser' in t for t in a),a)
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>b.textContent.includes('Ramasser')).click()");await ev("()=>__j.avancer(30,.05)");r=await ev("([id])=>[__j.stock.total(),__j.stock.objets().some(o=>o.id===id)]",[o[3]]);ok('ramassé, plus à terre',r==[1,False],r)
        # les commerces
        l=await ev("()=>{const l=__j.chemin.lots().find(l=>l.sorte==='garage');return[l.x,l.z,l.t,l.d]}");await ev("([x,z,t,d])=>{__j.voyager(__j.chemin.X+x+Math.sin(t)*(d/2+3),z+Math.cos(t)*(d/2+3),t);__j.avancer(8,.05)}",l);await p.wait_for_timeout(800);await ev("()=>__j.avancer(8,.05)");a=await ev("()=>[...document.querySelectorAll('#vact button')].map(b=>b.textContent)");print(a);ok('le garage donne son vieux stock',any('du commerce' in t for t in a),a)
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>b.textContent.includes('du commerce'))?.click()");await ev("()=>__j.avancer(20,.05)");a=await ev("()=>[__j.stock.total(),[...document.querySelectorAll('#vact button')].map(b=>b.textContent)]");ok('une fois par jour',a[0]==2 and not any('du commerce' in t for t in a[1]),a)
        # les deux dépôts
        P=await ev("()=>__j.stock.places()");ok('deux dépôts au GPS',len(P)==2 and all(math.isfinite(q['x']) for q in P),P)
        for i,q in enumerate(P):
            await ev("()=>{for(let i=0;i<3;i++)0}")
            if i: await ev("()=>{const c=JSON.parse(localStorage.getItem('chezmoi_stock'));}");
            await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(6,.05)}",[q['x'],q['z']]);await p.wait_for_timeout(2500);await ev("()=>__j.avancer(20,.05)")
            a=await ev("()=>[...document.querySelectorAll('#vact button')].map(b=>b.textContent)")
            if i==0:
                s0=await ev("()=>__j.bourse.solde()");ok('déposer',any('Tout déposer' in t for t in a),a);await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>b.textContent.includes('déposer')).click()");await ev("()=>__j.avancer(16,.05)")
                await p.wait_for_timeout(1600);await ev("()=>__j.avancer(10,.05)");t=await ev("()=>[__j.stock.total(),document.getElementById('cote')?.innerText||'',__j.bourse.solde()]");print(s0,t);ok('vidé',t[0]==0,t)
            else: ok('rien à déposer : pas de bouton',not any('déposer' in t for t in a),a)
            if PH:
                import json
                await ev("""([i])=>{const J=__j,q=J.stock.places()[i];window.M=[];}""",[i])
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B))
        if PH:
            # les cinq modèles, de proche
            await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(4,.05)}",[P[0]['x'],P[0]['z']]);X=7000+P[0]['x'];z=P[0]['z'];g=await ev("()=>{const p=__j.persos.dehors.g.position;const L=['fer','huile','batterie','recyclage','pneus'].map((n,i)=>{const m=__j.stock.modele(n);m.position.set(p.x-2.4+i*1.2,0,p.z);__j.persos.dehors.g.parent.add(m);return n});__j.persos.dehors.g.visible=false;return[p.x,p.z]}");await vue(p,[g[0],1.5,g[1]+3.6],[g[0],.25,g[1]],'/tmp/st_mod.jpg')
        await b.close()
asyncio.run(main())
