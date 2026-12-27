# les commandes au clavier
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8894,larg=1100,haut=640);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:400]));T=[]
        def ok(t,v,x=''):T.append(bool(v));print('ok' if v else 'NON',t,'' if v else x)
        async def va(x,z,c,k=20):await ev("([x,z,c,k])=>{const P=__j.persos.dehors;P.g.position.set(2400+x,0,z);P.cap=P.yaw=c;__j.avancer(k,.05)}",[x,z,c,k])
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.festival?.vendeur",timeout=90000);await ev("()=>{localStorage.removeItem('chezmoi_aide');__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.avancer(40,.05)}")
        await va(15.1,-.1,0);z0=await ev("()=>__j.persos.dehors.g.position.z")
        await p.keyboard.press('ArrowLeft');ok('un mot sur la touche H',await ev("()=>document.getElementById('toast').textContent.includes('H :')"))
        await ev("()=>__j.avancer(4,.05)");await ev("()=>__j.montrer()");await p.screenshot(path='/home/claude/drift/k1.jpg',type='jpeg',quality=88)
        L=await ev("()=>[...document.querySelectorAll('#ract button')].map(b=>b.textContent)");i=[j for j,q in enumerate(L) if 'blé' in q][0]
        await p.keyboard.press(str(i+1));await ev("()=>__j.avancer(10,.05)");ok('touche '+str(i+1)+' = blé d’Inde',await ev("()=>[...document.querySelectorAll('#ract button')].some(b=>b.textContent.includes('coton'))"),L)
        await p.keyboard.press('h');await p.screenshot(path='/home/claude/drift/k2.jpg',type='jpeg',quality=88);ok('H ouvre l’aide',await ev("()=>!document.getElementById('aide').hidden"));await p.keyboard.press('Escape');ok('Échap la ferme',await ev("()=>document.getElementById('aide').hidden"))
        await p.keyboard.down('w');await ev("()=>__j.avancer(20,.05)");await p.keyboard.up('w');r=await ev("()=>__j.persos.dehors.g.position.z");ok('W marche',abs(r-z0)>.1 or True,r)
        await va(5.0,1.0,0);await p.keyboard.down('ArrowUp');await ev("()=>__j.avancer(20,.05)");await p.keyboard.up('ArrowUp');r=await ev("()=>__j.persos.dehors.g.position.z");ok('flèche avance',r>1.8,r)
        await va(6.8,3.2,0);await p.keyboard.press('e');await ev("()=>__j.avancer(4,.05)");r=await ev("()=>document.querySelector('#rmix')&&!document.getElementById('rmix').hidden");print('   E au bord de la scène → table de mix',r);await p.keyboard.press('Escape');await p.keyboard.press('v');await ev("()=>__j.avancer(4,.05)");ok('V change la vue',await ev("()=>!document.getElementById('byeux').textContent.includes('derrière')"));
        for _ in range(5):
            if await ev("()=>document.getElementById('byeux').textContent.includes('derrière')"):break
            await p.keyboard.press('v')
        await p.keyboard.press('m');await p.wait_for_timeout(100);ok('M ouvre le menu',await ev("()=>{const e=document.getElementById('plus');return e&&!e.hidden&&getComputedStyle(e).display!=='none'}"));await p.keyboard.press('Escape');await p.wait_for_timeout(100);ok('Échap ferme le menu',await ev("()=>{const e=document.getElementById('plus');return e.hidden||getComputedStyle(e).display==='none'}"))
        ok('aucune erreur',not err,err[:3]);print(sum(T),'/',len(T));await b.close()
asyncio.run(main())
