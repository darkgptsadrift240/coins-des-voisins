exec(open('/home/claude/drift/L.py').read())
# le mode photo
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:400]),flush=True)
async def main():
    import base64,io
    from PIL import Image,ImageStat
    async with async_playwright() as pw:
        tel=len(sys.argv)>1 and sys.argv[1]=='tel';P='t' if tel else 'o';W,H=(390,844) if tel else (1280,720)
        b,p=await chezmoi(pw,W,H,tel=tel);ev=p.evaluate
        await ev("()=>__j.avancer(6,.05)");av=await ev("()=>[__j.cam.fov,__j.persos.dehors.g.visible]")
        await ev("()=>document.getElementById('bphoto').click()");await p.wait_for_timeout(900);ok('ouvert',await ev("()=>!!__j.photo()?.actif()"));D="()=>__j.dessiner?__j.dessiner(0,.03):__j.montrer()";await ev(D);await p.wait_for_timeout(300);await p.screenshot(path=f'/tmp/im/ph{P}1.jpg',type='jpeg',quality=86)
        ok('le jeu est caché',await ev("()=>getComputedStyle(document.getElementById('bctrl')).visibility==='hidden'&&getComputedStyle(document.querySelector('.mph .pr')).visibility==='visible'"))
        # tourner et approcher
        p0=await ev("()=>__j.cam.position.toArray()")
        await p.mouse.move(W/2,H*.35);await p.mouse.down();await p.mouse.move(W/2+140,H*.35+20,steps=5);await p.mouse.up();await ev(D);p1=await ev("()=>__j.cam.position.toArray()");ok('tourner bouge la caméra',sum(abs(a-b) for a,b in zip(p0,p1))>.4,(p0,p1))
        await p.mouse.wheel(0,-300);await ev(D);await ev("()=>[...document.querySelectorAll('.mph .rg button')].find(b=>/Réglages/.test(b.textContent)).click()");await ev("()=>[...document.querySelectorAll('.mph .pan button')].find(b=>/Cinéma/.test(b.textContent)).click()");await ev(D);await p.wait_for_timeout(400);await p.screenshot(path=f'/tmp/im/ph{P}2.jpg',type='jpeg',quality=86)
        ok('le panneau tient dans l’écran',await ev("()=>{const r=document.querySelector('.mph .pan').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0}"))
        # même recette aperçu / photo
        await ev("()=>[...document.querySelectorAll('.mph .rg button')].find(b=>/Réglages/.test(b.textContent)).click()")
        for n,st in enumerate(('Cinéma','Vieille photo','Noir et blanc')):
            await ev("s=>{const R=document.querySelectorAll('.mph .rg button');const q=[...R].find(b=>/Réglages/.test(b.textContent));q.click();[...document.querySelectorAll('.mph .pan button')].find(b=>b.textContent.includes(s)).click();q.click()}",st);await ev("()=>{document.querySelector('.mph .bas').style.visibility='hidden';document.querySelector('.mph .aide').hidden=true}");await ev(D);await p.wait_for_timeout(300);s=Image.open(io.BytesIO(await p.screenshot())).convert('RGB');await ev("()=>{document.querySelector('.mph .bas').style.visibility=''}")
            await ev("()=>__j.photo().prendre()");await p.wait_for_function("()=>__j.photo().ouvertRes",timeout=20000);u=await ev("async()=>{const r=await fetch(document.querySelector('.mph .res img').src);const b=await r.blob();return new Promise(o=>{const f=new FileReader();f.onload=()=>o(f.result);f.readAsDataURL(b)})}");f=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
            if n==0: f.save(f'/tmp/im/ph{P}3.jpg',quality=88);print('   photo',f.size);ok('assez grande',max(f.size)>=1900,f.size);await p.screenshot(path=f'/tmp/im/ph{P}4.jpg',type='jpeg',quality=86)
            g=lambda i:[ImageStat.Stat(i.resize((64,64)).crop(c)).mean for c in((16,16,48,48),(0,0,16,16))];A,Z=g(s),g(f);dm=max(abs(a-b) for q,w in zip(A,Z) for a,b in zip(q,w));ok('%s : l’aperçu et la photo pareils (écart %.1f / 255)'%(st,dm),dm<9,(A,Z))
            await ev("()=>[...document.querySelectorAll('.mph .res button')].find(b=>/Une autre/.test(b.textContent)).click()")
        # formats, libre, miniature
        for f_ in range(3): await ev("()=>[...document.querySelectorAll('.mph .rg button')].find(b=>/🖼️/.test(b.textContent)).click()")
        await ev("()=>{const r=__j.photo().reg;Object.assign(r,{cou:1.2,con:1.1,lum:1,cha:.1,coi:0,gra:.4,min_:.8,pen:6})}");await ev("()=>[...document.querySelectorAll('.mph .rg button')].find(b=>/Autour/.test(b.textContent)).click()");await p.keyboard.down('ArrowUp');await ev("()=>{__j.avancer(8,.05)}");await p.keyboard.up('ArrowUp');await p.keyboard.press('Space');await p.wait_for_function("()=>__j.photo().ouvertRes",timeout=20000);await p.wait_for_timeout(400);q=await ev("()=>__j.photo().dim");ok('carré',abs(q[0]-q[1])<=2,q);await p.screenshot(path=f'/tmp/im/ph{P}5.jpg',type='jpeg',quality=86);ok('le bouton Enregistrer a un nom de fichier',await ev("()=>/^Chez-moi_.*\\.jpg$/.test([...document.querySelectorAll('.mph .res a')][0].download)"))
        await p.keyboard.press('Escape');await p.keyboard.press('Escape');await ev("()=>__j.avancer(3,.05)");await p.wait_for_timeout(200);z=await ev("()=>[__j.photo().actif(),document.body.classList.contains('photo'),__j.cam.fov,__j.R.domElement.style.filter,getComputedStyle(document.getElementById('bphoto')).visibility]");ok('sorti, tout est revenu',not z[0] and not z[1] and abs(z[2]-av[0])<.6 and z[3]=='',(av,z))
        x0=await ev("()=>__j.persos.dehors.g.position.toArray()");await p.keyboard.down('ArrowUp');await ev("()=>__j.avancer(12,.05)");await p.keyboard.up('ArrowUp');x1=await ev("()=>__j.persos.dehors.g.position.toArray()");ok('on remarche après',sum(abs(a-b) for a,b in zip(x0,x1))>.2,(x0,x1))
        ok('aucune erreur',not erreurs(),erreurs()[:4]);print('%d / %d'%(sum(B),len(B)));await b.close()
jouer(main)
