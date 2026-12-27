exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# à pied dans la rue : les autos ralentissent, arrêtent, passent jamais au travers, pis repartent
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8974);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        await ev("()=>{if(__j.char_.actif())__j.char_.debarquer()}")
        await ev("""()=>{window.essai=async(cas,nom)=>{const J=__j,C=J.circ,X=J.chemin.X,P=J.persos.dehors.g.position;C.vider();let o=null;for(let q=0;q<12&&!o;q++){o=await C.naitre({min:40,max:140,nom});}if(!o)return{vide:1};
          for(let i=0;i<40;i++)C.maj(.05,true);/* 45 m en avant, sur sa voie */const D=cas==='surprise'?o.V.L/2+5:30,A=C.sur(o,D),B=C.sur(o,D+1),l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/l,nz=(B[0]-A[0])/l;
          const pos=u=>{P.x=X+A[0]+nx*u;P.z=A[1]+nz*u};let mn=99,v0=o.vit,arret=0,vmin=9,ded=0,t=0,vb=9;const pt=(u)=>{const dx=P.x-X-o.x,dz=P.z-o.z,s=Math.sin(o.cap),c=Math.cos(o.cap),la=Math.max(0,Math.abs(dx*c-dz*s)-o.V.l/2),lo=Math.max(0,Math.abs(dx*s+dz*c)-o.V.L/2);return Math.hypot(la,lo)};
          let u=cas==='traverse'?7:cas==='bord'?3.0:0;pos(u);for(let i=0;i<500;i++){t+=.05;if(cas==='traverse')u=Math.max(-7,u-1.4*.05);if((cas==='plante'||cas==='surprise')&&t>14)u=30;pos(u);C.maj(.05,true);const d=pt();mn=Math.min(mn,d);if(d<.02)ded++;if(t<14){vmin=Math.min(vmin,o.vit);if(o.vit===0)arret+=.05;if(d<4)vb=Math.min(vb,o.vit)}}
          return{v0:+v0.toFixed(1),mn:+mn.toFixed(2),arret:+arret.toFixed(1),vmin:+vmin.toFixed(1),ded,fin:+o.vit.toFixed(1),vb:+vb.toFixed(1)}}}""")
        for x,z in((515,-2911),(-300,1600)):
            await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(4,.05)}",[x,z]);await p.wait_for_timeout(1500);await ev("()=>__j.circ.preparer()")
            for cas,nom in(('plante','berline'),('traverse','berline'),('surprise','berline'),('bord','berline'),('plante','autobus')):
                await ev("([x,z])=>{__j.persos.dehors.g.position.set(__j.chemin.X+x,0,z)}",[x,z]);r=await ev("([c,n])=>essai(c,n)",[cas,nom]);print(x,cas,nom,r,flush=True)
                if r.get('vide'):ok('né',False,r);continue
                ok(cas+' '+nom+' : jamais au travers',r['ded']==0 and r['mn']>.25,r)
                if cas in('plante','surprise'):ok(cas+' '+nom+' : arrête pis repart',r['arret']>1 and r['fin']>1.5,r)
                if cas=='bord':ok('au bord : lève le pied mais passe',r['vb']>1.0,r)
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
