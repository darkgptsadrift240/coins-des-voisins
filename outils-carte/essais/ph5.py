exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8879,larg=1280,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]));p.on('console',lambda m:print('CON',m.text[:200]) if m.type in('error','warning') and '404' not in m.text and 'Failed' not in m.text and 'GL Driver' not in m.text else None)
        await ev("()=>__j.allerRive('x')");await ev("()=>__j.R.setAnimationLoop(null)");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.bord.la()&&!!__j.bord.tatou&&!!__j.bord.manon?.perso}",timeout=90000,polling=300)
        await ev("()=>{const P=__j.peau;for(const t of[{m:'loup',z:'R',f:0,t:'g',c:1},{m:'roses',z:'r',f:0,t:'g',c:1},{m:'tigre',z:'L',f:0,t:'g',c:1},{m:'banderoses',z:'l',f:0,t:'m',c:1}])P.ajouter(t);P.garder()}");await p.wait_for_timeout(4000)
        await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2400+7.55,0,15.6);P.cap=P.yaw=Math.PI;__j.avancer(20,.05)}")
        async def gros(f,dx,dz,y=1.15,l=.75):
            await ev(f"()=>{{__j.montrer();const c=__j.cam,q=__j.persos.dehors.g.position,g=0;c.position.set(q.x+{dx},{y}+.1,q.z+{dz});c.fov=38;c.near=.05;c.updateProjectionMatrix();c.lookAt(q.x,{y},q.z);c.updateMatrixWorld();__j.R.render(__j.persos.dehors.g.parent,c)}}");await p.screenshot(path=f,type='jpeg',quality=88)
        await gros('/tmp/e0.jpg',-1.1,.5)
        print(await ev("()=>[...document.querySelectorAll('#ract button')].map(b=>b.textContent)"))
        await ev("()=>{const b=[...document.querySelectorAll('#ract button')].find(b=>/dessins/i.test(b.textContent));b?.click();__j.avancer(6,.05);__j.montrer()}");await p.wait_for_timeout(500);await p.screenshot(path='/tmp/e2.jpg',type='jpeg',quality=88)
        await ev("()=>{const c=__j.cam,q=[2400+7.6,16.4];c.position.set(q[0]+1.2,1.75,q[1]-.9);c.fov=62;c.updateProjectionMatrix();c.lookAt(q[0]-3,1.6,q[1]+1.6);c.updateMatrixWorld();__j.R.render(__j.persos.dehors.g.parent,c)}");await p.screenshot(path='/tmp/e3.jpg',type='jpeg',quality=88)
        await ev("()=>{const P=__j.peau;P.vider();P.ajouter({m:'manche',z:'L',f:0,t:'m',c:1});P.ajouter({m:'phenix',z:'l',f:0,t:'g',c:1});P.garder()}");await p.wait_for_timeout(1500);await ev("()=>{document.querySelector('#rtat [data-m=sirene]').click()}");await gros('/tmp/e1.jpg',-1.1,-.4,1.1);await b.close()
asyncio.run(main())
