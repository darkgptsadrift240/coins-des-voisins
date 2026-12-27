# la pêche au quai du party marche encore pareil qu'avant (même code que celle du village)
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8798,prep="localStorage.setItem('chezmoi_qualite',JSON.stringify({m:0,n:0}));localStorage.setItem('chezmoi_saison','2')",larg=1280,haut=720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);J.avancer(4,.05);window.__ok=0;J.allerRive('x').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok&&__j.bord.la()}",polling=300,timeout=200000)
        for tour in(0,1):
            await ev("()=>{__j.truites.partir()}");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.truites.actif()}",timeout=60000,polling=200);await ev("()=>__j.avancer(30,.05)")
            r=await ev("()=>{const p=__j.persos.dehors.g.position,g=__j.truites.obj.canne;g.updateMatrixWorld();const m=g.matrixWorld.elements;return[p.x,p.z,m[12]-p.x,m[13],m[14]-p.z,__j.persos.dehors.cap]}");ok('au bout du quai, la canne dans les mains',abs(r[2])<.6 and .8<r[3]<1.5 and abs(r[4])<.6,r)
            r=await ev("""()=>{const J=__j,T=J.truites;let n=0;for(let i=0;i<9000;i++){const e=T.etat();if(!e)return'rien';if(e.etape==='prise')return['prise',n,e.pris.c,+e.pris.kg.toFixed(2)];if(e.etape==='touche')J.touches.a=e.t>.2?1:0;else if(e.etape==='combat')J.touches.a=e.tension<.62&&e.course<=0||e.tension<.12?1:0;else if(e.etape==='pret'){J.touches.a=J.touches.a?0:1}else if(e.etape==='charge')J.touches.a=e.force<.6?1:0;else if(e.etape==='perdu'){n++;J.touches.a=0}else J.touches.a=0;J.avancer(1,.04)}return['jamais',n,T.etat().etape]}""");ok('une prise',r[0]=='prise',r);print(r);await ev("()=>{__j.touches.a=0;__j.avancer(20,.05);__j.montrer()}");await p.screenshot(path='/tmp/quai.jpg',type='jpeg',quality=88)
            await ev("()=>{document.getElementById('pecremet').click();__j.avancer(3,.05);document.getElementById('pecq').click();__j.avancer(3,.05)}")
            if tour==0:# un tour au village entre les deux
                await ev("()=>{window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000);await ev("()=>{__j.voyager(7000-141.2,-655.02,0);__j.avancer(10,.05)}");await p.wait_for_timeout(1500);await ev("()=>__j.avancer(20,.05)")
                await ev("()=>{__j.bordeau.pecher(-141.2,-655.02)}");await p.wait_for_timeout(500);await ev("()=>__j.avancer(20,.05)");ok('au village aussi',await ev("()=>__j.truites.actif()&&!!__j.truites.site.monde"));await ev("()=>{document.getElementById('pecq').click();__j.avancer(3,.05);window.__ok=0;__j.allerRive('x').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok&&__j.bord.la()}",polling=300,timeout=200000)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
