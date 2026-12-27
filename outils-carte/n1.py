exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import sys
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8855,larg=1200,haut=660);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]));from PIL import Image;I=[]
        async def ph(rend=True):
            if rend:await ev("()=>__j.montrer()")
            await p.screenshot(path='/tmp/q.jpg',type='jpeg',quality=85);I.append(Image.open('/tmp/q.jpg').copy())
        await p.add_style_tag(content='#toast{visibility:hidden!important}')
        await ev("()=>{__j.R.setAnimationLoop(null);__j.heure.choisir('nuit');__j.voyager(0,5,Math.PI);__j.avancer(20,.05)}");await ph()
        await ev("()=>__j.allerRoute('rue','')");await p.wait_for_timeout(6000);await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(20,.05)}");await ph()
        await ev("()=>__j.allerRoute('route','')");await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);window.C=__j.chemin;window.va=(x,z,c)=>{const G=__j.persos.dehors;G.g.position.set(C.X+x,0,z);G.cap=G.yaw=c;__j.avancer(30,.05)}}")
        await ev("()=>{const q=C.place('patinoire');va(q.x-C.X,q.z,q.cap)}");await p.wait_for_timeout(8000);await ev("()=>__j.avancer(30,.05)");await ph()
        await ev("()=>{const q=C.place('resto');va(q.x-C.X,q.z,q.cap)}");await ph()
        await ev("()=>va(622,-2717,1.0)");await ph()
        await ev("()=>va(300,-1500,3.0)");await ph()
        await ev("()=>{const q=C.place('eglise');va(q.x-C.X,q.z,q.cap+2.6)}");await ph()
        await ev("()=>{__j.heure.choisir('soir');va(622,-2717,1.0)}");await ph()
        M=Image.new('RGB',(2400,2640));[M.paste(i,(k%2*1200,k//2*660)) for k,i in enumerate(I)];M.save('/tmp/n1.jpg',quality=84);await b.close()
asyncio.run(main())
