import asyncio,sys,threading,http.server,socket,os
from playwright.async_api import async_playwright
os.chdir('/home/claude/drift');s=socket.socket();s.bind(('127.0.0.1',0));P=s.getsockname()[1];s.close()
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',P),H).serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);p=await b.new_page(viewport={'width':int(sys.argv[3]) if len(sys.argv)>3 else 1300,'height':int(sys.argv[4]) if len(sys.argv)>4 else 1720});E=[]
        p.on('pageerror',lambda e:E.append(str(e)));p.on('console',lambda m:E.append(m.text) if m.type in('error','log') else None)
        await p.goto(f'http://127.0.0.1:{P}/{sys.argv[1]}')
        try: await p.wait_for_function('()=>window.pret',timeout=60000)
        except Exception as e: print('pas prêt')
        print(E[:6]);await p.screenshot(path=sys.argv[2]);await b.close()
asyncio.run(main())
