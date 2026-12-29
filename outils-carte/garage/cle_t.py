import asyncio,sys,time
from playwright.async_api import async_playwright
# la clé USB, sans aucun internet : tout ce qui sort est coupé
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:400]),flush=True)
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=await b.new_context(viewport={'width':1100,'height':640});DEHORS=set();MANQUE=[];E=[]
        async def rt(r):
            u=r.request.url
            if u.startswith('http://localhost:8123') or u[:5] in('data:','blob:'): return await r.continue_()
            DEHORS.add(u.split('/')[2]);await r.abort()
        await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:E.append(str(e)[:200]));p.on('response',lambda r:r.status>=400 and MANQUE.append((r.status,r.url)))
        t0=time.time();await p.goto('http://localhost:8123/jeu-essai/index.html');await p.wait_for_function("()=>window.__j&&__j.persos.dehors.reel",timeout=100000,polling=500);ok('le jeu part sans internet',True);print('   après',round(time.time()-t0),'s')
        await p.evaluate("()=>{__j.R.setAnimationLoop(null);for(let i=0;i<10;i++)__j.avancer(1,.05);__j.montrer()}");await p.wait_for_timeout(500);await p.screenshot(path='/tmp/im/cle1.jpg',type='jpeg',quality=85)
        await p.evaluate("()=>{window.f_=0;__j.allerRive().then(()=>window.f_=1).catch(e=>window.f_=String(e))}")
        for _ in range(150):
            await p.evaluate("()=>__j.avancer(1,.05)");await p.wait_for_timeout(400)
            if await p.evaluate("()=>window.f_"): break
        ok('le party',await p.evaluate("()=>window.f_===1"),await p.evaluate("()=>window.f_"));await p.evaluate("()=>{__j.avancer(8,.05);__j.bord.espace(true)}");await p.wait_for_function("()=>__j.bord.cielPlus?.on",timeout=25000);await p.evaluate("()=>{for(let i=0;i<60;i++)__j.avancer(1,.05);__j.montrer()}");ok('le ciel de l’espace',await p.evaluate("()=>__j.bord.cielPlus?.on"));await p.wait_for_timeout(300);await p.screenshot(path='/tmp/im/cle2.jpg',type='jpeg',quality=85)
        q=await c.new_page();await q.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');await q.wait_for_timeout(4000);t=await q.evaluate("()=>document.body.innerText.slice(0,300)");ok('le site ouvre',len(t)>50,t);await q.screenshot(path='/tmp/im/cle3.jpg',type='jpeg',quality=85)
        q=await c.new_page();await q.goto('http://localhost:8123/jeu-essai/telescope.html');await q.wait_for_timeout(2500);ok('le guide du télescope',await q.evaluate("()=>/Direction/.test(document.body.innerText)"))
        print('   coupé dehors :',sorted(DEHORS));print('   manquants :',[m for m in MANQUE if 'localhost' in m[1]][:8]);print('   erreurs :',E[:5]);print('%d / %d'%(sum(B),len(B)));await b.close()
asyncio.run(main())
