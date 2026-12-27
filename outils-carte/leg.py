exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,io,sys
from PIL import Image
async def main():
    async with async_playwright() as pw:
        I=[]
        for i,(s,n) in enumerate((('0',4),('3',3))):
            b,p=await ouvrir(pw,8960+i,prep="localStorage.setItem('chezmoi_saison','%s');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:%d,n:%d}));"%(s,n,n),larg=900,haut=560);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.on('console',lambda m:print('C',m.text[:300]) if m.type in('error','warning') and 'http' not in m.text.lower() else None)
            await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
            for(x,z,cx,cz,cy,tx,tz)in((215,-1400,219,-1396,2.4,200,-1420),(402,-2618,402,-2618,2.0,388,-2600)):
                r=await ev("""async([x,z,cx,cz,cy,tx,tz])=>{const J=__j,R=J.R,X=J.chemin.X;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;J.voyager(X+x,z,0);await J.chemin.preparer(X+x,z);J.avancer(8,.05);const y=(x,z)=>J.chemin.dy(X+x,z);J.cam.position.set(X+cx,y(cx,cz)+cy,cz);J.cam.lookAt(X+tx,y(tx,tz)+1,tz);J.cam.fov=62;J.cam.updateProjectionMatrix();J.cam.updateMatrixWorld();R.setPixelRatio(1);R.setSize(900,560,false);R.shadowMap.needsUpdate=true;R.render(S,J.cam);const K={};S.traverseVisible(o=>{if(o.isInstancedMesh&&/branches|feuilles|aiguilles/.test(o.material.name))K[o.material.name]=(K[o.material.name]||0)+o.count});return[R.shadowMap.type,R.getContext().getContextAttributes().antialias,J.qual.niveau,K,R.info.render.triangles,R.info.programs.length,R.domElement.toDataURL('image/jpeg',.92)]}""",[x,z,cx,cz,cy,tx,tz])
                print(s,n,r[:6]);I.append(Image.open(io.BytesIO(base64.b64decode(r[6].split(',')[1]))))
            await b.close()
    o=Image.new('RGB',(1800,560*4))
    for i,im in enumerate(I):o.paste(im,(i%2*900,i//2*560))
    o.save('/tmp/leg.jpg',quality=88)
asyncio.run(main())
