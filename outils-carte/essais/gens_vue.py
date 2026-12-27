exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8986);ev=p.evaluate
        r=await ev(("""async([N,g])=>{const __zoom=${Z};const T=await import('three'),F=await import('./foule.js');await F.plusDeGestes();__j.R.setAnimationLoop(null);const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(1200,800);R.toneMapping=T.ACESFilmicToneMapping;const S=new T.Scene();S.background=new T.Color('#39424e');S.add(new T.HemisphereLight('#dfeaf6','#6a604c',1.7));const s=new T.DirectionalLight('#fff0d2',2.4);s.position.set(1.6,2.6,3);S.add(s);const c=new T.PerspectiveCamera(30,1.5,.05,30);if(__zoom){c.position.set(-.55,1.52,1.7);c.lookAt(-.55,1.42,0)}else{c.position.set(0,1.25,4.2);c.lookAt(0,.95,0)}for(let i=0;i<3;i++){const I=await F.personne(N[i%N.length]);if(I.nom==='fjess'){const H=await import('./habits.js');H.habillerJess(I)}I.jouer(g,{depuis:.3,fondu:.001});I.maj(.4);I.racine.position.x=(i-1)*1.15;I.racine.rotation.y=[0,.9,Math.PI][i];S.add(I.racine)}R.render(S,c);return R.domElement.toDataURL('image/jpeg',.92)}""").replace("${Z}","true" if "zoom" in sys.argv else "false"),[sys.argv[1].split(','),sys.argv[2]])
        open('/tmp/gv.jpg','wb').write(base64.b64decode(r.split(',')[1]));await b.close()
asyncio.run(main())
