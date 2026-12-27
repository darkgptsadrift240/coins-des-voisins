exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# personne passe au travers : le trafic pis le camion de pompiers
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8966);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        X=await ev("()=>__j.chemin.X")
        await ev("""()=>{window.DED=[];window.T0=0;window.sim=(n,h=.05)=>{const J=__j,box=(o,M)=>{const s=Math.sin(o.cap),c=Math.cos(o.cap),w=o.V.l/2-M,l=o.V.L/2-M;return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[o.x+c*w*a+s*l*b,o.z-s*w*a+c*l*b])},sep=(A,B)=>{for(const P of[A,B])for(let i=0;i<4;i++){const[a,b]=P[i],[c,d]=P[(i+1)%4],nx=b-d,nz=c-a;let m1=1e9,M1=-1e9,m2=1e9,M2=-1e9;for(const[x,z]of A){const q=x*nx+z*nz;m1=Math.min(m1,q);M1=Math.max(M1,q)}for(const[x,z]of B){const q=x*nx+z*nz;m2=Math.min(m2,q);M2=Math.max(M2,q)}if(M1<m2||M2<m1)return true}return false};
          for(let i=0;i<n;i++){J.circ.maj(h,true);T0+=h;const L=J.circ.tous;for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){const A=L[a],B=L[b];if(Math.hypot(A.x-B.x,A.z-B.z)>14)continue;if(A.gere&&B.gere)continue;if(!sep(box(A,.16),box(B,.16)))DED.push([+T0.toFixed(1),A.V.nom,B.V.nom,+A.vit.toFixed(1),+B.vit.toFixed(1),+A.x.toFixed(0),+A.z.toFixed(0),A.gyroAuto?1:0])}}}}""")
        # le trafic autour du village, vite et serré
        for (x,z) in((515,-2911),(374,-2755),(600,-3080)):
            await ev("([x,z,X])=>__j.voyager(X+x,z,0)",[x,z,X])
            for _ in range(14):
                await ev("()=>sim(180)");await p.wait_for_timeout(120)
            r=await ev("()=>{const n=DED.length,q=DED.slice(0,4);const m=__j.circ.tous.length;return[n,m,q]}");ok(f'trafic à {x},{z} : personne dans l’autre',r[0]==0,r);await ev("()=>{DED.length=0}")
        # une urgence traverse le village entre les chars
        for k,(a,c) in enumerate((((463,-3030),(757,-3230)),((757,-3230),(463,-3030)),((463,-3030),(300,-2300)))):
            await ev("([x,z,X])=>__j.voyager(X+x,z,0)",[515,-2911,X])
            r=await ev("""async([a,c])=>{const J=__j,V=await (await import(new URL('vehicules.js',location.href).href)).vehicule('pompier');V.feux(true);const q=J.circ.trajet(a[0],a[1],c[0],c[1]);if(!q)return 0;const o=J.circ.envoyer(V,q,{gyroAuto:true,special:true});window.PO=o;return q.length}""",[a,c])
            for _ in range(16):await ev("()=>sim(60)");await p.wait_for_timeout(100)
            r2=await ev("()=>{const u=PO.u,n=PO.q.length;const d=DED.slice(0,5),k=DED.length;DED.length=0;if(__j.circ.tous.includes(PO))__j.circ.enlever(PO);return[k,d,+u.toFixed(0),n]}");ok(f'pompiers {k+1} : passe pas au travers',r and r2[0]==0,[r,r2])
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
