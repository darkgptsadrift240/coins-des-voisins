exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json
# les quatre saisons : mêmes maisons, mêmes portes, mêmes options ; pis chacune sa logique
async def main():
    async with async_playwright() as pw:
        R=[]
        for s in range(4):
            b,p=await ouvrir(pw,8980+s,prep=f"localStorage.setItem('chezmoi_saison','{s}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau')");ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]));p.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text else None)
            await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
            await ev("()=>{__j.voyager(__j.chemin.X+515,-2935,0);for(let i=0;i<6;i++)__j.avancer(20,.05)}");await p.wait_for_timeout(1500);await ev("()=>{for(let i=0;i<6;i++)__j.avancer(20,.05)}")
            r=await ev("""async()=>{const J=__j,V=await import(new URL('vehicules.js',location.href).href);const L=J.chemin.lots().map(l=>[l.sorte,+l.x.toFixed(1),+l.z.toFixed(1),+(l.w||0).toFixed(1),+(l.d||0).toFixed(1),l.an||0,+(l.h||0).toFixed(2),+(l.toit||0).toFixed(2),+(l.pe||0).toFixed(2)]);
              const noms=new Set();for(let q=0;q<40;q++){J.circ.maj(.5,true);for(const o of J.circ.tous)noms.add(o.V.nom)}
              let sc=J.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const vis=[];sc.traverseVisible(o=>{if(o.name)vis.push(o.name)});
              const bout=[...document.querySelectorAll('button')].map(b=>b.id).filter(Boolean).sort();
              return{L,noms:[...noms],bancs:vis.filter(n=>n==='sol-banc').length,portes:J.chemin.portes().map(p=>[+p.x.toFixed(1),+p.z.toFixed(1),p.l[0][0]]),bout,men:J.chemin.menes().etat().poissons,rec:J.R.info.render.triangles}}""");r['er']=er;R.append(r);await b.close()
        n=['hiver','printemps','été','automne']
        for i in(1,2,3):
            d=[(a,b) for a,b in zip(R[0]['L'],R[i]['L']) if a!=b];ok(f'{n[i]} : les mêmes {len(R[0]["L"])} bâtisses qu’en hiver',len(R[0]['L'])==len(R[i]['L']) and not d,(len(R[i]['L']),d[:3]))
            ok(f'{n[i]} : les mêmes portes ouvertes',R[0]['portes']==R[i]['portes'],[a for a in zip(R[0]['portes'],R[i]['portes']) if a[0]!=a[1]][:3])
            ok(f'{n[i]} : les mêmes boutons',R[0]['bout']==R[i]['bout'],(sorted(set(R[0]['bout'])^set(R[i]['bout']))))
            ok(f'{n[i]} : pas de charrue ni de banc de neige',not any('gratte' in x or 'charrue' in x or 'neige' in x for x in R[i]['noms']) and R[i]['bancs']==0,(R[i]['noms'],R[i]['bancs']))
        ok('hiver : les bancs de neige sont là, pas de ménés',R[0]['bancs']>0 and R[0]['men']==0,(R[0]['bancs'],R[0]['men']))
        for i in range(4):ok(f'{n[i]} : aucune erreur',not R[i]['er'],R[i]['er'][:3])
        print(sum(B),'/',len(B))
asyncio.run(main())
