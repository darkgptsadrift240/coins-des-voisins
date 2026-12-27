# la vue satellite : la fiche s'assoit sur les boutons (étroit, téléphone), pis la forêt a l'air d'une forêt
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'0')
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8790+int(SA),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=929,haut=869);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);J.avancer(4,.05);window.SC=()=>{let s=J.persos.dehors.g.parent;while(s.parent)s=s.parent;return s};window.PH=()=>{J.montrer();J.R.shadowMap.needsUpdate=true;J.R.render(SC(),J.cam);J.R.render(SC(),J.cam)};window.__ok=0;J.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        for h in(420,1000,3000):
            await ev("h=>{__j.ouvrirCiel?.({h})||__j.ciel.ouvrir({h})}",h)
            for _ in range(8):await p.wait_for_timeout(300);await ev("()=>__j.avancer(10,.05)")
            if h==1000:
                await p.mouse.click(430,380);await ev("()=>__j.avancer(4,.05)")
                r=await ev("()=>{const f=document.querySelector('#ciel .f').getBoundingClientRect(),b=document.querySelector('#ciel .b').getBoundingClientRect();return[f.height,f.bottom,b.top,b.bottom,innerHeight]}");ok('la fiche touche pas aux boutons',r[0]>20 and r[1]<=r[2] and r[3]<=r[4],r)
            await ev("()=>PH()");await p.screenshot(path=f'/tmp/sat_{h}_{SA}.jpg',type='jpeg',quality=90);await ev("()=>{document.querySelector('#ciel [data-c=fin]').click();__j.avancer(6,.05)}");await p.wait_for_timeout(400);await ev("()=>__j.avancer(20,.05)")
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
