exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8973,larg=1280,haut=720);ev=p.evaluate
        await ev("()=>{__j.R.setAnimationLoop(null)}")
        for c in ['glisse','coupe']:
            await ev("async c=>{const J=__j;if(J.char_.actif())J.char_.debarquer();J.voyager(3.4,11.2,0);J.ajouter(c);const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2000));J.avancer(3,.05);J.char_.prendre(g);J.reglages[c]={bt:1};J.avancer(2,.05)}",c)
            print(c,await ev("()=>{const t=__j.char_.tableau(),q=document.getElementById('pv');return [t.manuelle,document.body.className,getComputedStyle(q).display,q.getBoundingClientRect().toJSON(),q.parentNode.tagName]}"))
        await b.close()
asyncio.run(main())
