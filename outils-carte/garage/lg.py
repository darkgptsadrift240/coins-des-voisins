exec(open('/home/claude/drift/L.py').read())
# coup d'oeil au garage large : vue de plusieurs endroits
VUES={'porte':(0,1.75,17.5,0,1.6,-10),'gauche':(-6,2.6,12,-30,1.2,-12),'droite':(6,2.6,12,30,1.2,-12),'allee':(-30,2.2,-3.5,20,1.4,-6),'haut':(0,5.0,18.6,0,0,-6),'fond':(-22,2.0,-9,10,1.4,14),'lave':(-28,2.2,-1,-28.4,1.2,-14),'atelier':(17,2.2,-3,19,1.2,-18),'salon':(27,1.8,-6,31,1.1,-16),'ile':(-14,1.7,-3.5,-14,.8,4)}
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25): await p.wait_for_function("f=>{__j.avancer(1,.05);return (0,eval)(f)}",arg=f,polling=110,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",40)
        print('D',await ev("()=>[__j.grand.D,__j.grand.places().length,__j.grand.temps()]"))
        await photo(p,'g_entree');print(await ev("()=>{const r=__j.R.info.render;return[r.calls,r.triangles]}"))
        Q=sys.argv[1].split(',') if len(sys.argv)>1 else list(VUES)
        for q in Q:
            x,y,z,tx,ty,tz=VUES[q]
            await ev("([x,z])=>{__j.voyager_(920+x,z,0);__j.touches.a=0}",[x,z])
            for _ in range(9): await ev(A,2);await p.wait_for_timeout(90)
            await ev("([x,y,z,a,b,c])=>{const c_=__j.cam;__j.persos.dehors.g.visible=false;c_.position.set(920+x,y,z);c_.lookAt(920+a,b,c);c_.updateMatrixWorld();__j.R.shadowMap.needsUpdate=true;__j.R.render(__j.grand.ME?__j.persos.dehors.g.parent:null,c_)}",[x,y,z,tx,ty,tz])
            await ev("()=>{if(!document.getElementById('nu_')){const s=document.createElement('style');s.id='nu_';s.textContent='body>*:not(canvas):not(script){visibility:hidden!important}';document.head.append(s)}}");print(q,await ev("()=>{const r=__j.R.info.render;return[r.calls,r.triangles]}"));await p.screenshot(path=f'/tmp/im/g_{q}.jpg',type='jpeg',quality=86)
        print(erreurs()[:6]);await b.close()
jouer(main)
