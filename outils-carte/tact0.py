import sys
exec(open('/home/claude/drift/tel_base.py').read())
async def main():
    async with async_playwright() as pw:
        for n,(l,h) in {'p':(390,760),'l':(780,390)}.items():
            b,p=await ouvrir(pw,8890 if n=='p' else 8891,larg=l,haut=h);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
            await ev("()=>{__j.R.setAnimationLoop(null);__j.voyager(3,11.5,0);__j.avancer(4,.05);__j.ajouter('panda');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2;__j.choisir(null)}");await p.wait_for_timeout(2500)
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(20,.05);__j.montrer()}");await p.screenshot(path=f'/tmp/ta_{n}_char.jpg',type='jpeg',quality=80)
            await ev("()=>{__j.char_.debarquer();return __j.allerRive('')}");await p.wait_for_function("()=>__j.bord.la()&&__j.bord.pret()",timeout=90000)
            await ev("()=>{__j.bord.pagaye.partir({});__j.avancer(20,.05);__j.montrer()}");await p.screenshot(path=f'/tmp/ta_{n}_kay.jpg',type='jpeg',quality=80)
            await ev("()=>{__j.bord.pagaye.sortirDe(true);__j.avancer(4,.05);document.getElementById('bkayak').click()}")
            try:
                await p.wait_for_function("()=>__j.rame.actif()",timeout=30000)
            except Exception as e:print(str(e)[:100],await ev("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+':'+b.textContent.slice(0,20))"))
            await p.wait_for_timeout(1500);await ev("()=>{__j.avancer(30,.05);__j.montrer()}");await p.screenshot(path=f'/tmp/ta_{n}_ray.jpg',type='jpeg',quality=80)
            await b.close()
asyncio.run(main())
