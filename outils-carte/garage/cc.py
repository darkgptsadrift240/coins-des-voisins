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
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("P=>{window.fini_=0;__j.pistes.poserO({degats:2,grille:'dernier',autres:4});__j.allerCircuit(P,'course').then(()=>window.fini_=1)}",PISTE) if True else None
            for _ in range(60):
                await p.wait_for_timeout(400);await ev(A,1)
                if await ev("()=>window.fini_"):break
            for _ in range(200):
                await ev("()=>{__j.avancer(4,.03)}")
                if await ev("()=>__j.pistes.jeu?.phase==='course'"):break
            await ev("()=>{const J=__j;window.et=()=>{const D=J.pistes.degats()?.D,A=J.pistes.autos,f=v=>+v.toFixed(2);return{v:f(J.char_.vitesse()*6.2),D:D&&{av:f(D.av),ar:f(D.ar),ga:f(D.ga),dr:f(D.dr),rad:f(D.radia),mot:f(D.moteur),roue:D.roue.map(f),susp:D.susp.map(f),pneu:D.pneu,n:D.coups},A:A.map(a=>[a.nom,f(a.v*6.2),f(a.l),f(a.s),a.libre?'LIBRE':'',a.D?.coups||0,f(a.mal??1),a.abandon?'AB':''].join(' ')),eau:Math.round(J.char_.chaleur().etat.eau)}}}")
            # je fonce dans celui d’en avant
            await ev("()=>{const J=__j,a=J.pistes.autos.at(-1);for(let i=0;i<90;i++){J.avancer(1,.033)}}")
            print('avant',await ev("()=>et()"))
            await ev("""()=>{const J=__j,a=J.pistes.autos[1],X=J.pistes.X();const s=Math.sin(a.dir),c=Math.cos(a.dir);J.voyager(X+a.x-s*7,a.z-c*7,a.dir+.05);const v=a.v+9;J.char_.choquer({x:X+a.x-s*7,z:a.z-c*7,vx:s*v,vz:c*v,w:0},{A:[0,1],da:0});J.touches.a=1}""")
            for q in range(9):
                await ev("()=>{const J=__j,a=J.pistes.autos[1],X=J.pistes.X(),p=J.persos.dehors.g.position;for(let i=0;i<10;i++){const e=Math.atan2(X+a.x-p.x,a.z-p.z)-J.persos.dehors.cap,d=Math.atan2(Math.sin(e),Math.cos(e));J.touches.g=d>.05?1:0;J.touches.d=d<-.05?1:0;J.avancer(1,.033)}}");x=await ev("()=>et()");print(q,x)
                if q in(1,3,6):
                    await ev("()=>__j.montrer()");await p.wait_for_timeout(300);await ev("()=>__j.montrer()");await p.screenshot(path=f"/tmp/im/cc_{c}_{q}.jpg",type="jpeg",quality=88)
            # le mur
            await ev("()=>{const J=__j,T=J.pistes.T,i=J.pistes.etat().av;J.touches.g=J.touches.d=0;J.voyager(J.pistes.X()+T.p[i].x,T.p[i].z,Math.atan2(T.d[i].x,T.d[i].z)+.9);const h=J.persos.dehors.cap;J.char_.choquer({x:J.pistes.X()+T.p[i].x,z:T.p[i].z,vx:Math.sin(h)*17,vz:Math.cos(h)*17,w:0},{A:[0,1],da:0})}")
            for q in range(5):
                await ev("()=>{__j.avancer(12,.033)}");print('mur',q,await ev("()=>{const e=et();delete e.A;return e}"))
            await ev("()=>{__j.voirC(5);__j.avancer(2,.02);__j.montrer()}");await p.wait_for_timeout(300);await ev("()=>__j.montrer()");await p.screenshot(path=f"/tmp/im/cc_{c}_m.jpg",type="jpeg",quality=88)
        print(erreurs()[:4]);await b.close()
jouer(main)
