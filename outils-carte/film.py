# film.py essai|tout plan… : un petit film de la nouvelle carte, un fichier par plan
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import math,base64,os,subprocess,time
MODE=sys.argv[1];PL=[int(a) for a in sys.argv[2:]];FPS=24;W,H=1280,720
# (nom, secondes, [(x,z,haut)…] caméra, [(x,z,haut)…] regard, champ)
# nom, saison, secondes, caméra, regard, champ, heure
S=[('rapides',0,3.5,[(1633,-2778,4.2),(1642,-2794,2.6),(1652,-2812,1.7)],[(1652,-2812,.6),(1664,-2834,.6),(1682,-2866,1.6)],52),
   ('auto',0,5,None,None,56),
   ('eglise',0,3,[(628,-2812,15),(602,-2832,12.5),(578,-2838,10)],[(566,-2885,9),(566,-2885,9),(566,-2885,8)],50),
   ('envolh',0,4.5,[(430,-2560,9),(420,-2500,40),(400,-2420,95)],[(560,-2880,4),(590,-2960,0),(640,-3100,-10)],54),
   ('riviere',2,4,[(76,74,1.7),(34,96,1.5),(-14,124,2.4)],[(0,110,.9),(-40,130,1),(-100,180,2)],52),
   ('auto',2,4,None,None,56),
   ('envole',2,4.5,[(430,-2560,9),(420,-2500,40),(400,-2420,95)],[(560,-2880,4),(590,-2960,0),(640,-3100,-10)],54),
   ('auto',3,3.5,None,None,56),
   ('envola',3,4.5,[(1650,-2700,8),(1700,-2640,40),(1760,-2560,90)],[(1590,-2900,3),(1560,-3000,0),(1500,-3200,-10)],54)]
VUE="""([p,v,W,H,f])=>{const J=__j,X=J.chemin.X;let s=J.persos.dehors.g.parent;while(s.parent)s=s.parent;const c=window.CF||(window.CF=J.cam.clone());c.fov=f;c.aspect=W/H;c.near=.2;c.far=4200;c.updateProjectionMatrix();c.position.set(X+p[0],J.chemin.dy(X+p[0],p[1])+p[2],p[1]);c.lookAt(X+v[0],J.chemin.dy(X+v[0],v[1])+v[2],v[1]);c.updateMatrixWorld();J.R.render(s,c);return J.R.domElement.toDataURL('image/jpeg',.93).slice(23)}"""
def bez(P,t):
    a,b,c=P;q=[(b[i]-.25*a[i]-.25*c[i])*2 for i in range(3)];return [(1-t)**2*a[i]+2*t*(1-t)*q[i]+t*t*c[i] for i in range(3)]
ease=lambda t:t*t*(3-2*t)*.55+t*.45
CIEL="""s=>{const J=__j;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;const T=S.background.constructor,W=2048,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,H/2);const A=s===3?['#4d7fb8','#8fb3d2','#d9dcd6']:['#2f6cb8','#6fa6d8','#cfe2ee'];g.addColorStop(0,A[0]);g.addColorStop(.62,A[1]);g.addColorStop(1,A[2]);x.fillStyle=g;x.fillRect(0,0,W,H/2+2);x.fillStyle=A[2];x.fillRect(0,H/2,W,H/2);let q=s*977+5;const R=()=>(q=(q*48271)%2147483647)/2147483647;for(let n=0;n<34;n++){const X=R()*W,e=R(),Y=H*(.20+.24*e),L=(150-95*e)*(.7+R()*.8),h=L*.30;for(let i=0;i<70;i++){const a=(R()+R()+R())/1.5-1,b=R(),r=h*(.28+.5*R())*(1-Math.abs(a)*.55),px=X+a*L,py=Y-b*h*(1-Math.abs(a))*1.1;for(const d of[-W,0,W]){const k=x.createRadialGradient(px+d,py,0,px+d,py,r);const v=b>.45?255:218+b*60;k.addColorStop(0,`rgba(${v},${v},${Math.min(255,v+4)},.30)`);k.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=k;x.fillRect(px+d-r,py-r,2*r,2*r)}}}const t=S.background.clone();t.image=c;t.source=new t.source.constructor(c);t.needsUpdate=true;S.background=t;S.fog.color.set(s===3?'#cfd3d0':'#bcd2e2');const so=S.userData.soleil;so.color.set(s===3?'#ffdba8':'#fff0d4');so.intensity=s===3?2.7:2.9;return S.background.mapping}"""
async def main():
    async with async_playwright() as pw:
        PORT=8980+PL[0];b,p=await ouvrir(pw,PORT,larg=W,haut=H);SA=S[PL[0]][1]
        if SA:
            await p.goto(f'http://127.0.0.1:{PORT}/jeu-essai/index.html?saison={SA}');await p.wait_for_function('()=>window.__j&&__j.persos?.dehors?.g',timeout=90000);await p.wait_for_timeout(3500)
        ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.R.setPixelRatio(1);__j.R.setSize(1280,720,false)}");await ev("async()=>{await __j.allerRoute('route');__j.avancer(3,.05)}")
        if SA: await ev(CIEL,SA)
        for k in PL:
            nom,sai,sec,C,V,fov=S[k];N=round(sec*FPS);t0=time.time()
            if nom=='auto':
                await ev("""async()=>{const J=__j,X=J.chemin.X;J.char_.actif()&&J.char_.debarquer();J.voyager(X-60,-210,0);J.ajouter('coupe');const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2500));J.avancer(3,.05);J.char_.prendre(g);window.RT=J.circ.trajet(-150,-125,-95,-1880);const a=RT[6],b=RT[9];J.char_.placer(X+a[0],a[1],Math.atan2(b[0]-a[0],b[1]-a[1]));J.avancer(2,.05);await J.chemin.preparer(X+a[0],a[1]);window.CH=null;for(let i=0;i<20;i++)window.pas(1/24);await new Promise(r=>setTimeout(r,900));for(let i=0;i<40;i++)window.pas(1/24)}""") if await ev("""()=>{window.pas=dt=>{const J=__j,T=J.touches,X=J.chemin.X,o=J.char_.objet(),R=RT;let bi=0,bd=1e9;for(let i=0;i<R.length;i++){const d=(R[i][0]+X-o.position.x)**2+(R[i][1]-o.position.z)**2;if(d<bd){bd=d;bi=i}}const n=R[Math.min(R.length-1,bi+4)],m=R[Math.max(0,bi+3)],tx=n[0]-m[0],tz=n[1]-m[1],l=Math.hypot(tx,tz)||1,w=Math.atan2(n[0]-tz/l*1.9+X-o.position.x,n[1]+tx/l*1.9-o.position.z);let e=w-o.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));const v=J.char_.vitesse();T.a=v<14?1:0;T.g=e>.03?1:0;T.d=e<-.03?1:0;J.avancer(1,dt);const c=o.rotation.y;if(!window.CH)window.CH=c;let q=c-CH;q=Math.atan2(Math.sin(q),Math.cos(q));CH+=q*Math.min(1,dt*3);return[o.position.x-X,o.position.z,CH,v]};return 1}""") else None
            else:
                x,z,_=C[1];await ev("async([x,z])=>{const J=__j,X=J.chemin.X;J.char_.actif()&&J.char_.debarquer();J.voyager(X+x,z,0);J.avancer(2,.05);await J.chemin.preparer(X+x,z)}",[x,z])
            for i in range(5):
                await p.wait_for_timeout(250);await ev("()=>{for(let i=0;i<6;i++)__j.avancer(1,.04)}")
            if nom!='auto': await ev("()=>{__j.persos.dehors.g.visible=false}")
            F=range(N) if MODE=='tout' else [0,N//2,N-1];ff=None
            if MODE=='tout': ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-vf','format=yuv420p','-c:v','libx264','-crf','19','-preset','veryfast',f'/tmp/film/p{k}.tmp.mp4'],stdin=subprocess.PIPE)
            for n in F:
                t=ease(n/(N-1))
                if nom=='auto':
                    o=await ev("n=>{let r;for(let i=0;i<n;i++)r=pas(1/24);return r}",1 if MODE=='tout' else 40);s,c=math.sin(o[2]),math.cos(o[2]);u=n/N;d=8.2-2.2*u;la=2.4-3.6*u;P=[o[0]-s*d+c*la,o[1]-c*d-s*la,2.5-.5*u];Q=[o[0]+s*6,o[1]+c*6,.9]
                else:
                    P=bez(C,t);Q=bez(V,t);await ev("()=>{__j.persos.dehors.g.visible=false;__j.avancer(1,1/24);__j.persos.dehors.g.visible=false}")
                d=base64.b64decode(await ev(VUE,[P,Q,W,H,fov]))
                if ff: ff.stdin.write(d)
                else: open(f'/tmp/film/e{k}_{n}.jpg','wb').write(d)
            if ff: ff.stdin.close();ff.wait();os.replace(f'/tmp/film/p{k}.tmp.mp4',f'/tmp/film/p{k}.mp4')
            print(nom,round(time.time()-t0,1),'s',flush=True)
        await b.close()
asyncio.run(main())
