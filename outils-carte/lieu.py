exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,io,os,json
from PIL import Image
V=json.loads(os.environ['V'])
async def main():
    async with async_playwright() as pw:
        I=[]
        b,p=await ouvrir(pw,int(os.environ.get('P','8831')),prep="localStorage.setItem('chezmoi_saison','%s');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:1,n:1}));"%os.environ.get('S','0'),larg=900,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]));p.on('console',lambda m:print('C',m.text[:300]) if m.type in('error','warning') and 'ERR_' not in m.text and '404' not in m.text else None)
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
        for v in V:
            q=await ev("""async([px,pz,cx,cz,h,tx,tz,ty,f])=>{const J=__j,R=J.R,X=J.chemin.X;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;J.voyager(X+px,pz,0);await J.chemin.preparer(X+px,pz);for(let i=0;i<50;i++){J.avancer(1,.05);await new Promise(r=>setTimeout(r,45))}const y=(x,z)=>J.chemin.dy(X+x,z);J.persos.dehors.g.visible=false;J.cam.position.set(X+cx,y(cx,cz)+h,cz);J.cam.lookAt(X+tx,y(tx,tz)+ty,tz);J.cam.fov=f;J.cam.updateProjectionMatrix();J.cam.updateMatrixWorld();R.setPixelRatio(1);R.setSize(900,600,false);R.shadowMap.needsUpdate=true;R.render(S,J.cam);J.persos.dehors.g.visible=true;return R.domElement.toDataURL('image/jpeg',.92)}""",v)
            I.append(Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))))
        o=Image.new('RGB',(1800,600*((len(I)+1)//2)));[o.paste(im,(i%2*900,i//2*600)) for i,im in enumerate(I)];o.save('/tmp/lieu.jpg',quality=88);await b.close()
asyncio.run(main())
