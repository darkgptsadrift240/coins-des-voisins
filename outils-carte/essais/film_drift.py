import sys,asyncio
sys.path.insert(0,'/home/claude/g3d/fb')
import functools,http.server,threading
def servir(port):
    H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/drift');H.log_message=lambda *a:None
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',port),H).serve_forever,daemon=True).start()
import base; base.servir=servir
from base import *
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:300]),flush=True)
IMG='img' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8863);ev=p.evaluate
        await ev("()=>{document.getElementById('blac').click()}");await p.wait_for_function("()=>__j.lac.enDefi()",timeout=40000);await p.wait_for_timeout(3000)
        await ev("""()=>{const J=__j,T=J.touches,ax=J.lac.axe;let i0=8;window.robot=(n,dt,cb)=>{let maxb=0,hors=0,nan=0,tot=0;for(let q=0;q<n;q++){const p=J.persos.dehors.g.position;let bi=0,bd=1e9;for(let i=0;i<ax.length;i++){const d=(ax[i].x+1600-p.x)**2+(ax[i].z-p.z)**2;if(d<bd){bd=d;bi=i}}
          const c=ax[(bi+13)%ax.length],w=Math.atan2(c.x+1600-p.x,c.z-p.z);let e=w-J.persos.dehors.cap;e=Math.atan2(Math.sin(e),Math.cos(e));const v=J.char_.vitesse();T.a=1;T.g=e>.05?1:0;T.d=e<-.05?1:0;T.frein=Math.abs(e)>.2&&v>6?1:0;J.avancer(1,dt);
          const z=window.dernier=J.lac.etat();if(!Number.isFinite(p.x+p.z+J.persos.dehors.cap))nan++;if(bd>8.3**2)hors++;if(window.B)maxb=Math.max(maxb,window.B)}T.a=T.g=T.d=T.frein=0;return{hors,nan,...J.lac.etat(),bi:0,v:J.char_.vitesse()}}}""")

        await ev("()=>{for(let i=0;i<60;i++){robot(9,1/30);if(dernier.pts>100)break}}")
        FPS=15;N=int(6.5*FPS);t=time.time();tmp='/home/claude/g3d/fb/clips/drift_tmp.mp4'
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','15','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
        for i in range(N):
            d=await ev("()=>{robot(2,1/30);__j.montrer();return __j.R.domElement.toDataURL('image/jpeg',.92)}");ff.stdin.write(base64.b64decode(d.split(',')[1]))
        ff.stdin.close();assert ff.wait()==0;os.replace(tmp,tmp.replace('_tmp',''));print('drift',N,round(time.time()-t),'s',await ev("()=>dernier"));await b.close()
asyncio.run(main())
