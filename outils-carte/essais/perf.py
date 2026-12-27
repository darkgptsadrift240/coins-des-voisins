exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# compare la version en ligne et la nouvelle : appels, triangles, temps du calcul par image (sans le dessin)
import os
async def main():
    async with async_playwright() as pw:
        for port,doss in((8911,sys.argv[1]),):
            b,p=await ouvrir(pw,port,larg=1280,haut=720);ev=p.evaluate
            await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
            await ev("()=>__j.allerRive('x')");await p.wait_for_timeout(6000)
            for nom,x,z,c in(('piste',6.8,-1,0),('entrée',17.5,24,3.14),('pelouse',-8,8,1.2)):
                r=await ev("""([x,z,c])=>{__j.R.setAnimationLoop(null);const P=__j.persos.dehors;P.g.position.set(2400+x,0,z);P.cap=P.yaw=c;__j.avancer(30,.05);const i=__j.R.info;i.autoReset=false;i.reset();__j.montrer();const o=[i.render.calls,i.render.triangles];i.autoReset=true;const f=__j.R.render;__j.R.render=()=>{};const t=performance.now();__j.avancer(100,.016);const d=(performance.now()-t)/100;__j.R.render=f;return[...o,+d.toFixed(2),i.memory.textures,i.memory.geometries]}""",[x,z,c]);print(nom,r)
            await b.close()
asyncio.run(main())
