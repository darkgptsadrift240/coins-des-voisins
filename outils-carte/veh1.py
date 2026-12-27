import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8884,larg=700,haut=440);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad,#toast{visibility:hidden!important}')
        await ev('v=>{window.SANSV=v}','sansvitre' in sys.argv)
        K=[a for a in sys.argv[1:] if a!='sansvitre'] or await ev("()=>__j.vehicules?.()||['auto','coupe','camion','vus','quad','motoneige','tracteur','familiale']")
        from PIL import Image,ImageDraw;L=[]
        for c in K:
            r=await ev("""async c=>{__j.R.setAnimationLoop(null);const s=__j.persos.dehors.g.parent;window.OB&&OB.ote();const v=__j.creerVehicule(c,null);if(!v)return null;window.OB=v;await new Promise(r=>setTimeout(r,1800));v.obj.position.set(0,.55,30);v.obj.rotation.y=0;s.add(v.obj);if(window.SANSV)v.obj.traverse(o=>{if(/^Glass/.test(o.name)||/^Glass/.test(o.material?.name||''))o.visible=false});__j.montrer();const b=new (__j.cam.position.constructor)();let t=0,n=0;const N=[];v.obj.traverse(o=>{if(o.geometry){n++;t+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;N.push(o.name||o.material?.name||'')}});return[Math.round(t),n,N.slice(0,14)]}""",c)
            print(c,r)
            if not r:continue
            for a in((3.4,1.9,3.0,0,.7,0,36),(1.5,1.55,.9,-.2,.75,.15,56)):
                await ev("a=>{const c=__j.cam;__j.montrer();c.clearViewOffset();c.position.set(a[0],a[1]+.55,30+a[2]);c.lookAt(a[3],a[4]+.55,30+a[5]);c.fov=a[6];c.updateProjectionMatrix();__j.R.render(__j.persos.dehors.g.parent,c)}",a);f=f'/home/claude/drift/v_{len(L)}.jpg';await p.screenshot(path=f,type='jpeg',quality=85);i=Image.open(f);ImageDraw.Draw(i).text((10,10),c,fill='red');L.append(i)
        c_=4;r=-(-len(L)//c_);M=Image.new('RGB',(700*c_,440*r));[M.paste(i,(j%c_*700,j//c_*440)) for j,i in enumerate(L)];M.resize((1960,int(440*r*.7))).save('/tmp/veh.jpg',quality=85);await b.close()
asyncio.run(main())
