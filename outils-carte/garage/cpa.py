exec(open('/home/claude/drift/L.py').read())
# le ciel de l'espace au party
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:400]),flush=True)
async def main():
    async with async_playwright() as pw:
        tel=len(sys.argv)>1 and sys.argv[1]=='tel'
        b,p=await chezmoi(pw,390 if tel else 1280,844 if tel else 720,tel=tel);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}";P='t' if tel else 'o'
        R=[];p.on('request',lambda r:R.append(r.url) if 'm/ciel' in r.url or 'fiches_ciel' in r.url or 'cielparty' in r.url else None)
        async def att(f,s=60):
            for _ in range(int(s/.4)):
                await ev(A,1);await p.wait_for_timeout(400)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;__j.allerRive().then(()=>window.f_=1).catch(e=>window.f_=String(e))}");ok('au party',await att("()=>window.f_===1",90),await ev("()=>window.f_"))
        await ev("()=>{const q=__j.persos.dehors;q.g.position.x=2400+1;q.g.position.z=0;q.cap=q.yaw=Math.PI}");await ev(A,10);await ev("()=>__j.bord.feux?.arreter?.()")
        ok('rien de chargé avant',not R,R[:4])
        await photo(p,f'cpa{P}0')
        ok('le bouton est là',await ev("()=>!!document.getElementById('bciel')&&!document.getElementById('rbar').hidden"))
        # toucher le ciel, en haut de l'écran
        await ev(A,2);r=await ev("()=>{const T=__j.R.domElement.getBoundingClientRect();return[T.width,T.height]}")
        await ev("()=>{__j.bord.espace(true)}");await p.wait_for_timeout(1500);ok('allumé',await att("()=>__j.bord.cielPlus?.on",20))
        await ev("()=>{for(let i=0;i<70;i++)__j.avancer(1,.05)}");await photo(p,f'cpa{P}1');print('   chargé :',[u.split('/')[-1][:40] for u in R]);print('   pente',await ev("()=>[__j.bord.cielPlus.f,__j.bord.moment(),document.getElementById('bciel').textContent]"))
        ok('la nuit pis le bouton change',await ev("()=>__j.bord.moment()==='nuit'&&/normal/.test(document.getElementById('bciel').textContent)"))
        # toucher pour vrai chaque planète visible : projeter sur l'écran pis cliquer
        V=await ev("""()=>{const J=__j,c=J.cam,o=[];for(const id in J.bord.cielPlus.pos){const q=J.bord.cielPlus.pos[id].d.clone().multiplyScalar(136).add(J.persos.dehors.g.position);q.y-=J.persos.dehors.g.position.y;const v=q.project(c);if(v.z<1&&Math.abs(v.x)<.9&&Math.abs(v.y)<.9)o.push([id,(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight])}return o}""");print('   à l’écran :',[v[0] for v in V])
        if V:
            cible=[v for v in V if v[0] in('jup','soleil','mar','ter')] or V;id,x,y=cible[0]
            if tel: await p.touchscreen.tap(x,y)
            else: await p.mouse.click(x,y)
            await p.wait_for_timeout(1500);await ev(A,3);t=await ev("()=>document.querySelector('.fci h2')?.textContent||''");ok('toucher '+id+' ouvre sa fiche',bool(t),(t,x,y));await p.wait_for_timeout(800);await p.screenshot(path=f'/tmp/im/cpa{P}2.jpg',type='jpeg',quality=86)
            ok('la fiche tient dans l’écran',await ev("()=>{const r=document.querySelector('.fci .c')?.getBoundingClientRect();return r&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0}"))
            await ev("()=>document.querySelector('.fci .x')?.click()");ok('elle se ferme',await ev("()=>!document.querySelector('.fci')"))
        # tour d'horizon
        for i,c in enumerate((-2.2,2.2,0)):
            await ev("c=>{const q=__j.persos.dehors;q.cap=q.yaw=c;for(let i=0;i<14;i++)__j.avancer(1,.05)}",c)
            await photo(p,f'cpa{P}{3+i}')
        t=await ev("()=>{const J=__j;const m=()=>{const t0=performance.now();for(let i=0;i<30;i++)J.bord.cielPlus.maj(.016,{x:0,z:0},0);return(performance.now()-t0)/30};return[m(),J.R.info.render.calls]}");print('   calcul par image (ms), dessins :',t)
        await ev("()=>{__j.bord.espace(false)}");await ev(A,40);ok('revenu au ciel normal',await ev("()=>!__j.bord.cielPlus.on&&__j.bord.cielPlus.f===0&&/espace/.test(document.getElementById('bciel').textContent)"),await ev("()=>[__j.bord.cielPlus.f,__j.bord.moment()]"));await photo(p,f'cpa{P}6')
        ok('le moment d’avant est revenu',await ev("()=>__j.bord.moment()")!='nuit',await ev("()=>__j.bord.moment()"))
        ok('aucune erreur',not erreurs(),erreurs()[:4]);print('%d / %d'%(sum(B),len(B)));await b.close()
jouer(main)
