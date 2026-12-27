exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
M=[a for a in sys.argv[1:] if a in('jour','soir','nuit')] or ['jour']
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8961);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:500]));p.on('console',lambda m:m.type in('warning','error') and 'Failed to load' not in m.text and 'swiftshader' not in m.text.lower() and 'GPU stall' not in m.text and er.append(m.text[:500]))
        async def ecran(n):
            r=await ev("()=>{__j.montrer();const i=__j.R.info.render;return[i.calls,i.triangles]}");await p.screenshot(path=f'/tmp/ch_{n}.jpg',type='jpeg',quality=84);print('   ',n,r)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.allerRive('x')}");await p.wait_for_function("()=>__j.bord.bar?.perso&&__j.bord.pagaye",timeout=90000);await ev("()=>__j.avancer(60,.05)");await p.wait_for_timeout(1500);await ev("m=>{__j.bord.choisirMoment(m);__j.avancer(20,.05);window.K=__j.bord.pagaye;K.partir();__j.avancer(10,.05)}",M[0])
        ok('je suis dans le kayak',await ev("()=>K.actif()"))
        r=await ev("()=>{K.aller(64,-42,Math.PI/2);__j.avancer(40,.05);const a=K.etat();__j.avancer(60,.05);return[a.x,K.etat().x,__j.bord.chute.vu]}");ok('passé la scène, le courant tire doucement',r[1]>r[0]+.5 and r[2],r);await ecran('1_descente')
        # on peut encore revenir
        r=await ev("()=>{const L=[];for(const x of[110,128,138]){K.aller(x,-42,-Math.PI/2);__j.touches.a=1;__j.avancer(200,.05);L.push([x,+K.etat().x.toFixed(1)])}__j.touches.a=0;return L}");ok('en ramant fort, on s’en sort tant qu’on est pas rendu au bord',r[0][1]<105 and r[1][1]<126 and r[2][1]<138,r)
        r=await ev("()=>{K.aller(148,-42,-Math.PI/2);__j.touches.a=1;__j.avancer(1,.05);const x=[];for(let i=0;i<40&&!K.tombe();i++)__j.avancer(1,.05);__j.touches.a=0;return[K.tombe(),K.etat()?.x]}");ok('au bord, trop tard',r[0],r)
        # la chute au complet
        await ev("()=>{let n=0;while(K.actif()&&n++<400)__j.avancer(1,.05)}");await p.wait_for_timeout(300);r=await ev("()=>({act:K.actif(),x:__j.persos.dehors.g.position.x-2400,z:__j.persos.dehors.g.position.z,rx:__j.persos.dehors.g.rotation.x,cl:document.body.className,fov:__j.cam.fov,n:localStorage.getItem('chezmoi_chute')})");print('   ',r);ok('repêché au quai, debout, tout est revenu',not r['act'] and abs(r['x']+12.2)<2.5 and r['rx']==0 and 'tombe' not in r['cl'] and r['fov']==56,r)
        v=await ev("()=>__j.bord.groupe().children.filter(o=>o.visible).length");ok('le party est réaffiché',v>40,v)
        # en images
        await ev("()=>{__j.avancer(20,.05);K.partir();__j.avancer(4,.05);K.aller(118,-44,Math.PI/2);__j.avancer(30,.05)}");await p.wait_for_timeout(1500);await ecran("2_pont");await ev("()=>{while(!K.tombe())__j.avancer(1,.04)}");await ecran('3_crete')
        for i,d in enumerate((.6,.5,.6,.8,.5,.7,.5)):
            await ev("d=>__j.avancer(Math.round(d/.025),.025)",d);await ecran(f'{4+i}_t')
        await ev("()=>{let n=0;while(K.actif()&&n++<400)__j.avancer(1,.05)}");await p.wait_for_timeout(1200);await ev("()=>__j.avancer(20,.05)");await ecran('z_quai');r=await ev("()=>[localStorage.getItem('chezmoi_chute'),document.getElementById('plouf').hidden]");ok('compté, pis le voile est parti',r[0]=='2' and r[1],r)
        r=await ev("()=>{const m=__j.bord.manon;m.choisir('chute');let n=0;while(!K.actif()&&n++<400)__j.avancer(1,.05);__j.touches.a=1;let t=0;while(!K.tombe()&&t++<1500)__j.avancer(1,.05);__j.touches.a=0;const u=0;while(K.actif()&&t++<2000)__j.avancer(1,.05);return[n,t*.05]}");ok('Manon → la grande chute, en ramant tout droit',r[1]<60,r);print('   secondes en tout',r)
        # retour automatique
        r=await ev("()=>{K.partir();__j.avancer(4,.05);K.aller(112,-44,Math.PI/2);document.getElementById('kpquai').click();let n=0;while(K.actif()&&n++<1800)__j.avancer(1,.05);return[n,__j.persos.dehors.g.position.x-2400,K.actif()]}");ok('« Rentrer au quai » remonte le courant tout seul',not r[2] and abs(r[1]+12.2)<2.5,r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
