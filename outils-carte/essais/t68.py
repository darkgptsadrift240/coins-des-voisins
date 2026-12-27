exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
F="""const F={id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',index:0,connected:true,mapping:'standard',axes:[.72,0,0,0],buttons:Array.from({length:18},()=>({value:0,pressed:false}))};window.__F=F;window.__on=false;navigator.getGamepads=()=>window.__on?[F]:[];"""
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8992,prep=F,larg=900,haut=600);ev=p.evaluate
        r=await ev("""async()=>{const J=__j,w=t=>new Promise(r=>setTimeout(r,t));J.R.setAnimationLoop(null);J.ajouter('coupe');const g=J.items.dehors.at(-1);J.choisir(null);await w(2500);g.position.set(3.9,0,7.7);J.voyager(3.9,7.7,0);J.char_.prendre(g);J.avancer(3,.05);const info=[J.char_.actif(),[...document.body.children].filter(e=>!e.hidden&&getComputedStyle(e).position==='fixed'&&getComputedStyle(e).display!=='none').map(e=>e.id+':'+getComputedStyle(e).zIndex)];__on=true;await w(900);const a=J.ctrl.etat.dir;__F.axes[0]=.02;await w(900);const c=J.ctrl.etat.dir;__F.axes[0]=-1;await w(900);const d=J.ctrl.etat.dir;__F.axes[0]=0;await w(900);return[a,c,d,J.ctrl.etat.dir,info]}""")
        print(r);ok('branchée en poussant à droite : le centre reste au centre',r[1]==0 and r[2]>.9 and r[3]==0 and r[0]<-.3,r);await b.close()
asyncio.run(main())
