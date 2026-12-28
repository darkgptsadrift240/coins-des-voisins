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
        await ev("()=>{__j.casque.reglages.volant='mains';__j.char_.prendre(__j.items.dehors.at(-1))}");await p.wait_for_timeout(5000)
        await ev("""()=>{const C=xd.controllers;C.left.updateButtonValue('squeeze',1);C.right.updateButtonValue('squeeze',1)}""");await p.wait_for_timeout(1500)
        for a in (0,.35,.8,1.3,.4,-.6):
            await ev("""a=>{const C=xd.controllers,r=.19;C.left.position.set(-r*Math.cos(a),1.22+r*Math.sin(a),-.42);C.right.position.set(r*Math.cos(a),1.22-r*Math.sin(a),-.42)}""",a);await p.wait_for_timeout(1400);print(a,await ev("()=>__j.casque.pad().axes[0]"))
        await ev("()=>xd.controllers.right.updateButtonValue('trigger',1)");await p.wait_for_timeout(2500);print(await ev("()=>[__j.char_.vitesse(),__j.casque.voir().surQuoi]"))
        await p.screenshot(path='/tmp/im/vr5.jpg',type='jpeg',quality=85);print(erreurs()[:5]);await b.close()
jouer(main)
