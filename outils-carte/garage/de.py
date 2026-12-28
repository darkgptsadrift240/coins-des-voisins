exec(open('/home/claude/drift/L.py').read())
C=sys.argv[1] if len(sys.argv)>1 else 'turbo'
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1100,620);ev=p.evaluate
        await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",C)
        await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("()=>{window.fini_=0;__j.allerCircuit('derby').then(()=>window.fini_=1)}")
        for _ in range(60):
            await p.wait_for_timeout(300);await ev("()=>{__j.avancer(1,.05)}")
            if await ev("()=>window.fini_"):break
        for _ in range(12): await ev("()=>{__j.avancer(1,.05)}");await p.wait_for_timeout(100)
        await ev("()=>__j.montrer()");await p.wait_for_timeout(400);await ev("()=>__j.montrer()");await p.screenshot(path="/tmp/im/de_0.jpg",type="jpeg",quality=88)
        await ev("()=>{window.pp=0;__j.derby.partir().then(()=>window.pp=1)}");await p.wait_for_function("()=>window.pp",timeout=60000)
        await ev("()=>{__j.derby.G.traverse(o=>{});const J=__j;window.vh=(x,y,z,a,b,c)=>{J.cam.position.set(J.derby.X+x,y,z);J.cam.lookAt(J.derby.X+a,b,c);J.rendreFin(J.persos.dehors.g.parent,.016)}}")
        for q in range(2): await ev("()=>{__j.avancer(3,.03);vh(-34,20,40,2,0,-4)}");await p.wait_for_timeout(700)
        await p.screenshot(path="/tmp/im/de_1.jpg",type="jpeg",quality=88)
        await ev("()=>{window.et=()=>{const D=__j.derby,f=v=>+v.toFixed(2);return[D.phase,f(D.moi.pts),D.moi.vivant,f(D.moi.D.av),f(D.moi.D.moteur),f(D.moi.D.radia),D.B.map(b=>[b.nom,b.vivant?'':'MORT',f(b.pts),'av'+f(b.D.av),'ar'+f(b.D.ar),'r'+f(b.D.radia),'m'+f(b.D.moteur),b.D.coups,b.etat,f(Math.hypot(b.c.vx,b.c.vz)*6.2)].join(' '))]}}")
        # moi : robot qui fonce dans le plus proche
        await ev("()=>{window.rob=n=>{const J=__j,k=J.touches,D=J.derby;for(let i=0;i<n;i++){const m=D.moi.c,v=D.B.filter(b=>b.vivant).sort((a,b)=>Math.hypot(a.c.x-m.x,a.c.z-m.z)-Math.hypot(b.c.x-m.x,b.c.z-m.z))[0];k.a=k.r=k.g=k.d=0;if(v){const e=Math.atan2(v.c.x-m.x,v.c.z-m.z)-m.cap,d=Math.atan2(Math.sin(e),Math.cos(e));window.st=(Math.abs(J.char_.vitesse())<.5?(window.st||0)+.033:Math.max(0,(window.st||0)-.02));if(window.st>.8||window.rc>0){if(!(window.rc>0))window.rc=1.1;window.rc-=.033;window.st=0;k.r=1;k.g=1}else{k.a=1;k.g=d>.08?1:0;k.d=d<-.08?1:0}}J.avancer(1,.033)}}}")
        import time
        for q in range(60):
            t=time.time();await ev("()=>rob(60)");dt=time.time()-t
            if q%6==0: print(q*2,'s','%.0f ms/pas'%(dt*1000/60),await ev("()=>et()"))
            if q in(3,6,10,16):
                await ev("()=>__j.montrer()");await p.wait_for_timeout(200);await ev("()=>__j.montrer()");await p.screenshot(path=f"/tmp/im/de_{q}.jpg",type="jpeg",quality=88)
            if q in(8,14):
                await ev("()=>vh(-30,15,34,2,0,-4)");await p.wait_for_timeout(200);await ev("()=>vh(-30,15,34,2,0,-4)");await p.screenshot(path=f"/tmp/im/de_h{q}.jpg",type="jpeg",quality=88)
            if await ev("()=>__j.derby.phase==='fini'"): print('FINI',await ev("()=>et()"));break
        await p.wait_for_timeout(2200);await ev("()=>{__j.avancer(3,.05);__j.montrer()}");await p.screenshot(path="/tmp/im/de_f.jpg",type="jpeg",quality=88)
        print('dessin',await ev("()=>[__j.R.info.render.calls,__j.R.info.render.triangles]"));print(erreurs()[:6]);await b.close()
jouer(main)
