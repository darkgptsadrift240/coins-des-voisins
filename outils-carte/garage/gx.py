exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        sa=(sys.argv+['3'])[1]
        b,p=await chezmoi(pw,1000,563,prep="localStorage.setItem('chezmoi_saison','"+sa+"');");ev=p.evaluate
        await ev("()=>{window.f_=0;__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(80):
            await p.wait_for_timeout(400);await ev("()=>__j.avancer(1,.05)")
            if await ev("()=>window.f_"):break
        await ev("()=>{for(let i=0;i<20;i++)__j.avancer(1,.05)}")
        G=await ev("()=>__j.granges.liste()");print(len(G),[(round(g['x']),round(g['z']),round(g['t'],2),g['rue']) for g in G]);print(await ev("()=>{const p=__j.persos.dehors.g.position;return __j.granges.indice(p.x-7000,p.z)}"))
        import math
        for i in [int(x) for x in (sys.argv+['','0,1'])[2].split(',')] if len(sys.argv)>2 else [0,1]:
            g=G[i];s,c=math.sin(g['t']),math.cos(g['t'])
            await ev("([x,z,c])=>__j.voyager_(7000+x,z,c)",[g['x']+s*15+c*7,g['z']+c*15-s*7,g['t']+math.pi+.42])
            for _ in range(30): await ev("()=>{for(let i=0;i<4;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(260)
            await ev("()=>__j.montrer()");await photo(p,f'gr{i}a')
            import base64
            for q,(u,v,h) in enumerate(((9,17,3.2),(-14,3,4.5))):
                await ev("""([x,y,z,X,Z])=>{__j.avancer(1,.01);__j.montrer();const c=__j.cam;let s=__j.persos.dehors.g;while(s.parent)s=s.parent;const d=(a,b)=>__j.chemin?.dy?.(a,b)||0;c.position.set(7000+x,y,z);c.lookAt(7000+X,2.6,Z);c.fov=56;c.updateProjectionMatrix();c.updateMatrixWorld();__j.R.render(s,c);__j.R.render(s,c);window.im_=__j.R.domElement.toDataURL('image/jpeg',.9)}""",[g['x']+c*u+s*v,h,g['z']-s*u+c*v,g['x'],g['z']])
                open(f'/tmp/im/gx{sa}{q}.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]))
        print(erreurs()[:4]);await b.close()
jouer(main)
