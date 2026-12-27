exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# salle_vue.py id x,y,z>tx,ty,tz ... (repère de la salle) ; id « dep » = le dépanneur
Q=int(next((a[1:] for a in sys.argv if a[0]=='q' and a[1:].isdigit()),'0'))
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8871+Q,prep=f"localStorage.setItem('chezmoi_saison','2');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{Q},n:{Q}}}))",larg=1280,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);document.body.insertAdjacentHTML('beforeend','<style>button,#haut,#joy,.pad,#mini,#compte,#vact,#citoyen,#pguide,#toast,#dialogue_,#emplettes{opacity:0!important}</style>');window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        cur=None
        for a in sys.argv[1:]:
            if a[0]=='q' and a[1:].isdigit():continue
            id,q=a.split('@');c,t=[[float(v) for v in s.split(',')] for s in q.split('>')]
            if id!=cur:
                cur=id;r=await ev("async id=>{const S=id==='dep'?__j.depan||__j.dep:__j.salles;if(!S)return Object.keys(__j).join();const p=id==='dep'?S.entrer({x:0,z:0,cap:0}):S.entrer(id,{x:0,z:0,cap:0});let ok=0;p.then(()=>ok=1);for(let i=0;i<200&&!ok;i++){__j.avancer(1,.05);await new Promise(r=>setTimeout(r,60))}for(let i=0;i<14;i++){__j.avancer(4,.05);await new Promise(r=>setTimeout(r,120))}return id==='dep'?[S.X0,0]:[S.X0,S.salle()?.Z0]}",id)
                if isinstance(r,str):print(r);break
            await ev("([r,c,t])=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.montrer();__j.persos.dehors.g.visible=false;__j.cam.position.set(r[0]+c[0],c[1],r[1]+c[2]);__j.cam.lookAt(r[0]+t[0],t[1],r[1]+t[2]);__j.cam.updateMatrixWorld();__j.R.shadowMap.needsUpdate=true;__j.R.render(sc,__j.cam);__j.R.render(sc,__j.cam);__j.persos.dehors.g.visible=true}",[r,c,t]);await p.wait_for_timeout(250);n=sum(1 for z in sys.argv[1:sys.argv.index(a)] if z.startswith(id+'@'));await p.screenshot(path=f'/tmp/sv_{id}{n}_{Q}.jpg',type='jpeg',quality=93);print(id,n,await ev("()=>[__j.R.info.render.calls,__j.R.info.render.triangles]"))
        await b.close()
asyncio.run(main())
