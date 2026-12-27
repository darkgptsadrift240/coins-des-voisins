exec(open('/home/claude/drift/t.py').read().split("async def main")[0].replace("8861 if not IMG else 8862","8854"))
FAUX="""window.W={id:'FANATEC Podium Wheel Base DD1 (Vendor: 0eb7 Product: 0020)',connected:true,mapping:'',index:0,axes:[.01,1,1,0,0,1,0,0,0,3.28],buttons:Array.from({length:40},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[null,window.W];"""
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8854,FAUX);ev=p.evaluate
        await ev("()=>document.getElementById('bvolant').click()");await p.screenshot(path='/home/claude/drift/v0.jpg',type='jpeg')
        await ev("()=>document.getElementById('vcal').click()");await p.wait_for_timeout(200);await ev("()=>document.getElementById('vpret').click()")
        et=lambda: ev("()=>document.getElementById('vetape')?.textContent||''")
        async def pas(js,rel,mot):
            await ev(js);ok2=False
            for _ in range(60):
                await p.wait_for_timeout(150)
                if mot not in await et(): ok2=True;break
            await ev(rel);await p.wait_for_timeout(400);return ok2
        r=[await pas("()=>{W.axes[0]=-.55}","()=>{W.axes[0]=.01}","GAUCHE"),await pas("()=>{W.axes[0]=.57}","()=>{W.axes[0]=.01}","DROITE"),await pas("()=>{W.axes[2]=-1}","()=>{W.axes[2]=1}","GAZ"),await pas("()=>{W.axes[5]=-1}","()=>{W.axes[5]=1}","le FREIN"),await pas("()=>{W.axes[6]=1}","()=>{W.axes[6]=0}","MAIN"),await pas("()=>{W.buttons[22]={pressed:true,value:1}}","()=>{W.buttons[22]={pressed:false,value:0}}","droite"),await pas("()=>{W.buttons[23]={pressed:true,value:1}}","()=>{W.buttons[23]={pressed:false,value:0}}","gauche")]
        ok('calibrage en 8 étapes',all(r) and await ev("()=>__j.roue.calibre()"),r);print('   ',await ev("()=>localStorage.getItem('chezmoi_volant')"))
        E="()=>{const e=__j.roue.etat;return[e.actif,+e.dir.toFixed(2),+e.gaz.toFixed(2),+e.frein.toFixed(2),e.main]}"
        async def lit(js): await ev(js);await p.wait_for_timeout(250);return await ev(E)
        ok('au repos : tout à zéro',(z:=await lit("()=>{}"))==[True,0,0,0,False],z);ok('volant à moitié à gauche',abs((z:=await lit("()=>{W.axes[0]=-.27}"))[1]-.5)<.03,z);ok('au bout à droite',(z:=await lit("()=>{W.axes[0]=.9}"))[1]==-1,z)
        ok('gaz à moitié',abs((z:=await lit("()=>{W.axes[0]=.01;W.axes[2]=0}"))[2]-.5)<.05,z)
        await p.screenshot(path='/home/claude/drift/v1.jpg',type='jpeg')
        await ev("()=>{document.getElementById('pvolant').style.display='none';W.axes[2]=1;document.getElementById('blac').click()}");await p.wait_for_function("()=>__j.lac.enDefi()",timeout=60000);await ev("()=>{for(let i=0;i<72;i++)__j.avancer(1,.05)}")
        A="([g,d])=>{W.axes[2]=g;W.axes[0]=d;return new Promise(o=>setTimeout(()=>{const J=__j,a=J.lac.axe[8],q=J.lac.axe[12];J.char_.placer(1600+a.x,a.z,Math.atan2(q.x-a.x,q.z-a.z));const c0=J.persos.dehors.cap;for(let i=0;i<40;i++)J.avancer(1,.02);o([J.char_.vitesse(),J.persos.dehors.cap-c0])},250))}"
        f=await ev(A,[-1,.01]);m=await ev(A,[0,.01]);g1=await ev(A,[-1,-.14]);g2=await ev(A,[-1,-.55]);print('   ',f,m,g1,g2);ok('pédale à moitié = moins de gaz',0<m[0]<f[0]*.7,[f,m]);ok('la direction est proportionnelle',.02<g1[1]<g2[1]*.45,[g1,g2])
        await ev("()=>{W.axes[2]=1;W.axes[0]=.01;window.W=null}");await p.wait_for_timeout(300);ok('volant débranché : le clavier reprend',(await ev(E))[0]==False)
        print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())
