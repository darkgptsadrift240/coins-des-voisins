# vues de côté et de dessus, avec une règle
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8883,larg=1000,haut=400);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad,#toast{visibility:hidden!important}')
        from PIL import Image,ImageDraw;L=[]
        for c in sys.argv[1:]:
            r=await ev("""async c=>{const T=await import('three');__j.R.setAnimationLoop(null);const S=new T.Scene();S.background=new T.Color('#dfe6ee');S.add(new T.HemisphereLight('#fff','#999',2.4));const d=new T.DirectionalLight('#fff',1.6);d.position.set(4,5,2);S.add(d);const v=__j.creerVehicule(c,null);await new Promise(r=>setTimeout(r,1500));S.add(v.obj);window.S2=S;window.V2=v;const B=new T.Box3();v.obj.updateMatrixWorld(true);v.obj.traverse(o=>{if(o.isMesh&&o.visible&&/^(Body|Glass)/.test(o.name||o.material.name))B.expandByObject(o)});window.C2=new T.OrthographicCamera(-2.5,2.5,1.75,-.25,.1,50);const G=new T.Box3();v.obj.traverse(o=>{if(o.isMesh&&/^Glass/.test(o.name||o.material.name))G.expandByObject(o)});return[B.min.toArray(),B.max.toArray(),G.min.toArray(),G.max.toArray()].map(a=>a.map(x=>+x.toFixed(2)))}""",c);print(c,r)
            for vue in(0,1):
                await ev("v=>{const c=C2;if(v){c.left=-2.5;c.right=2.5;c.top=1;c.bottom=-1;c.position.set(0,10,0);c.up.set(1,0,0);c.lookAt(0,0,0)}else{c.left=-2.5;c.right=2.5;c.top=1.75;c.bottom=-.25;c.up.set(0,1,0);c.position.set(10,.75-.0,0);c.top=1;c.bottom=-1;c.lookAt(0,.75,0)}c.updateProjectionMatrix();__j.R.render(S2,c)}",vue);await p.screenshot(path='/tmp/q.png');i=Image.open('/tmp/q.png').convert('RGB');D=ImageDraw.Draw(i)
                for k in range(-25,26):
                    # côté : z va vers la gauche (caméra à +x) ; 200 px par mètre
                    x=500-k*20;D.line([x,0,x,14 if k%5 else 400],fill='#ff0000' if k%5==0 else '#884444');k%5==0 and D.text((x+2,2),f'{k/10:.1f}',fill='#c00000')
                for k in range(-2,18):
                    y=200-(k/10-(0 if vue else .75))*200
                    if vue: y=200-(k/10-.8)*200
                    D.line([0,y,14 if k%5 else 1000,y],fill='#0000ff' if k%5==0 else '#444488');D.text((2,y-10),f'{(k/10-.8 if vue else k/10):.1f}',fill='#0000c0')
                D.text((450,380),c,fill='#000');L.append(i)
            await ev("()=>{V2.ote()}")
        M=Image.new('RGB',(2000,400*(len(L)//2)));[M.paste(i,(j%2*1000,j//2*400)) for j,i in enumerate(L)];M.save('/tmp/cote.jpg',quality=88);await b.close()
asyncio.run(main())
