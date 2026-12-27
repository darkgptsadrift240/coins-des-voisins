exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8906,larg=390,haut=780);ev=p.evaluate;await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso",timeout=90000);await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.bord.musique.essai=1}")
        n=0
        for x,z,c,q in((6.8,1,0,0),(-10,-4.9,2.6,'Demander'),(14,20.9,0,0),(-2.6,13.2,0,0),(6.8,-19,0,'k')):
            await ev("([x,z,c,q])=>{const P=__j.persos.dehors;if(q==='k'){document.querySelector('#manon .f')?.click();__j.bord.pagaye.partir({x:6.8,z:-18.6,cap:0,tache:'show'});__j.avancer(80,.05)}else{P.g.position.set(2400+x,0,z);P.cap=P.yaw=c;__j.avancer(50,.05);if(q)[...document.querySelectorAll('#ract button')].find(b=>b.textContent.includes(q))?.click()}__j.montrer()}",[x,z,c,q]);await p.wait_for_timeout(500);await p.screenshot(path=f'/home/claude/drift/tel{n}.jpg',type='jpeg',quality=88);n+=1
        await b.close()
        from PIL import Image
        M=Image.new('RGB',(390*5,780));[M.paste(Image.open(f'/home/claude/drift/tel{i}.jpg'),(i*390,0)) for i in range(5)];M.save('/tmp/tel.jpg',quality=88)
asyncio.run(main())
