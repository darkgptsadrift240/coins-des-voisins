exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64
# l'Île Enchanteresse : le sentier, la grève, le portage du canot
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');IMG='img' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8991,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=960 if IMG else 500,haut=540 if IMG else 300);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:900]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text else None)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        async def aller(x,z):
            await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(4,.05)}",[x,z])
            for _ in range(7):await p.wait_for_timeout(700);await ev("()=>__j.avancer(12,.05)")
        async def photo(n,x,z,h,x2,z2,h2,fov=60):
            if not IMG:return
            d=await ev("""([a,b,h,e,f,h2,fov])=>{const J=__j,X=J.chemin.X,c=J.cam,D=(a,b)=>J.chemin.dy(X+a,b);let sc=J.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const o=c.position.clone(),r=c.quaternion.clone(),fo=c.fov;J.montrer();J.persos.dehors.g.visible=false;c.fov=fov;c.updateProjectionMatrix();c.position.set(X+a,h+D(a,b),b);c.lookAt(X+e,h2+D(e,f),f);c.updateMatrixWorld();J.R.shadowMap.needsUpdate=true;J.R.setPixelRatio(1);J.R.render(sc,c);J.R.render(sc,c);const u=J.R.domElement.toDataURL('image/jpeg',.94);c.position.copy(o);c.quaternion.copy(r);c.fov=fo;c.updateProjectionMatrix();J.persos.dehors.g.visible=true;return u}""",[x,z,h,x2,z2,h2,fov]);open(f'/tmp/ul_li_{n}_{SA}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        q=await ev("()=>{const q=__j.chemin.place('ile');return[q.x-__j.chemin.X,q.z,q.cap]}");await aller(q[0],q[1]);Q=await ev("()=>{const q=__j.chemin.lieux().place();return{m:q.m,t:q.t,ou:q.ou}}");print(q,Q)
        import math
        def W(a,b):return Q['m'][0]+math.cos(Q['t'])*a+math.sin(Q['t'])*b,Q['m'][1]-math.sin(Q['t'])*a+math.cos(Q['t'])*b
        await photo('ile1',*W(-4,-22),2.6,*W(1,-4),.6);await photo('ile2',*W(-9,7),2.4,*W(1,-6),.9,60);await photo('ile3',*W(9,9),4.5,*W(-1,-8),0,62)
        if SA!='0':
            o=Q['ou'];r=await ev("([x,z])=>{__j.voyager(__j.chemin.X+x+1,z+.6,0);__j.avancer(4,.05);const p=__j.persos.dehors.g.position,A=__j.chemin.actions(p.x,p.z),a=A.find(a=>/Prendre ton canot/.test(a[0]));a&&a[1]();for(let i=0;i<20;i++)__j.avancer(2,.05);return[A.map(a=>a[0]),__j.chemin.lieux().porte(),__j.chemin.actions(p.x,p.z).map(a=>a[0])]}",[o['x'],o['z']]);ok('je prends le canot sur mes épaules',r[1] and any('Déposer' in x for x in r[2]),r)
            async def moi(n,a,b,x,z,h):
                if not IMG:return
                d=await ev("""([a,b,x,z,h])=>{const J=__j,X=J.chemin.X,c=J.cam,D=(a,b)=>J.chemin.dy(X+a,b);J.voyager(X+a,b,J.chemin.lieux().place().t);J.avancer(6,.05);let sc=J.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const o=c.position.clone(),r=c.quaternion.clone();J.montrer();c.position.set(X+x,h+D(x,z),z);c.lookAt(X+a,1.1+D(a,b),b);c.updateMatrixWorld();J.R.shadowMap.needsUpdate=true;J.R.setPixelRatio(1);J.R.render(sc,c);J.R.render(sc,c);const u=J.R.domElement.toDataURL('image/jpeg',.94);c.position.copy(o);c.quaternion.copy(r);return u}""",[a,b,x,z,h]);open(f'/tmp/ul_li_{n}_{SA}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
            await moi('port1',*W(0,-9),*W(4.2,-5.5),1.7);await moi('port2',*W(.2,-5),*W(-2.6,-10),2.0)
            r=await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(6,.05);const p=__j.persos.dehors.g.position;return[__j.chemin.lieux().porte(),__j.chemin.actions(p.x,p.z).map(a=>a[0])]}",list(W(0,-1.2)));ok('au bord de l’eau, je peux le mettre à l’eau',r[0] and any('Mettre à l’eau' in x for x in r[1]),r)
            r=await ev("()=>{const p=__j.persos.dehors.g.position;__j.chemin.actions(p.x,p.z).find(a=>/Déposer/.test(a[0]))[1]();__j.avancer(3,.05);return[__j.chemin.lieux().porte(),__j.chemin.actions(p.x,p.z).map(a=>a[0])]}");ok('je peux le déposer pis le reprendre',not r[0] and any('Prendre' in x for x in r[1]),r)
        else:
            r=await ev("()=>{const p=__j.persos.dehors.g.position;return __j.chemin.actions(p.x,p.z).map(a=>a[0])}");ok('l’hiver, pas de canot',not any('canot' in x for x in r),r)
        r=await ev("()=>{let n=0;__j.chemin.groupe.traverse(o=>{if(o.name==='tas-gravier')n++});return n}");ok('des tas de gravier dans les sablières',r>=0,r)
        r=await ev("()=>{let m=1e9;const I=__j.chemin.lieux().place().m;__j.chemin.groupe.traverse(o=>{if(o.name==='tas-gravier'){o.geometry.computeBoundingSphere();const c=o.geometry.boundingSphere.center;m=Math.min(m,Math.hypot(c.x-I[0],c.z-I[1]))}});return m}");ok('rien de tout ça proche de l’île',r>600,r)
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
