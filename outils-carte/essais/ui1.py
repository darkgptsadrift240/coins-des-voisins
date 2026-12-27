# captures comme un joueur, avec tous les boutons
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
W,H=map(int,sys.argv[1].split('x'));out=sys.argv[2];mo=sys.argv[3]
P=[('feu',9.6,-2.2,-2.4),('epluchette',12.9,-2.6,1.4),('mado',14.9,-.2,0),('jess',-17.2,-3.1,3.14),('manon',-9.8,-5.2,3.14),('dj',6.6,7.6,3.14),('rita',-8.0,2.9,3.9),('expo',18.9,14.2,1.57),('wc',14.0,20.9,0),('tatou',8.3,12.6,0),('drapeau',16.6,-6.3,0),('drapeau2',12.4,-7.4,.4)]
if len(sys.argv)>4:P=[q for q in P if q[0] in sys.argv[4:]]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8896,larg=W,haut=H);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:500]))
        await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.gens.length>9",timeout=90000);await ev("m=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment(m);__j.bord.musique.essai=1;__j.avancer(120,.05)}",mo);await p.wait_for_timeout(1500)
        from PIL import Image;L=[]
        for n,x,z,c in P:
            await ev("([x,z,c])=>{const P=__j.persos.dehors;P.g.position.set(2400+x,0,z);P.cap=P.yaw=c;__j.avancer(50,.05);__j.montrer()}",[x,z,c]);await p.wait_for_timeout(150);f=f'/home/claude/drift/ui_{n}.jpg';await p.screenshot(path=f,type='jpeg',quality=86);L.append(Image.open(f))
        c=3 if W>H else 6;r=-(-len(L)//c);M=Image.new('RGB',(W*c,H*r));[M.paste(i,(j%c*W,j//c*H)) for j,i in enumerate(L)];k=min(1,2300/M.width);M.resize((int(M.width*k),int(M.height*k))).save(out,quality=86);await b.close()
asyncio.run(main())
