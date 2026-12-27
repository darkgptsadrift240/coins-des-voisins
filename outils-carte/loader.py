exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,io,json
from PIL import Image
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8937,prep="localStorage.setItem('chezmoi_saison','0');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:1,n:1}));",larg=900,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]));p.on('console',lambda m:print('C',m.text[:300]) if m.type in('error','warning') and 'ERR_' not in m.text and '404' not in m.text else None);I=[]
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route');const X=J.chemin.X;J.voyager(X-205,3885,0);await J.chemin.preparer(X-205,3885);for(let i=0;i<70;i++){J.avancer(1,.05);await new Promise(r=>setTimeout(r,45))}}")
        PH="""async([c,n])=>{const J=__j,R=J.R,X=J.chemin.X;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;for(let i=0;i<n;i++){J.avancer(1,.05);if(i%10===0)await new Promise(r=>setTimeout(r,5))}const L=S.getObjectByName('loader'),y=(x,z)=>J.chemin.dy(x,z);J.persos.dehors.g.visible=false;let q;if(c[0]==='L'){const a=L.children[1].rotation.y+c[1],d=c[2];q=[L.position.x+Math.sin(a)*d,c[3],L.position.z+Math.cos(a)*d,L.position.x+Math.sin(L.children[1].rotation.y)*1.2,1.5,L.position.z+Math.cos(L.children[1].rotation.y)*1.2,c[4]]}else q=[X+c[0],c[1],c[2],X+c[3],c[4],c[5],c[6]];J.cam.position.set(q[0],y(q[0],q[2])+q[1],q[2]);J.cam.lookAt(q[3],y(q[3],q[5])+q[4],q[5]);J.cam.fov=q[6];J.cam.updateProjectionMatrix();J.cam.updateMatrixWorld();R.setPixelRatio(1);R.setSize(900,600,false);R.shadowMap.needsUpdate=true;R.render(S,J.cam);J.persos.dehors.g.visible=true;return[[L.position.x-X,L.position.z].map(v=>+v.toFixed(1)),R.domElement.toDataURL('image/jpeg',.92)]}"""
        for c,n in json.loads(os.environ['V']):
            r=await ev(PH,[c,n]);print(r[0]);I.append(Image.open(io.BytesIO(base64.b64decode(r[1].split(',')[1]))))
        o=Image.new('RGB',(1800,600*((len(I)+1)//2)));[o.paste(im,(i%2*900,i//2*600)) for i,im in enumerate(I)];o.save('/tmp/loader.jpg',quality=88);await b.close()
import os;asyncio.run(main())
