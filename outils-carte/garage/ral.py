exec(open('/home/claude/drift/L.py').read())
C=sys.argv[1] if len(sys.argv)>1 else 'panda';SP=sys.argv[2] if len(sys.argv)>2 else 'bois';NIV=float(sys.argv[3]) if len(sys.argv)>3 else .9;PAS=int(sys.argv[4]) if len(sys.argv)>4 else 600
ROBOT="""()=>{window.rb=(n,dt,niv)=>{const J=__j,R=J.rallye,T=R.T,k=J.touches;let out={vmax:0,maxd:0,glisse:0};for(let q=0;q<n;q++){if(R.phase!=='roule'){k.a=k.r=k.g=k.d=0;J.avancer(1,dt);continue}const p=J.persos.dehors.g.position,x=p.x-7000,z=p.z,v=Math.max(0,J.char_.vitesse()),i=Math.max(0,Math.min(T.n-2,Math.round(R.s/T.pas))),j=Math.min(T.n-1,i+Math.max(2,Math.round((5+v*.42)/T.pas))),dx=T.P[j][0]-x,dz=T.P[j][1]-z,cp=J.persos.dehors.cap;let a=Math.atan2(dx,dz)-cp;a=Math.atan2(Math.sin(a),Math.cos(a));const vm=R.ref.vm;let m=99;for(let s=0;s<16;s++){const w=(vm[Math.min(T.n-1,i+s)]||9)*niv;m=Math.min(m,Math.sqrt(w*w+2*2.2*Math.max(0,s-1)*T.pas))}const rt=window.cp0===undefined?0:Math.atan2(Math.sin(cp-window.cp0),Math.cos(cp-window.cp0))/dt;window.cp0=cp;const kd=2*Math.sin(a)/Math.max(3,Math.hypot(dx,dz))*Math.max(3,v),er=kd-rt;k.a=v<m-.25?1:0;k.r=v>m+.35?1:0;k.g=er>.04?1:0;k.d=er<-.04?1:0;J.avancer(1,dt);const d=Math.hypot(T.P[i][0]-x,T.P[i][1]-z);out.vmax=Math.max(out.vmax,v);out.maxd=Math.max(out.maxd,d)}k.a=k.r=k.g=k.d=0;return{...out,s:Math.round(R.s),L:T.L,t:+R.t.toFixed(1),ref:+R.ref.t.toFixed(1),ph:R.phase,v:+(J.char_.vitesse()*6.2).toFixed(0)}}}"""
async def main():
    async with async_playwright() as pw:
        TEL=len(sys.argv)>5;b,p=await (chezmoi(pw,844,390,True,'',True) if TEL else chezmoi(pw,1280,720));ev=p.evaluate
        await ev("c=>{const j=__j;j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",C)
        await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}")
        await ev("()=>{window.fini_=0;__j.allerCircuit('rallye').then(()=>window.fini_=1).catch(e=>window.fini_=String(e.stack))}")
        for _ in range(90):
            await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
            f=await ev("()=>window.fini_")
            if f: break
        print('arrivé',f);await ev("()=>{__j.montrer()}");await p.wait_for_timeout(300);await photo(p,'ral_pan')
        await ev("s=>{__j.rallye.O.sp=s;window.f2=0;__j.rallye.partir().then(()=>window.f2=1).catch(e=>window.f2=String(e.stack))}",SP)
        for _ in range(90):
            await ev("()=>__j.avancer(1,.02)");await p.wait_for_timeout(300)
            f=await ev("()=>window.f2")
            if f: break
        print('prêt',f,await ev("()=>{const R=__j.rallye;return[R.phase,R.T.L,R.N.length,R.N.slice(0,14).map(o=>Math.round(o.s)+':'+o.dit),R.ref.t]}"))
        await ev("()=>{__j.voirC(0);for(let i=0;i<8;i++)__j.avancer(1,.05);__j.montrer()}");await p.wait_for_timeout(1500);await ev("()=>__j.montrer()");await photo(p,'ral_dep')
        await ev(ROBOT);r=None
        for q in range(PAS):
            r=await ev("n=>rb(40,.033,n)",NIV)
            if q%12==0 or q<3: print(r)
            if q in(5,14,24,34):
                await ev("v=>{__j.voirC(v);__j.montrer()}",[0,4,5,7][[5,14,24,34].index(q)]);await p.wait_for_timeout(700)
                for _ in range(8): await ev("()=>{rb(1,.033,.8);__j.montrer()}");await p.wait_for_timeout(250)
                await photo(p,'ral_r%d'%q);await ev("()=>__j.voirC(0)")
            if r['v']==0 and r['ph']=='roule' and q>8: await photo(p,'ral_pris');print('PRIS',await ev("()=>[__j.char_.pris(),__j.persos.dehors.g.position.x-7000,__j.persos.dehors.g.position.z]"));await ev('()=>__j.rallye.remettre()')
            if r['ph']=='fini': break
            if q%6==0: await p.wait_for_timeout(60)
        print(r);await p.wait_for_timeout(300);await photo(p,'ral_fin');print(erreurs()[:5]);await b.close()
jouer(main)
