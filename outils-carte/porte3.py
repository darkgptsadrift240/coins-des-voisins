exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
from PIL import Image
NOMS=sys.argv[1].split(',')
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8982,larg=640,haut=420);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]));I=[]
        for n in NOMS:
            await ev("(n)=>{__j.voyager(3.4,11.2,0);if(window.G){const L=__j.items.dehors;L.splice(L.indexOf(G),1);G.removeFromParent()}__j.ajouter(n);window.G=__j.items.dehors.at(-1);G.position.set(6,0,13.5);G.rotation.y=.4;__j.choisir(null)}",n);await p.wait_for_timeout(3500)
            await ev("async()=>{let H=null;G.traverse(o=>{if(o.userData.habitacle)H=o.userData.habitacle});window.H_=H;if(H)await H.voir(1);const m=await import('./portes.js');const e=m.penturesDe(G);e?.portes(1);__j.avancer(60,.05)}");await p.wait_for_timeout(900);await ev("()=>__j.avancer(60,.05)")
            for k,(c,v) in enumerate((([9.0,1.45,15.6],[6.3,.8,13.6]),([7.6,1.35,11.0],[6.4,.75,13.4]),([3.6,1.7,16.4],[5.9,.75,13.6]))):
                f=f'/tmp/e_{n}_{k}.jpg';await vue(p,c,v,f);I.append(f)
        await b.close()
        W=Image.new('RGB',(1920,420*len(NOMS)))
        for i,f in enumerate(I):W.paste(Image.open(f),(640*(i%3),420*(i//3)))
        W.save('/tmp/e.jpg',quality=84)
asyncio.run(main())
