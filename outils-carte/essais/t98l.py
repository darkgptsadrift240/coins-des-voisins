# toute la rivière d'un bout à l'autre, avec un robot : on cherche les places où il reste pris
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
D0=int(sys.argv[1]);D1=int(sys.argv[2])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8600+D0//100,prep="localStorage.setItem('chezmoi_saison','2');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:3,n:3}))",larg=640,haut=400);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);J.avancer(4,.05);window.__ok=0;J.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        await ev("n=>{window.__c=0;__j.riv.depart(n).then(()=>window.__c=1)}",D0);await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__c}",polling=200,timeout=60000);await p.wait_for_timeout(2500);await ev("()=>__j.avancer(20,.05)")
        r=await ev("""async D1=>{const J=__j,T=J.touches,A=J.riv.axe(),pris=[];let nd=0,t0=0,t=0,ch=0,av=0,nan=0;const debut=performance.now();for(let i=0;i<60000;i++){const e=J.riv.etat();if(!e)return{fin:'chutes',pris,t,ch};if(e.n>=D1||performance.now()-debut>500000)return{fin:e.n,pris,t,ch,nan};if(e.n>nd){nd=e.n;t0=t}const m=A.P[Math.min(A.P.length-1,e.n+2)],a=Math.atan2(m[0]-e.x,m[1]-e.z)-e.cap,d=Math.atan2(Math.sin(a),Math.cos(a));T.a=Math.abs(d)<1.4?1:0;T.g=d>.08?1:0;T.d=d<-.08?1:0;if(e.cha>0&&!av)ch++;av=e.cha>0;if(!Number.isFinite(e.x+e.z+e.cap+e.v))nan++;if(t-t0>14){pris.push([nd,Math.round(e.x),Math.round(e.z),+e.v.toFixed(1)]);const q=A.P[Math.min(A.P.length-1,nd+4)];await J.riv.depart(Math.min(A.P.length-1,nd+4));nd+=4;t0=t}J.avancer(1,.06);t+=.06;if(i%12===0)await new Promise(r=>setTimeout(r,0))}return{fin:'long',pris,t,ch}}""",D1);print(D0,D1,r);await b.close()
asyncio.run(main())
