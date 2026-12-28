exec(open('/home/claude/drift/L.py').read())
C=sys.argv[1] if len(sys.argv)>1 else 'turbo'
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,500,300);ev=p.evaluate
        await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",C)
        await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("()=>{window.fini_=0;__j.allerCircuit('derby').then(()=>window.fini_=1)}")
        for _ in range(60):
            await p.wait_for_timeout(300);await ev("()=>{__j.avancer(1,.05)}")
            if await ev("()=>window.fini_"):break
        await ev("()=>{for(let i=0;i<8;i++)__j.avancer(1,.05)}")
        for niv in [int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1').split(',')]:
            await ev("n=>{__j.derby.OPT.niveau=n;__j.derby.OPT.autres=7;window.pp=0;__j.derby.partir().then(()=>window.pp=1)}",niv);await p.wait_for_function("()=>window.pp",timeout=60000)
            print(await ev("""()=>{const D=__j.derby,p=__j.persos.dehors.g.position,o=[];const f=v=>+v.toFixed(1);let vm=0,n=0,t=0,fin=0;const tr=[];for(let i=0;i<30*420;i++){D.moi.coup=1e6;D.maj(p,1/30);t+=1/30;if(D.phase!=='roule'){if(D.phase==='fini'){fin=t;break}continue}for(const b of D.B)if(b.vivant){vm+=Math.hypot(b.c.vx,b.c.vz);n++}if(i<600&&i%20===0){const b=D.B[0],c=b.c;tr.push([f(t),b.etat,f(c.x),f(c.z),f(c.f||0),'g'+f(b.gaz||0),'v'+f(b.vo||0),b.arr?'ARR':'',b.cible?.nom,f(D.bord(c.x,c.z))].join(' '))}if(i%900===0)o.push(f(t)+' : '+D.B.map(b=>(b.vivant?'':'X')+b.nom+' '+f(b.pts)+' a'+f(b.D.av)+' r'+f(b.D.ar)+' R'+f(b.D.radia)+' M'+f(b.D.moteur)+' s'+f(b.D.susp.reduce((a,b)=>a+b))).join(' | '))}return{fin,vmoy:f(vm/n*6.2),moi:D.moi.vivant,tr,o}}""").__str__() if False else '')
            r=await ev("""()=>{const D=__j.derby,p=__j.persos.dehors.g.position,o=[];const f=v=>+v.toFixed(1);let vm=0,n=0,t=0,fin=0,nm=0;const tr=[];for(let i=0;i<30*420;i++){D.moi.coup=1e6;D.maj(p,1/30);t+=1/30;if(D.phase!=='roule'){if(D.phase==='fini'){fin=t;break}continue}for(const b of D.B)if(b.vivant){const v=Math.hypot(b.c.vx,b.c.vz);vm+=v;nm=Math.max(nm,v);n++}if(i<700&&i%20===0){const b=D.B[0],c=b.c;tr.push([f(t),b.etat,f(c.x),f(c.z),'f'+f(c.f||0),'g'+f(b.gaz||0),'v'+f(b.vo||0),b.arr?'ARR':'',b.cible?.nom,f(D.bord(c.x,c.z))].join(' '))}if(i%900===0)o.push(f(t)+' : '+D.B.map(b=>(b.vivant?'':'X')+b.nom+' '+f(b.pts)+' a'+f(b.D.av)+' r'+f(b.D.ar)+' R'+f(b.D.radia)+' M'+f(b.D.moteur)+' s'+f(b.D.susp.reduce((a,b)=>a+b))).join(' | '))}return{fin,vmoy:f(vm/n*6.2),vmax:f(nm*6.2),moi:D.moi.vivant,tr,o}}""")
            for x in r['tr']: print(x)
            for x in r['o']: print(x)
            print({k:v for k,v in r.items() if k not in('tr','o')})
        print(erreurs()[:6]);await b.close()
jouer(main)
