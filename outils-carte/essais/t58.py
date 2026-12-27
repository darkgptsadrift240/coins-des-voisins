exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        prep="""Object.defineProperty(navigator,'platform',{get:()=>'Win32'});navigator.getGamepads=()=>[null,null,null,null];
        window.DEV=null;window.fabD=(n,v,p,col)=>({productName:n,vendorId:v,productId:p,opened:false,collections:col||[{usagePage:1,usage:5,inputReports:[]}],async open(){this.opened=true},async sendFeatureReport(){},async receiveFeatureReport(){return new DataView(new ArrayBuffer(4))}});
        Object.defineProperty(navigator,'hid',{value:{getDevices:async()=>[],requestDevice:async()=>DEV?[DEV]:[],addEventListener(){}},configurable:true});
        window.env=(id,o)=>DEV.oninputreport({reportId:id,data:new DataView(new Uint8Array(o).buffer)});"""
        b,p=await ouvrir(pw,8997,prep);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.voyager(3,11.5,0);document.getElementById('bctrl').click()}")
        await ev("()=>document.getElementById('bhid').click()");await p.wait_for_timeout(400);t=await ev("()=>document.getElementById('mhid').textContent");ok('rien de branché : il explique quoi faire','Bluetooth' in t,t)
        await p.screenshot(path='/tmp/hid0.jpg',type='jpeg',quality=80)
        async def essai(nom,dev,neutre,haut,rid,gaz):
            await ev("(d)=>{DEV=fabD(...d)}",dev);await ev("()=>{document.getElementById('controles').style.display='block';document.getElementById('bctrl').click();document.getElementById('bhid').click()}");await p.wait_for_timeout(150);await ev("([i,o])=>env(i,o)",[rid,neutre]);await p.wait_for_timeout(500)
            t=await ev("()=>document.getElementById('controles').innerText.slice(0,120)");ok(nom+' : trouvée','Branchée' in t,t)
            await ev("()=>{document.getElementById('controles').style.display='none';__j.voyager(3,11.5,0)}")
            r=await ev("([i,o])=>{const P=__j.persos.dehors.g.position,a=[P.x,P.z];env(i,o);return a}",[rid,haut]);await p.wait_for_timeout(500);await ev("()=>__j.avancer(50,.05)");r2=await ev("()=>{const P=__j.persos.dehors.g.position;return[P.x,P.z]}");ok(nom+' : le bâton fait marcher',abs(r[0]-r2[0])+abs(r[1]-r2[1])>.3,(r,r2));await ev("([i,o])=>env(i,o)",[rid,neutre]);await p.wait_for_timeout(200)
            await ev("([i,o])=>env(i,o)",[rid,gaz]);v=await ev("()=>[...document.querySelectorAll('script')].length");await ev("([i,o])=>env(i,o)",[rid,neutre])
        z=[0]*63
        def f(n,**k): 
            a=[0]*n
            for q,v in k.items(): a[int(q[1:])]=v
            return a
        await essai('PS4 USB',['Wireless Controller',0x054c,0x09cc],f(63,_0=127,_1=127,_2=127,_3=127,_4=8),f(63,_0=127,_1=0,_2=127,_3=127,_4=8),1,f(63,_0=127,_1=127,_2=127,_3=127,_4=8,_8=255))
        await essai('PS4 Bluetooth',['Wireless Controller',0x054c,0x05c4],f(77,_2=127,_3=127,_4=127,_5=127,_6=8),f(77,_2=127,_3=0,_4=127,_5=127,_6=8),0x11,f(77,_2=127,_3=127,_4=127,_5=127,_6=8,_10=255))
        await essai('PS5 USB',['DualSense',0x054c,0x0ce6],f(63,_0=127,_1=127,_2=127,_3=127,_7=8),f(63,_0=127,_1=0,_2=127,_3=127,_7=8),1,f(63,_0=127,_1=127,_2=127,_3=127,_7=8,_5=255))
        await essai('PS5 Bluetooth',['DualSense',0x054c,0x0ce6],f(77,_1=127,_2=127,_3=127,_4=127,_8=8),f(77,_1=127,_2=0,_3=127,_4=127,_8=8),0x31,f(77,_1=127,_2=127,_3=127,_4=127,_8=8,_6=255))
        G=[{'usagePage':1,'usage':4,'inputReports':[{'reportId':0,'items':[{'usages':[0x10030,0x10031,0x10032,0x10035],'reportSize':8,'reportCount':4,'logicalMinimum':0,'logicalMaximum':255},{'usages':[0x10039],'reportSize':4,'reportCount':1,'logicalMinimum':0,'logicalMaximum':7},{'isRange':True,'usageMinimum':0x90001,'usageMaximum':0x9000c,'reportSize':1,'reportCount':12,'logicalMinimum':0,'logicalMaximum':1}]}]}]
        await essai('PC générique',['USB Joystick',0x0810,0x0001,G],[127,127,127,127,15,0],[127,0,127,127,15,0],0,[127,127,127,127,15,8])
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
