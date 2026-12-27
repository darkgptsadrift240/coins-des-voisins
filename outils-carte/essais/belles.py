# belles photos : belles.py saison sortie "nom:x,z,cap,haut,visee,recul,fov" ...   (rendu 2x puis réduit)
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import math,os,base64
async def main():
    s=sys.argv[1];L=[(a.split(':')[0],list(map(float,a.split(':')[1].split(',')))) for a in sys.argv[2:]]
    async with async_playwright() as pw:
        import base
        b,p=await ouvrir(pw,int(os.environ.get('PORT','8970')),prep=f"try{{localStorage.setItem('chezmoi_saison','{s}');localStorage.setItem('chezmoi_meteo','beau')}}catch(e){{}}",larg=1920,haut=1080);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:700]))
        p.on('console',lambda m:m.type in('error','warning') and 'GPU' not in m.text and 'GL Driver' not in m.text and print('C',m.text[:900]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(2,.05)}");await ev("async()=>{await __j.allerRoute('route')}");X=await ev("()=>__j.chemin.X")
        for n,l in L:
            x,z,c,h,vz,rec,fov=(l+[2.2,0,6,50][len(l)-3:]) if len(l)<7 else l
            await ev("async([x,z,c])=>{const J=__j;J.voyager(x,z,c);J.avancer(2,.05);await J.chemin.preparer(x,z);for(let i=0;i<8;i++)J.avancer(1,.05)}",[X+x,z,c])
            for i in range(9):
                await p.wait_for_timeout(120);await ev("()=>{for(let i=0;i<10;i++)__j.avancer(1,.06)}")
            sn,k=math.sin(c),math.cos(c)
            d=await ev("""([a,b,fov,sansmoi])=>{const J=__j,R=J.R;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;const P=J.persos.dehors.g;const v=P.visible;P.visible=!sansmoi;R.setPixelRatio(1);R.setSize(2400,1350,false);const c=J.cam.clone();c.fov=fov;c.aspect=16/9;c.near=.3;c.far=3200;c.updateProjectionMatrix();c.position.set(...a);c.lookAt(...b);c.updateMatrixWorld();R.shadowMap.needsUpdate=true;J.ombres.refaire();R.render(S,c);R.shadowMap.needsUpdate=true;R.render(S,c);const u=R.domElement.toDataURL('image/png');P.visible=v;return u}""",[[X+x-sn*rec,h,z-k*rec],[X+x+sn*20,h+vz,z+k*20],fov,1 if h>3 or n.endswith('_') else 0])
            open(f'/tmp/b_{n}.png','wb').write(base64.b64decode(d.split(',')[1]));print(n,flush=True)
        await b.close()
asyncio.run(main())
