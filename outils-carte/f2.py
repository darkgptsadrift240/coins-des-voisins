exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64
from PIL import Image
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8898,larg=1100,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:700]))
        await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'));await ev("()=>{__j.bord.musique.essai=1}");await ev("()=>__j.allerRive('x')");await ev("m=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment(m);__j.avancer(20,.05)}",'nuit' if 'nuit' in sys.argv else 'soir')
        await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.gens.length>14&&__j.bord.gens.some(g=>g.surnom==='Flammèche')",timeout=90000);await p.wait_for_timeout(1500)
        await ev("()=>{__j.persos.dehors.g.position.set(2400+5.2,0,-3.0);__j.avancer(20,.05)}")
        L=[]
        for i in range(6):
            await ev("n=>{__j.avancer(n,.05)}",240 if not i else 480);d=await ev("""()=>{const c=__j.cam,g=__j.bord.groupe();__j.montrer();const P=__j.persos.dehors;P.g.visible=false;c.clearViewOffset();const J=__j.bord.gens.find(g=>g.surnom==='Flammèche'),o=J.racine.position,a=J.racine.rotation.y+.35;c.position.set(2400+o.x+Math.sin(a)*3.6,1.5+g.position.y,o.z+Math.cos(a)*3.6);c.lookAt(2400+o.x,1.3+g.position.y,o.z);c.fov=46;c.updateProjectionMatrix();__j.R.render(P.g.parent,c);P.g.visible=true;return __j.R.domElement.toDataURL('image/jpeg',.88)}""");open(f'/tmp/jg{i}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        await b.close()
asyncio.run(main())
