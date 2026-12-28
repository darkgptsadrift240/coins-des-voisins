exec(open('/home/claude/drift/L.py').read())
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo,panda').split(',')
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,500,300);ev=p.evaluate
        for c in QUI:
            await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",c)
            await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}");await ev("()=>{window.fini_=0;__j.allerCircuit('croix','essai').then(()=>window.fini_=1)}")
            for _ in range(60):
                await p.wait_for_timeout(400);await ev("()=>{for(let i=0;i<1;i++)__j.avancer(1,.05)}")
                if await ev("()=>window.fini_"):break
            r=await ev("""()=>{const J=__j,k=J.touches,T=J.pistes.T;let bi=0,bl=0;for(let i=0;i<T.n;i++){let l=0;while(l<T.n&&Math.abs(T.k[(i+l)%T.n])<.004)l++;if(l>bl){bl=l;bi=i}}const pl=i=>{const j=(i+T.n)%T.n;J.voyager(J.pistes.X()+T.p[j].x,T.p[j].z,Math.atan2(T.d[j].x,T.d[j].z))};pl(bi+2);J.avancer(10,.02);let t=0,t100=0,v=0,o=[];k.a=1;const dr=()=>{const g=J.persos.dehors.g.position,q=T.proche(g.x-J.pistes.X(),g.z),j=(q?.i||0),tc=Math.atan2(T.d[j].x,T.d[j].z);let e=Math.atan2(Math.sin(tc-J.persos.dehors.cap),Math.cos(tc-J.persos.dehors.cap))-(q?.l||0)*.02*(window.sg_||1);k.g=e>.02?1:0;k.d=e<-.02?1:0};while(t<20&&!t100){dr();J.avancer(1,.02);t+=.02;v=J.char_.vitesse();if(v*6.2>=100)t100=t}k.a=0;let d=0,tf=0;const C=J.char_.chaleur();k.r=1;while(J.char_.vitesse()>.2&&tf<9){dr();d+=J.char_.vitesse()*.02;J.avancer(1,.02);tf+=.02;if(Math.round(tf*50)%10===0){const q=J.pistes.T.proche(J.persos.dehors.g.position.x-J.pistes.X(),J.persos.dehors.g.position.z);o.push([+tf.toFixed(1),+(J.char_.vitesse()*6.2).toFixed(0),+(q?.l||0).toFixed(1)])}}k.r=k.g=k.d=0;const S=C.etat;return{t100,d:d*6.2/3.6,o,eff:C.eff,S:{eau:S.eau|0,huile:S.huile|0,fr:S.fr.map(Math.round),tp:S.tp.map(Math.round)}}}""");print(c,json.dumps(r))
        print(erreurs()[:4]);await b.close()
jouer(main)
