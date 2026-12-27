import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8898,larg=700,haut=400);ev=p.evaluate
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(20,.05)}");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.festival?.vendeur&&__j.bord.gens.length>14",timeout=90000);await p.wait_for_timeout(1500)
        d=await ev("()=>({o:__j.bord.obst,g:__j.bord.gens.map(I=>[I.surnom||I.nom,I.racine.position.x,I.racine.position.z]),h:Array.from({length:52*46},(_,i)=>__j.bord.terrain(2400-26+i%52,-12+Math.floor(i/52)))})")
        from PIL import Image,ImageDraw,ImageFont
        E=26;W=52*E;H=46*E;im=Image.new('RGB',(W,H),'#335522');D=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
        X=lambda x:(x+26)*E;Z=lambda z:(z+12)*E
        for i,h in enumerate(d['h']):
            x=i%52-26;z=i//52-12;c='#2a5f8a' if h<-.02 else (60+int(min(6,h)*25),110,50);D.rectangle([X(x)-13,Z(z)-13,X(x)+13,Z(z)+13],fill=c)
        for i in range(-26,27,2):D.line([X(i),0,X(i),H],fill='#ffffff22' if i%10 else '#dddddd');D.text((X(i),2),str(i),fill='white',font=f)
        for i in range(-12,34,2):D.line([0,Z(i),W,Z(i)],fill='#777777');D.text((2,Z(i)),str(i),fill='white',font=f)
        for o in d['o']:
            r=abs(o[2]);D.ellipse([X(o[0]-r),Z(o[1]-r),X(o[0]+r),Z(o[1]+r)],outline='#ffcc33',width=2)
        for n,x,z in d['g']:D.ellipse([X(x)-4,Z(z)-4,X(x)+4,Z(z)+4],fill='red');D.text((X(x)+6,Z(z)-6),str(n)[:9],fill='white',font=f)
        im.save('/tmp/plan.png');await b.close()
asyncio.run(main())
