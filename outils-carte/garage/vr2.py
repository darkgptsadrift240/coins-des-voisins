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
        await ev("()=>document.getElementById('bplus').click()");await p.wait_for_timeout(2500)
        # viser un bouton avec le rayon de la main droite, pis cliquer
        r=await ev("""()=>{const b=[...document.querySelectorAll('#plus button')].filter(b=>b.offsetWidth>5&&!b.hidden).find(b=>/Volant et p/.test(b.textContent));const r=b.getBoundingClientRect(),P=__j.casque.plaque,K=__j.casque.cadre(),x=(r.left+r.width/2-K.x)/K.l-.5,y=.5-(r.top+r.height/2-K.y)/K.h;P.updateMatrixWorld();const V=P.position.clone().set(x,y,0).applyMatrix4(P.matrix);V.y+=1.6;C=xd.controllers.right;const d=V.clone().sub(C.position),q=P.quaternion.clone().setFromUnitVectors(P.position.clone().set(0,0,-1),d.normalize());C.quaternion.set(q.x,q.y,q.z,q.w);return[b.textContent,V.x,V.y,V.z,C.position.x,C.position.y,C.position.z]}""");print('vise',r)
        await p.wait_for_timeout(2500);print(await ev("()=>{const c=__j.casque.rig.children.filter(o=>o.type==='Group');return JSON.stringify([__j.casque.voir(),c.map(o=>[o.visible,...o.position.toArray(),...o.quaternion.toArray()].map(v=>+v).map(v=>+v.toFixed(2))),__j.casque.plaque.position.toArray()])}"));await p.screenshot(path='/tmp/im/vr3.jpg',type='jpeg',quality=85)
        await ev("()=>xd.controllers.right.updateButtonValue('trigger',1)");await p.wait_for_timeout(1800);await ev("()=>xd.controllers.right.updateButtonValue('trigger',0)");await p.wait_for_timeout(2500)
        await p.screenshot(path='/tmp/im/vr4.jpg',type='jpeg',quality=85);print('volant ouvert',await ev("()=>[...document.body.children].filter(e=>/Volant et p/.test(e.textContent)&&e.id!=='plus'&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).position==='fixed').map(e=>e.id)"))
        print(erreurs()[:5]);await b.close()
jouer(main)
