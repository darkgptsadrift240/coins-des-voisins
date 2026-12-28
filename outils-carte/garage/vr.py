exec(open('/home/claude/drift/L.py').read())
IW=open('/tmp/iwer/node_modules/iwer/build/iwer.min.js').read()
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,900,506,prep=IW+";window.IW_=(window.IWER||globalThis.IWER);try{window.xd=new IW_.XRDevice(IW_.metaQuest3);xd.installRuntime({forceInstall:true});xd.stereoEnabled=true}catch(e){console.error('iwer',e.message)};localStorage.setItem('chezmoi_saison','2');");ev=p.evaluate
        print(erreurs()[:4]);print(await ev("()=>[typeof IWER,typeof xd,String(navigator.xr?.isSessionSupported).slice(0,60)]"));print('xr',await ev("async()=>[!!navigator.xr,await navigator.xr?.isSessionSupported('immersive-vr'),__j.casque&&await __j.casque.chercher(),document.getElementById('bcasque').hidden]"))
        await ev("()=>__j.casque.panneau()");await p.wait_for_timeout(300);await p.screenshot(path='/tmp/im/vr_pan.jpg',type='jpeg',quality=85)
        await p.click('#casgo');await p.wait_for_timeout(1500)
        await ev("()=>{xd.position.set(0,1.6,0);xd.controllers.right.position.set(.22,1.25,-.35);xd.controllers.left.position.set(-.22,1.25,-.35)}")
        await ev("()=>__j.reprendreBoucle()")
        await p.wait_for_timeout(9000)
        print(await ev("()=>JSON.stringify([__j.casque.la(),__j.R.xr.isPresenting,__j.casque.voir()])"));await p.screenshot(path='/tmp/im/vr1.jpg',type='jpeg',quality=85)
        # marcher au bâton gauche
        A=await ev("()=>{const q=__j.persos.dehors.g.position;return[q.x,q.z,__j.persos.dehors.cap]}")
        await ev("()=>xd.controllers.left.updateAxes('thumbstick',0,-1)");await p.wait_for_timeout(5000);await ev("()=>xd.controllers.left.updateAxes('thumbstick',0,0)")
        B=await ev("()=>{const q=__j.persos.dehors.g.position;return[q.x,q.z,__j.persos.dehors.cap,__j.persos.dehors.yaw]}");print('marche',A,B)
        # tourner par coche
        await ev("()=>xd.controllers.right.updateAxes('thumbstick',1,0)");await p.wait_for_timeout(1500);await ev("()=>xd.controllers.right.updateAxes('thumbstick',0,0)");await p.wait_for_timeout(600)
        print('coche',await ev("()=>{const P=__j.persos.dehors;return[P.cap,P.yaw]}"))
        # ouvrir le menu avec le bâton cliqué
        await ev("()=>xd.controllers.left.updateButtonValue('thumbstick',1)");await p.wait_for_timeout(900);await ev("()=>xd.controllers.left.updateButtonValue('thumbstick',0)");await p.wait_for_timeout(2500)
        print('menu',await ev("()=>getComputedStyle(document.getElementById('plus')).display"),await ev("()=>JSON.stringify(__j.casque.voir())"));await p.screenshot(path='/tmp/im/vr2.jpg',type='jpeg',quality=85)
        # viser un bouton avec le rayon de la main droite, pis cliquer
        r=await ev("""()=>{const b=[...document.querySelectorAll('#plus button')].filter(b=>b.offsetWidth>5&&!b.hidden).find(b=>/Volant et p/.test(b.textContent));const r=b.getBoundingClientRect(),P=__j.casque.plaque,K=__j.casque.cadre(),x=(r.left+r.width/2-K.x)/K.l-.5,y=.5-(r.top+r.height/2-K.y)/K.h;P.updateMatrixWorld();const V=P.position.clone().set(x,y,0).applyMatrix4(P.matrix);V.y+=1.6;C=xd.controllers.right;const d=V.clone().sub(C.position),q=P.quaternion.clone().setFromUnitVectors(P.position.clone().set(0,0,-1),d.normalize());C.quaternion.set(q.x,q.y,q.z,q.w);return[b.textContent,V.x,V.y,V.z,C.position.x,C.position.y,C.position.z]}""");print('vise',r)
        await p.wait_for_timeout(2500);print(await ev("()=>JSON.stringify(__j.casque.voir())"));await p.screenshot(path='/tmp/im/vr3.jpg',type='jpeg',quality=85)
        await ev("()=>xd.controllers.right.updateButtonValue('trigger',1)");await p.wait_for_timeout(1800);await ev("()=>xd.controllers.right.updateButtonValue('trigger',0)");await p.wait_for_timeout(2500)
        await p.screenshot(path='/tmp/im/vr4.jpg',type='jpeg',quality=85);print('volant ouvert',await ev("()=>[...document.body.children].filter(e=>/Volant et p/.test(e.textContent)&&e.id!=='plus'&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).position==='fixed').map(e=>e.id)"))
        # dans un char
        await ev("()=>{for(const b of document.querySelectorAll('button'))if(b.textContent==='Fermer'&&b.offsetWidth)b.click();const M=document.getElementById('plus');if(getComputedStyle(M).display!=='none')document.getElementById('bplus').click();__j.char_.prendre(__j.items.dehors.find(o=>o.userData.cle==='auto')||__j.items.dehors.at(-1))}");await p.wait_for_timeout(9000)
        await p.screenshot(path='/tmp/im/vr5.jpg',type='jpeg',quality=85);X0=await ev("()=>{const q=__j.char_.objet().position;return[q.x,q.z,__j.char_.objet().rotation.y]}")
        await ev("()=>{const C=xd.controllers;C.right.updateButtonValue('trigger',1);C.left.updateAxes('thumbstick',.4,0)}");await p.wait_for_timeout(7000)
        await p.screenshot(path='/tmp/im/vr6.jpg',type='jpeg',quality=85);print('roule',X0,await ev("()=>{const q=__j.char_.objet().position;return[q.x,q.z,__j.char_.objet().rotation.y,__j.char_.vitesse()]}"))
        await ev("()=>__j.casque.sortir()");await p.wait_for_timeout(1500);print('sorti',await ev("()=>[__j.casque.la(),__j.R.xr.isPresenting]"));await p.screenshot(path='/tmp/im/vr7.jpg',type='jpeg',quality=85)
        print(erreurs()[:5]);await b.close()
jouer(main)
