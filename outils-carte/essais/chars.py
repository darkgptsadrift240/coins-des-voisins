exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import json
R_=json.loads(sys.argv[1]) if len(sys.argv)>1 else {};SEUL=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None;OUT=sys.argv[3] if len(sys.argv)>3 else '/tmp/chars.jpg'
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8968,larg=560,haut=360);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        L=await ev("async()=>[...(await import('./autos.js')).VEHICULES]");L=[l for l in L if not SEUL or l in SEUL];print(L)
        I=[]
        for n in L:
            await ev("([n,R])=>{__j.voyager(-3,14,0);if(window.G){const L=__j.items.dehors;L.splice(L.indexOf(G),1);G.removeFromParent()}if(Object.keys(R).length)__j.reglages[n]=R;__j.ajouter(n);window.G=__j.items.dehors.at(-1);G.position.set(6,0,13.5);G.rotation.y=.5;__j.choisir(null)}",[n,R_]);await p.wait_for_timeout(1200 if n not in('glisse','panda','rotor','turbo') else 3500);await ev("()=>{G.userData.int?.userData.habiller?.();__j.avancer(3,.05)}")
            for k,(c,v) in enumerate((([10.4,1.25,17.2],[6.1,.62,13.6]),([1.2,1.5,9.6],[6,.62,13.3]))):
                f=f'/tmp/ch_{n}_{k}.jpg';await vue(p,c,v,f);I.append((n,f))
        await b.close()
        from PIL import Image,ImageDraw
        W=Image.new('RGB',(560*4,360*((len(I)+3)//4)))
        for i,(n,f) in enumerate(I):
            im=Image.open(f);ImageDraw.Draw(im).text((8,8),n,fill=(255,40,40));W.paste(im,(560*(i%4),360*(i//4)))
        W.save(OUT,quality=80)
asyncio.run(main())
