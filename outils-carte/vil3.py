exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import sys
V=eval(sys.argv[1]);out=sys.argv[2]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8876,larg=1280,haut=680);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad,#toast{visibility:hidden!important}')
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null)}")
        
        from PIL import Image;I=[]
        PRE=None;await ev("()=>__j.heure.choisir(MOM)".replace("MOM",repr(sys.argv[3])))
        if PRE:
            await ev(PRE);await p.wait_for_timeout(9000)
        for x,z,c,h,d in V:
            t=await ev("""([x,z,c,h,d])=>{const P=__j.persos.dehors;P.g.position.set(__j.chemin.X+x,0,z);P.cap=P.yaw=c;__j.avancer(25,.05);const C=__j.cam;C.position.set(__j.chemin.X+x,h,z);C.lookAt(__j.chemin.X+x+Math.sin(c)*20,h-d,z+Math.cos(c)*20);C.updateMatrixWorld();P.g.visible=false;__j.chemin.maj(P.g.position,.01,C);let S_=P.g;while(S_.parent)S_=S_.parent;__j.R.info.reset();__j.R.render(S_,C);const i=__j.R.info.render;return[i.calls,i.triangles,__j.R.domElement.toDataURL('image/jpeg',.9)]}""",[x,z,c,h,d]);print(t[:2]);u=t[2]
            
            import base64,io;I.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
        w,h=I[0].size;M=Image.new('RGB',(w*2,h*(-(-len(I)//2))));[M.paste(i,(j%2*w,j//2*h)) for j,i in enumerate(I)];M.save(out,quality=85);await b.close()
asyncio.run(main())
