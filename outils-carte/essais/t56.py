exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8996);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("""()=>{window.PAD=null;Object.defineProperty(navigator,'platform',{get:()=>'Win32'});navigator.getGamepads=()=>[PAD];window.fab=(id,map,nb,na)=>({id,index:0,connected:true,mapping:map,buttons:Array.from({length:nb},()=>({value:0,pressed:false})),axes:Array(na).fill(0),timestamp:1});window.dits=[];const d=document.getElementById('dit')||document.body;new MutationObserver(()=>dits.push(document.body.innerText.match(/Manette branchée[^\\n]*/)?.[0])).observe(document.body,{childList:true,subtree:true,characterData:true})}""")
        await ev("()=>__j.voyager(3,11.5,0)")
        for nom,idp in(('PS4','Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)'),('PS5','DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'),('Xbox','Xbox 360 Controller (XInput STANDARD GAMEPAD)')):
            await ev("(i)=>{__j.voyager(3,11.5,0);PAD=fab(i,'standard',17,4)}",idp);await p.wait_for_timeout(700)
            r=await ev("()=>{const P=__j.persos.dehors.g.position,a=[P.x,P.z];PAD.axes[1]=-1;return a}");await p.wait_for_timeout(700);await ev("()=>__j.avancer(50,.05)");r2=await ev("()=>{const P=__j.persos.dehors.g.position;PAD.axes[1]=0;return[P.x,P.z]}");ok(nom+' : reconnue pis ça marche',abs(r[0]-r2[0])+abs(r[1]-r2[1])>.3,(r,r2))
            await ev("()=>{PAD=null}");await p.wait_for_timeout(300)
        # une manette pas chère, que le navigateur connaît pas : croix sur un axe, bâton droit sur l'axe 5
        await ev("()=>{PAD=fab('Generic USB Joystick (Vendor: 0810 Product: 0001)','',12,10);PAD.axes[9]=3.2857;__j.voyager(3,11.5,0)}");await p.wait_for_timeout(2500)
        r=await ev("()=>document.body.innerText.includes('choisis tes boutons')");d=await ev("()=>[...new Set(dits)].filter(Boolean)");print(d)
        r=await ev("()=>{const P=__j.persos.dehors.g.position,a=[P.x,P.z];PAD.axes[1]=-1;return a}");await p.wait_for_timeout(700);await ev("()=>__j.avancer(50,.05)");r2=await ev("()=>{const P=__j.persos.dehors.g.position;PAD.axes[1]=0;return[P.x,P.z]}");ok('manette pas chère : le bâton marche',abs(r[0]-r2[0])+abs(r[1]-r2[1])>.3,(r,r2))
        # en char, avec la gâchette sur un bouton
        await ev("()=>{__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);__j.voyager(3,11.5,0);G.position.set(6,0,11.5);G.rotation.y=Math.PI/2;__j.choisir(null)}");await p.wait_for_timeout(5000);await ev("()=>__j.char_.prendre(G)");await p.wait_for_timeout(300)
        l=await ev("()=>fetch('m/manettes.txt').then(r=>r.text()).then(t=>t.split('\\n').find(l=>l.startsWith('08100001')))");rt=l.split('=')[1].split('|')[0].split(' ')[7];print(l)
        r=await ev("(i)=>{PAD.buttons[i]={value:1,pressed:true};return G.position.x}",int(rt[1:]));await p.wait_for_timeout(700);await ev("()=>__j.avancer(60,.05)");r2=await ev("(i)=>{PAD.buttons[i]={value:0,pressed:false};return G.position.x}",int(rt[1:]));ok('elle fait avancer le char avec R2',abs(r-r2)>.5,(r,r2))
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
