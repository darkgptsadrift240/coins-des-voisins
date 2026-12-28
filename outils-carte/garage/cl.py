exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,900,506,prep="localStorage.setItem('chezmoi_cle','1');");ev=p.evaluate
        A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        await ev("()=>{__j.R}");await ev("()=>{const j=__j;j.allerRoute?0:0}")
        await ev("()=>{window.f_=0;__j.voyager(3,11.5,0);__j.ajouter('panda');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);__j.choisir(null);__j.char_.prendre(g);__j.avancer(1,.02);__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(60):
            await p.wait_for_timeout(400);await ev(A,1)
            if await ev("()=>window.f_"):break
        E="()=>[JSON.stringify(__j.cle.etat()),[...document.querySelectorAll('#vact button')].map(b=>b.textContent).join(' | '),document.getElementById('toast').textContent,__j.char_.chaleur().etat.eau.toFixed(0),__j.char_.vitesse().toFixed(2),__j.char_.tableau().tours.toFixed(2)]"
        await ev("()=>{const g=__j.char_.objet();__j.char_.debarquer();__j.avancer(6,.05);g.userData.cle='panda';__j.char_.chaleur().debut('berline',-8);__j.char_.prendre(g)}");await ev(A,4);print('embarque',await ev(E));await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/im/cl0.jpg',type='jpeg',quality=88)
        await ev("()=>{__j.touches.a=1}");await ev(A,20);print('gaz éteint',await ev(E));await ev("()=>{__j.touches.a=0}")
        await ev("()=>__j.cle.tourner()");await ev(A,60);print('sans choke',await ev(E))
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/choke/.test(b.textContent)).click()");await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/marrer/.test(b.textContent)).click()");await ev(A,60);print('avec choke',await ev(E))
        await ev("()=>{__j.touches.a=1}");await ev(A,40);print('roule',await ev(E));await ev("()=>{__j.touches.a=0;__j.touches.r=1}");await ev(A,30);await ev("()=>{__j.touches.r=0}")
        print(erreurs()[:4]);await b.close()
jouer(main)
