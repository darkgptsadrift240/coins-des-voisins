exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,700,400,prep="localStorage.setItem('chezmoi_saison','2');");ev=p.evaluate
        await ev("()=>{window.f_=0;__j.voyager(3,11.5,0);__j.ajouter('berline');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);__j.choisir(null);__j.char_.prendre(g);__j.avancer(1,.02);__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(80):
            await p.wait_for_timeout(400);await ev("()=>__j.avancer(1,.05)")
            if await ev("()=>window.f_"):break
        for mode in('normale','relax'):
            if mode=='relax': await ev("()=>document.getElementById('brelax').click()")
            p0=await ev("()=>{const q=__j.char_.objet().position;return[q.x,q.z,__j.char_.objet().rotation.y]}") if mode=='normale' else p0
            await ev("([x,z,c])=>{__j.char_.placer?__j.char_.placer(x,z,c):__j.voyager_(x,z,c);window.vm_=0;window.L_=[]}",p0)
            for _ in range(8):
                r=await ev("""()=>{const J=__j,k=J.touches;for(let i=0;i<50;i++){const o=J.char_.objet(),q=o.position,c=o.rotation.y;let best=0;for(const d of[-.5,-.3,-.15,0,.15,.3,.5]){void d}k.a=1;J.avancer(1,.033);const v=J.char_.vitesse()*6.2;window.vm_=Math.max(vm_,v);if(i%25===0)L_.push(Math.round(v)+':'+J.chemin.limite(q.x,q.z)+':'+J.chemin.virage(q.x,q.z,o.rotation.y,10+v/6.2*1.3).toFixed(2))}k.a=0;return[vm_,J.chemin?.limite?.(J.char_.objet().position.x,J.char_.objet().position.z)]}""")
            print(mode,p0,await ev("()=>[__j.char_.objet().position.x,__j.char_.objet().position.z,__j.char_.pris?.()]"),r,await ev("()=>L_.join(' ')"))
        print(erreurs()[:4]);await b.close()
jouer(main)
