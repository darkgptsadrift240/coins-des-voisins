exec(open('/home/claude/drift/t.py').read().split("B=[]")[0])
import json
USURE=1
CAM="""window.plan=(px,py,pz,vx,vy,vz,fov)=>{const c=__j.cam,S=__j.persos.dehors.g.parent;c.near=.1;c.clearViewOffset();c.aspect=960/540;c.fov=fov;c.position.set(px,py,pz);c.lookAt(vx,vy,vz);c.updateProjectionMatrix();__j.R.render(S,c);return __j.R.domElement.toDataURL('image/jpeg',.92)}"""
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8858,CAM);ev=p.evaluate
        await ev("()=>{document.getElementById('blac').click()}");await p.wait_for_function("()=>__j.lac.enDefi()",timeout=60000);await p.wait_for_timeout(2500)
        await ev("()=>{__j.char_.debarquer();__j.persos.dehors.g.visible=false}")
        for i,(k,r,v) in enumerate(json.loads(sys.argv[1])):
            await ev("k=>{for(const g of __j.items.dehors)if(g.position.x>1200)g.visible=false;let g=__j.items.dehors.find(o=>o.userData.cle===k);if(!g){__j.ajouter(k);g=__j.items.dehors.at(-1);__j.choisir(null)}g.visible=true;const d=__j.lac.axe[14];g.position.set(1600+d.x,0,d.z);g.rotation.y=.9;window.G=g}",k)
            await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
            await ev("([k,r])=>{__j.reglages[k]=r;const g=G;g.userData.int.userData.habiller();__j.persos.dehors.g.visible=false}",[k,r])
            if r.get('ph'): await ev("r=>G.userData.int.userData.lumieres(1,r.ph===2,r.ph===3)",r)
            if r.get('use'): await ev("()=>{const U=G.userData.int.userData.usure;U.laver();U.salir(.75);U.cogner(.9,1,.8);U.cogner(-.6,1,.5);U.cogner(1,-.35,.6);for(let i=0;i<30;i++)U.frotter(1)}")
            await p.wait_for_timeout(1200)
            d=await ev("([a,h,d,s])=>{const g=G,q=g.position,A=g.rotation.y+a;for(let i=0;i<12;i++)g.userData.int.userData.rouler(.01,s||0);return plan(q.x+Math.sin(A)*d,h,q.z+Math.cos(A)*d,q.x,.5,q.z,38)}",v)
            open(f'/home/claude/drift/k{i}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        await b.close()
    from PIL import Image
    n=len(json.loads(sys.argv[1]));o=Image.new('RGB',(1440,405*((n+1)//2)))
    for i in range(n): o.paste(Image.open(f'/home/claude/drift/k{i}.jpg').resize((720,405)),((i%2)*720,(i//2)*405))
    o.save('/home/claude/drift/m.jpg',quality=92)
asyncio.run(main())
