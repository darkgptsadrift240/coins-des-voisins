exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    global N,OK
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8981);ev=p.evaluate;E=[];p.on('pageerror',lambda e:E.append(str(e)[:200]))
        N=OK=0
        def dit(c,t):
            global N,OK
            N+=1;OK+=bool(c);print('  ok ' if c else ' NON ',t)
        await ev("()=>{__j.R.setAnimationLoop(null);return __j.allerRoute('route')}")
        await ev("async()=>{__j.ajouter('berline');const g=__j.items.dehors.at(-1);window.G=g;__j.char_.prendre(g);await __j.allerRoute('route')}")
        for i in range(10):
            await ev("()=>__j.avancer(4,.05)");await p.wait_for_timeout(150)
        r=None
        for i in range(12):
            r=await ev("async()=>{const c=__j.circ;c.preparer();let o=c.tous.find(o=>o.auto);if(!o)o=await c.naitre({min:20,max:400,nom:'pickup'});if(!o)return null;window.O_=o;__j.avancer(6,.05);const X=7000;const s=Math.sin(o.cap),k=Math.cos(o.cap);__j.voyager(X+o.x-s*(o.V.L/2+9),o.z-k*(o.V.L/2+9),o.cap);return[o.x,o.z,o.cap]}")
            if r:break
            await ev("()=>__j.avancer(20,.05)");await p.wait_for_timeout(400)
        dit(r,'un pick-up dans la rue')
        q=await ev("()=>{const P=()=>[G.position.x-7000,G.position.z],a=P();__j.touches.a=1;const L=[];let choc=0,coll=0;for(let i=0;i<160;i++){__j.avancer(1,.05);const p=P(),d=Math.hypot(p[0]-O_.x,p[1]-O_.z);if(O_.vu)choc=1;if(O_.kv)coll=1;L.push(+d.toFixed(1))}__j.touches.a=0;const p=P();return{fait:Math.hypot(p[0]-a[0],p[1]-a[1]),choc,coll,L:L.filter((_,i)=>i%10===0)}}")
        print(q);dit(q['choc'],'je lui rentre dedans');dit(q['coll'],'il se fait pousser');dit(q['fait']>25,'je suis pas resté pogné (%.0f m)'%q['fait'])
        # l'un dans l'autre exprès
        q=await ev("()=>{__j.voyager(7000+O_.x+.4,O_.z+.4,O_.cap+.8);O_.choc=9;const a=[G.position.x,G.position.z];__j.touches.a=1;__j.avancer(120,.05);__j.touches.a=0;const d=Math.hypot(G.position.x-7000-O_.x,G.position.z-O_.z);return[d,Math.hypot(G.position.x-a[0],G.position.z-a[1])]}")
        print(q);dit(q[0]>4,'mis un dans l’autre, on se déprend');dit(not E,'aucune erreur '+' '.join(E[:2]));print(f'{OK} / {N}');await b.close()
asyncio.run(main())
