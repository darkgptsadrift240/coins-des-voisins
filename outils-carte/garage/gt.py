exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,960,540);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=40,n=1):
            for _ in range(int(s/.3)):
                await ev(A,n);await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        SEUL=len(sys.argv)>1
        # 1. un point au fond du bois
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        if not SEUL:
            r=await ev("()=>{const V=__j.chemin.voies();const loin=(x,z)=>{let d=1e9;for(const v of V)for(const q of v.p)d=Math.min(d,Math.hypot(q[0]-x,q[1]-z));return d};for(let i=0;i<400;i++){const x=-1500+((i*137)%3000),z=-6500+((i*311)%4000),d=loin(x,z);if(d>140&&d<400)return[x,z,Math.round(d)]}}")
            print('point',r);k=await ev("()=>Object.keys(__j.guide||{}).join()");print(k)
            await ev("([x,z])=>{window.f_=0;(__j.gps.ouvrir||__j.gps.grande||(()=>0))();setTimeout(()=>{__j.guide.toucher(x,z);setTimeout(()=>{document.getElementById('gpsdirect').click();window.f_=1},300)},400)}",r[:2]);await att("()=>window.f_",10)
            ok('téléporté au point',await att("()=>{const q=__j.persos.dehors.g.position;return Math.hypot(q.x-7000-(%f),q.z-(%f))<30}"%(r[0],r[1]),30))
            print(await ev("()=>{const q=__j.persos.dehors.g.position;return [q.x-7000,q.z]}"));await ev("()=>__j.montrer()");await p.wait_for_timeout(400);await photo(p,'gt_bois')
            await ev("()=>{const B=[...document.querySelectorAll('button')].find(b=>/Me faire livrer|char/i.test(b.textContent)&&0);}")
            r=await ev("()=>{__j.livr.ouvrir();return [...document.querySelectorAll('#livr button,#livr h3')].map(b=>b.textContent)}");print(r);ok('4 roues offert dans le bois',any('4 roues' in q for q in r))
            await ev("()=>{[...document.querySelectorAll('#livr button')].find(b=>/Prête-moi un 4 roues/.test(b.textContent)).click()}");ok('4 roues livré',await att("()=>!__j.livr.actif()&&__j.items.dehors.some(o=>o.userData.cle==='vtt'&&Math.hypot(o.position.x-__j.persos.dehors.g.position.x,o.position.z-__j.persos.dehors.g.position.z)<14)",25))
            await ev("()=>__j.montrer()");await p.wait_for_timeout(400);await photo(p,'gt_vtt')
            await ev("()=>{const g=__j.items.dehors.find(o=>o.userData.cle==='vtt');__j.char_.prendre(g);__j.touches.a=1}");x0=await ev("()=>__j.char_.objet().position.toArray()");await ev(A,60);x1=await ev("()=>{__j.touches.a=0;return __j.char_.objet().position.toArray()}");print(x0,x1);ok('roule dans le bois',((x0[0]-x1[0])**2+(x0[2]-x1[2])**2)**.5>4)
            await ev("()=>{__j.char_.debarquer()}")
        # 2. le chauffeur dans mon char
        await ev("()=>{window.f_=0;(async()=>{const q=__j.chemin.surLaRoute(7200,-600,0);__j.voyager_(q.x+0,q.z,q.cap);await __j.chemin.preparer(q.x,q.z);window.f_=1})()}");await att("()=>window.f_",20)
        await ev("()=>{__j.ajouter('coupe');__j.choisir(null);__j.appelerChauffeur()}");await p.wait_for_timeout(600)
        r=await ev("()=>[...document.querySelectorAll('#chpan button')].map(b=>b.textContent)");print(r)
        await ev("()=>{[...document.querySelectorAll('#chpan button')].find(b=>/🔑/.test(b.textContent)&&/oup/.test(b.textContent)||/🔑/.test(b.textContent)).click()}")
        ok('le chauffeur arrive',await att("()=>['attend'].includes(__j.chauf.etat.e)||!!document.querySelector('#chbar .fort')",60,8));await ev("()=>{const e=__j.chauf.etat,q=__j.persos.dehors.g.position;const c=Math.cos(e.cap),s=Math.sin(e.cap);__j.voyager_(7000+e.x-c*3,e.z+s*3,e.cap);__j.montrer()}");await p.wait_for_timeout(500);await photo(p,'gt_ch0')
        await ev(A,4);await ev("()=>document.querySelector('#chbar .fort')?.click()");await ev(A,3)
        await ev("()=>{[...document.querySelectorAll('#chpan .g')][1]?.click()}");await ev(A,160);await ev("()=>{__j.montrer()}");await p.wait_for_timeout(500);await ev("()=>{__j.avancer(1,.02);__j.montrer()}");e=await ev("()=>__j.chauf.etat");print({k:e[k] for k in('e','vit','dest')});ok('ça roule avec mon char',e['e']=='roule');await photo(p,'gt_ch1')
        ok('un seul Débarquer',await ev("()=>[...document.querySelectorAll('button')].filter(b=>/Débarquer/.test(b.textContent)&&b.offsetParent&&getComputedStyle(b).visibility!=='hidden').length")==1)
        await ev("()=>{__j.chauf.renvoyer?.()}");ok('mon char revient',await ev("()=>__j.items.dehors.every(o=>o.visible!==false||o.userData.pret)"));print(erreurs()[:5]);print(sum(B),'/',len(B));await b.close()
jouer(main)
