# entête commune de mes essais : port libre, erreurs gardées, raccourcis
import socket,sys,asyncio,os,time,json
_t=open('/home/claude/drift/t.py').read().split("async def main")[0]
exec(_t);exec(open('/home/claude/drift/vue.py').read())
import http.server as _h
_h.SimpleHTTPRequestHandler.log_message=lambda *a:None
_ouvrir=ouvrir
async def ouvrir(pw,port=0,**k):
    s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close();return await _ouvrir(pw,port,**k)
def erreurs(): return [e for e in base.ERR if 'accounts.google' not in e]
RUE="localStorage.setItem('chezmoi_depart','rue');"
async def chezmoi(pw,larg=1280,haut=720,patron=True,prep='',tel=False):
    b,p=await ouvrir(pw,larg=larg,haut=haut,patron=patron,prep=RUE+prep,tel=tel)
    await p.wait_for_function("()=>__j.persos.dehors.g.position.x<-400",timeout=60000,polling=400);await p.wait_for_timeout(1500)
    await p.evaluate("p=>{__j.R.setAnimationLoop(null);if(p)__j.bourse.quiEstPatron(()=>true);__j.avancer(6,.05);__j.montrer()}",patron);return b,p
async def pres(ev,cle,plus=1.5): await ev("([c,e])=>{const q=__j.grand.places().find(p=>p.cle===c),s=Math.sin(q.cap),k=Math.cos(q.cap);__j.voyager_(920+q.x+s*(q.d[1]+e),q.z+k*(q.d[1]+e),Math.atan2(-s,-k))}",[cle,plus])
async def photo(p,n): await p.evaluate("()=>{__j.avancer(1,.02);__j.montrer()}");await p.screenshot(path=f'/tmp/im/{n}.jpg',type='jpeg',quality=88)
def jouer(main): asyncio.run(main())
