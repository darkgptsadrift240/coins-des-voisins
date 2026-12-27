exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,io
from PIL import Image
async def main():
    async with async_playwright() as pw:
        I=[]
        for i,(s,n) in enumerate((('0',3),('0',0))):
            b,p=await ouvrir(pw,8931+i,prep="localStorage.setItem('chezmoi_saison','%s');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:%d,n:%d}));"%(s,n,n),larg=900,haut=560);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.on('console',lambda m:print('C',m.text[:300]) if m.type in('error','warning') and 'ERR_' not in m.text and '404' not in m.text else None)
            print(await ev("()=>[__j.persos.dehors.g.position.x|0,__j.R.info.render.frame,!!document.getElementById('ouverture')]"))
            await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
            r=await ev("""async()=>{const J=__j,R=J.R,X=J.chemin.X;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;const O=[];
            for(const[x,z,c]of[[245,-700,0],[511,-2935,0]]){J.voyager(X+x,z,c);await J.chemin.preparer(X+x,z);J.avancer(30,.05);R.setPixelRatio(1);R.setSize(900,560,false);R.info.autoReset=false;R.info.reset();R.shadowMap.needsUpdate=true;R.render(S,J.cam);const a=R.info.render.triangles,ac=R.info.render.calls;R.info.reset();R.shadowMap.needsUpdate=false;R.render(S,J.cam);O.push([a,ac,R.info.render.triangles,R.info.render.calls,R.domElement.toDataURL('image/jpeg',.92)])}return O}""")
            for q in r:print(s,n,q[:4]);I.append(Image.open(io.BytesIO(base64.b64decode(q[4].split(',')[1]))))
            await b.close()
    o=Image.new('RGB',(1800,560*3))
    for i,im in enumerate(I):o.paste(im,(i%2*900,i//2*560))
    o.save('/tmp/omb.jpg',quality=88)
asyncio.run(main())
