exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,960,540);ev=p.evaluate
        await ev("c=>{const j=__j;j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",'panda')
        await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02);window.f_=0;__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(60):
            await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
            if await ev("()=>window.f_"): break
        await ev("()=>{__j.voirC(4);__j.montrer()}")
        for i in range(14):
            await ev("()=>{__j.avancer(4,.05);__j.montrer()}");await p.wait_for_timeout(250)
            if i%3==0: print(await ev("""()=>{const o=__j.char_.objet(),I=o.userData.int;let H=null;I.traverse(q=>{if(!H&&q.userData.habitacle)H=q.userData.habitacle});let r=o;while(r.parent)r=r.parent;return H&&{n:H.niveau,vu:H.vu,tenu:H.tenu,poste:!!H.poste,racine:H.racine()?.type,meme:H.racine()===__j.cam.parent,dedans:H.dedans,vis:__j.persos.dehors.g.visible,c:__j.cam.position.toArray().map(v=>+v.toFixed(1)),o:o.position.toArray().map(v=>+v.toFixed(1))}}"""))
        await photo(p,'ck');print(erreurs()[:5]);await b.close()
jouer(main)
