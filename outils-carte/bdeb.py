exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8971,larg=1280,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null)}")
        await ev("async()=>{const J=__j;J.voyager(3.4,11.2,0);J.ajouter('berline');const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2000));J.avancer(3,.05);J.char_.prendre(g);await J.allerRoute('route');J.avancer(4,.05)}")
        await p.wait_for_timeout(1200);await ev("()=>__j.avancer(3,.05)");await p.wait_for_timeout(700)
        print('arrêté',await ev("()=>{const q=document.getElementById('bauto'),r=q.getBoundingClientRect();return [document.body.className,q.hidden,getComputedStyle(q.parentNode).opacity,r.x,r.y,r.width,r.height]}"));await p.screenshot(path='/tmp/bd1.jpg',type='jpeg',quality=80)
        await ev("()=>{__j.touches.a=1;__j.avancer(60,.05)}");await p.wait_for_timeout(800)
        print('roule',await ev("()=>{const q=document.getElementById('bauto');return [document.body.className,__j.char_.vitesse(),getComputedStyle(q.parentNode).opacity]}"));await ev("()=>__j.avancer(1,.05)");await p.screenshot(path='/tmp/bd2.jpg',type='jpeg',quality=80)
        await ev("()=>{__j.touches.a=0;__j.touches.frein=1;__j.avancer(80,.05);__j.touches.frein=0}");await p.wait_for_timeout(1000);await ev("()=>__j.avancer(3,.05)");await p.wait_for_timeout(600);await p.click('#bauto');await ev("()=>__j.avancer(3,.05)");print('débarqué',await ev("()=>!__j.char_.actif()"))
        await b.close()
asyncio.run(main())
