exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json,math
D=json.load(open('/tmp/boutons.json'));args=sys.argv[1:];SORTIE=args[0];MOM=args[1];LAB=args[2:]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8992,larg=1000,haut=600);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.allerRive('x')}");await p.wait_for_function("()=>__j.bord.bar?.perso&&__j.bord.gens.length>14",timeout=90000);await ev("()=>__j.avancer(60,.05)");await p.wait_for_timeout(2500);await ev("m=>{__j.bord.musique.essai=1;__j.bord.choisirMoment(m);__j.avancer(30,.05)}",MOM)
        from PIL import Image,ImageDraw
        ims=[]
        async def photo(t):
            await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/_t.jpg',type='jpeg',quality=85);im=Image.open('/tmp/_t.jpg').convert('RGB').resize((667,400));ImageDraw.Draw(im).text((8,384),t,fill='yellow',stroke_width=2,stroke_fill='black');ims.append(im)
        for l in LAB:
            k=next((q for q in D if l in q),None)
            if not k:print('??',l);continue
            P=D[k];cx=sum(a[0] for a in P)/len(P);cz=sum(a[1] for a in P)/len(P);P=sorted(P,key=lambda a:abs(math.hypot(a[0]-cx,a[1]-cz)-1.6));fait=False
            for x,z in P[:8]:
                r=await ev("([x,z,cx,cz,l])=>{const J=__j;document.body.click;J.voyager(2400+x,z,Math.atan2(cx-x,cz-z));J.persos.dehors.yaw=J.persos.dehors.cap;J.avancer(8,.05);return[...document.querySelectorAll('#ract button')].some(b=>b.textContent.includes(l))}",[x,z,cx,cz,l])
                if r:fait=True;break
            if not fait:print('pas retrouvé',l);continue
            await photo(l+' · avant');await ev("l=>[...document.querySelectorAll('#ract button')].find(b=>b.textContent.includes(l)).click()",l);await ev("()=>__j.avancer(24,.05)");await p.wait_for_timeout(700);await ev("()=>__j.avancer(4,.05)");await photo('+1,4 s');await ev("()=>__j.avancer(60,.05)");await p.wait_for_timeout(400);await ev("()=>__j.avancer(20,.05)");await photo('+5,5 s')
            s=await ev("()=>({c:document.body.className,b:[...document.querySelectorAll('#ract button')].map(b=>b.textContent),dire:document.getElementById('compte')?.textContent})");print(l,'→',s)
            # sortir de ce qui est ouvert
            await ev("()=>{const J=__j,B=J.bord;for(const q of ['Retour au party','Me lever','Se lever','Arrêter de danser','Déposer','Jeter','Fermer','Pas tout de suite']){const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.includes(q));if(b)b.click()}B.manon?.fermer?.();B.bar?.clore?.();B.bar?.lever?.();for(const id of['mixfermer','echfermer','tfermer','kquitter'])document.getElementById(id)?.click();if(J.char_.actif())J.char_.debarquer();J.avancer(10,.05)}")
        r=-(-len(ims)//3);M=Image.new('RGB',(2001,400*r));[M.paste(im,(i%3*667,i//3*400)) for i,im in enumerate(ims)];M.save(SORTIE,quality=85);print('erreurs',er[:5]);await b.close()
asyncio.run(main())
