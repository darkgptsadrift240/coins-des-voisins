exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json
def ok(n,c,x=''): print('  ok ' if c else 'CHEC',n,'' if c else x,flush=True)
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8962,larg=900,haut=600);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:200]))
        await ev("async()=>{const J=__j;J.voyager(3.4,11.2,0);J.ajouter('berline');const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2500));J.avancer(3,.05);J.char_.prendre(g);window.G_=g.userData.cle;await J.allerRoute('route');J.avancer(4,.05);document.body.classList.remove('touche');document.body.classList.add('physique')}")
        print('char :',await ev("()=>G_"))
        R="n=>{const L=[];for(let i=0;i<n;i++){__j.touches.a=1;__j.avancer(1,.05);const t=__j.char_.tableau();L.push([t.rapport,+t.kmh.toFixed(0),!!t.manuelle])}__j.touches.a=0;return L}"
        A=await ev(R,60);ok('automatique au départ',not A[-1][2] and max(a[0] for a in A)>1,A[::12]);print('   ',A[::12])
        await ev("()=>{__j.touches.r=1;__j.avancer(60,.05);__j.touches.r=0;__j.avancer(20,.05)}")
        await ev("()=>{document.getElementById('bvolant').click()}");ok('le bouton est dans Volant',await ev("()=>/automatique \\(AT\\)/.test(document.getElementById('bboite')?.textContent||'')"))
        await ev("()=>document.getElementById('bboite').click()");ok('un clic : manuelle',await ev("()=>/manuelle \\(MA\\)/.test(document.getElementById('bboite').textContent)&&localStorage.getItem('chezmoi_boite')==='m'"))
        await ev("()=>[...document.querySelectorAll('button')].filter(b=>b.textContent==='Fermer').forEach(b=>b.click())")
        A=await ev(R,50);ok('manuelle : reste en première tant qu’on passe pas',A[-1][2] and set(a[0] for a in A)=={1},A[::10]);print('   ',A[::10])
        await p.keyboard.press('x');await ev("()=>__j.avancer(2,.05)");B=await ev(R,25);ok('X : deuxième',B[-1][0]==2,B[-1]);await p.keyboard.press('x');B=await ev(R,25);ok('X : troisième',B[-1][0]==3,B[-1]);print('   ',B[-1])
        await p.keyboard.press('z');await ev("()=>__j.avancer(4,.05)");ok('Z : redescend',(await ev("()=>__j.char_.tableau().rapport"))==2)
        await ev("()=>{__j.touches.r=1;for(let i=0;i<200&&__j.char_.tableau().kmh>2;i++)__j.avancer(1,.05);__j.touches.r=0;__j.avancer(10,.05)}");ok('arrêté : revient en première',(await ev("()=>__j.char_.tableau().rapport")) in(1,0),await ev("()=>__j.char_.tableau().rapport"))
        await p.screenshot(path='/tmp/manu.jpg',type='jpeg',quality=85)
        await ev("()=>{document.getElementById('bmanette')?.click()}");print('erreurs',err[:4]);await b.close()
asyncio.run(main())
