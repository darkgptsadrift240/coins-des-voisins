exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64
V=sys.argv[1] if len(sys.argv)>1 else 'tout'
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8971);ev=p.evaluate;p.on('console',lambda m:m.type in('error','warning') and 'Failed' not in m.text and print('!',m.text[:700]))
        await ev("()=>__j.R.setAnimationLoop(null)")
        r=await ev("""async V=>{const T=await import('three'),C=await import('./chat.js');const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(760,520);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
        const S=new T.Scene();S.background=new T.Color('#9fb2bd');S.add(new T.HemisphereLight('#dfeaf6','#7c7a5c',1.7));const s=new T.DirectionalLight('#fff0d2',2.6);s.position.set(1.6,2.6,2);s.castShadow=true;s.shadow.camera.left=s.shadow.camera.bottom=-1;s.shadow.camera.right=s.shadow.camera.top=1;s.shadow.mapSize.set(1024,1024);s.shadow.bias=-.002;s.shadow.normalBias=.004;S.add(s);const sol=new T.Mesh(new T.PlaneGeometry(6,6).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#7d8a66'}));sol.receiveShadow=true;S.add(sol);
        const cam=new T.PerspectiveCamera(32,760/520,.02,20),o=[];const pr=async(robe,pose,pos,vis,v=0)=>{const c=C.vraiChat(robe,{pose});S.add(c);for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,40));if(c.children.length>=2)break}for(let i=0;i<30;i++)c.anime(i*.05,v);cam.position.set(...pos);cam.lookAt(...vis);R.render(S,cam);o.push(R.domElement.toDataURL('image/jpeg',.9));S.remove(c)};
        if(V==='tout'){await pr('gris','debout',[1.15,.42,.45],[0,.2,-.05]);await pr('roux','debout',[.62,.42,.95],[0,.22,.05],.8);await pr('gris','assis',[.45,.38,.85],[0,.2,0]);await pr('smoking','assis',[-.35,.36,.62],[0,.24,.02]);await pr('roux','assis',[.05,.36,.42],[0,.31,.08]);await pr('gris','debout',[-.9,.5,-.8],[0,.2,-.05])}
        else for(const k in C.ROBES)await pr(k,Object.keys(C.ROBES).indexOf(k)%2?'assis':'debout',[.62,.38,.85],[0,.2,.0]);return o}""",V)
        for i,x in enumerate(r):open(f'/tmp/ch{i}.jpg','wb').write(base64.b64decode(x.split(',')[1]))
        print(len(r));await b.close()
asyncio.run(main())
