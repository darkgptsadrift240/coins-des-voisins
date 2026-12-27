exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8957);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:print('C',m.text[:200],flush=True) if m.type in('error','warning') and 'GL Driver' not in m.text and 'GPU stall' not in m.text else None)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);window.vraiHasard=Math.random}")
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        await p.wait_for_function("()=>{__j.avancer(3,.05);if(__j.circ.tous.length<4)__j.circ.naitre({min:40,max:240});return __j.circ.tous.length>=4}",polling=250,timeout=90000)
        e=await ev("()=>__j.circ.etat()");print(e);ok('la circulation arrive',len(e)>=4,e)
        # il roulent : 60 s de jeu
        r=await ev("""()=>{const J=__j,D=new Map(),hors=[],trop=[];let col=0;for(let i=0;i<1200;i++){J.circ.maj(.05,true);for(const o of J.circ.tous){const a=D.get(o)||{x:o.x,z:o.z,d:0,cap:o.cap};const d=Math.hypot(o.x-a.x,o.z-a.z);a.d+=d;if(d>1.6)trop.push([o.V.nom,d]);a.x=o.x;a.z=o.z;const w=J.chemin.proche?.(o.x,o.z,40);if(w&&w.d>1.4)hors.push([o.V.nom,+o.x.toFixed(1),+o.z.toFixed(1),+w.d.toFixed(1)]);D.set(o,a)}const T=J.circ.tous;for(let a=0;a<T.length;a++)for(let b=a+1;b<T.length;b++)if(Math.hypot(T[a].x-T[b].x,T[a].z-T[b].z)<1.7)col++}return{d:[...D].map(([o,a])=>[o.V.nom,Math.round(a.d)]),hors:hors.length,h:hors.slice(0,8),trop:trop.length,t:trop.slice(0,4),col}}""")
        print(r);ok('ils roulent pour vrai',sum(1 for q in r['d'] if q[1]>40)>=3,r);ok('ils restent dans la rue',r['hors']<30,r);ok('pas de téléportation',r['trop']==0,r);ok('pas un dans l’autre',r['col']==0,r['col'])
        # un de chaque sorte, vu de proche
        import json
        noms=sys.argv[1].split(',') if len(sys.argv)>1 else ['voirie','vidanges','autobus','police']
        for n in noms:
            await ev("()=>__j.circ.vider()")
            await ev("(n)=>__j.circ.naitre({min:20,max:120,nom:n})",n)
            s=await ev("()=>{for(let i=0;i<30;i++)__j.circ.maj(.05,true);const o=__j.circ.tous[0];return o?[o.x,o.z,o.cap,o.V.L,o.vit]:null}");print(n,s)
            if not s: ok(n,False);continue
            import math
            x,z,c,L=s[:4];fx,fz=math.sin(c),math.cos(c);lx,lz=math.cos(c),-math.sin(c);X=7000+x
            await vue(p,[X+fx*(L*.9+3)+lx*4.2,2.3,z+fz*(L*.9+3)+lz*4.2],[X,1.3,z],f'/tmp/c_{n}.jpg')
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
