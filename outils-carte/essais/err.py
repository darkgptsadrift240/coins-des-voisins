exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        servir(8961);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);ctx=await b.new_context()
        base=route_pour('jeu')
        async def route(r):
            u=r.request.url
            if 'cdn.jsdelivr.net' in u and 'three' in u:return await r.fulfill(path=R+('three.module.js' if u.endswith('three.module.js') else 'jsm/'+u.split('/jsm/')[1]),content_type='text/javascript')
            await base(r)
        await ctx.route('**/*',route);p=await ctx.new_page();p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.on('console',lambda m:print('C',m.type,m.text[:400]) if m.type=='error' else None)
        await p.goto('http://127.0.0.1:8961/jeu-essai/index.html');await p.wait_for_timeout(9000);print(await p.evaluate("()=>!!window.__j"));await b.close()
asyncio.run(main())
