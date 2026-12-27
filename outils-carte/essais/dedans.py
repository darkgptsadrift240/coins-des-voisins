exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8971,larg=800,haut=520);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        n=sys.argv[1]
        await ev("(n)=>{__j.voyager(3.4,11.2,0);__j.ajouter(n);window.G=__j.items.dehors.at(-1);G.position.set(6,0,13.5);G.rotation.y=0;__j.choisir(null)}",n);await p.wait_for_timeout(3000)
        print(await ev("async()=>{let H=null;G.traverse(o=>{if(o.userData.habitacle)H=o.userData.habitacle});window.H_=H;await H.voir(1);const L=[];H.G.updateWorldMatrix(true,true);const T=await import('three');const inv=G.matrixWorld.clone().invert();H.G.traverse(o=>{if(!o.isMesh)return;const b=new T.Box3().setFromObject(o,true);L.push([o.name.slice(0,14),o.material.name.slice(0,16),...[b.min.x-6,b.max.x-6,b.min.y,b.max.y,b.min.z-13.5,b.max.z-13.5].map(v=>+v.toFixed(2))])});return JSON.stringify([H.G.position.toArray(),H.G.scale.toArray()])+'\\n'+L.map(l=>l.join(' ')).join('\\n')}"))
        await ev("()=>{__j.avancer(3,.05)}");await vue(p,[8.2,2.1,16.6],[6,1.1,14.3],'/tmp/dd1.jpg');await ev("async()=>{const m=await import('./portes.js');m.penturesDe(G).portes(1);__j.avancer(60,.05)}");await p.wait_for_timeout(1500);await ev("()=>__j.avancer(60,.05)");await vue(p,[8.2,2.1,16.6],[6,1.1,14.3],'/tmp/dd2.jpg')
        print(await ev("async()=>{const T=await import('three'),L=[];G.updateWorldMatrix(true,true);G.traverse(o=>{if(!o.isMesh||!o.visible)return;const b=new T.Box3().setFromObject(o,true);if(b.max.y>1.15&&b.max.z-13.5>1.05)L.push([o.name,o.material.name,o.material.color?.getHexString(),o.parent.name,[b.min.x-6,b.max.x-6,b.min.y,b.max.y,b.min.z-13.5,b.max.z-13.5].map(v=>v.toFixed(2)).join(' ')].join('|'))});return L.join('\\n')}"))
        await b.close()
asyncio.run(main())
