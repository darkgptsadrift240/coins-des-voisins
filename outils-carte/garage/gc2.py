exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,960,540);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=40,n=1):
            for _ in range(int(s/.3)):
                await ev(A,n);await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        await ev("()=>{window.f_=0;(async()=>{const q=__j.chemin.surLaRoute(7200,-600,0);__j.voyager_(q.x+0,q.z,q.cap);await __j.chemin.preparer(q.x,q.z);window.f_=1})()}");await att("()=>window.f_",20)
        await ev("()=>{__j.ajouter('coupe');__j.choisir(null)}")
        for k in ('🔑',):
            await ev("()=>__j.appelerChauffeur()");await p.wait_for_timeout(500)
            await ev("k=>{[...document.querySelectorAll('#chpan button')].find(b=>b.textContent.includes(k)).click()}",k);await att("()=>__j.chauf.etat.e!=='rien'",12)
            for i in range(26):
                e=await ev("()=>{const e=__j.chauf.etat,q=__j.persos.dehors.g.position;return [e.e,+e.vit.toFixed(1),Math.round(Math.hypot(7000+e.x-q.x,e.z-q.z)),[...document.querySelectorAll('#chbar button')].map(b=>b.textContent).join('|')]}");print(k,i,e)
                if e[0]=='attend':break
                await ev(A,60);await p.wait_for_timeout(200)
            await ev("()=>{const e=__j.chauf.etat;const c=Math.cos(e.cap),s=Math.sin(e.cap);__j.voyager_(7000+e.x+c*3.2,e.z-s*3.2,e.cap+2);for(let i=0;i<4;i++)__j.avancer(1,.05);__j.montrer()}");await p.wait_for_timeout(500);await photo(p,'gt_ch0')
            await ev("()=>document.querySelector('#chbar .fort')?.click()");await ev(A,3);await ev("()=>{[...document.querySelectorAll('#chpan .g')][1]?.click()}");await ev(A,130)
            for _ in range(3): await ev("()=>{__j.avancer(1,.03);__j.montrer()}");await p.wait_for_timeout(400)
            await photo(p,'gt_ch1');print(await ev("()=>{const e=__j.chauf.etat;return [e.e,e.vit,e.dest,[...document.querySelectorAll('button')].filter(b=>/Débarquer/.test(b.textContent)&&b.offsetParent&&getComputedStyle(b).visibility!=='hidden').map(b=>b.id+'/'+b.parentElement.id),document.body.className]}"))
            await ev("()=>__j.chauf.renvoyer()");await ev(A,3);print(await ev("()=>__j.items.dehors.filter(o=>o.visible===false).length"))
        print(erreurs()[:4]);await b.close()
jouer(main)
