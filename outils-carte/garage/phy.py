exec(open('/home/claude/drift/L.py').read())
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo,panda,coupe,camion').split(',');PISTE=sys.argv[2] if len(sys.argv)>2 else 'croix'
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,900,560);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        await ev("""()=>{window.robot=(n,dt,niv=.92)=>{const J=__j,T=J.pistes.T,k=J.touches;let out={maxd:0,vmax:0,nan:0,tours:0,t:0};for(let q=0;q<n;q++){const p=J.persos.dehors.g.position,x=p.x-J.pistes.X(),z=p.z,e=J.pistes.etat(),i=e.av,v=J.char_.vitesse(),la=Math.round(2+v*.22),j=(i+la)%T.n,tx=T.p[j].x+T.d[j].z*T.o[j],tz=T.p[j].z-T.d[j].x*T.o[j];let a=Math.atan2(tx-x,tz-z)-J.persos.dehors.cap-(window.der_||0);a=Math.atan2(Math.sin(a),Math.cos(a));let m=99;for(let s=1;s<24;s++){const w=T.vm[(i+s)%T.n]*niv;m=Math.min(m,Math.sqrt(w*w+2*(T.br||5)*.9*s*T.pas))}const cp=J.persos.dehors.cap,rt=window.cp_===undefined?0:Math.atan2(Math.sin(cp-window.cp_),Math.cos(cp-window.cp_))/dt;window.cp_=cp;const ld=Math.hypot(tx-x,tz-z),kd=2*Math.sin(a)/Math.max(2,ld)*v,er=kd-rt;k.a=v<m-.3?1:0;k.r=v>m+.3?1:0;k.g=er>.03?1:0;k.d=er<-.03?1:0;J.avancer(1,dt);const qq=T.proche(x,z);if(Math.abs(qq?.l||0)>6.2&&!out.ou)out.ou=[i,+v.toFixed(1),+(T.vm[i]).toFixed(1),+T.k[i].toFixed(3)];out.maxd=Math.max(out.maxd,Math.abs(qq?.l||0));out.vmax=Math.max(out.vmax,v);if(!Number.isFinite(p.x+v))out.nan++}k.a=k.r=k.g=k.d=0;out.s=J.pistes.etat().prog;out.mt=J.pistes.jeu?.mt;out.best=J.pistes.jeu?.best;out.der=J.pistes.jeu?.dernier;return out}}""")
        for c in QUI:
            await ev("async c=>{const j=__j;j.char_.actif()&&j.char_.debarquer();const g=j.creer?j.creer(c,3.9,7.7,{mode:'dehors'}):null;window.G_=g}",c) if False else None
            await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",c)
            await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("P=>{window.fini_=0;__j.allerCircuit(P,'essai').then(()=>window.fini_=1)}",PISTE) if True else None
            for _ in range(60):
                await p.wait_for_timeout(400);await ev(A,1)
                if await ev("()=>window.fini_"):break
            r=await ev("""()=>{const J=__j,k=J.touches,T=J.pistes.T;/* le bout le plus drette */let bi=0,bl=0;for(let i=0;i<T.n;i++){let l=0;while(l<T.n&&Math.abs(T.k[(i+l)%T.n])<.004)l++;if(l>bl){bl=l;bi=i}}const pl=i=>{const j=(i+T.n)%T.n;J.char_.poser?.(0);J.voyager(J.pistes.X()+T.p[j].x,T.p[j].z,Math.atan2(T.d[j].x,T.d[j].z))};pl(bi+2);J.avancer(10,.02);let t=0,t100=0,v=0,x0=null;k.a=1;while(t<14&&!t100){J.avancer(1,.02);t+=.02;v=J.char_.vitesse();if(v*6.2>=100)t100=t}k.a=0;let d=0,tf=0;if(t100){k.r=1;while(J.char_.vitesse()>.2&&tf<9){d+=J.char_.vitesse()*.02;J.avancer(1,.02);tf+=.02}k.r=0}return{bout:Math.round(bl*T.pas),t100:+t100.toFixed(2),v:+(v*6.2).toFixed(0),frein:+(d*6.2/3.6).toFixed(0),ph:J.char_.phys&&Object.fromEntries(Object.entries(J.char_.phys()).map(([a,b])=>[a,+b.toFixed(3)]))}}""");print(c,r)
            await ev("()=>{const J=__j,T=J.pistes.T,i=6;J.voyager(J.pistes.X()+T.p[i].x,T.p[i].z,Math.atan2(T.d[i].x,T.d[i].z));J.avancer(4,.02)}")
            for niv in (.85,.95):
              await ev("()=>{const J=__j,T=J.pistes.T,i=6;J.voyager(J.pistes.X()+T.p[i].x,T.p[i].z,Math.atan2(T.d[i].x,T.d[i].z));J.avancer(4,.02)}");q=[]
              for _ in range(9): q.append(await ev("n=>robot(300,.033,n)",niv))
              print(niv,'   ',[(round(x['s']),round(x['maxd'],1),round(x['vmax']*6.2),round(x['der'] or 0,1),x.get('ou')) for x in q],await ev("()=>__j.pistes.T.L"),await ev("()=>{let t=0;const T=__j.pistes.T;for(const v of T.vm)t+=T.pas/Math.max(1,v);return +t.toFixed(1)}"))
        print(erreurs()[:4]);await b.close()
jouer(main)
