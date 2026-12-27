exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8966,larg=800,haut=520);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        for n in ('panda','rotor'):
            await ev("(n)=>{__j.voyager(3,11.5,0);if(window.G){const L=__j.items.dehors;L.splice(L.indexOf(G),1);G.removeFromParent()}__j.ajouter(n);window.G=__j.items.dehors.at(-1);G.position.set(6,0,13.5);G.rotation.y=.4;__j.choisir(null)}",n);await p.wait_for_timeout(4500)
            await ev("async()=>{const m=await import('./portes.js');const e=m.penturesDe(G);e?.portes(1);__j.avancer(60,.05)}");await p.wait_for_timeout(1200);await ev("()=>__j.avancer(60,.05)")
            await vue(p,[8.6,1.5,11.2],[6.3,.75,13.4],f'/tmp/d_{n}.jpg')
        await b.close()
asyncio.run(main())
from PIL import Image
W=Image.new('RGB',(1600,520))
for k,n in enumerate(('panda','rotor')):W.paste(Image.open(f'/tmp/d_{n}.jpg'),(800*(k%2),520*(k//2)))
W.save('/tmp/d2.jpg',quality=84)
