exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8978,larg=1000,haut=560);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        await p.wait_for_function("()=>{__j.avancer(3,.05);return __j.circ.tous.length>=4}",polling=250,timeout=90000)
        r=await ev("""()=>{const J=__j,D=new Map(),R=[];const E=o=>[o.V.nom,+o.x.toFixed(2),+o.z.toFixed(2),+o.u.toFixed(2),o.q.length,+(o.dec||0).toFixed(2),+(o.px||0).toFixed(2),+o.vit.toFixed(1),o.e,o.arrets.length,+o.cap.toFixed(2),o.v.id,o.i,o.d];for(let i=0;i<3000;i++){J.circ.maj(.05,true);for(const o of J.circ.tous){const a=D.get(o);const e=E(o);if(a&&Math.hypot(e[1]-a[1],e[2]-a[2])>1.2)R.push([i,a,e,o.q.slice(Math.max(0,Math.floor(o.u)-4),Math.floor(o.u)+5).map(q=>[+q[0].toFixed(1),+q[1].toFixed(1),q[2]])]);D.set(o,e)}}return R.slice(0,4)}""")
        for x in r:print(x)
        await b.close()
asyncio.run(main())
