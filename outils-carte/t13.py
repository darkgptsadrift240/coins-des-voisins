exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8889,larg=1280,haut=720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:400]) if m.type=='warning' and any(q in m.text for q in('vie','ruby','geste','rive')) else None);n=[0]
        async def photo(q=''):
            await ev("()=>{__j.montrer()}");await p.screenshot(path=f'/home/claude/drift/vi{n[0]}.jpg',type='jpeg',quality=86);n[0]+=1
        async def va(x,z,c=0): await ev("([x,z,c])=>{const P=__j.persos.dehors;P.g.position.x=2400+x;P.g.position.z=z;P.cap=P.yaw=c;__j.avancer(4,.05)}",[x,z,c])
        async def clic(t): return await ev("t=>{const b=[...document.querySelectorAll('#ract button,#rtat button')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b}",t)
        # caméra libre pour les photos
        async def vise(px,py,pz,tx,ty,tz,f=45): await ev("a=>{const c=__j.cam,g=__j.bord.groupe();__j.montrer();c.clearViewOffset();c.position.set(2400+a[0],a[1]+g.position.y,a[2]);c.lookAt(2400+a[3],a[4]+g.position.y,a[5]);c.fov=a[6];c.updateProjectionMatrix();__j.R.render(__j.persos.dehors.g.parent,c)}",[px,py,pz,tx,ty,tz,f]);await p.screenshot(path=f'/home/claude/drift/vi{n[0]}.jpg',type='jpeg',quality=86);n[0]+=1
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.avancer(20,.05)}");await p.wait_for_function("()=>__j.bord.vie&&__j.bord.tatou",timeout=60000)
        r=await ev("()=>__j.bord.gens.map(I=>I.surnom)");ok('tout le monde est là',all(q in r for q in('Ti-Bois','Flammèche','Ruby','Ti-Ventre')),r)
        await va(-3.5,-3.6,0);await ev("()=>__j.avancer(30,.05)");ok('le jongleur jongle',await ev("()=>{const a=__j.bord.vie.jong.P.geometry.attributes.position;return a.getY(0)>.6}"));await vise(3.2,1.7,6.4,.6,1.45,3.2);
        # le bûcheron : une ronde au complet
        r=await ev("()=>{const v=__j.bord.vie,o=v.marcheurs[0],vu={};let lance=0;for(let i=0;i<1500;i++){__j.avancer(1,.04);vu[o.i]=1;if(v.vol)lance=1}return[Object.keys(vu).length,lance]}");ok('le bûcheron fait sa ronde et lance une bûche',r==[8,1],r)
        await ev("()=>{const o=__j.bord.vie.marcheurs[0];for(let i=0;i<4000&&!(o.i===1&&o.t>.9);i++)__j.avancer(1,.04)}");await vise(-2.2,1.5,2.4,-3.6,.95,.2,40)
        await ev("()=>{const o=__j.bord.vie.marcheurs[0];for(let i=0;i<4000&&!(o.i===3&&o.t>2.5);i++)__j.avancer(1,.04)}");await vise(-2.2,1.6,.6,-5.4,.8,3.0,40)
        # Ti-Ventre
        await ev("()=>{const o=__j.bord.vie.marcheurs[1];for(let i=0;i<4000&&!(o.i===3&&o.t>9);i++)__j.avancer(1,.04)}");await vise(-5.6,1.5,6.6,-6.6,1.3,8.6,38);await ev("()=>{const o=__j.bord.vie.marcheurs[1];for(let i=0;i<5000&&!(o.i===9&&o.t>10);i++)__j.avancer(1,.04)}");await vise(-5.6,1.5,6.6,-6.6,1.3,8.6,38);await vise(-14.2,1.5,5.0,-12.4,1.3,6.0,42)
        # moi : bière et blé d'Inde
        await va(-1.4,7.4,2.6);ok('prendre une bière',await clic('bière'));await ev("()=>__j.avancer(16,.05)");await vise(-.2,1.6,5.9,-1.4,1.35,7.4,36);await ev("()=>__j.avancer(24,.05)");r=await ev("()=>{const I=__j.persos.dehors.reel,g=__j.bord.groupe();const V=I.os.Head.position.constructor,h=I.os.Head.getWorldPosition(new V()),m=I.os.R_Hand.getWorldPosition(new V());return h.distanceTo(m)}");ok('la bière monte à la bouche',r<.36,r);await vise(-.2,1.6,5.9,-1.4,1.35,7.4,36);ok('la déposer',await clic('Déposer'))
        await va(15.1,-.1,0);ok('prendre un blé d’Inde',await clic('blé d’Inde'));await ev("()=>__j.avancer(110,.05)");r=await ev("()=>{const I=__j.persos.dehors.reel,V=I.os.Head.position.constructor,h=I.os.Head.getWorldPosition(new V());return['R','L'].map(c=>I.os[c+'_Hand'].getWorldPosition(new V()).distanceTo(h))}");ok('mangé à deux mains',max(r)<.47,r);await vise(16.6,1.6,-1.6,15.1,1.35,-.1,36);await clic('Jeter')
        # la boutique
        await va(8.2,10.8,0);await ev("()=>__j.avancer(8,.05)");await photo();await vise(10.6,2.2,9.6,7.8,1.7,14.4,56)
        r=await ev("()=>[__j.bord.permis(2400+5.7,13.95),__j.bord.permis(2400+8.15,13.95),__j.bord.permis(2400+8.15,11.9)]");ok('on passe juste par la porte',r==[False,True,True],r)
        await va(8.15,14.8,.25);await ev("()=>__j.avancer(16,.05)");ok('dedans',await ev("()=>__j.bord.tatou.la"));await photo();await vise(7.6,2.5,9.5,7.6,1.1,16.7,46);await vise(10.2,1.6,14.5,8.9,1.2,16.1,40)
        ok('voir les dessins',await clic('Voir les dessins'));await p.wait_for_function("()=>!document.getElementById('rtat').hidden",timeout=20000);await p.wait_for_timeout(300);await photo()
        r=await ev("()=>[document.querySelectorAll('#rtat .m button').length,[...document.querySelectorAll('#rtat [data-q]')].map(b=>b.textContent)]");ok('43 choix, 4 places',r[0]==43 and len(r[1])==4,r)
        await ev("()=>document.getElementById('rtatgo').click()");await p.wait_for_timeout(500);await ev("()=>__j.avancer(130,.05)");await photo();await ev("()=>__j.avancer(175,.05)");await photo();ok('le tatou est gardé',await ev("()=>JSON.parse(localStorage.getItem('chezmoi_tatou')).length===1"));await p.wait_for_timeout(200);await ev("()=>__j.avancer(60,.05)");await p.wait_for_timeout(500);await ev("()=>__j.avancer(6,.05)");ok('relevé après',await ev("()=>!__j.bord.tatou.seance&&!document.body.classList.contains('tatou')"));await photo()
        # mollet et manche
        await ev("()=>{const t=__j.bord.tatou;Object.assign(t.choix,{m:'montagne',z:'l',f:0,t:'g',c:1});t.commencer()}");await p.wait_for_timeout(500);await ev("()=>__j.avancer(230,.05)");await photo();await ev("()=>__j.avancer(130,.05)");await p.wait_for_timeout(500);await ev("()=>__j.avancer(4,.05)")
        await ev("()=>{const t=__j.bord.tatou;Object.assign(t.choix,{m:'manche',z:'L'});t.commencer()}");await p.wait_for_timeout(500);await ev("()=>__j.avancer(440,.05)");await photo();await ev("()=>__j.avancer(120,.05)");await p.wait_for_timeout(500);await ev("()=>__j.avancer(4,.05)")
        await va(8.15,11.4,0);await ev("()=>__j.avancer(10,.05)");await vise(7,1.5,13.2,8.15,.95,11.4,42);ok('ressorti',await ev("()=>!__j.bord.tatou.la"))
        ok('aucune erreur',not er,er[:4]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())
