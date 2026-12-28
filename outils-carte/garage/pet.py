exec(open('/home/claude/drift/L.py').read())
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo:chat,turbo:chien,panda:chien').split(',')
async def main():
    async with async_playwright() as pw:
        for Q in QUI:
            c,a=Q.split(':');b,p=await chezmoi(pw,1100,620,prep="localStorage.setItem('chezmoi_ami','"+a+"');");ev=p.evaluate
            await ev("([c,a])=>{const j=__j;if(j.char_.actif())j.char_.debarquer();localStorage.setItem('chezmoi_ami',a);j.voyager(3,11.5,0);j.ajouter(a);const d=j.items.dehors.at(-1);d.position.set(4,0,11.5);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",[c,a])
            await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
            await p.wait_for_timeout(1500);await ev("()=>__j.avancer(40,.05)")
            print(Q,await ev("a=>{const j=__j;return j.pro.prendreAmi?.(a)??Object.keys(j.pro).join(' ').slice(0,900)}",a))
            await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(4,.02)}")
            for v in (0,):
                await ev("v=>{__j.voirC(v)}",v)
                for _ in range(12): await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(80)
                await ev("()=>__j.montrer()");await p.wait_for_timeout(300);await ev("()=>__j.montrer()");await p.screenshot(path=f"/tmp/im/pet_{c}_{a}_{v}.jpg",type="jpeg",quality=88)
            await ev("()=>{const J=__j,o=J.char_.objet(),c=J.cam;J.voirC(0);for(let i=0;i<6;i++)J.avancer(1,.05);const s=Math.sin(o.rotation.y),k=Math.cos(o.rotation.y),X=(x,z)=>[o.position.x+x*k+z*s,o.position.z-x*s+z*k];window.vueP=()=>{const a=X(-1.9,.9),b=X(-.3,-.25);c.position.set(a[0],1.25,a[1]);c.lookAt(b[0],.75,b[1]);J.rendreFin(o.parent,.016)};vueP()}");await p.wait_for_timeout(500);await ev("()=>vueP()");await p.screenshot(path=f"/tmp/im/pet_{c}_{a}_p.jpg",type="jpeg",quality=88)
            print(await ev("()=>{const J=__j,o=J.char_.objet();return J.items.dehors.filter(g=>/^(chat|chien)/.test(g.userData.cle)).map(g=>{const v=o.worldToLocal(g.position.clone());return[g.userData.cle,...v.toArray().map(q=>+q.toFixed(2)),g.visible,g.scale.x]})}"),await ev("()=>[localStorage.getItem('chezmoi_ami')]"))
            print(erreurs()[:4]);await b.close()
jouer(main)
