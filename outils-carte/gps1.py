exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8967,larg=1280,haut=720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null)}")
        await ev("async()=>{const J=__j;J.voyager(3.4,11.2,0);J.ajouter('berline');const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2600));J.avancer(3,.05);J.char_.prendre(g);await J.allerRoute('route');J.avancer(4,.05);const q=J.chemin.surLaRoute(J.chemin.X+300,-2600,0);J.voyager(q.x,q.z,q.cap);J.char_.objet().position.set(q.x,0,q.z);J.char_.objet().rotation.y=q.cap;J.avancer(4,.05)}")
        await ev("()=>{document.getElementById('mini').click()}");await p.wait_for_timeout(600);await p.fill('#plan .places input','rich');await p.wait_for_timeout(300);print(await ev("()=>[...document.querySelectorAll('#plan .places button')].map(b=>b.textContent)"))
        await p.keyboard.press('Enter');await p.wait_for_timeout(500);print(await ev("()=>[...document.querySelectorAll('#gpsc button')].map(b=>b.textContent)"));await p.click('#gpsgo');await p.wait_for_timeout(500);await ev("()=>{__j.touches.a=1;__j.avancer(70,.05);__j.touches.a=0;__j.avancer(4,.05)}");await p.wait_for_timeout(900);await ev("()=>{__j.dire?.('💥 T’as accroché un char');const o=document.getElementById('toast');o.textContent='💥 T’as accroché un char';o.hidden=false}");await p.screenshot(path='/tmp/gps1.png');print(er);await b.close()
asyncio.run(main())
