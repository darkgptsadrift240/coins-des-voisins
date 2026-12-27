exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import sys
L_,H_=map(int,sys.argv[1].split('x'))
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8864,larg=L_,haut=H_);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        await ev("()=>__j.allerGolf()");await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(30,.05)}")
        from PIL import Image;I=[]
        async def ph(t):
            await ev("()=>__j.montrer()");await p.wait_for_timeout(120);await p.screenshot(path='/tmp/q.jpg',type='jpeg',quality=85);I.append(Image.open('/tmp/q.jpg').copy())
        await ev("()=>__j.avancer(60,.05)");await ph('adresse')
        await ev("()=>{const J=__j.golf.etat;J.elan=.9;J.th=.9;__j.avancer(1,.01)}");await ph('en haut')
        await ev("()=>{__j.golf.frapper(.95,0);__j.avancer(11,.05)}");await ph('finition')
        await ev("()=>__j.avancer(50,.05)");await ph('vol')
        await ev("()=>{for(let i=0;i<400&&__j.golf.etat.e!=='kart';i++)__j.avancer(1,.05);__j.avancer(20,.05)}");await ph('voiturette')
        await ev("()=>{for(let i=0;i<400&&__j.golf.etat.e!=='vise';i++)__j.avancer(1,.05);__j.avancer(30,.05)}");await ph('2e coup')
        for n in (1,4,7,8):
            await ev(f"()=>{{__j.golf.allerTrou({n});__j.avancer(60,.05)}}");await ph(str(n))
        await ev("()=>{const G=__j.golf,H=G.charger1(),J=G.etat;J.b.x=H.trou[0]+4;J.b.z=H.trou[1]-4;J.b.y=H.haut(J.b.x,J.b.z);J.e='repos';J.pause=0;J.av={x:J.b.x,z:J.b.z,y:J.b.y};__j.avancer(60,.05)}");await ph('roulé')
        await ev("()=>{const J=__j.golf.etat;__j.golf.frapper(J.d*1.02/J.portee,0);for(let i=0;i<300&&__j.golf.etat.e!=='trou'&&__j.golf.etat.e!=='repos';i++)__j.avancer(1,.05);__j.avancer(14,.05)}");await ph('dedans')
        c=int(sys.argv[2]);r=-(-len(I)//c);M=Image.new('RGB',(L_*c,H_*r));[M.paste(i,(j%c*L_,j//c*H_)) for j,i in enumerate(I)];M.save('/tmp/gg.jpg',quality=82);await b.close()
asyncio.run(main())
