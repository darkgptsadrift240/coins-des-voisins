exec(open('/home/claude/drift/L.py').read())
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo,panda,coupe,camion').split(',');PISTE=sys.argv[2] if len(sys.argv)>2 else 'croix'
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1000,560);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        await ev("""()=>{window.robot=(n,dt,niv=.92)=>{const J=__j,T=J.pistes.T,k=J.touches;let out={maxd:0,vmax:0,nan:0,tours:0,t:0};for(let q=0;q<n;q++){const p=J.persos.dehors.g.position,x=p.x-J.pistes.X(),z=p.z,e=J.pistes.etat(),i=e.av,v=J.char_.vitesse(),la=Math.round(2+v*.22),j=(i+la)%T.n,tx=T.p[j].x+T.d[j].z*T.o[j],tz=T.p[j].z-T.d[j].x*T.o[j];let a=Math.atan2(tx-x,tz-z)-J.persos.dehors.cap-(window.der_||0);a=Math.atan2(Math.sin(a),Math.cos(a));let m=99;for(let s=1;s<24;s++){const w=T.vm[(i+s)%T.n]*niv;m=Math.min(m,Math.sqrt(w*w+2*(T.br||5)*.9*s*T.pas))}const cp=J.persos.dehors.cap,rt=window.cp_===undefined?0:Math.atan2(Math.sin(cp-window.cp_),Math.cos(cp-window.cp_))/dt;window.cp_=cp;const ld=Math.hypot(tx-x,tz-z),kd=2*Math.sin(a)/Math.max(2,ld)*v,er=kd-rt;k.a=v<m-.3?1:0;k.r=v>m+.3?1:0;k.g=er>.03?1:0;k.d=er<-.03?1:0;window.gd_=k.g-k.d;J.avancer(1,dt);const qq=T.proche(x,z);if(Math.abs(qq?.l||0)>6.2&&!out.ou)out.ou=[i,+v.toFixed(1),+(T.vm[i]).toFixed(1),+T.k[i].toFixed(3)];out.maxd=Math.max(out.maxd,Math.abs(qq?.l||0));out.vmax=Math.max(out.vmax,v);if(!Number.isFinite(p.x+v))out.nan++}k.a=k.r=k.g=k.d=0;out.s=J.pistes.etat().prog;out.mt=J.pistes.jeu?.mt;out.best=J.pistes.jeu?.best;out.der=J.pistes.jeu?.dernier;return out}}""")
        for c in QUI:
            await ev("async c=>{const j=__j;j.char_.actif()&&j.char_.debarquer();const g=j.creer?j.creer(c,3.9,7.7,{mode:'dehors'}):null;window.G_=g}",c) if False else None
            await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",c)
            await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("P=>{window.fini_=0;__j.pistes.poserO({degats:2,grille:'dernier',autres:4});__j.allerCircuit(P,'stand').then(()=>window.fini_=1)}",PISTE) if True else None
            for _ in range(60):
                await p.wait_for_timeout(400);await ev(A,1)
                if await ev("()=>window.fini_"):break
            await ev("()=>{localStorage.removeItem('chezmoi_pistes');[...document.querySelectorAll('#cirf [data-onglet=permis]')][0].click()}");await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.wait_for_timeout(300);await p.screenshot(path='/tmp/im/pm0.jpg',type='jpeg',quality=88)
            L=await ev("()=>__j.pistes.permis_().E");print(await ev("()=>{const T=__j.pistes.T,r=[];for(let i=364;i<400;i+=3)r.push([i,+T.o[i].toFixed(1),+T.k[i].toFixed(3),+T.vm[i].toFixed(1)]);return JSON.stringify(r)}"))
            for q,e in enumerate([x for x in L if x['id'] in('courbe',)]):
                await ev("async id=>{await __j.pistes.partirPermis(id);__j.avancer(1,.03)}",e['id'])
                for z in range(170):
                    if e['arret']:
                        r=await ev("""()=>{const J=__j,k=J.touches;let o;for(let i=0;i<20;i++){const j=J.pistes.jeu;if(!j||j.fini)break;const E=j.permis,f=J.pistes.etat().prog-j.p0,v=J.char_.vitesse(),r=E.m-f;window.tr_=window.tr_||[];tr_.push([+j.t.toFixed(2),+v.toFixed(1),+r.toFixed(1)]);const fr=v*v/(2*6);k.a=r>fr+6?1:0;k.r=r<=fr+3.2&&v>.2?1:0;J.avancer(1,.033)}k.a=k.r=0;const j=J.pistes.jeu;return[j?.phase,j?.fini,+j?.t.toFixed(2),J.pistes.etat().prog-j.p0]}""")
                    else: r=await ev("()=>{for(let i=0;i<20;i++){const j=__j.pistes.jeu;if(!j||j.fini)break;robot(1,.033,.8);const e=__j.pistes.etat(),q=__j.pistes.T.proche(__j.persos.dehors.g.position.x-__j.pistes.X(),__j.persos.dehors.g.position.z);window.tr_=window.tr_||[];tr_.push([e.av,+q.l.toFixed(1),+__j.char_.vitesse().toFixed(1),window.gd_,+(__j.char_.derive()?.beta||0).toFixed(2),+__j.pistes.T.o[e.av].toFixed(1),+__j.pistes.T.vm[e.av].toFixed(1)])}const j=__j.pistes.jeu;return[j?.phase,j?.fini,+j?.t.toFixed(2),__j.pistes.etat().prog-j.p0]}")
                    if z==3: await ev("()=>{__j.montrer()}");await p.wait_for_timeout(200);await ev("()=>__j.montrer()");await p.screenshot(path=f'/tmp/im/pm{q+1}.jpg',type='jpeg',quality=88)
                    if r[1] or r[0]!='permis':break
                print(await ev("()=>JSON.stringify((window.tr_||[]).filter((_,i)=>i%7==0).slice(-20))"));print('  sorti:',await ev("()=>{const q=__j.pistes.T.proche(__j.persos.dehors.g.position.x-__j.pistes.X(),__j.persos.dehors.g.position.z);return[q?.d,q?.l,__j.pistes.T.large]}"))
                print(e['id'],r,await ev("()=>[document.querySelector('#cirf h3')?.textContent,[...document.querySelectorAll('#cirf>div')].map(d=>d.textContent).slice(0,4),document.getElementById('cirf').hidden,document.querySelector('#cirbande')?.textContent]"))
            await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.screenshot(path='/tmp/im/pm9.jpg',type='jpeg',quality=88)
        print(erreurs()[:4]);await b.close()
jouer(main)
