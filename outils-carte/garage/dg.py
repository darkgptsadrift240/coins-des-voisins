exec(open('/home/claude/drift/L.py').read())
# dommages : dg.py chars
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo,panda,camion').split(',')
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1100,620);ev=p.evaluate
        await ev("()=>{const s=document.createElement('style');s.textContent='#haut,#pad,.pad,#joy,#tbar,#ract,#vact,#mini,#tabl,#aide,#zoom,.dit,#dire{visibility:hidden!important}';document.head.append(s)}")
        async def att(f,s=25,pas=1): await p.wait_for_function("([f,n])=>{__j.avancer(n,.05);return (0,eval)(f)}",arg=[f,pas],polling=60,timeout=s*1000)
        await ev("()=>{window.pr=0;Promise.all([import(new URL('morceaux.js?v=2612280323',location.href)),import(new URL('degats.js?v=2612280323',location.href))]).then(([m,d])=>{window.MM=m;window.DD=d;window.pr=1})}");await p.wait_for_function("()=>window.pr")
        for c in QUI:
            await ev("c=>{const j=__j;j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,13.5);j.choisir(null);window.CH_=g}",c)
            await p.wait_for_function("()=>!CH_.userData.int.getObjectByName('reserve')",timeout=30000);await ev("()=>__j.avancer(20,.05)");await p.wait_for_timeout(1500);await ev("()=>__j.avancer(12,.05)")
            await ev("()=>{const J=__j;window.SC=J.persos.dehors.g.parent;MM.morceauxDans(SC);window.TO=MM.tolerie(CH_.userData.int)}")
            async def vue(n,dx,dz,h=1.3):
                await ev("()=>__j.avancer(1,.02)")
                for q in range(2):
                    await ev("""([dx,dz,h])=>{const g=CH_,J=__j,w=g.getWorldPosition(new J.cam.position.constructor()),s=Math.sin(g.rotation.y),k=Math.cos(g.rotation.y);J.cam.position.set(w.x+dx*k+dz*s,w.y+h,w.z-dx*s+dz*k);J.cam.lookAt(w.x,w.y+.5,w.z);J.rendreFin(SC,.016)}""",[dx,dz,h]);await p.wait_for_timeout(250)
                await p.screenshot(path=f'/tmp/im/dg_{c}_{n}.jpg',type='jpeg',quality=88)
            await vue(0,2.6,3.6)
            print(await ev("""()=>{const D=DD.NEUF(),o=[];const h=(a,b,dv)=>{const t0=performance.now(),r=DD.choc(D,{a,b,dv});TO.coup(a,b,r.f,r.L);if(D.vitre>.25)TO.vitre(a,b);o.push([dv,+r.f.toFixed(2),r.L.map(q=>q[0]).join(),Math.round(performance.now()-t0)+' ms'])};h(.6,1,6);h(.1,1,9);window.D_=D;TO.roues(D);window.h_=h;return o}"""))
            await ev("()=>{for(let i=0;i<8;i++)MM.volent(.05)}");await vue(1,2.6,3.6)
            print(await ev("()=>{const o=[];const D=D_;for(const[a,b,v]of[[1,.2,9],[.9,.9,10],[-.7,1,12],[0,-1,11],[.8,-1,9]]){const t0=performance.now(),r=DD.choc(D,{a,b,dv:v});TO.coup(a,b,r.f,r.L);if(D.vitre>.25)TO.vitre(a,b);o.push([v,+r.f.toFixed(2),r.L.map(q=>q[0]).join(),Math.round(performance.now()-t0)+' ms'])}TO.roues(D);return[o,DD.effets(D),DD.travaux(D),DD.fini(D)]}"))
            await ev("()=>{for(let i=0;i<60;i++)MM.volent(.05)}");await vue(2,2.6,3.6);await vue(3,-2.6,-3.6)
            await ev("()=>{TO.neuf();MM.balayer_()}");await vue(4,2.6,3.6);await ev("()=>{const j=__j;CH_.removeFromParent();j.items.dehors.pop()}")
        print(erreurs()[:4]);await b.close()
jouer(main)
