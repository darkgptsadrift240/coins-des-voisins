exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8931);ev=p.evaluate
        await ev("()=>__j.R.setAnimationLoop(null)")
        r=await ev("""async()=>{const T=await import('three'),F=await import('./foule.js');await F.plusDeGestes();
        const N=['f2','m1','f13','m18','f5','m2','f17','m16','f1','m5','f8','m12','f3','m20','f12','m8'],W=88,H=152,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W*2,H*2);R.outputColorSpace=T.SRGBColorSpace;R.setClearColor(0,0);
        const c=document.createElement('canvas');c.width=W*16;c.height=H*4;const x=c.getContext('2d');x.imageSmoothingQuality='high';
        const S=new T.Scene();S.add(new T.HemisphereLight('#ffffff','#8a8478',2.2));const s=new T.DirectionalLight('#fff4e0',2.2);s.position.set(1.4,3,3);S.add(s);
        const cam=new T.OrthographicCamera(-.6,.6,2.07,-.003,.1,10);cam.position.set(0,.35,5);cam.rotation.x=-.07;
        for(let i=0;i<16;i++){const I=await F.personne(N[i],{ombre:false}),q=N[i][0];S.add(I.racine);
          const P=[[q+'_sit_chair_breathe_01',.3],[q+'_claphands_01',.35],[q+'_cheer_01',.22+.02*(i%5)],[q+'_cheer_01',.5+.03*(i%4)]];
          for(let k=0;k<4;k++){I.jouer(P[k][0],{fondu:.0001});I.maj(.01);const d=8;I.maj(P[k][1]*d);I.maj(0);I.racine.updateMatrixWorld(true);R.render(S,cam);x.drawImage(R.domElement,i*W,k*H,W,H)}
          I.racine.removeFromParent()}
        return c.toDataURL('image/png')}""")
        open('/tmp/foule.png','wb').write(base64.b64decode(r.split(',')[1]));await b.close()
asyncio.run(main())
