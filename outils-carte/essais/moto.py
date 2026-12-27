exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
from PIL import Image
NOMS=sys.argv[1].split(',');OUT=sys.argv[2]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8985,larg=600,haut=420);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]));p.on('console',lambda m:m.type in('error','warning') and 'GPU' not in m.text and print('C',m.text[:200]));I=[]
        for n in NOMS:
            await ev("(n)=>{if(__j.char_.actif())__j.char_.debarquer();__j.voyager(3.4,11.2,0);if(window.G){const L=__j.items.dehors;L.splice(L.indexOf(G),1);G.removeFromParent()}__j.ajouter(n);window.G=__j.items.dehors.at(-1);G.position.set(6,0,12);G.rotation.y=.5;__j.choisir(null)}",n);await p.wait_for_timeout(2500)
            f=f'/tmp/m_{n}_0.jpg';await vue(p,[8.2,1.4,15.2],[6,.6,12],f);I.append(f)
            r=await ev("()=>{const c=__j.char_||__j.char_;if(!c?.prendre)return Object.keys(__j).join(' ');c.prendre(G);__j.avancer(6,.05);return 1}")
            if r!=1:print(r)
            await ev('()=>{G.userData.int;let u=null;G.traverse(o=>{if(o.userData.rouler)u=o.userData.rouler});for(let i=0;i<30;i++)u?.(0,1);__j.avancer(1,.01);for(let i=0;i<30;i++)u?.(0,1)}');f=f'/tmp/m_{n}_1.jpg';await vue(p,[8.6,1.5,14.4],[6.1,.8,12],f);I.append(f)
            f=f'/tmp/m_{n}_2.jpg';await vue(p,[3.6,1.7,10.0],[6,.75,12],f);I.append(f)
        await b.close();W=Image.new('RGB',(1800,420*len(NOMS)))
        for i,f in enumerate(I):W.paste(Image.open(f),(600*(i%3),420*(i//3)))
        W.save(OUT,quality=84)
asyncio.run(main())
