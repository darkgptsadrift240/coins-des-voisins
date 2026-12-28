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
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("P=>{window.fini_=0;__j.pistes.poserO({degats:2,grille:'dernier',autres:4,tours:2,meteo:2,essence:1,puits:1,rembo:1});__j.allerCircuit(P,'course').then(()=>window.fini_=1)}",PISTE) if True else None
            for _ in range(60):
                await p.wait_for_timeout(400);await ev(A,1)
                if await ev("()=>window.fini_"):break
            async def img(n,k=2):
                for _ in range(k): await ev("()=>{robot(2,.033,.8);__j.montrer()}");await p.wait_for_timeout(350)
                await p.screenshot(path=f"/tmp/im/{n}.jpg",type="jpeg",quality=88)
            for _ in range(200):
                await ev("()=>{__j.avancer(4,.03)}")
                if await ev("()=>__j.pistes.jeu?.phase==='course'"):break
            await ev("()=>{__j.voirC(0)}");await ev("n=>robot(n,.033,.75)",260);await img('ra_0');await ev("()=>__j.voirC(4)");await ev("n=>robot(n,.033,.75)",60);await img('ra_1');await ev("n=>robot(n,.033,.75)",9);await img('ra_2',1)
            print('pluie',await ev("()=>[__j.pistes.pluie(),__j.pistes.eau(),__j.pistes.course(),__j.pistes.autos.map(a=>a.e.gomme).join()]"))
            # les puits
            await ev("()=>{const J=__j,P=J.pistes,b=P.T.boites[2];const e=P.E;e.essence=.3;e.pneus=[.8,.8,.6,.6];e.D.susp=[.4,0,0,0];e.D.radia=.4;e.D.av=.6;J.voirC(0);J.pistes.jeu;J.touches.a=0;J.char_.placer(P.X()+b.x,b.z,b.cap);J.persos.dehors.g.position.set(P.X()+b.x,0,b.z);for(let i=0;i<4;i++)J.avancer(1,.03)}")
            await ev("()=>{window.vp=(a,h,d)=>{const J=__j,o=J.char_.objet(),c=J.cam,S=Math.sin(o.rotation.y),K=Math.cos(o.rotation.y);c.position.set(o.position.x+K*a+S*d,h,o.position.z-S*a+K*d);c.lookAt(o.position.x,.6,o.position.z);J.rendreFin(o.parent,.016)}}")
            for q,t in enumerate((1.6,3.4,7.5,14)):
                await ev("t=>{const J=__j;let i=0;while(i++<900&&(window.ts_||0)<t){J.avancer(1,.033);window.ts_=(window.ts_||0)+.033}}",t);
                for _ in range(2): await ev("()=>vp(5.4*(__j.pistes.T.puits.s>0?-1:1)*-1,2.4,4.6)");await p.wait_for_timeout(300)
                await p.screenshot(path=f"/tmp/im/ra_p{q}.jpg",type="jpeg",quality=88)
            print('arret',await ev("()=>[__j.pistes.jeu.arrets,__j.pistes.E.essence,__j.pistes.E.pneus,__j.pistes.E.D.radia]"))
            # on recule de 5 s
            await ev("n=>{const J=__j,T=J.pistes.T,i=4;J.voyager(J.pistes.X()+T.p[i].x,T.p[i].z,Math.atan2(T.d[i].x,T.d[i].z));robot(n,.033,.75)}",260)
            a=await ev("()=>[__j.pistes.etat().prog,__j.char_.vitesse()]");await ev("()=>__j.pistes.reculer()");await ev("()=>__j.avancer(1,.033)");print('recule',a,await ev("()=>[__j.pistes.etat().prog,__j.char_.vitesse()]"))
            for _ in range(24):
                await ev("n=>robot(n,.033,.8)",300)
                if await ev("()=>['reprise','fini'].includes(__j.pistes.jeu?.phase)"):break
            print('fin',await ev("()=>[__j.pistes.jeu?.phase,__j.pistes.jeu?.tour,__j.pistes.TL.best?.t]"));await ev("()=>{__j.avancer(3,.03);__j.montrer()}");await p.wait_for_timeout(300);await ev("()=>{document.getElementById('cirf').scrollTop=9999}");await p.screenshot(path="/tmp/im/ra_f.jpg",type="jpeg",quality=88)
            # la télé
            await ev("()=>{window.pt=0;__j.pistes.poserO({meteo:1,tours:3,autres:6});__j.pistes.partirTele().then(()=>window.pt=1)}");await p.wait_for_function("()=>window.pt",timeout=60000)
            for q in range(5):
                await ev("n=>{for(let i=0;i<n;i++)__j.avancer(1,.033)}",[230,240,300,420,500][q]);await ev("()=>__j.montrer()");await p.wait_for_timeout(350);await ev("()=>__j.montrer()");await p.screenshot(path=f"/tmp/im/ra_t{q}.jpg",type="jpeg",quality=88)
            print('télé',await ev("()=>[__j.pistes.jeu.phase,__j.pistes.jeu.t,__j.pistes.autos.map(a=>[a.nom,+(a.s/__j.pistes.T.L).toFixed(2),a.stand,a.e.gomme,a.abandon?'AB':''].join(' '))]"))
        print(erreurs()[:6]);await b.close()
jouer(main)
