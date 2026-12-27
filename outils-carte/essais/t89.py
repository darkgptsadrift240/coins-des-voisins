exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# les commerces : tous bâtis, bien remplis, la lumière revient comme avant en sortant, pas d’erreur ; l’eau compile
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');QU=int(next((a[1:] for a in sys.argv if a[0]=='q' and a[1:].isdigit()),'0'))
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8855+QU,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{QU},n:{QU}}}))",larg=640,haut=400);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:500]) if (m.type=='error' or m.type=='warning' and 'GL Driver' not in m.text and 'swiftshader' not in m.text.lower()) and '404' not in m.text and 'Failed to load' not in m.text else None)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1);window.SC=()=>{let s=__j.persos.dehors.g.parent;while(s.parent)s=s.parent;return s};window.LUM=()=>{const s=SC(),o=s.userData.soleil;let h=null;s.traverse(n=>{if(n.isHemisphereLight&&!h)h=n});/* la météo fait bouger le soleil un peu tout le temps : on l’arrondit */return[o.intensity>.8?'dehors':'dedans:'+o.intensity.toFixed(2),o.color.getHexString(),s.environment?.uuid,h.intensity.toFixed(2)].join()}}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        A=await ev("()=>LUM()");mal=[];vus={}
        async def attendre(c):await p.wait_for_function("()=>{__j.avancer(1,.05);return "+c+"}",polling=60,timeout=60000)
        for id in await ev("()=>__j.salles.ids"):
            await ev("id=>{const g=__j.persos.dehors.g.position;window.R0={x:g.x,z:g.z,cap:0};__j.salles.entrer(id,R0)}",id)
            await attendre("__j.salles.actif()&&__j.salles.salle()?.id==='"+id+"'");await ev("()=>__j.avancer(6,.05)")
            r=await ev("()=>{const G=__j.salles.salle().G;let n=0,t=0;G.traverse(o=>{if(o.isMesh){const k=(o.geometry.index||o.geometry.attributes.position).count/3*(o.isInstancedMesh?o.count:1);t+=k;if(/^produits/.test(o.name))n+=o.count}});__j.montrer();__j.R.shadowMap.needsUpdate=true;__j.R.render(SC(),__j.cam);return[n,t|0,LUM()]}");vus[id]=r[:2]
            if r[2]==A:mal.append(id+' lumière pareille')
            await ev("()=>{__j.salles.quitter();__j.voyager(R0.x,R0.z,0);__j.avancer(4,.05)}");l=await ev("()=>LUM()")
            if l!=A:mal.append(id+' '+l+' ≠ '+A)
        print(vus);ok('les 12 commerces se bâtissent',len(vus)>=12,len(vus));ok('la lumière revient en sortant',not mal,mal);ok('les tablettes sont pleines',all(vus[k][0]>200 for k in('epicerie','pharmacie','quincaillerie')),vus);ok('rien de trop lourd',max(v[1] for v in vus.values())<450000,max(v[1] for v in vus.values()))
        await ev("()=>{window.__d=0;__j.depan.entrer(R0).then(()=>window.__d=1)}");await attendre("window.__d&&__j.depan.actif()");r=await ev("()=>{let n=0;SC().traverse(o=>{if(o.name==='depanneur')o.traverse(q=>{if(/^produits/.test(q.name))n+=q.count})});__j.montrer();__j.R.render(SC(),__j.cam);return[n,LUM()]}");ok('le dépanneur est plein',r[0]>300 and r[1]!=A,r)
        await ev("()=>{__j.voyager(R0.x,R0.z,0);__j.avancer(6,.05)}");l=await ev("()=>LUM()");ok('dehors, la lumière est revenue',l==A,[l,A]);ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
