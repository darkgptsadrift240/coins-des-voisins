exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,larg=800,haut=500);ev=p.evaluate;await ev("()=>__j.R.setAnimationLoop(null)")
        r=await ev("""async()=>{const D=await import('./dyno.js?v=2612280323');const o=[];for(const c of ['glisse','coupe','compacte','camion','trail_tetu','vttsport','motoneige','motosport']){const k=D.courbes(c,{},{});o.push([c,k.moteur,'rouge',k.rouge,'pic couple',k.picT,'pic ch',k.picH,k.f.hp,k.f.couple,'max',Math.round(Math.max(...k.L.map(q=>q[1]))),Math.round(Math.max(...k.L.map(q=>q[2])))].join(' '));const t0=performance.now();for(const s in D.STYLES){const q=D.conseiller(s,c,{pc:5});o.push('   '+s+' '+JSON.stringify(q.R)+' '+JSON.stringify(q.p)+' | '+D.bilan(s,c,{},{}).map(a=>a[1]).join(' · ')+'  →  '+D.bilan(s,c,q.R,q.p).map(a=>a[1]).join(' · '))}o.push('   '+Math.round(performance.now()-t0)+' ms')}return o}""")
        print('\n'.join(r));print(erreurs()[:4]);await b.close()
jouer(main)
