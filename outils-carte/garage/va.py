exec(open('/home/claude/drift/L.py').read())
# le lien direct : ?va=observatoire
import http.server as hs,functools,threading
async def main():
    async with async_playwright() as pw:
        H=functools.partial(hs.SimpleHTTPRequestHandler,directory=os.environ.get('JEU','/home/claude/drift'));sv=hs.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=sv.serve_forever,daemon=True).start()
        b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);T=len(sys.argv)>1;c=await b.new_context(viewport={'width':390,'height':844} if T else {'width':1280,'height':720},has_touch=T,is_mobile=T);
        async def rt(r):
            u=r.request.url
            if u.startswith('http://127.0.0.1') or u[:5] in('data:','blob:'): return await r.continue_()
            if 'cdn.jsdelivr.net/npm/three@' in u:
                f=base.R+u.split('three@0.160.0/')[1].split('?')[0]
                if os.path.exists(f): return await r.fulfill(path=f,content_type='text/javascript')
            await r.abort()
        await c.route('**/*',rt);p=await c.new_page();E=[];p.on('pageerror',lambda e:E.append(str(e)[:200]));p.on('console',lambda m:m.type in('warning','error') and 'GPU' not in m.text and 'ERR_' not in m.text and print('   console :',m.text[:300]))
        await p.add_init_script("localStorage.setItem('chezmoi_meteo','neige');localStorage.setItem('ciel_tele',JSON.stringify({id:'70x700'}))")
        await p.goto(f'http://127.0.0.1:{sv.server_port}/jeu-essai/?va=observatoire');t0=time.time()
        await p.wait_for_function("()=>window.__j&&__j.persos.dehors.reel",timeout=80000,polling=400);await p.evaluate("()=>{__j.R.setAnimationLoop(null);window.tm_=setInterval(()=>__j.avancer(1,.05),60)}")
        for _ in range(120):
            await p.wait_for_timeout(500)
            if await p.evaluate("()=>{const o=document.getElementById('obsp');return !!o&&!o.hidden}"): break
        else: print('PAS RENDU',await p.evaluate("()=>[__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z,document.body.innerText.slice(0,200)]"))
        await p.evaluate("()=>clearInterval(tm_)");print('dedans après',round(time.time()-t0),'s')
        await p.evaluate("()=>{__j.R.setAnimationLoop(null);__j.avancer(20,.05);__j.montrer()}");await p.wait_for_timeout(600);await p.screenshot(path='/tmp/im/va1.jpg',type='jpeg',quality=86)
        print(await p.evaluate("()=>[document.getElementById('obsp').innerText.slice(0,500),__j.obs.etat()]"))
        await p.evaluate("()=>{const b=[...document.querySelectorAll('#obsp button')].find(b=>/Dégager/.test(b.textContent));b&&b.click();for(let i=0;i<200;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(4300)
        await p.evaluate("()=>{__j.obs.viser('sat');__j.obs.tout();__j.avancer(3,.05);__j.obs.panneau();__j.montrer()}");await p.wait_for_timeout(500);await p.screenshot(path='/tmp/im/va2.jpg',type='jpeg',quality=86)
        await p.evaluate("()=>{[...document.querySelectorAll('#obsp button')].find(b=>/Mettre l’œil/.test(b.textContent)).click();__j.obs.occ(2);__j.obs.foyer(.5);__j.avancer(4,.05);__j.montrer()}");await p.wait_for_timeout(900);await p.evaluate("()=>{__j.avancer(2,.05)}");await p.screenshot(path='/tmp/im/va3.jpg',type='jpeg',quality=86)
        await p.evaluate("()=>{[...document.querySelectorAll('#obso button')].find(b=>/Avec : celui/.test(b.textContent)).click();__j.obs.foyer(.5);__j.avancer(3,.05)}");await p.wait_for_timeout(500);await p.evaluate("()=>__j.avancer(2,.05)");print('oculaire :',await p.evaluate("()=>document.getElementById('obso').innerText.replace(/\\n/g,' | ').slice(0,400)"));await p.screenshot(path='/tmp/im/va4.jpg',type='jpeg',quality=86)
        print([e for e in E if 'accounts' not in e][:4]);await b.close()
jouer(main)
