exec(open('/home/claude/drift/L.py').read())
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo,panda,coupe,camion').split(',');PISTE=sys.argv[2] if len(sys.argv)>2 else 'croix'
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1000,560);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        await ev("""()=>{window.robot=(n,dt,niv=.92)=>{const J=__j,T=J.pistes.T,k=J.touches;let out={maxd:0,vmax:0,nan:0,tours:0,t:0};for(let q=0;q<n;q++){const p=J.persos.dehors.g.position,x=p.x-J.pistes.X(),z=p.z,e=J.pistes.etat(),i=e.av,v=J.char_.vitesse(),la=Math.round(2+v*.22),j=(i+la)%T.n,tx=T.p[j].x+T.d[j].z*T.o[j],tz=T.p[j].z-T.d[j].x*T.o[j];let a=Math.atan2(tx-x,tz-z)-J.persos.dehors.cap-(window.der_||0);a=Math.atan2(Math.sin(a),Math.cos(a));let m=99;for(let s=1;s<24;s++){const w=T.vm[(i+s)%T.n]*niv;m=Math.min(m,Math.sqrt(w*w+2*(T.br||5)*.9*s*T.pas))}const cp=J.persos.dehors.cap,rt=window.cp_===undefined?0:Math.atan2(Math.sin(cp-window.cp_),Math.cos(cp-window.cp_))/dt;window.cp_=cp;const ld=Math.hypot(tx-x,tz-z),kd=2*Math.sin(a)/Math.max(2,ld)*v,er=kd-rt;k.a=v<m-.3?1:0;k.r=v>m+.3?1:0;k.g=er>.03?1:0;k.d=er<-.03?1:0;J.avancer(1,dt);const qq=T.proche(x,z);if(Math.abs(qq?.l||0)>6.2&&!out.ou)out.ou=[i,+v.toFixed(1),+(T.vm[i]).toFixed(1),+T.k[i].toFixed(3)];out.maxd=Math.max(out.maxd,Math.abs(qq?.l||0));out.vmax=Math.max(out.vmax,v);if(!Number.isFinite(p.x+v))out.nan++}k.a=k.r=k.g=k.d=0;out.s=J.pistes.etat().prog;out.mt=J.pistes.jeu?.mt;out.best=J.pistes.jeu?.best;out.der=J.pistes.jeu?.dernier;return out}}""")
        for c in QUI:
            await ev("async c=>{const j=__j;j.char_.actif()&&j.char_.debarquer();const g=j.creer?j.creer(c,3.9,7.7,{mode:'dehors'}):null;window.G_=g}",c) if False else None
            await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",c)
            await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("P=>{window.fini_=0;__j.pistes.poserO({degats:0,meteo:0,temps:0,tours:2,grille:'dernier',autres:4});__j.allerCircuit(P,'course').then(()=>window.fini_=1)}",PISTE) if True else None
            for _ in range(60):
                await p.wait_for_timeout(400);await ev(A,1)
                if await ev("()=>window.fini_"):break
            for _ in range(200):
                await ev("()=>{__j.avancer(4,.03)}")
                if await ev("()=>__j.pistes.jeu?.phase==='course'"):break
            await ev("()=>__j.voirC(0)")
            await p.wait_for_timeout(500);await ev("()=>{for(let i=0;i<70;i++)robot(1,.033)}")
            import base64
            for q,k_ in enumerate((0,1,2,3)):
                await ev("""i=>{const a=__j.pistes.autos[i],X=__j.pistes.X();__j.avancer(1,.01);__j.montrer();const c=__j.cam,s_=Math.sin(a.cap),k=Math.cos(a.cap);let s=__j.persos.dehors.g;while(s.parent)s=s.parent;c.position.set(X+a.x+k*2.9+s_*1.5,1.5,a.z-s_*2.9+k*1.5);c.lookAt(X+a.x,.5,a.z);c.fov=44;c.updateProjectionMatrix();c.updateMatrixWorld();__j.R.render(s,c);__j.R.render(s,c);window.im_=__j.R.domElement.toDataURL('image/jpeg',.9)}""",k_)
                open(f'/tmp/im/hl{q}.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]))
            print(await ev("()=>__j.pistes.autos.map(a=>[a.nom,a.char,a.livre])"))
        print(erreurs()[:4]);await b.close()
jouer(main)
