exec(open('/home/claude/drift/L.py').read())
NIV=int(sys.argv[1]) if len(sys.argv)>1 else 3
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,larg=900,haut=560,patron=True,prep=f"localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{NIV},n:{NIV}}}));localStorage.setItem('chezmoi_saison','3');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau')");ev=p.evaluate
        await ev("()=>{__j.R.setAnimationLoop(null);window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok&&__j.chemin.pret()}",polling=250,timeout=80000)
        await ev("()=>{__j.chauf.appeler()}")
        await p.wait_for_function("()=>{for(let i=0;i<6;i++)__j.avancer(1,.05);return ['attend','gare'].includes(__j.chauf.etat.e)}",polling=120,timeout=40000)
        await ev("()=>{const e=__j.chauf.etat;__j.voyager_(__j.chemin.X+e.x+3,e.z+1,0);for(let i=0;i<8;i++)__j.avancer(1,.05)}")
        await ev("()=>{[...document.querySelectorAll('#chbar button')].find(b=>/Embarquer/.test(b.textContent)).click();for(let i=0;i<5;i++)__j.avancer(1,.05);const q=__j.guide.places().find(q=>/glise/.test(q.n))||__j.guide.places()[0];__j.chauf.aller(q)}")
        await p.wait_for_function("()=>{for(let i=0;i<8;i++)__j.avancer(1,.05);return __j.chauf.etat.vit>7&&!__j.chauf.etat.vire}",polling=120,timeout=40000)
        # tremblement : où est l'auto dans l'image, avec des images de durée inégale
        r=await ev("""()=>{const J=__j,c=J.cam,V=c.position.clone(),L=[];const dts=[.016,.05,.02,.045,.016,.06,.018,.05,.025,.04];for(const d of dts){J.avancer(1,d);const e=J.chauf.etat;c.updateMatrixWorld();const X=J.chemin.X+e.x-c.position.x,Z=e.z-c.position.z;const s=Math.sin(e.cap),k=Math.cos(e.cap);L.push(+(X*s+Z*k).toFixed(3))}return L}""");print('distance caméra → auto (m), images inégales :',r)
        await photo(p,'k0')
        # scintillement : deux images collées, moteur arrêté
        for i in range(3):
            await ev("()=>{__j.avancer(1,.0001);__j.montrer()}");await p.screenshot(path=f'/tmp/im/kk{i}.png')
        import numpy as np
        from PIL import Image
        a=[np.asarray(Image.open(f'/tmp/im/kk{i}.png').convert('RGB')).astype(int) for i in range(3)];d=np.abs(a[1]-a[2]).max(2)[150:520,250:650];print('points qui changent sans bouger :',int((d>12).sum()))
        for i in range(6):
            await ev("()=>{__j.avancer(1,.033);__j.montrer()}");await p.screenshot(path=f'/tmp/im/kk{i}.png')
        im=[Image.open(f'/tmp/im/kk{i}.png').convert('RGB').crop((230,170,670,540)) for i in range(6)];o=Image.new('RGB',(1320,740))
        for i,q in enumerate(im):o.paste(q,((i%3)*440,(i//3)*370))
        o.save('/tmp/im/kk.jpg',quality=90);print(erreurs()[:3]);await b.close()
jouer(main)
