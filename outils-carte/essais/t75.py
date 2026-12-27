exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# une urgence derrière du trafic : le monde se tasse, elle passe vite, personne dans personne, pis le trafic repart
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8976);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        await ev("()=>__j.circ.preparer()")
        await ev("""()=>{window.urg=async(a,c,nom,autos)=>{const J=__j,C=J.circ,M=await import(new URL('vehicules.js',location.href).href);C.vider();J.voyager(J.chemin.X+a[0],a[1],0);const q=C.trajet(a[0],a[1],c[0],c[1]);if(!q)return 0;
          const mk=async(n,i,plus,inv)=>{const V=await M.vehicule(n,{});let t=q.map(e=>[...e]);if(inv)t=t.reverse();t=t.slice(i);return C.envoyer(V,t,{special:true,...plus})};
          const A=[];for(let i=0;i<autos.length;i++){const o=await mk(autos[i],12+i*7,{auto:true},false);o.vit=5;A.push(o)}for(const i of[4,14]){const o=await mk('hayon',Math.max(0,q.length-60+i),{auto:true},true);o.vit=5;A.push(o)}
          const V=await M.vehicule(nom,{});V.feux(true);const E=C.envoyer(V,q.map(e=>[...e]),{gyroAuto:true,special:true});
          const box=(o,M)=>{const s=Math.sin(o.cap),c=Math.cos(o.cap),w=o.V.l/2-M,l=o.V.L/2-M;return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[o.x+c*w*a+s*l*b,o.z-s*w*a+c*l*b])},sep=(A,B)=>{for(const[P,Q]of[[A,B],[B,A]])for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],nx=b[1]-a[1],nz=a[0]-b[0];let m=1e9,M=-1e9,m2=1e9,M2=-1e9;for(const v of P){const d=v[0]*nx+v[1]*nz;m=Math.min(m,d);M=Math.max(M,d)}for(const v of Q){const d=v[0]*nx+v[1]*nz;m2=Math.min(m2,d);M2=Math.max(M2,d)}if(M<m2||M2<m)return true}return false};
          let d=0,t=0,ded=0,arr=0,qui=[],x=E.x,z=E.z,pires=99;const D=(q.length-3)*4,dep=new Set();for(let i=0;i<2400&&E.q.length-E.u>5;i++){C.maj(.05,true);t+=.05;d+=Math.hypot(E.x-x,E.z-z);x=E.x;z=E.z;const fin=E.q.length-E.u<9;if(t>3&&!fin&&E.vit<.5)arr+=.05;if(t>4&&!fin)pires=Math.min(pires,E.vit);for(const o of C.tous){if(o===E)continue;if(!sep(box(E,.10),box(o,.10))){ded++;qui.push([o.V.nom,+t.toFixed(1),+E.dec.toFixed(1),+o.dec.toFixed(1),+o.vit.toFixed(1)])}if((o.x-E.x)*Math.sin(E.cap)+(o.z-E.z)*Math.cos(E.cap)<-6&&A.includes(o))dep.add(o)}}
          const t1=t;let rep=0;for(let i=0;i<160;i++)C.maj(.05,true);rep=A.filter(o=>C.tous.includes(o)&&(o.vit>1.5||o.u>o.q.length-4)).length;return{moy:+(d/t1).toFixed(1),d:Math.round(d),t:+t1.toFixed(1),arr:+arr.toFixed(1),pires:+pires.toFixed(1),ded,qui:qui.slice(0,4),dep:dep.size,n:A.length,rep,dec:A.map(o=>+o.dec.toFixed(1))}}}""")
        for k,(a,c,nom,autos) in enumerate((((463,-3030),(300,-2300),'pompier',['berline','hayon','autobus']),((757,-3230),(300,-2300),'ambulance',['vus','berline','pickup']),((300,-2300),(757,-3230),'police',['vidanges','hayon','berline']))):
            r=await ev("([a,c,n,l])=>urg(a,c,n,l)",[a,c,nom,autos]);print(nom,r,flush=True)
            if not r:ok('chemin',False);continue
            ok(nom+' : touche personne',r['ded']==0,r);ok(nom+' : jamais pogné',r['arr']<1.5,r);ok(nom+' : passe vite (moy > 8)',r['moy']>8,r);ok(nom+' : il en dépasse',r['dep']>=2,r);ok(nom+' : le trafic repart après',r['rep']>=2,r)
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
