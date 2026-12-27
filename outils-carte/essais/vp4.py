exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json,math
# voirpt.py saison qualité heure nom x z cap [nom x z cap ...] : une vraie photo du jeu à ces places-là (caméra derrière le bonhomme ; cap en degrés ; « h=8 » pour la hauteur de caméra libre : nom@cx,cy,cz>tx,ty,tz)
SA,QU,HE=sys.argv[1:4];A=sys.argv[4:]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8900+int(SA)*3+int(QU),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','{HE}');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{QU},n:{QU}}}))",larg=1280,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);document.body.insertAdjacentHTML('beforeend','<style>button,#haut,#joy,.pad,#mini,#compte,#vact,#citoyen,#pguide,#toast{opacity:0!important}</style>')}")
        await ev("()=>{window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        i=0
        while i<len(A):
            n=A[i]
            if '@' in n:
                n,jj,q=n.split('@');jx,jz=map(float,jj.split(','));c,t=q.split('>');c=[float(v) for v in c.split(',')];t=[float(v) for v in t.split(',')];i+=1;x,z=jx,jz
                await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0)}",[x,z])
            else:x,z,cap=map(float,A[i+1:i+4]);i+=4;c=None;await ev("([x,z,c])=>{__j.voyager(__j.chemin.X+x,z,c*Math.PI/180);__j.persos.dehors.yaw=c*Math.PI/180}",[x,z,cap])
            for _ in range(16):await p.wait_for_timeout(700);await ev("()=>__j.avancer(6,.05)")
            await ev("""([c,t])=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.montrer();if(c){const X=__j.chemin.X;__j.cam.position.set(X+c[0],c[1]+__j.chemin.dy(X+c[0],c[2]),c[2]);__j.cam.lookAt(X+t[0],t[1]+__j.chemin.dy(X+t[0],t[2]),t[2]);__j.cam.updateMatrixWorld()}__j.R.shadowMap.needsUpdate=true;__j.R.render(sc,__j.cam);__j.R.render(sc,__j.cam)}""",[c,t if c else None]);await p.wait_for_timeout(300);await p.screenshot(path=f'/tmp/v_{n}_{SA}{HE[0]}{QU}.jpg',type='jpeg',quality=93);print(n,await ev("()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;return[__j.R.info.render.calls,__j.R.info.render.triangles,sc.fog.near,sc.fog.far,sc.fog.color.getHexString()]}"))
        await b.close()
asyncio.run(main())
