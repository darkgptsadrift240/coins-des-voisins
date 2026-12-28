# base des essais du jeu, refaite (elle n'était pas dans le paquet) : ouvre le jeu dans Chrome sans carte graphique, librairies locales
import os,json,base64
from playwright.async_api import async_playwright
R='/home/claude/npm3/node_modules/three/'
def servir(port): raise NotImplementedError
import sys
_moi=sys.modules[__name__]
async def ouvrir(pw,port,larg=1000,haut=700,prep='',tel=False,patron=False):
    _moi.servir(port)
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    ctx=await b.new_context(viewport={'width':larg,'height':haut},device_scale_factor=1,**({'has_touch':True,'is_mobile':True} if tel else {}))
    async def route(r):
        u=r.request.url
        if u.startswith(f'http://127.0.0.1:{port}/'): return await r.continue_()
        if u.startswith('data:') or u.startswith('blob:'): return await r.continue_()
        if 'cdn.jsdelivr.net/npm/three@' in u:
            q=u.split('three@0.160.0/')[1].split('?')[0]; f=R+q
            if os.path.exists(f): return await r.fulfill(path=f,content_type='text/javascript')
        await r.abort()
    await ctx.route('**/*',route)
    if prep: await ctx.add_init_script(prep)
    p=await ctx.new_page();_moi.ERR=[];p.on('pageerror',lambda e:_moi.ERR.append(str(e)[:500]));p.on('console',lambda m:m.type=='error' and '404' not in m.text and 'ERR_FAILED' not in m.text and 'GPU' not in m.text and _moi.ERR.append('C '+m.text[:400]))
    await p.goto(f'http://127.0.0.1:{port}/jeu-essai/index.html',wait_until='domcontentloaded')
    try: await p.wait_for_function('!!window.__j && __j.items.dehors.length>5',timeout=60000,polling=400)
    except Exception: print('LE JEU OUVRE PAS',_moi.ERR[:6],flush=True);raise
    await p.wait_for_function('!!__j.persos.dehors.reel',timeout=180000,polling=500)
    if patron: await p.evaluate("()=>__j.bourse.quiEstPatron(()=>true)")
    return b,p
async def image(p):
    d=await p.evaluate("()=>{__j.montrer();return __j.R.domElement.toDataURL('image/jpeg',.9)}")
    return base64.b64decode(d.split(',')[1])
