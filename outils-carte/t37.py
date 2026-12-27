# le coin des p'tits jeux
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
tel='tel' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8901,larg=390 if tel else 1000,haut=780 if tel else 600);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:400]));T=[];n=[0]
        def ok(t,v,x=''):T.append(bool(v));print('ok' if v else 'ÉCHEC',t,'' if v else x,flush=True)
        async def photo():await ev("()=>__j.montrer()");await p.wait_for_timeout(120);n[0]+=1;await p.screenshot(path=f'/home/claude/drift/k{n[0]}.jpg',type='jpeg',quality=86)
        async def va(x,z,c,k=12):await ev("([x,z,c,k])=>{const P=__j.persos.dehors;P.g.position.set(2400+x,0,z);P.cap=P.yaw=c;__j.avancer(k,.05)}",[x,z,c,k])
        async def clic(t):return await ev("t=>{const b=[...document.querySelectorAll('#ract button')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b}",t)
        async def tape():await ev("()=>document.getElementById('jktape')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))")
        await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        await ev("()=>{localStorage.removeItem('chezmoi_kermesse')}");await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.gens.length>9",timeout=90000);await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.avancer(30,.05)}")
        Q="__j.bord.kermesse"
        await va(-9.6,3.4,-.4);await photo()
        r=await ev("()=>{const P=(x,z)=>__j.bord.permis(2400+x,z),J=__j.bord.kermesse.JEUX;return Object.values(J).map(q=>P(q.x,q.z))}");ok('on peut se placer aux trois jeux',all(r),r)
        # poches : viser au milieu, force parfaite
        await va(-6.8,5.6,-1.57);ok('bouton poches',await clic('Jeu de poches'));await ev("()=>__j.avancer(12,.05)");await photo()
        # d'abord comme du monde : on tire à la souris, on voit où ça s'en va, on lâche
        W,H=(390,780) if tel else (1000,600);cx,cy=W*.35,H*.32
        await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+6,cy+60,steps=4);await p.mouse.move(cx+4,cy+min(210,H*.34)*.70,steps=6);await ev("()=>__j.avancer(3,.02)");r=await ev("()=>{const s=__j.bord.kermesse.seance;return[s.f,s.dir]}");ok('tirer à la souris règle la force pis la direction',.6<r[0]<.8 and abs(r[1])<.1,r);await photo()
        await p.mouse.up();r=await ev("()=>!!__j.bord.kermesse.seance.lance");ok('lâcher lance la poche',r)
        await ev("()=>{const Q=__j.bord.kermesse;for(let i=0;i<400&&Q.seance&&!Q.seance.fini&&Q.seance.lance;i++)__j.avancer(1,.03)}")
        # au clavier : tenir la barre, lâcher
        await p.keyboard.down(' ');await ev("()=>__j.avancer(20,.04)");r=await ev("()=>__j.bord.kermesse.seance.f");await p.keyboard.up(' ');ok('la barre d’espace monte la force, pis lance',r>.4 and await ev("()=>!!__j.bord.kermesse.seance.lance"),r)
        await ev("()=>{const Q=__j.bord.kermesse;for(let i=0;i<400&&Q.seance&&!Q.seance.fini&&Q.seance.lance;i++)__j.avancer(1,.03)}")
        # les deux dernières : un robot qui attend le bon moment
        tr=[]
        for i in range(2):
            tr.append(await ev("()=>{const Q=__j.bord.kermesse,s=Q.seance;s.tir=true;for(let i=0;i<2000;i++){s.f=.70;s.dir=0;__j.avancer(1,.02);if(s.at<=0&&!s.lance){const[c,D]=Q.visee(),P=Q.prevoir(c,D);if(P.trou){const e=[c,D];Q.taper();return e}}}return null}"))
            await ev("()=>__j.avancer(12,.05)")
            if i==0:await photo()
            await ev("()=>{const Q=__j.bord.kermesse;for(let i=0;i<400&&Q.seance&&!Q.seance.fini&&Q.seance.lance;i++)__j.avancer(1,.03)}")
        ok('le bon moment existe',all(tr),tr)
        r=await ev("()=>{const s=__j.bord.kermesse.seance;return[s.fini,s.pts,s.eux,s.mot]}");ok('quatre poches : la prévision dit vrai, des points',r[0] and r[1]>=6,r);await photo()
        await ev("()=>document.getElementById('jkfin').click()");await ev("()=>__j.avancer(4,.05)");ok('fini, je marche',await ev("()=>{const p=__j.persos.dehors.g.position;return !__j.bord.kermesse.actif&&__j.bord.permis(p.x,p.z)&&!document.body.classList.contains('kermesse')}"))
        # la cloche
        await va(-5.9,8.3,0);ok('bouton cloche',await clic('cloche'));await ev("()=>__j.avancer(14,.05)");await photo()
        for i in range(3):
            await ev("()=>{const Q=__j.bord.kermesse;for(let i=0;i<900&&!(!Q.seance.lance&&Q.seance.at<=0&&Q.seance.aig>.975);i++)__j.avancer(1,.01);Q.taper()}")
            await ev("()=>__j.avancer(18,.05)")
            if i==0:await photo()
            await ev("()=>{const Q=__j.bord.kermesse;for(let i=0;i<300&&!Q.seance.fini&&Q.seance.lance;i++)__j.avancer(1,.03)}")
        r=await ev("()=>{const s=__j.bord.kermesse.seance;return[s.fini,s.pts,s.mot,s.son]}");ok('la cloche sonne',r[0] and r[1]>=97 and 'DING' in r[2],r);await ev("()=>document.getElementById('jkfin').click()")
        # dards
        await va(-9.6,7.6,0);ok('bouton dards',await clic('dards'));await ev("()=>__j.avancer(16,.05)");await ev("()=>__j.avancer(30,.05)");await p.mouse.move(W*.5,H*.36);await p.mouse.down();await ev("()=>__j.avancer(20,.05)");r=await ev("()=>[__j.bord.kermesse.seance.base,__j.bord.kermesse.seance.tT]");ok('la souris vise la cible, tenir calme la main',abs(r[0][0])<.3 and abs(r[0][1])<.36 and r[1]>.8,r);await photo();await p.mouse.up();ok('lâcher lance le dard',await ev("()=>!!__j.bord.kermesse.seance.lance"));await ev("()=>{const Q=__j.bord.kermesse;for(let i=0;i<120&&Q.seance.lance;i++)__j.avancer(1,.03);Q.jouer('dards');__j.avancer(16,.05)}")
        for i in range(3):
            await ev("()=>{const Q=__j.bord.kermesse;for(let i=0;i<4000&&!(!Q.seance.lance&&Q.seance.at<=0&&Q.seance.mire&&Math.hypot(...Q.seance.mire)<.012);i++){Q.seance.base=[0,0];Q.seance.tient=true;__j.avancer(1,.01)}Q.taper();for(let i=0;i<120&&!Q.seance.fini&&Q.seance.lance;i++)__j.avancer(1,.03)}")
        await photo();r=await ev("()=>{const s=__j.bord.kermesse.seance;return[s.fini,s.pts,s.mot]}");ok('trois dards près du centre',r[0] and r[1]>=60,r);await p.keyboard.press('Escape');await ev("()=>__j.avancer(3,.05)")
        await ev("()=>__j.bord.kermesse.finir()");ok('records gardés',await ev("()=>{const d=JSON.parse(localStorage.getItem('chezmoi_kermesse'));return d.poches>0&&d.cloche>0&&d.dards>0}"))
        ok('aucune erreur',not err,err[:3]);print(sum(T),'/',len(T))
        from PIL import Image
        L=[Image.open(f'/home/claude/drift/k{i+1}.jpg') for i in range(n[0])];w,h=L[0].size;c=n[0] if tel else 3;M=Image.new('RGB',(w*c,h*(-(-len(L)//c))));[M.paste(i,(j%c*w,j//c*h)) for j,i in enumerate(L)];k=min(1,2300/M.width);M.resize((int(M.width*k),int(M.height*k))).save('/tmp/k.jpg',quality=87);await b.close()
asyncio.run(main())
