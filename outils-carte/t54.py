# les tatouages d'Openclipart : planche chargée, sur la peau, chez Ruby
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8906,larg=1100,haut=680);ev=p.evaluate;er=[];p.on('pageerror',lambda e:(er.append(str(e)[:300]),print('ERR',str(e)[:300])))
        # un tatou en image, sans jamais aller au party : la planche se charge toute seule
        await ev("()=>{__j.R.setAnimationLoop(null);const P=__j.peau;P.ajouter({m:'tigre',z:'L',f:0,t:'g',c:1});P.ajouter({m:'banderoses',z:'R',f:0,t:'m',c:1});P.garder()}")
        await p.wait_for_function("async()=>{const E=await import('./encre.js'+(document.querySelector('script[type=module]')?'':'')).catch(()=>null);return true}",timeout=20000)
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.bord.la()&&!!__j.bord.manon?.perso}",timeout=90000,polling=300);await p.wait_for_timeout(2500)
        r=await ev("()=>{const M=__j.persos.dehors.reel;const t=__j.peau.texture('homme',document.createElement('canvas'));return[!!t,__j.peau.liste.length,__j.peau.MOTIFS.length]}");ok('la peau est encrée',r[0] and r[1]==2 and r[2]==42,r)
        await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2400+7.55,0,15.6);P.cap=P.yaw=Math.PI;__j.avancer(10,.05);[...document.querySelectorAll('#ract button')].find(b=>/dessins/.test(b.textContent))?.click();__j.avancer(4,.05)}")
        r=await ev("()=>{const B=[...document.querySelectorAll('#rtat [data-m]')];const vides=[];for(const b of B){const i=b.querySelector('img');if(!i||i.src.length<900)vides.push(b.dataset.m)}return[B.length,vides,B[0]?.dataset.m]}");ok('43 dessins chez Ruby, aucun vide',r[0]==43 and not r[1] and r[2]=='dragon',r)
        await ev("()=>{document.querySelector('#rtat [data-m=pieuvre]').click();document.querySelector('#rtat [data-q=zl], #rtat [data-q=zL]')?.click();document.getElementById('rtatgo').click()}");await p.wait_for_timeout(700)
        await ev("()=>{__j.avancer(110,.05);__j.montrer()}");await p.screenshot(path='/tmp/e4.jpg',type='jpeg',quality=88);await ev("()=>{document.querySelector('#rtatb button').click();__j.avancer(160,.05)}");await p.wait_for_timeout(900)
        r=await ev("()=>{__j.avancer(20,.05);return[!!__j.bord.tatou.seance,__j.peau.liste.map(t=>t.m)]}");ok('la séance se fait jusqu’au bout',not r[0] and 'pieuvre' in r[1],r)
        ok('aucune erreur',not er,er[:3]);print(f'{sum(B)} / {len(B)}');await b.close()
asyncio.run(main())
