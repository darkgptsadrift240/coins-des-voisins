exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,500,300);ev=p.evaluate
        await ev("()=>{window.f_=0;__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(60):
            await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
            if await ev("()=>window.f_&&__j.circ.preparer()"): break
        r=await ev("""async()=>{const M=await import('/jeu-essai/rallye.js?v=2612280323'),V=__j.chemin.voies(),bouts=[];for(const v of V){const l=v.p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-v.p[i-1][0],q[1]-v.p[i-1][1]):0,0);if(l>250){bouts.push(v.p[0],v.p.at(-1))}}const O=[],vus=new Set();for(let i=0;i<bouts.length;i++)for(let j=i+1;j<bouts.length;j++){const a=bouts[i],b=bouts[j],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<900||d>3000||((i*131+j*17)%5))continue;const t=__j.circ.trajet(a[0],a[1],b[0],b[1]);if(!t)continue;const T=M.tracer(t);if(T.L<1700||T.L>4300)continue;const N=M.noter(T),s=N.reduce((q,o)=>q+(o.x?.4:o.ep?4:o.eq?3:[0,4,3.4,2.6,1.7,1,.4][o.g]),0)/T.L*1000;O.push([+s.toFixed(1),Math.round(T.L),a.slice(0,2).map(Math.round),b.slice(0,2).map(Math.round),N.filter(o=>o.g&&o.g<4).length,N.filter(o=>o.eq||o.ep).length,Math.round(Math.max(...T.h)-Math.min(...T.h)),[...new Set(t.map(q=>__j.chemin.nom(7000+q[0],q[1])))].slice(0,7).join(' > ')])}O.sort((a,b)=>b[0]-a[0]);return O.slice(0,46)}""")
        for q in r: print(q)
        await b.close()
jouer(main)
