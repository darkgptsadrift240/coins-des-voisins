# la scène change de décor selon la musique
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
tel='tel' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8888,larg=390 if tel else 1000,haut=780 if tel else 600);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:400]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='warning' and ('musicien' in m.text or 'décor' in m.text) else None);T=[];n=[0]
        def ok(t,v,x=''):T.append(bool(v));print('ok' if v else 'ÉCHEC',t,'' if v else x,flush=True)
        async def photo():await ev("()=>__j.montrer()");await p.wait_for_timeout(120);n[0]+=1;await p.screenshot(path=f'/home/claude/drift/s{n[0]}.jpg',type='jpeg',quality=86)
        await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        await ev("()=>{localStorage.removeItem('chezmoi_decor')}");await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.gens.length>9",timeout=90000);await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.bord.musique.essai=1;const P=__j.persos.dehors;P.g.position.set(2406.8,0,-1);P.cap=P.yaw=0;__j.avancer(40,.05)}");await p.wait_for_timeout(600)
        D="__j.bord.fete.decor";ok('au départ : le DJ',await ev(f"()=>{D}.actuel==='dj'"))
        async def attendre(cle,style,nb=40):
            await ev("s=>__j.bord.fete.poserStyle(s)",style);v=set()
            for i in range(nb):
                v.add(await ev(f"()=>{{__j.avancer(6,.05);return {D}.enTrain}}"));await p.wait_for_timeout(90)
                if await ev(f"()=>{D}.actuel+'/'+{D}.bande")==cle and not await ev(f"()=>{D}.enTrain"):break
            return await ev(f"()=>{D}.actuel+'/'+{D}.bande"),v
        await ev("()=>{__j.bord.fete.poserStyle('country');__j.avancer(30,.05)}");ok('pas de changement tout de suite (pubs, zapping)',await ev(f"()=>{D}.actuel==='dj'&&!{D}.enTrain"))
        r,v=await attendre('country/country','country');ok('country : la grange',r=='country/country' and True in v,[r,v]);await photo()
        r=await ev("()=>{const g=__j.bord.gens,dj=g.find(I=>I.surnom==='DJ Sirop');return[g.filter(I=>I.musicien).map(I=>I.surnom),dj.racine.visible]}");ok('les musiciens sont là, le DJ prend un break',len(r[0])>=3 and not r[1],r)
        r=await ev("()=>{const I=__j.bord.gens.find(I=>I.musicien&&/guitar/.test(I.instr.sorte)),V=I.racine.position.constructor,o=I.instr.g.children[0];const a=[];for(let i=0;i<10;i++){__j.avancer(1,.05);const h=I.os.R_Hand.getWorldPosition(new V()),l=I.os.L_Hand.getWorldPosition(new V()),c=o.getWorldPosition(new V());a.push([h.distanceTo(c),l.distanceTo(c)])}return a}");ok('les deux mains sur la guitare',all(q[0]<.32 and .25<q[1]<.75 for q in r),r)
        await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2406.8,0,4.2);__j.avancer(10,.05)}");r=await ev("()=>[...document.querySelectorAll('#ract button')].map(b=>b.textContent)");ok('jaser avec un musicien',any('Jaser avec' in q and 'Sirop' not in q for q in r),r);await ev("()=>{[...document.querySelectorAll('#ract button')].find(b=>b.textContent.includes('Jaser'))?.click();__j.avancer(20,.05)}");await photo();ok('il joue encore face au monde',await ev("()=>__j.bord.gens.filter(I=>I.musicien).every(I=>Math.abs(I.racine.rotation.y-I.cap0)<.01)"))
        r,_=await attendre('rock/rock','metal');ok('métal : le rock',r=='rock/rock',r);await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2406.8,0,-1);__j.avancer(8,.05)}");await photo();r=await ev("()=>__j.bord.gens.filter(I=>I.musicien).map(I=>I.surnom)");ok('les anciens musiciens sont partis','Rick Tonnerre' in r and 'Ti-Guy Lasso' not in r,r)
        r,_=await attendre('orchestre/classique','classique');ok('classique : l’orchestre',r=='orchestre/classique',r);await photo()
        r,_=await attendre('orchestre/jazz','jazz');ok('jazz : même théâtre, autre band',r=='orchestre/jazz',r)
        r,_=await attendre('rap/rap','hiphop');ok('rap : la ruelle, avec le DJ',r=='rap/rap' and await ev("()=>{__j.avancer(2,.05);return __j.bord.gens.find(I=>I.surnom==='DJ Sirop').racine.visible}"),r);await photo()
        r,_=await attendre('dj/','techno');ok('techno : retour du DJ',r=='dj/' and await ev("()=>__j.bord.gens.every(I=>!I.musicien)"),r)
        await ev(f"()=>{{document.getElementById('bshow').click()}}");ok('le choix est dans le panneau Show',await ev("()=>document.querySelectorAll('#rdecor button').length===6"));await photo();await ev("()=>document.querySelector('#rdecor [data-decor=rock]').click()");r,_=await attendre('rock/rock','techno');ok('choisi à la main : le rock reste sur du techno',r=='rock/rock',r);await ev(f"()=>{D}.choisir('auto')");r,_=await attendre('dj/','techno');ok('automatique : ça revient',r=='dj/',r)
        r=await ev("()=>{const P=(x,z)=>__j.bord.permis(2400+x,z);return[P(6.8,7.6),P(5.0,7.4),P(8.6,7.4)]}");ok('plus d’obstacle invisible',all(r),r)
        r=await ev("()=>Object.keys(__j.bord.groupe().children.filter(o=>o.name.startsWith('decor '))).length");ok('pas plus que deux décors en réserve',r<=2,r)
        ok('aucune erreur',not err,err[:3]);print(sum(T),'/',len(T))
        from PIL import Image
        L=[Image.open(f'/home/claude/drift/s{i+1}.jpg') for i in range(n[0])];w,h=L[0].size;c=n[0] if tel else 3;M=Image.new('RGB',(w*c,h*(-(-len(L)//c))));[M.paste(i,(j%c*w,j//c*h)) for j,i in enumerate(L)];k=min(1,2300/M.width);M.resize((int(M.width*k),int(M.height*k))).save('/tmp/s.jpg',quality=87);await b.close()
asyncio.run(main())
