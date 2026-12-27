exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import math
PH='img' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8960,larg=1000,haut=560);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:print('C',m.text[:300],flush=True) if m.type in('error','warning') and 'GL Driver' not in m.text and 'GPU stall' not in m.text else None)
        await ev("()=>{__j.voyager(3,11.5,0);__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);G.position.set(6,0,11.5);__j.choisir(null)}");await p.wait_for_timeout(3500)
        await ev("()=>{__j.char_.prendre(G);__j.avancer(2,.03)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        l=await ev("()=>{const l=__j.chemin.lots().find(l=>l.style==='express');window.LS=l;return{x:l.x,z:l.z,t:l.t,d:l.d,p:l.pompes,zp:l.zPompe}}");X=lambda u,v:(7000+l['x']+u*math.cos(l['t'])+v*math.sin(l['t']),l['z']-u*math.sin(l['t'])+v*math.cos(l['t']))
        f=l['d']/2
        # doucement : rien ne se passe
        x,z=X(9.5,f+l['zp']);await ev("([x,z,c])=>{__j.char_.placer(x,z,c);__j.avancer(10,.05)}",[x,z,l['t']-math.pi/2]);await p.wait_for_timeout(2500);await ev("()=>__j.avancer(10,.05)")
        await ev("([x,z,c])=>{__j.char_.placer(x,z,c);__j.touches.a=1;for(let i=0;i<14;i++)__j.avancer(1,.03);__j.touches.a=0;for(let i=0;i<30;i++)__j.avancer(1,.03)}",[*X(5.6,f+l['zp']),l['t']-math.pi/2]);ok('un p’tit coup : pas de feu',await ev("()=>__j.pompiers.etat===null"))
        # vite
        s0=await ev("()=>__j.bourse.solde()")
        r=await ev("""([x,z,c])=>{const J=__j;J.char_.placer(x,z,c);J.touches.a=1;let m=0;for(let i=0;i<160&&!J.pompiers.etat;i++){J.avancer(1,.03);m=Math.max(m,J.char_.vitesse())}J.touches.a=0;const p=J.persos.dehors.g.position;return[J.pompiers.etat,m,p.x,p.z]}""",[*X(26,f+l['zp']),l['t']-math.pi/2]);print(r);ok('à fond dans la pompe : le feu pogne',r[0] is not None,r)
        P=l['p'][0]
        async def photo(n,u=9,v=10,h=3,cible=None):
            if PH: c=cible or [7000+P[0],1.6,P[1]];q=X(u,f+l['zp']+v);await vue(p,[q[0],h,q[1]],c,f'/tmp/f_{n}.jpg')
        await ev("()=>{__j.touches.r=1;for(let i=0;i<50;i++)__j.avancer(1,.04);__j.touches.r=0;__j.avancer(10,.04)}");await photo('feu')
        await p.wait_for_function("()=>{__j.avancer(4,.05);return __j.pompiers.equipe}",polling=200,timeout=60000)
        vu=[];d=[]
        for i in range(2600):
            e=await ev("()=>{__j.avancer(4,.05);const E=__j.pompiers.etat,o=__j.pompiers.equipe?.o;return[E?.ph||'fini',E?.f||0,E?.t||0,o?+o.x.toFixed(1):0,o?+o.z.toFixed(1):0,o?+(o.reste??-1).toFixed(1):0]}")
            if not vu or vu[-1]!=e[0]:
                vu.append(e[0]);print([v if isinstance(v,str) else round(v,1) for v in e],flush=True)
                if e[0]=='route':await photo('route',14,8,3)
                if e[0]=='combat':
                    await ev("()=>__j.avancer(60,.05)");await photo('combat',10,9,2.6);o=await ev("()=>{const L=__j.pompiers.equipe.L[1];return[L.x,L.z]}");await photo('combat2',4,12,1.8,[7000+o[0],1.2,o[1]])
                if e[0]=='lecon':await ev("()=>__j.avancer(50,.05)");await photo('lecon',8,8,2.4)
            if e[0]=='fini':break
        ok('toute l’histoire se déroule',vu[-1]=='fini' and 'combat' in vu and 'lecon' in vu and 'retour' in vu,vu)
        ok('ça coûte la pompe',await ev("()=>__j.bourse.solde()")<=s0)
        # à la caserne
        c=await ev("()=>{const l=__j.chemin.lots().find(l=>l.sorte==='caserne');return[l.x,l.z,l.t,l.d]}");Y=lambda u,v:(7000+c[0]+u*math.cos(c[2])+v*math.sin(c[2]),c[1]-u*math.sin(c[2])+v*math.cos(c[2]))
        await ev("()=>{if(__j.char_.actif())__j.char_.debarquer()}");await ev("([x,z,t])=>{__j.voyager(x,z,t);__j.avancer(10,.05)}",[*Y(2,c[3]/2+14),c[2]+math.pi]);await p.wait_for_timeout(2500);await ev("()=>__j.avancer(30,.05)")
        e=await ev("()=>[__j.pompiers.equipe.L.map(p=>p.ici),__j.circ.tous.filter(o=>o.e==='gare').length]");ok('à la caserne : l’équipe pis les deux camions',all(e[0]) and e[1]==2,e)
        if PH: await vue(p,[Y(6,c[3]/2+20)[0],3,Y(6,c[3]/2+20)[1]],[Y(1,c[3]/2)[0],2.4,Y(1,c[3]/2)[1]],'/tmp/f_caserne.jpg')
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
