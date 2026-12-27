exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8876,larg=1180,haut=660);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);return __j.allerRoute('route')}");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.chemin.pret()}",timeout=90000,polling=300)
        await ev("()=>{const E=__j.chemin.signaux().ecole(),X=__j.chemin.X,P=__j.persos.dehors;P.g.position.set(X+E.x-E.ux*8-E.uz*3,0,E.z-E.uz*8+E.ux*3);P.cap=P.yaw=Math.atan2(E.ux*8+E.uz*3,E.uz*8-E.ux*3);__j.avancer(4,.05)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.chemin.signaux().kids().etat().B}",timeout=60000,polling=300)
        await ev("()=>{const K=__j.chemin.signaux().kids();let g=0;while(K.etat().e!=='traverse'&&g++<1200)__j.avancer(1,.05);__j.avancer(46,.05);const E=__j.chemin.signaux().ecole(),X=__j.chemin.X;__j.montrer();const c=__j.cam;c.position.set(X+E.x-E.ux*6.4-E.uz*1.2,1.7,E.z-E.uz*6.4+E.ux*1.2);c.lookAt(X+E.x,1.0,E.z);c.updateMatrixWorld();__j.R.render(__j.persos.dehors.g.parent,c)}")
        import base64
        async def prend(f):open(f,'wb').write(base64.b64decode((await ev("()=>{__j.R.render(__j.persos.dehors.g.parent,__j.cam);return document.querySelector('canvas').toDataURL('image/jpeg',.88)}")).split(',')[1]))
        await prend('/tmp/w1.jpg')
        await ev("()=>{const n=__j.chemin.signaux().feux()[0],X=__j.chemin.X,b=n.b.find(b=>b.phase===0&&b.e),P=__j.persos.dehors.g.position;P.set(X+n.x+b.dx*13+b.dz*2,0,n.z+b.dz*13-b.dx*2);__j.chemin.signaux().regler(14);__j.avancer(3,.05);const c=__j.cam;c.position.set(X+n.x+b.dx*17+b.dz*1.6,1.9,n.z+b.dz*17-b.dx*1.6);c.lookAt(X+n.x,3.6,n.z);c.updateMatrixWorld()}");await prend('/tmp/w2.jpg')
        await ev("()=>__j.depan.entrer({x:5000,z:-1840,cap:0})");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.depan.actif()&&!!__j.depan.nancy()}",timeout=60000,polling=200);await ev("()=>__j.avancer(40,.05)");await ev("()=>__j.montrer()");await prend('/tmp/w3.jpg')
        await ev("()=>{const P=__j.persos.dehors;P.g.position.set(3302.2,0,1.2);P.cap=P.yaw=0;__j.avancer(20,.05);__j.montrer()}");await prend('/tmp/w4.jpg')
        await b.close()
asyncio.run(main())
