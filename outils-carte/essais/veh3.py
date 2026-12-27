import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8882,larg=700,haut=440);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]));p.on('console',lambda m:print(m.type,m.text[:300]) if m.type=='warning' and 'ouvrant' in m.text else None)
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad,#toast{visibility:hidden!important}')
        from PIL import Image,ImageDraw;L=[]
        for c in sys.argv[1:]:
            r=await ev("""async c=>{const T=await import('three');const m=await import('./portes.js'+(location.search||''));__j.R.setAnimationLoop(null);const S=new T.Scene();S.background=new T.Color('#cfd9e4');S.add(new T.HemisphereLight('#fff','#888',2.0));const d=new T.DirectionalLight('#fff',2.2);d.position.set(3,6,4);S.add(d);const so=new T.Mesh(new T.PlaneGeometry(30,30).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#9aa4ae'}));S.add(so);const v=__j.creerVehicule(c,null);await new Promise(r=>setTimeout(r,1500));S.add(v.obj);window.S2=S;window.V2=v;let H=null,pe=null;v.obj.traverse(o=>{H=H||o.userData.habitacle;pe=pe||o.userData.pentures});window.PE=pe;await H?.voir(0);window.C3=new T.PerspectiveCamera(42,700/440,.05,60);return[!!H,!!pe]}""",c);print(c,r)
            async def vue(a,t):
                await ev("a=>{C3.position.set(a[0],a[1],a[2]);C3.fov=a[6];C3.lookAt(a[3],a[4],a[5]);C3.updateProjectionMatrix();__j.R.render(S2,C3)}",a);f='/tmp/v3.png';await p.screenshot(path=f);i=Image.open(f).convert('RGB');ImageDraw.Draw(i).text((10,10),c+' '+t,fill='#c00000');L.append(i)
            await vue((3.2,1.7,3.4,0,.65,.1,40),'ferme')
            await ev("async()=>{PE.portes(1);await PE.capot(1);await new Promise(r=>setTimeout(r,250));for(let i=0;i<60;i++)PE.maj(.05)}")
            await vue((3.4,1.9,3.4,0,.65,.2,42),'ouvert');await vue((2.0,1.35,.2,0,.75,.1,58),'dedans');await vue((1.3,1.9,2.6,0,.6,1.2,50),'moteur');await ev("()=>V2.ote()")
        M=Image.new('RGB',(2800,440*(len(L)//4)));[M.paste(i,(j%4*700,j//4*440)) for j,i in enumerate(L)];M.resize((2100,330*(len(L)//4))).save('/tmp/ouv.jpg',quality=87);await b.close()
asyncio.run(main())
