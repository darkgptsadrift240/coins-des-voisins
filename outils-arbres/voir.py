import asyncio,sys,functools,http.server,threading,base64
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=p.split('?')[0]
        if p.startswith('/ez/'):return '/home/claude/ez/'+p[4:]
        if p.startswith('/drift3/'):return '/home/claude/g3d/chez/'+p[8:]
        return '/home/claude/ez/cuisson/'+p.lstrip('/')
    def log_message(s,*a):pass
async def page(pw,port):
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',port),H).serve_forever,daemon=True).start()
    b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);p=await b.new_page();p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.on('console',lambda m:m.type in('error','warning') and 'GPU' not in m.text and print('C',m.text[:600]))
    await p.goto(f'http://127.0.0.1:{port}/cuire.html');await p.wait_for_function('window.pret',timeout=30000);return b,p
if __name__=='__main__':
    async def main():
        from PIL import Image;import io
        async with async_playwright() as pw:
            b,p=await page(pw,9301);I=[]
            for s in map(int,sys.argv[1]):
                print(s,await p.evaluate('s=>__c.preparer(s)',s));d=await p.evaluate('()=>__c.apercu()');I.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))))
            o=Image.new('RGB',(I[0].width,sum(i.height for i in I)));y=0
            for i in I:o.paste(i,(0,y));y+=i.height
            o.save('/tmp/arbres.jpg',quality=88);await b.close()
    asyncio.run(main())
