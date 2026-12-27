# l'épluchette collée au feu, les p'tites bêtes libres, la vue dégagée, les affiches des deux bords
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
tel='tel' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8895,larg=390 if tel else 1000,haut=780 if tel else 600);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:400]));T=[];n=[0]
        def ok(t,v,x=''):T.append(bool(v));print('ok' if v else 'NON',t,'' if v else x)
        async def photo():await ev("()=>__j.montrer()");await p.wait_for_timeout(120);n[0]+=1;await p.screenshot(path=f'/home/claude/drift/e{n[0]}.jpg',type='jpeg',quality=88)
        async def va(x,z,c,k=20):await ev("([x,z,c,k])=>{const P=__j.persos.dehors;P.g.position.set(2400+x,0,z);P.cap=P.yaw=c;__j.avancer(k,.05)}",[x,z,c,k])
        async def clic(t):return await ev("t=>{const b=[...document.querySelectorAll('#ract button')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b}",t)
        await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.festival?.vendeur&&__j.bord.gens.length>9",timeout=90000);await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.avancer(40,.05)}");await p.wait_for_timeout(800)
        r=await ev("()=>{const P=(x,z)=>__j.bord.permis(2400+x,z);const vu=new Set(),f=[[17.5,27]],k=(x,z)=>Math.round(x*4)+','+Math.round(z*4);vu.add(k(17.5,27));while(f.length){const[x,z]=f.pop();for(const[a,b]of[[.25,0],[-.25,0],[0,.25],[0,-.25]]){const X=x+a,Z=z+b;if(Math.abs(X)<30&&Z>-16&&Z<36&&!vu.has(k(X,Z))&&P(X,Z)){vu.add(k(X,Z));f.push([X,Z])}}}const but={feu:[6.75,-3.75],scene:[6.75,3],wc:[14,21],tatou:[8.25,13.25],echecs:[-7.25,1.75],epluchette:[13.25,-3.25],mado:[15,0],bar:[-17.25,-3],manon:[-9.5,-5.25],quai:[-12.25,-12.5],expo:[19.25,15],mixer:[6.75,7.5],bac:[13.75,7.25],bac2:[-12.5,-1.5],plan:[21.25,24.75],glaciere:[-1.25,7.5],pre:[-10,8]};return Object.keys(but).filter(q=>!vu.has(k(...but[q])))}");ok('on se rend partout à pied',r==[],r)
        ok('plus de ferme ni de grosse bête',await ev("()=>__j.bord.festival.betes.every(b=>!/vache|cheval|cochon|chevreuil/.test(b.n))&&__j.bord.festival.betes.length>1"))
        r=await ev("()=>{let m=0;for(let i=0;i<900;i++){__j.avancer(1,.1);for(const b of __j.bord.festival.betes){const q=b.g.position;if(q.x>2.6&&q.x<11&&q.z>-2.4&&q.z<5.2)m++}}return m}");ok('jamais de bête sur le plancher de danse',r==0,r)
        await va(13.0,-2.6,1.5);await photo();ok('concours offert',await clic('Concours'));await ev("()=>__j.avancer(75,.05)");await photo()
        ok('je suis assis sur la balle',await ev("()=>{const p=__j.persos.dehors.g.position;return __j.bord.epluchette.actif&&!__j.bord.permis(p.x,p.z)}"))
        for i in range(13):await ev("()=>{document.getElementById('eptire').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));__j.avancer(4,.05)}")
        await photo();
        for i in range(12):await ev("()=>{document.getElementById('eptire')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));__j.avancer(4,.05)}")
        r=await ev("()=>document.getElementById('eplu').textContent");ok('battu Ginette',"battu Ginette" in r and 'record' in r,r);await photo()
        await ev("()=>document.getElementById('epencore').click()");await ev("()=>__j.avancer(360,.05)");r=await ev("()=>[__j.bord.epluchette.seance?.etape,__j.bord.epluchette.seance?.g]");ok('revanche, Ginette avance',r[0]=='go' and r[1]==1,r)
        await ev("()=>document.getElementById('epfin').click()");await ev("()=>__j.avancer(10,.05)");r=await ev("()=>{const p=__j.persos.dehors.g.position;return[__j.bord.epluchette.actif,__j.bord.permis(p.x,p.z),document.getElementById('eplu').hidden]}");ok('debout, libre',r==[False,True,True],r)
        # Mado
        await va(15.1,-.05,0);ok('Mado sert le blé d’Inde',await clic('Un blé d’Inde'));await ev("()=>__j.avancer(60,.05)");await photo();r=await ev("()=>{const p=__j.persos.dehors.g.position,c=__j.cam.position;return(c.x-p.x)*Math.sin(__j.persos.dehors.cap)+(c.z-p.z)*Math.cos(__j.persos.dehors.cap)}");ok('la caméra vient voir ma face',r>.8,r)
        await ev("()=>__j.avancer(190,.05)");r=await ev("()=>{const p=__j.persos.dehors.g.position,c=__j.cam.position;return(c.x-p.x)*Math.sin(__j.persos.dehors.cap)+(c.z-p.z)*Math.cos(__j.persos.dehors.cap)}");ok('pis elle retourne en arrière',r<-1.5,r)
        ok('limonade',await clic('limonade'));await va(-12.6,-1.6,3.1);ok('à la poubelle',await clic('Jeter'))
        # la caméra rentre pas dans l’écran ni dans la cabane
        for x,z,c in((8.3,12.2,0),(2.6,12.6,1.57),(7.6,13.1,0),(9.0,20.4,0)):
            await va(x,z,c,30);r=await ev("()=>{const c=__j.cam.position,x=c.x-2400;return[x,c.z,x>4.7&&x<10.5&&c.z>14&&c.z<18.8&&c.y<3||x>2.4&&x<11.2&&c.z>8.3&&c.z<9.2]}");ok(f'caméra dehors des murs ({x},{z})',not r[2],r)
        await va(8.3,12.2,0,30);await photo()
        # quelqu’un en travers de la caméra
        await va(15.0,-2.3,3.1,25);r=await ev("()=>{const I=__j.bord.festival.vendeur,c=__j.cam.position,I0=I.racine.position;return[I.racine.visible,Math.hypot(c.x-2400-I0.x,c.z-I0.z)]}");print('   Mado',r)
        # les bêtes
        r=await ev("()=>{const b=__j.bord.festival.betes.find(b=>b.n==='mouton');return[b.g.position.x,b.g.position.z]}");await va(r[0]+1.1,r[1]+.3,0,3);ok('nourrir les animaux',await clic('Nourrir'));await ev("()=>__j.avancer(90,.05)");await photo()
        # gros animal : reste en haut
        # messages
        r=await ev("()=>{const t=document.getElementById('toast'),b=t.getBoundingClientRect();return[t.hidden,t.textContent,b.left>=0&&b.right<=innerWidth,parseFloat(getComputedStyle(t).fontSize)]}");ok('message lisible',r[2] and r[3]>=15,r)
        r=await ev("()=>['bdedans','bdehors','bmarche','blivre','bdodo','compte'].filter(i=>getComputedStyle(document.getElementById(i)).display!=='none')");ok('boutons inutiles cachés au party',r==[],r)
        ok('aucune erreur',not err,err[:3]);print(sum(T),'/',len(T))
        from PIL import Image
        L=[Image.open(f'/home/claude/drift/e{i+1}.jpg') for i in range(n[0])];w,h=L[0].size;c=n[0] if tel else 3;M=Image.new('RGB',(w*c,h*(-(-len(L)//c))));[M.paste(i,(j%c*w,j//c*h)) for j,i in enumerate(L)];k=min(1,2300/M.width);M.resize((int(M.width*k),int(M.height*k))).save('/tmp/e.jpg',quality=87);await b.close()
asyncio.run(main())
