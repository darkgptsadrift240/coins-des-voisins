# chaque panneau du party
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
W,H=map(int,sys.argv[1].split('x'));out=sys.argv[2]
P=[(6.8,3.0,0,'#rbar button:nth-child(1)'),(6.8,3.0,0,'#rbar button:nth-child(3)'),(6.6,7.6,3.14,'Mixer'),(-9.8,-5.0,3.14,'Demander un kayak'),(-17.2,-3.2,3.14,'Parler à Jess'),(-17.2,-3.2,3.14,"M’asseoir au bar"),(-8.0,2.6,3.9,'Jouer aux échecs'),(7.5,16.6,0,'*'),(21.0,14.9,1.57,'Embarquer'),(6.8,1.2,0,'Danser')]
if len(sys.argv)>3:P=[P[int(i)] for i in sys.argv[3].split(',')]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8893,larg=W,haut=H);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
        await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        from PIL import Image;L=[]
        for j,(x,z,c,q) in enumerate(P):
            if j in(0,8):
                await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.gens.length>9",timeout=90000);await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.bord.musique.essai=1;__j.avancer(60,.05)}")
            await ev("([x,z,c])=>{const P=__j.persos.dehors;P.g.position.set(2400+x,0,z);P.cap=P.yaw=c;__j.avancer(30,.05)}",[x,z,c])
            r=await ev("q=>{const b=q[0]==='#'?document.querySelector(q):q==='*'?document.querySelector('#ract button'):[...document.querySelectorAll('#ract button')].find(b=>b.textContent.includes(q));const l=[...document.querySelectorAll('#ract button')].map(b=>b.textContent);b?.click();__j.avancer(40,.05);__j.montrer();return[!!b,l]}",q);print(q,r);await p.wait_for_timeout(350);f=f'/home/claude/drift/p_{j}.jpg';await p.screenshot(path=f,type='jpeg',quality=84);L.append(Image.open(f))
            await ev("()=>{document.getElementById('rmixf')?.click();for(const id of['rmus','rshow','manon'])document.getElementById(id)&&(document.getElementById(id).hidden=true);for(const b of document.querySelectorAll('button'))if(/^(✕|Fermer|🧍 (Me lever|Arrêter|Se lever)|Annuler)/.test(b.textContent.trim())&&b.offsetParent)b.click();__j.avancer(30,.05)}")
        c=4 if W>H else 5;r=-(-len(L)//c);M=Image.new('RGB',(W*c,H*r));[M.paste(i,(j%c*W,j//c*H)) for j,i in enumerate(L)];k=min(1,2300/M.width);M.resize((int(M.width*k),int(M.height*k))).save(out,quality=86);await b.close()
asyncio.run(main())
