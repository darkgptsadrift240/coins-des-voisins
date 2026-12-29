exec(open('/home/claude/drift/L.py').read())
# le guide du vrai télescope : le catalogue et la fiche, au téléphone, en mode nuit rouge
import http.server as hs,functools,threading
async def main():
    async with async_playwright() as pw:
        H=functools.partial(hs.SimpleHTTPRequestHandler,directory=os.environ.get('JEU','/home/claude/drift'));sv=hs.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=sv.serve_forever,daemon=True).start()
        b=await pw.chromium.launch();E=[];c=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='America/Toronto');p=await c.new_page();p.on('pageerror',lambda e:E.append(str(e)[:300]))
        await p.clock.install(time='2026-12-29T00:30:00Z');await p.goto(f'http://127.0.0.1:{sv.server_port}/jeu-essai/telescope.html');await p.clock.run_for(1500)
        await p.evaluate("()=>[...document.querySelectorAll('button')].find(b=>/Magasiner/.test(b.textContent)).click()");await p.wait_for_timeout(900);await p.screenshot(path='/tmp/im/cg1.jpg',type='jpeg',quality=86);print('catalogue',await p.evaluate("()=>document.querySelectorAll('.cata .k').length"),await p.evaluate("()=>document.querySelector('.cata .dd').scrollWidth<=390"))
        await p.evaluate("()=>[...document.querySelectorAll('.cata .bt button')].find(b=>/essayer/.test(b.textContent)).click()");await p.wait_for_timeout(700);print('choisi :',await p.evaluate("()=>[localStorage.getItem('ciel_tele'),!document.querySelector('.cata'),/Heritage 150P/.test(document.body.innerText)]"));await p.screenshot(path='/tmp/im/cg2.jpg',type='jpeg',quality=86)
        await p.evaluate("()=>document.getElementById('quoi').click()");await p.wait_for_timeout(900);print('fiche :',await p.evaluate("()=>document.querySelector('.fci h2')?.textContent"));await p.screenshot(path='/tmp/im/cg3.jpg',type='jpeg',quality=86);print('erreurs',E);await b.close()
jouer(main)
