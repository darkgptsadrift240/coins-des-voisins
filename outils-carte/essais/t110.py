# les salles : on entre par la vraie porte, le dehors se voit par les vitrines, on se rend au comptoir, personne passe au travers des meubles
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
SA=sys.argv[1] if len(sys.argv)>1 else '2';TEL='tel' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,9211+int(SA)+(5 if TEL else 0),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:3,n:3}}))",larg=390 if TEL else 1000,haut=780 if TEL else 600);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:200]) if (m.type=='error' or m.text.startswith(('regard','salle','place'))) and '404' not in m.text and 'Failed to load' not in m.text else None)
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);window.__f=0;J.allerRoute('route').then(()=>window.__f=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__f}",polling=300,timeout=240000)
        for _ in range(5):await p.wait_for_timeout(300);await ev("()=>__j.avancer(3,.05)")
        for id_ in ('mairie','poste','resto','casse','sousmarin','pharmacie','epicerie','quincaillerie','moto','salon','caserne','eglise'):
            r=await ev("async id=>{const J=__j,q=J.chemin.portes().find(q=>q.lot?.sorte===id);if(!q)return null;J.voyager(J.chemin.X+q.x,q.z,q.lot.t+Math.PI);J.avancer(3,.05);window.__ok=0;const pr=J.R.info.programs.length;J.salles.entrer(id,{x:J.chemin.X+q.x,z:q.z,cap:q.lot.t}).then(()=>window.__ok=1);return pr}",id_)
            if r is None:ok(id_+' : une porte',False);continue
            await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=150,timeout=120000);await p.wait_for_timeout(500);await ev("()=>__j.avancer(3,.05)")
            r=await ev("""()=>{const J=__j,S=J.salles.salle(),{W,D}=S.d,O=S.obst,X0=J.salles.X0,p=J.persos.dehors.g.position,px=p.x-X0,pz=p.z-S.Z0,lib=(x,z,r)=>Math.abs(x)<W-r&&Math.abs(z)<D-r&&!O.some(o=>x>o[0]-r&&x<o[1]+r&&z>o[2]-r&&z<o[3]+r);
 /* où on peut se rendre, de la porte */const c=.25,K=(x,z)=>Math.round(x/c)+','+Math.round(z/c),V=new Set([K(px,pz)]),F=[[px,pz]];while(F.length){const[x,z]=F.pop();for(const[a,b]of[[c,0],[-c,0],[0,c],[0,-c]]){const k=K(x+a,z+b);if(V.has(k)||!lib(x+a,z+b,.28))continue;V.add(k);F.push([x+a,z+b])}}
 const go=S.gens.filter(o=>o.q.role==='caisse'||o.q.role==='mairesse'||o.q.role==='chef').map(o=>{let m=9;for(const k of V){const[a,b]=k.split(',').map(v=>v*c);m=Math.min(m,Math.hypot(a-o.q.x,b-o.q.z))}return[o.q.nom,+m.toFixed(2),o.q.portee||2.5]});
 /* le chemin de ceux qui se promènent */const mal=[];for(const o of S.gens){const P=o.q.pts;if(!P)continue;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];for(let u=0;u<=1;u+=.04){const x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;if(!lib(x,z,.05)){mal.push([o.q.n,i,+x.toFixed(1),+z.toFixed(1)]);break}}}}
 let vit=0;S.G.traverse(o=>{if(o.material?.name==='regard')vit++});return{dep:lib(px,pz,.2),n:V.size,go,mal,vit}}""")
            ok(id_+' : on circule jusqu’au comptoir',r['dep'] and r['n']>60 and all(g[1]<=g[2]+.35 for g in r['go']),r);ok(id_+' : personne au travers des meubles',not r['mal'],r['mal']);ok(id_+' : la vitre est là',r['vit']>=1,r['vit'])
            await ev("()=>{window.__s=0;const J=__j,S=J.salles.salle(),L=J.salles.actions(J.salles.X0-7000+S.px,S.Z0+S.d.D-.6);const a=L.find(a=>/Sortir/.test(a[0]));a[1]();}");await p.wait_for_function("()=>{__j.avancer(1,.05);return !__j.salles.actif()}",polling=150,timeout=60000);await p.wait_for_timeout(350)
        ok('aucune erreur',not err,err[:4]);await b.close()
asyncio.run(main())
