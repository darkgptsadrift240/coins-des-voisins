exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
from PIL import Image
import io
# la marche image par image, de côté et de face : marche_vue.py [court]
C='court' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8921,prep="localStorage.setItem('chezmoi_saison','2');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:0,n:0}))",larg=900,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);document.body.insertAdjacentHTML('beforeend','<style>button,#haut,#joy,.pad,#mini,#compte,#vact,#citoyen,#pguide,#toast{opacity:0!important}</style>')}")
        await ev("()=>{window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        await ev("()=>{const b=document.getElementById('bcourir');if(%s)b.click()}"%('true' if C else 'false'))
        await p.keyboard.down('ArrowUp');await ev("()=>__j.avancer(40,.03)");n=12;S=Image.new('RGB',(n*150,2*330),'#fff')
        for i in range(n):
            await ev("d=>__j.avancer(1,d)",.050 if C else .075)
            for j,(a,dist) in enumerate(((1.5708,3.4),(0,3.4))):
                await ev("""([a,d])=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const g=__j.persos.dehors.g,p=g.position,c=g.rotation.y+a;__j.montrer();const cp=__j.cam.position.clone(),cq=__j.cam.quaternion.clone(),f=__j.cam.fov;__j.cam.fov=36;__j.cam.updateProjectionMatrix();__j.cam.position.set(p.x+Math.sin(c)*d,p.y+1.0,p.z+Math.cos(c)*d);__j.cam.lookAt(p.x,p.y+.88,p.z);__j.cam.updateMatrixWorld();__j.R.shadowMap.needsUpdate=true;__j.R.render(sc,__j.cam);__j.cam.position.copy(cp);__j.cam.quaternion.copy(cq);__j.cam.fov=f;__j.cam.updateProjectionMatrix()}""",[a,dist])
                im=Image.open(io.BytesIO(await p.screenshot(type='jpeg',quality=90)));w,h=im.size;q=im.crop((w//2-150,30,w//2+150,h-30)).resize((150,330));S.paste(q,(i*150,j*330))
        await p.keyboard.up('ArrowUp');S.save('/tmp/marche_%s.jpg'%('c' if C else 'm'),quality=92);await ev("()=>__j.avancer(30,.05)");await b.close()
asyncio.run(main())
