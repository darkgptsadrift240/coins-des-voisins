exec(open('/home/claude/drift/L.py').read())
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo,panda,coupe,camion').split(',');PISTE=sys.argv[2] if len(sys.argv)>2 else 'croix'
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1100,620);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        await ev("""()=>{window.robot=(n,dt,niv=.92)=>{const J=__j,T=J.pistes.T,k=J.touches;let out={maxd:0,vmax:0,nan:0,tours:0,t:0};for(let q=0;q<n;q++){const p=J.persos.dehors.g.position,x=p.x-J.pistes.X(),z=p.z,e=J.pistes.etat(),i=e.av,v=J.char_.vitesse(),la=Math.round(2+v*.22),j=(i+la)%T.n,tx=T.p[j].x+T.d[j].z*T.o[j],tz=T.p[j].z-T.d[j].x*T.o[j];let a=Math.atan2(tx-x,tz-z)-J.persos.dehors.cap-(window.der_||0);a=Math.atan2(Math.sin(a),Math.cos(a));let m=99;for(let s=1;s<24;s++){const w=T.vm[(i+s)%T.n]*niv;m=Math.min(m,Math.sqrt(w*w+2*(T.br||5)*.9*s*T.pas))}const cp=J.persos.dehors.cap,rt=window.cp_===undefined?0:Math.atan2(Math.sin(cp-window.cp_),Math.cos(cp-window.cp_))/dt;window.cp_=cp;const ld=Math.hypot(tx-x,tz-z),kd=2*Math.sin(a)/Math.max(2,ld)*v,er=kd-rt;k.a=v<m-.3?1:0;k.r=v>m+.3?1:0;k.g=er>.03?1:0;k.d=er<-.03?1:0;J.avancer(1,dt);const qq=T.proche(x,z);if(Math.abs(qq?.l||0)>6.2&&!out.ou)out.ou=[i,+v.toFixed(1),+(T.vm[i]).toFixed(1),+T.k[i].toFixed(3)];out.maxd=Math.max(out.maxd,Math.abs(qq?.l||0));out.vmax=Math.max(out.vmax,v);if(!Number.isFinite(p.x+v))out.nan++}k.a=k.r=k.g=k.d=0;out.s=J.pistes.etat().prog;out.mt=J.pistes.jeu?.mt;out.best=J.pistes.jeu?.best;out.der=J.pistes.jeu?.dernier;return out}}""")
        for c in QUI:
            await ev("async c=>{const j=__j;j.char_.actif()&&j.char_.debarquer();const g=j.creer?j.creer(c,3.9,7.7,{mode:'dehors'}):null;window.G_=g}",c) if False else None
            await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",c)
            await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("P=>{window.fini_=0;__j.allerCircuit(P,'course').then(()=>window.fini_=1)}",PISTE) if True else None
            for _ in range(60):
                await p.wait_for_timeout(400);await ev(A,1)
                if await ev("()=>window.fini_"):break
            for _ in range(30): await ev("()=>{__j.avancer(1,.02)}");await p.wait_for_timeout(200)
            print(await ev("()=>{return[__j.pistes.jeu?.phase]}"))
            await ev("""()=>{const J=__j,L=[];J.scene_=J.persos.dehors.g.parent;J.scene_.traverse(o=>{if(o.name==='bonhomme')L.push(o.getWorldPosition(new J.cam.position.constructor()).toArray().map(v=>+v.toFixed(2)))});window.LB=L;J.voirC(0)}""");print(await ev("()=>LB"))
            await ev("()=>{const J=__j;window.gel=q=>{const L=window.LB[q];const c=J.cam;c.position.set(L[0]+2.6,1.35,L[2]+3.2);c.lookAt(L[0],L[1]-.25,L[2])}}")
            for v in range(3):
                await ev("v=>{const J=__j,L=LB[v];J.voyager(L[0]-3.2,L[2]-2.2,J.persos.dehors.cap);J.voirC(0)}",v)
                for _ in range(14): await ev("()=>{__j.avancer(1,.05);const c=__j.cam;}");await p.wait_for_timeout(120)
                try: await ev("v=>{const J=__j;gel(v);J.rendreFin(J.scene_,.016)}",v)
                except Exception as e: print(str(e)[:200])
                await p.wait_for_timeout(400);await ev("v=>{gel(v);__j.rendreFin(__j.scene_,.016)}",v);await p.screenshot(path=f"/tmp/im/gc_{v}.jpg",type="jpeg",quality=88)
        print(erreurs()[:4]);await b.close()
jouer(main)
