exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8978,larg=600,haut=420);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.voyager(3.4,11.2,0);__j.ajouter('vttsport');window.G=__j.items.dehors.at(-1);G.position.set(6,0,12);__j.choisir(null)}");await p.wait_for_timeout(2500)
        print(await ev("()=>{const c=__j.char_;c.prendre(G);const A=c.actif();__j.avancer(6,.05);const P=__j.persos.dehors;return[A,c.actif(),c.quel(),P.g.visible,P.g.position.toArray(),P.monte,!!P.reel,P.reel?.racine?.visible,G.position.toArray()]}"))
        await vue(p,[8.2,1.5,14.6],[6,.8,12],'/tmp/dd3.jpg')
        print(await ev("()=>{const P=__j.persos.dehors;return[P.g.visible,P.g.position.toArray()]}"))
        await b.close()
asyncio.run(main())
