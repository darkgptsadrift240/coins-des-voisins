exec(open('/home/claude/drift/L.py').read())
PREP="""window.PAD={id:'G29 Driving Force Racing Wheel (Vendor: 046d Product: c24f)',index:0,connected:true,mapping:'',axes:[0,1,1,0,0,1,0,0,0,3.28],buttons:Array.from({length:23},()=>({value:0,pressed:false}))};navigator.getGamepads=()=>[window.PAD,null,null,null];window.ENV=[];{const d={vendorId:0x046d,productId:0xc24f,productName:'G29',opened:false,async open(){this.opened=true},async sendReport(i,b){window.ENV.push([i,...b])}};Object.defineProperty(navigator,'hid',{configurable:true,value:{getDevices:async()=>[],requestDevice:async()=>[d],addEventListener(){}}})}"""
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1100,760,prep=PREP);ev=p.evaluate
        await ev("()=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter('turbo');const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}")
        await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
        await ev("()=>document.getElementById('bvolant').click()");await p.wait_for_timeout(300)
        ok('plan connu',await ev("()=>!!document.getElementById('vconnu')"));await ev("()=>document.getElementById('vconnu').click()");await p.wait_for_timeout(200)
        await ev("()=>{PAD.axes[0]=-.5;PAD.axes[2]=-1;__j.roue.maj()}");e=await ev("()=>({...__j.roue.etat})");print(e);ok('tourne à gauche',e['dir']>.4 and e['gaz']>.95 and e['frein']==0)
        await ev("()=>document.getElementById('vforce').click()");await p.wait_for_timeout(500);ok('force branchée',await ev("()=>__j.roue.FF.la"));print(await ev("()=>ENV.slice(0,6)"))
        # placer un bouton
        await ev("()=>{PAD.axes[2]=1;document.querySelector('[data-act=vue]').click();PAD.buttons[6]={value:1,pressed:true};for(let i=0;i<6;i++)__j.roue.maj()}");ok('bouton placé',await ev("()=>!!__j.roue.act.vue"));await ev("()=>{PAD.buttons[6]={value:0,pressed:false};__j.roue.maj()}")
        await p.screenshot(path='/tmp/im/vo_1.jpg',type='jpeg',quality=86);await ev("()=>{document.getElementById('pvolant').scrollTop=1400}");await p.wait_for_timeout(100);await p.screenshot(path='/tmp/im/vo_2.jpg',type='jpeg',quality=86);await ev("()=>{document.getElementById('pvolant').style.display='none'}")
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));window.fini_=0;__j.allerCircuit('croix','essai').then(()=>window.fini_=1)}")
        for _ in range(60):
            await p.wait_for_timeout(300);await ev("()=>{__j.avancer(1,.05)}")
            if await ev("()=>window.fini_"):break
        await ev("()=>{const J=__j,T=J.pistes.T;J.voyager(J.pistes.X()+T.p[6].x,T.p[6].z,Math.atan2(T.d[6].x,T.d[6].z));PAD.axes[0]=0;PAD.axes[2]=-1;window.pas=async n=>{for(let i=0;i<n;i++){J.roue.maj();J.avancer(1,.02);await new Promise(r=>setTimeout(r,1))}};window.fo=()=>{const e=ENV.filter(q=>q[1]===0x11).at(-1);return e?+((128-e[3])/127).toFixed(2):null}}")
        await ev("()=>pas(150)");r=[[['drette',await ev("()=>+(__j.char_.vitesse()*6.2).toFixed(0)"),await ev("()=>fo()")]]]
        for a in(-.1,-.25,-.5,-1,0,.25):
            await ev("a=>{PAD.axes[0]=a;return pas(14)}",a);r[0].append([a,await ev("()=>+(__j.char_.vitesse()*6.2).toFixed(0)"),await ev("()=>fo()"),await ev("()=>+__j.char_.sentir().sous.toFixed(2)")])
        print(r,await ev("()=>[ENV.length,ENV.filter(q=>q[1]===0xf8&&q[2]===0x12).map(q=>q[3])]"))
        L=dict((str(x[0]),x) for x in r[0]);ok('ça ramène au centre',L['-0.25'][2]<0 and L['0.25'][2]>0);ok('l’avant décroche : ça ramollit',abs(L['-1'][2])<abs(L['-0.25'][2])+.25)
        print(erreurs()[:5]);await b.close()
jouer(main)
