exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,io
from PIL import Image
async def main():
    async with async_playwright() as pw:
        I=[]
        for s in('2','3','0'):
            b,p=await ouvrir(pw,8979-int(s),prep="localStorage.setItem('chezmoi_saison','%s');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:0,n:0}));"%s,larg=1000,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
            await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route');const X=J.chemin.X;J.voyager(X+760,-2900,0);await J.chemin.preparer(X+760,-2900);for(let i=0;i<20;i++)J.avancer(1,.05)}")
            for k in((9,8) if s=='3' else (14,) if s=='2' else (14,5)):
                r=await ev("""async k=>{const J=__j,R=J.R,X=J.chemin.X;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;let m=null,n=0,N={};J.chemin.groupe.traverse(o=>{if(o.name==='fleurs'){const p=o.geometry.attributes.position.array,u=o.geometry.attributes.uv.array;for(let i=0;i<p.length/12;i++){const ty=Math.floor((u[i*8]+.05)*4)+4*Math.floor((1-u[i*8+5]+.02)*4);N[ty]=(N[ty]||0)+1;if(ty!==(k===14&&p.length&&__s!=='0'?13:k))continue;const x=(p[i*12]+p[i*12+3])/2,z=(p[i*12+2]+p[i*12+5])/2,d=Math.hypot(x-760,z+2900);if(!m||d<m.d)m={d,x,z}}}});if(!m)return[N];J.voyager(X+m.x+4.5,m.z+3.5,0);await J.chemin.preparer(X+m.x+4,m.z+3);J.avancer(6,.05);const y=(x,z)=>J.chemin.dy(X+x,z);J.persos.dehors.g.visible=false;J.cam.position.set(X+m.x+5.2,y(m.x+5.2,m.z+4.4)+2.3,m.z+4.4);J.cam.lookAt(X+m.x-.4,y(m.x,m.z)+.7,m.z-.4);J.cam.fov=60;J.cam.updateProjectionMatrix();J.cam.updateMatrixWorld();R.setPixelRatio(1);R.setSize(1000,600,false);R.shadowMap.needsUpdate=true;R.render(S,J.cam);return[N,m,R.domElement.toDataURL('image/jpeg',.92)]}""".replace("__s","'%s'"%s),k)
                print(s,k,r[:2])
                if len(r)>2:I.append(Image.open(io.BytesIO(base64.b64decode(r[2].split(',')[1]))))
            await b.close()
    o=Image.new('RGB',(2000,600*((len(I)+1)//2)))
    for i,im in enumerate(I):o.paste(im,(i%2*1000,i//2*600))
    o.save('/tmp/pot.jpg',quality=88)
asyncio.run(main())
