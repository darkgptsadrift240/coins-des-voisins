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
            for q in range(40):
                r=await ev("()=>{for(let i=0;i<120;i++){const j=__j.pistes.jeu;if(j.phase!=='course')break;robot(1,.033,.9)}const j=__j.pistes.jeu;return[j.phase,j.t,j.tour]}")
                if r[0]!='course':break
            print(r,await ev("()=>document.querySelector('#cirf h3').textContent"))
            await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/im/ci0.jpg',type='jpeg',quality=88)
            await ev("()=>document.getElementById('circine').click()")
            for q in range(7):
                for z in range(4): await ev("()=>__j.avancer(20,.033)")
                await ev("()=>__j.montrer()");await p.wait_for_timeout(250);await ev("()=>__j.montrer()");await p.screenshot(path=f"/tmp/im/ci{q+1}.jpg",type="jpeg",quality=88);print(q,await ev("()=>JSON.stringify(__j.pistes.cine.etat())"))
                if q==4: await ev("()=>{const s=document.getElementById('cinp');s.value='4';s.onchange();const g=document.getElementById('cinr');}")
            await ev("()=>document.getElementById('cinf').click()");await ev("()=>{__j.avancer(3,.033);__j.montrer()}");await p.screenshot(path='/tmp/im/ci9.jpg',type='jpeg',quality=88)
        print(erreurs()[:4]);await b.close()
jouer(main)
