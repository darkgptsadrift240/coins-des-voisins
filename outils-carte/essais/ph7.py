exec(open('/home/claude/drift/tel_base.py').read())
async def main():
    async with async_playwright() as pw:
        for n,(l,h) in {'p':(390,760),'l':(780,390)}.items():
            b,p=await ouvrir(pw,8902 if n=='p' else 8903,larg=l,haut=h);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
            await ev("()=>{__j.R.setAnimationLoop(null)}");await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.bord.la()&&!!__j.bord.kermesse}",timeout=90000,polling=300);await ev("()=>__j.bord.pagaye.deux()")
            await ev("()=>{__j.bord.pagaye.partir({suite:{t:41.2,v:4,portes:8,manquees:1,nb:9,duo:true,finir:()=>({gain:700,neuf:true})}});__j.touches.a=1;__j.avancer(30,.05);__j.touches.a=0;__j.montrer()}");await p.wait_for_timeout(300);await p.screenshot(path=f'/tmp/tk_{n}.jpg',type='jpeg',quality=86)
            print(await ev("()=>['#kchr','#joy','#toast','#tvol'].map(s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return[s,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]})"))
            await b.close()
asyncio.run(main())
