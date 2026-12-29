exec(open('/home/claude/drift/L.py').read())
# les adversaires entre eux : combien de contacts, combien de dépassements, combien de temps au tour
async def main():
    async with async_playwright() as pw:
        PI=sys.argv[1] if len(sys.argv)>1 else 'mirabel';b,p=await chezmoi(pw,900,420,prep="");ev=p.evaluate
        await ev("P=>{window.f_=0;__j.pistes.poserO({degats:0,meteo:0,temps:0,tours:3,autres:7,niveau:2,usure:0});__j.allerCircuit(P,'stand').then(()=>window.f_=1)}",PI)
        for _ in range(80):
            await p.wait_for_timeout(300);await ev("()=>__j.avancer(1,.05)")
            if await ev("()=>window.f_"):break
        await ev("()=>{let s=%d;Math.random=()=>(s=(s*48271)%2147483647)/2147483647;window.f_=0;__j.pistes.partirTele().then(()=>window.f_=1)}".replace("%d",str(int(sys.argv[2]) if len(sys.argv)>2 else 77)))
        for _ in range(40):
            await p.wait_for_timeout(300)
            if await ev("()=>window.f_"):break
        r=await ev("""()=>{const P=__j.pistes,A=P.autos;let ch=0,lib=0,dep=0,t=0,ord=A.map(a=>a.id).join(),sort=0,av=new Map(),L=new Map();const T=P.T;while(t<430){__j.avancer(1,.05);t+=.05;for(const a of A){if(a.tChoc&&av.get(a)!==a.tChoc){ch++;av.set(a,a.tChoc)}if(a.libre&&!L.get(a))lib++;L.set(a,!!a.libre);if(Math.abs(a.l)>T.large/2+.5&&!a.stand)sort++}const o=[...A].sort((x,y)=>y.s-x.s).map(a=>a.id).join();if(o!==ord&&t>8){dep++;ord=o}if(A.every(a=>a.fin))break}return{n:A.length,ch,lib,dep,sort,t:+t.toFixed(1),fin:A.map(a=>+(a.fin||0).toFixed(1)).sort((a,b)=>a-b)}}""")
        print(PI,sys.argv[2:],r);print(erreurs()[:3]);await b.close()
jouer(main)
